import React, { useState, useMemo, useRef, useEffect } from 'react';
import { BudgetCategory } from '../types';
import { ArrowRight, Info, HelpCircle, Layers, Activity } from 'lucide-react';

interface BudgetSankeyFlowProps {
  categories: BudgetCategory[];
}

interface SankeyNode {
  id: string;
  name: string;
  value: number;
  type: string;
  color: string;
  isSource: boolean;
  y: number;
  height: number;
}

interface SankeyLink {
  id: string;
  sourceId: string;
  targetId: string;
  value: number;
  color: string;
  sourceName: string;
  targetName: string;
  // SVG positioning
  sy: number; // Source start Y
  ty: number; // Target start Y
  width: number; // Stroke width
}

export function BudgetSankeyFlow({ categories }: BudgetSankeyFlowProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 350 });
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{
    show: boolean;
    x: number;
    y: number;
    content: React.ReactNode;
  }>({ show: false, x: 0, y: 0, content: null });

  // Update dimensions based on container width
  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width } = entry.contentRect;
        setDimensions({
          width: Math.max(300, width),
          height: 350
        });
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Theme colors
  const COLORS = {
    TRUST: '#10b981',      // Emerald
    ROTH: '#6366f1',       // Indigo
    CORPORATE: '#06b6d4',  // Cyan
    HEALTH: '#f43f5e',     // Rose
    TAX: '#f59e0b'         // Amber
  };

  // Process data to create nodes and links
  const { nodes, links } = useMemo(() => {
    // 1. Calculate Source Values
    let trustSourceValue = 0;
    let corporateSourceValue = 0;

    categories.forEach(cat => {
      if (cat.type === 'TRUST') {
        trustSourceValue += cat.allocated;
      } else {
        corporateSourceValue += cat.allocated;
      }
    });

    const totalAllocated = trustSourceValue + corporateSourceValue;

    // Minimum size for visualization if everything is 0
    const displayTotal = totalAllocated === 0 ? 1000 : totalAllocated;

    // Setup padding and heights
    const nodeWidth = 14;
    const containerHeight = dimensions.height;
    const topBottomPadding = 25;
    const availableHeight = containerHeight - (topBottomPadding * 2);
    const minNodeHeight = 20;

    // Filter out categories with 0 allocated to keep diagram clean (or show them with minimum if none allocated)
    const activeCategories = categories.filter(c => c.allocated >= 0);

    // 2. Lay out Source Nodes (Left)
    // We have 2 sources: Trust Capital and Corporate Surplus
    const leftNodesData = [
      {
        id: 'src-trust',
        name: 'Revocable Trust Reserves',
        value: trustSourceValue,
        type: 'TRUST',
        color: COLORS.TRUST,
        isSource: true
      },
      {
        id: 'src-corp',
        name: 'Corporate Surplus Pool',
        value: corporateSourceValue,
        type: 'CORPORATE',
        color: COLORS.CORPORATE,
        isSource: true
      }
    ];

    // Calculate vertical layout for left nodes
    let currentLeftY = topBottomPadding;
    const gapLeft = 30;
    const totalGapsLeft = gapLeft * (leftNodesData.length - 1);
    const leftScaleHeight = availableHeight - totalGapsLeft;

    const leftNodes: SankeyNode[] = leftNodesData.map((node, idx) => {
      const share = displayTotal > 0 ? node.value / displayTotal : 0.5;
      const height = Math.max(minNodeHeight, share * leftScaleHeight);
      const y = currentLeftY;
      currentLeftY += height + gapLeft;
      return {
        ...node,
        y,
        height
      };
    });

    // 3. Lay out Target Nodes (Right)
    let currentRightY = topBottomPadding;
    const gapRight = 18;
    const totalGapsRight = gapRight * (activeCategories.length - 1);
    const rightScaleHeight = availableHeight - totalGapsRight;

    const rightNodes: SankeyNode[] = activeCategories.map((cat, idx) => {
      const share = displayTotal > 0 ? cat.allocated / displayTotal : (1 / activeCategories.length);
      const height = Math.max(minNodeHeight, share * rightScaleHeight);
      const y = currentRightY;
      currentRightY += height + gapRight;
      return {
        id: cat.id,
        name: cat.name,
        value: cat.allocated,
        type: cat.type,
        color: COLORS[cat.type] || '#64748b',
        isSource: false,
        y,
        height
      };
    });

    // 4. Construct Links connecting Left Nodes to Right Nodes
    // Keeps track of the current Y offset inside each node to stack the links beautifully
    const sourceYOffsets: Record<string, number> = {
      'src-trust': 0,
      'src-corp': 0
    };
    const targetYOffsets: Record<string, number> = {};
    rightNodes.forEach(node => {
      targetYOffsets[node.id] = 0;
    });

    const calculatedLinks: SankeyLink[] = [];

    activeCategories.forEach(cat => {
      if (cat.allocated === 0) return; // Skip zero-value links

      const sourceId = cat.type === 'TRUST' ? 'src-trust' : 'src-corp';
      const sourceNode = leftNodes.find(n => n.id === sourceId);
      const targetNode = rightNodes.find(n => n.id === cat.id);

      if (!sourceNode || !targetNode) return;

      const val = cat.allocated;
      const share = displayTotal > 0 ? val / displayTotal : 0;
      
      // Calculate link stroke width proportional to value
      // Match scaling between source heights and target heights
      const linkWidth = Math.max(2, share * Math.min(leftScaleHeight, rightScaleHeight));

      // Calculate vertical starting positions on source and target
      const sy = sourceNode.y + sourceYOffsets[sourceId] + (linkWidth / 2);
      const ty = targetNode.y + targetYOffsets[cat.id] + (linkWidth / 2);

      // Increment offsets for subsequent links on the same node
      sourceYOffsets[sourceId] += linkWidth;
      targetYOffsets[cat.id] += linkWidth;

      calculatedLinks.push({
        id: `link-${sourceId}-${cat.id}`,
        sourceId,
        targetId: cat.id,
        value: val,
        color: cat.type === 'TRUST' ? COLORS.TRUST : COLORS.CORPORATE,
        sourceName: sourceNode.name,
        targetName: cat.name,
        sy,
        ty,
        width: linkWidth
      });
    });

    return {
      nodes: [...leftNodes, ...rightNodes],
      links: calculatedLinks
    };
  }, [categories, dimensions.height]);

  // Handle link hover tooltip
  const handleLinkMouseEnter = (e: React.MouseEvent, link: SankeyLink) => {
    setHoveredLink(link.id);
    const containerBounds = containerRef.current?.getBoundingClientRect();
    if (!containerBounds) return;

    const x = e.clientX - containerBounds.left;
    const y = e.clientY - containerBounds.top - 10;

    setTooltip({
      show: true,
      x,
      y,
      content: (
        <div className="space-y-1 text-left">
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Capital Allocation Flow</p>
          <div className="flex items-center gap-1 text-xs font-bold text-white">
            <span>{link.sourceName}</span>
            <ArrowRight size={10} className="text-cyan-400" />
            <span>{link.targetName}</span>
          </div>
          <p className="text-sm font-mono font-black text-cyan-400">
            ${link.value.toLocaleString()}
          </p>
        </div>
      )
    });
  };

  // Handle node hover
  const handleNodeMouseEnter = (e: React.MouseEvent, node: SankeyNode) => {
    setHoveredNode(node.id);
    const containerBounds = containerRef.current?.getBoundingClientRect();
    if (!containerBounds) return;

    const x = e.clientX - containerBounds.left;
    const y = e.clientY - containerBounds.top - 10;

    setTooltip({
      show: true,
      x,
      y,
      content: (
        <div className="space-y-0.5 text-left">
          <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">
            {node.isSource ? 'Funding Origin Node' : 'Destination Category'}
          </p>
          <p className="text-xs font-black text-white">{node.name}</p>
          <p className="text-xs font-mono text-slate-300">
            Total Connected: <strong className="text-emerald-400">${node.value.toLocaleString()}</strong>
          </p>
        </div>
      )
    });
  };

  const handleMouseLeave = () => {
    setHoveredNode(null);
    setHoveredLink(null);
    setTooltip(prev => ({ ...prev, show: false }));
  };

  const nodeWidth = 12;
  const leftX = 40;
  const rightX = dimensions.width - 40 - nodeWidth;

  return (
    <div className="bg-[#090d1a] border border-slate-800 rounded-3xl p-5 relative overflow-hidden flex flex-col justify-between min-h-[430px]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.02),transparent)] pointer-events-none" />

      {/* Header Info */}
      <div className="relative z-10 flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
            <Layers className="text-indigo-400" size={14} />
          </div>
          <div>
            <h3 className="text-xs font-black text-white uppercase tracking-wider">
              Capital Pipeline Flow Diagram
            </h3>
            <p className="text-[9px] text-slate-400 font-mono uppercase tracking-widest">
              Sankey Cash Sweeps: Sources to Target Allocations
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[9px] font-bold font-mono text-slate-500 uppercase bg-slate-950/60 px-2 py-0.5 rounded border border-slate-850">
          <Activity size={10} className="text-emerald-400 animate-pulse" />
          Interactive Path Mapping
        </div>
      </div>

      {/* Sankey Canvas */}
      <div ref={containerRef} className="my-4 relative flex-1 min-h-[300px]">
        <svg 
          width={dimensions.width} 
          height={dimensions.height}
          className="absolute inset-0 select-none overflow-visible"
        >
          <defs>
            {/* Dynamic Gradients for Flow Lines */}
            {links.map((link) => {
              const targetNode = nodes.find(n => n.id === link.targetId);
              const targetColor = targetNode?.color || '#64748b';
              return (
                <linearGradient 
                  key={`grad-${link.id}`} 
                  id={`grad-${link.id}`} 
                  x1="0%" y1="0%" x2="100%" y2="0%"
                >
                  <stop offset="0%" stopColor={link.color} stopOpacity={0.45} />
                  <stop offset="100%" stopColor={targetColor} stopOpacity={0.45} />
                </linearGradient>
              );
            })}
            
            {/* Hovered Gradient (More prominent) */}
            {links.map((link) => {
              const targetNode = nodes.find(n => n.id === link.targetId);
              const targetColor = targetNode?.color || '#64748b';
              return (
                <linearGradient 
                  key={`grad-hover-${link.id}`} 
                  id={`grad-hover-${link.id}`} 
                  x1="0%" y1="0%" x2="100%" y2="0%"
                >
                  <stop offset="0%" stopColor={link.color} stopOpacity={0.8} />
                  <stop offset="100%" stopColor={targetColor} stopOpacity={0.8} />
                </linearGradient>
              );
            })}

            {/* Subtle glow filter */}
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Render Flow Connections (Sankey Paths) */}
          <g>
            {links.map((link) => {
              const isLinkHovered = hoveredLink === link.id;
              const isSomeLinkHovered = hoveredLink !== null;
              const isSomeNodeHovered = hoveredNode !== null;
              
              // Dim links that aren't matching the hovered context
              let opacity = 1;
              if (isSomeLinkHovered && !isLinkHovered) opacity = 0.15;
              else if (isSomeNodeHovered) {
                const connectedToHoveredNode = link.sourceId === hoveredNode || link.targetId === hoveredNode;
                if (!connectedToHoveredNode) opacity = 0.15;
              }

              // Bezier S-curve calculations
              const x1 = leftX + nodeWidth;
              const x2 = rightX;
              const dx = (x2 - x1) / 2;
              const pathData = `M ${x1} ${link.sy} C ${x1 + dx} ${link.sy}, ${x2 - dx} ${link.ty}, ${x2} ${link.ty}`;

              return (
                <g key={link.id} style={{ transition: 'all 0.3s' }}>
                  {/* Visual thick flow path */}
                  <path
                    d={pathData}
                    fill="none"
                    stroke={isLinkHovered ? `url(#grad-hover-${link.id})` : `url(#grad-${link.id})`}
                    strokeWidth={link.width}
                    opacity={opacity}
                    style={{ cursor: 'pointer', transition: 'stroke-width 0.2s, opacity 0.3s' }}
                    onMouseEnter={(e) => handleLinkMouseEnter(e, link)}
                    onMouseMove={(e) => handleLinkMouseEnter(e, link)}
                    onMouseLeave={handleMouseLeave}
                  />

                  {/* Micro-animated flowing particles inside active/hovered paths */}
                  {opacity > 0.4 && link.value > 0 && (
                    <circle r={Math.min(3, Math.max(1.5, link.width / 4))} fill="#ffffff" opacity={0.9} style={{ filter: 'drop-shadow(0 0 2px rgba(255,255,255,0.8))' }}>
                      <animateMotion
                        dur={`${Math.max(1.5, 6 - (link.value / 25000))}s`}
                        repeatCount="indefinite"
                        path={pathData}
                      />
                    </circle>
                  )}
                </g>
              );
            })}
          </g>

          {/* Render Left Nodes (Sources) */}
          <g>
            {nodes.filter(n => n.isSource).map((node) => {
              const isNodeHovered = hoveredNode === node.id;
              const isSomeNodeHovered = hoveredNode !== null;
              const isSomeLinkHovered = hoveredLink !== null;

              // Dim nodes that aren't matching the hovered context
              let opacity = 1;
              if (isSomeNodeHovered && !isNodeHovered) {
                opacity = 0.3;
              } else if (isSomeLinkHovered) {
                const activeLink = links.find(l => l.id === hoveredLink);
                if (activeLink && activeLink.sourceId !== node.id) {
                  opacity = 0.3;
                }
              }

              return (
                <g 
                  key={node.id} 
                  transform={`translate(${leftX}, ${node.y})`}
                  style={{ transition: 'all 0.3s', opacity }}
                  onMouseEnter={(e) => handleNodeMouseEnter(e, node)}
                  onMouseMove={(e) => handleNodeMouseEnter(e, node)}
                  onMouseLeave={handleMouseLeave}
                  className="cursor-pointer"
                >
                  {/* Node solid vertical bar */}
                  <rect
                    width={nodeWidth}
                    height={node.height}
                    fill={node.color}
                    rx={3}
                    className="transition-all hover:filter hover:brightness-110"
                    style={{ filter: isNodeHovered ? 'drop-shadow(0 0 6px rgba(6,182,212,0.5))' : 'none' }}
                  />

                  {/* Left Label */}
                  <text
                    x={-10}
                    y={node.height / 2 + 3}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="9"
                    fontWeight="bold"
                    className="font-mono tracking-wide uppercase select-none transition-colors group-hover:text-white"
                    style={{ fill: isNodeHovered ? '#ffffff' : '#94a3b8' }}
                  >
                    {node.name}
                  </text>

                  {/* Value subtitle */}
                  <text
                    x={-10}
                    y={node.height / 2 + 13}
                    textAnchor="end"
                    fill={node.color}
                    fontSize="10"
                    fontWeight="black"
                    className="font-mono select-none"
                  >
                    ${node.value.toLocaleString()}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Render Right Nodes (Destinations) */}
          <g>
            {nodes.filter(n => !n.isSource).map((node) => {
              const isNodeHovered = hoveredNode === node.id;
              const isSomeNodeHovered = hoveredNode !== null;
              const isSomeLinkHovered = hoveredLink !== null;

              // Dim nodes that aren't matching the hovered context
              let opacity = 1;
              if (isSomeNodeHovered && !isNodeHovered) {
                opacity = 0.3;
              } else if (isSomeLinkHovered) {
                const activeLink = links.find(l => l.id === hoveredLink);
                if (activeLink && activeLink.targetId !== node.id) {
                  opacity = 0.3;
                }
              }

              return (
                <g 
                  key={node.id} 
                  transform={`translate(${rightX}, ${node.y})`}
                  style={{ transition: 'all 0.3s', opacity }}
                  onMouseEnter={(e) => handleNodeMouseEnter(e, node)}
                  onMouseMove={(e) => handleNodeMouseEnter(e, node)}
                  onMouseLeave={handleMouseLeave}
                  className="cursor-pointer"
                >
                  {/* Node solid vertical bar */}
                  <rect
                    width={nodeWidth}
                    height={node.height}
                    fill={node.color}
                    rx={3}
                    className="transition-all hover:filter hover:brightness-110"
                    style={{ filter: isNodeHovered ? 'drop-shadow(0 0 6px rgba(16,185,129,0.5))' : 'none' }}
                  />

                  {/* Right Label */}
                  <text
                    x={nodeWidth + 10}
                    y={node.height / 2 + 3}
                    textAnchor="start"
                    fill="#94a3b8"
                    fontSize="9"
                    fontWeight="bold"
                    className="font-mono tracking-wide uppercase select-none"
                    style={{ fill: isNodeHovered ? '#ffffff' : '#94a3b8' }}
                  >
                    {node.name.length > 20 ? `${node.name.slice(0, 18)}...` : node.name}
                  </text>

                  {/* Value subtitle */}
                  <text
                    x={nodeWidth + 10}
                    y={node.height / 2 + 13}
                    textAnchor="start"
                    fill={node.color}
                    fontSize="10"
                    fontWeight="black"
                    className="font-mono select-none"
                  >
                    ${node.value.toLocaleString()}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        {/* Floating absolute-positioned tooltip */}
        {tooltip.show && (
          <div 
            className="absolute z-20 pointer-events-none bg-[#0b0f19] border border-slate-800 rounded-xl p-3 shadow-2xl animate-in fade-in zoom-in-95 duration-100 max-w-xs"
            style={{ 
              left: `${tooltip.x}px`, 
              top: `${tooltip.y}px`,
              transform: 'translate(-50%, -100%)'
            }}
          >
            {tooltip.content}
          </div>
        )}
      </div>

      {/* Diagram Footer Description */}
      <div className="text-[10px] text-slate-500 font-medium leading-relaxed bg-[#04060c] p-3 rounded-2xl border border-slate-850">
        <span className="text-slate-300 font-bold block mb-0.5 uppercase tracking-widest text-[8px]">Fiduciary Path Flow Mechanics</span>
        Sankey diagrams map continuous liquidity trails. Hover over individual links to visualize precise S-Corp distributions, Living Trust corpus flows, Backdoor Roth conversion streams, and Healthcare (HSA) pre-allocations.
      </div>
    </div>
  );
}
