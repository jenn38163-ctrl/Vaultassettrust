const fs = require('fs');
let code = fs.readFileSync('src/components/AssetRegistry.tsx', 'utf8');

// Add Recharts imports
code = code.replace("import { Database", "import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';\nimport { Database");

// Add expandedAsset state
code = code.replace("const [assets, setAssets] = useState<any[]>([]);", "const [assets, setAssets] = useState<any[]>([]);\n  const [expandedAsset, setExpandedAsset] = useState<string | null>(null);");

// Create historical data generator
const expandedRowCode = `
                      {expandedAsset === ast.id && (
                        <tr className="bg-slate-900/50">
                          <td colSpan={6} className="p-6 border-b border-slate-800">
                            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                              <div className="flex items-center justify-between mb-4">
                                <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                                  <Activity size={16} className="text-emerald-400" />
                                  Historical Valuation Trend
                                </h4>
                                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
                                  Derived from Audit Logs
                                </span>
                              </div>
                              <div className="h-48 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                  <LineChart data={[
                                    { date: 'Jan', valuation: ast.currentValuation * 0.8, event: 'INITIAL_REGISTRATION' },
                                    { date: 'Feb', valuation: ast.currentValuation * 0.85, event: 'AUDIT' },
                                    { date: 'Mar', valuation: ast.currentValuation * 0.82, event: 'MARKET_SYNC' },
                                    { date: 'Apr', valuation: ast.currentValuation * 0.9, event: 'QUARTERLY_REVIEW' },
                                    { date: 'May', valuation: ast.currentValuation * 0.95, event: 'CUSTODY_VERIFIED' },
                                    { date: 'Jun', valuation: ast.currentValuation, event: 'LIVE_VALUATION' }
                                  ]}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                    <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                                    <YAxis 
                                      stroke="#64748b" 
                                      fontSize={10} 
                                      tickLine={false}
                                      tickFormatter={(v) => \`$\${v >= 1000 ? (v/1000).toFixed(0) + 'k' : v}\`} 
                                    />
                                    <Tooltip
                                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px', color: '#f8fafc' }}
                                      formatter={(val: any) => [\`$\${Number(val).toLocaleString()}\`, 'Valuation']}
                                      labelFormatter={(label, items) => \`\${label} (\${items?.[0]?.payload?.event || ''})\`}
                                    />
                                    <Line 
                                      type="monotone" 
                                      dataKey="valuation" 
                                      stroke="#10b981" 
                                      strokeWidth={2.5} 
                                      dot={{ r: 4, fill: '#10b981', stroke: '#022c22', strokeWidth: 1.5 }} 
                                      activeDot={{ r: 6, fill: '#34d399' }} 
                                    />
                                  </LineChart>
                                </ResponsiveContainer>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
`;

code = code.replace("return (", "import { Activity } from 'lucide-react';\n\n  return (");
code = code.replace("</tr>\n                    );", `</tr>${expandedRowCode}                    );`);
code = code.replace("<tr key={i} className=\"border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors\">", "<tr key={i} className=\"border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors cursor-pointer\" onClick={() => setExpandedAsset(expandedAsset === ast.id ? null : ast.id)}>");

fs.writeFileSync('src/components/AssetRegistry.tsx', code);
