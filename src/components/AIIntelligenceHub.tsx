
import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  BrainCircuit, 
  ShieldCheck, 
  Search, 
  FileSearch, 
  AlertCircle, 
  ChevronRight, 
  MessageSquare, 
  Activity, 
  Lock,
  Zap,
  RefreshCcw,
  History,
  FileText,
  TrendingUp,
  PieChart,
  BarChart3,
  Calendar,
  Globe,
  LayoutDashboard,
  Brain,
  Stethoscope
} from 'lucide-react';
import { sprint4Api } from '../lib/api';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';

const AIIntelligenceHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'EXECUTIVE' | 'COMPLIANCE' | 'TREASURY' | 'ASSETS' | 'TOOLS'>('EXECUTIVE');
  const [loading, setLoading] = useState(false);

  const [riskAssessment, setRiskAssessment] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [executiveBriefing, setExecutiveBriefing] = useState<any>(null);
  const [complianceReport, setComplianceReport] = useState<any>(null);
  const [treasuryIntel, setTreasuryIntel] = useState<any>(null);

  // Tools state
  const [docContent, setDocContent] = useState('');
  const [reviewResult, setReviewResult] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchAnswer, setSearchAnswer] = useState('');

  useEffect(() => {
    fetchEverything();
  }, []);

  const fetchEverything = async () => {
    try {
      setLoading(true);
      const [risk, logs, briefing] = await Promise.all([
        sprint4Api.getAiRiskAssessment(),
        sprint4Api.getAuditLogs(),
        sprint4Api.getExecutiveBriefing()
      ]);
      setRiskAssessment(risk);
      setAuditLogs(logs);
      setExecutiveBriefing(briefing);
      
      const recs = await sprint4Api.recommendWorkflows({ status: 'GA_READY' });
      setRecommendations(recs.recommendations);
    } catch (error) {
      console.error('Failed to fetch AI data:', error);
    } finally {
      setLoading(false);
    }
  };

  const runComplianceAnalysis = async () => {
    try {
      setLoading(true);
      const report = await sprint4Api.getAiComplianceAnalysis(auditLogs.slice(0, 50));
      setComplianceReport(report);
    } catch (error) {
      console.error('Compliance analysis failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const runTreasuryIntel = async () => {
    try {
      setLoading(true);
      const [accounts, portfolio] = await Promise.all([
        sprint4Api.getTreasuryAccounts(),
        sprint4Api.getDigitalPortfolio()
      ]);
      const intel = await sprint4Api.getTreasuryIntel(accounts, portfolio);
      setTreasuryIntel(intel);
    } catch (error) {
      console.error('Treasury intelligence failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 bg-slate-900 rounded-[2rem] flex items-center justify-center text-white shadow-2xl">
            <Sparkles size={32} className="text-indigo-400" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">Trust Intelligence Hub</h2>
              <span className="px-3 py-1 bg-indigo-500/10 text-indigo-600 text-[10px] font-black rounded-full border border-indigo-500/20 uppercase tracking-widest">
                v2.0 SPRINT 3
              </span>
            </div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
              AI-Driven Decision Support & Platform Governance
            </p>
          </div>
        </div>
        <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl">
          {(['EXECUTIVE', 'COMPLIANCE', 'TREASURY', 'TOOLS'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${
                activeTab === tab ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'EXECUTIVE' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="bg-white border border-slate-200 rounded-[3rem] p-8 shadow-sm col-span-1 lg:col-span-1">
              <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-600">
                  <Activity size={20} />
                </div>
                <h3 className="font-black text-slate-900 uppercase tracking-tight">System Posture</h3>
              </div>
              <div className="text-center py-6">
                <span className="text-7xl font-black text-slate-900 tracking-tighter italic">
                  {riskAssessment?.riskScore || 98}%
                </span>
                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mt-2">{riskAssessment?.status || 'OPTIMAL'}</p>
              </div>
              <div className="space-y-3 mt-6">
                 {riskAssessment?.priorities?.map((p: string, i: number) => (
                   <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                     <div className="w-5 h-5 bg-indigo-600 rounded flex items-center justify-center text-[10px] font-bold text-white italic">{i+1}</div>
                     <span className="text-[11px] font-bold text-slate-700 truncate">{p}</span>
                   </div>
                 ))}
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 shadow-2xl col-span-1 lg:col-span-3 text-white relative overflow-hidden">
               <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
               <div className="flex items-center gap-4 mb-8">
                 <div className="p-3 bg-white/10 rounded-2xl text-indigo-400">
                   <Zap size={24} />
                 </div>
                 <h3 className="text-2xl font-black italic uppercase tracking-tighter">AI Executive Briefing</h3>
               </div>
               {executiveBriefing ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                   <div className="space-y-8">
                     <div>
                       <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Operational Health</p>
                       <p className="text-sm font-medium leading-relaxed text-slate-300">{executiveBriefing.operationalHealth}</p>
                     </div>
                     <div>
                       <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2">Growth & Velocity</p>
                       <p className="text-sm font-medium leading-relaxed text-slate-300">{executiveBriefing.growthMetrics}</p>
                     </div>
                   </div>
                   <div className="space-y-8">
                     <div>
                       <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-2">Critical Priorities</p>
                       <div className="space-y-4">
                         {executiveBriefing.criticalPriorities.map((p: string, i: number) => (
                           <div key={i} className="flex gap-3">
                             <div className="mt-1.5 w-1.5 h-1.5 bg-amber-500 rounded-full shrink-0" />
                             <span className="text-sm font-medium text-slate-300">{p}</span>
                           </div>
                         ))}
                       </div>
                     </div>
                     <div className="p-6 bg-white/5 border border-white/10 rounded-[2rem]">
                       <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Platform Sentiment</p>
                       <p className="text-xs font-bold text-slate-400 italic">"{executiveBriefing.sentimentAnalysis}"</p>
                     </div>
                   </div>
                 </div>
               ) : (
                 <div className="flex items-center justify-center h-64">
                   <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
                 </div>
               )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
               <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                 <LayoutDashboard size={14} className="text-indigo-600" /> Workflow Recommendations
               </h4>
               <div className="space-y-4">
                 {recommendations.map((rec, i) => (
                   <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-indigo-200 transition-all cursor-pointer">
                     <div className="flex justify-between items-start mb-1">
                       <span className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{rec.title}</span>
                       <span className="text-[8px] font-black px-1.5 py-0.5 bg-indigo-50 text-indigo-600 rounded uppercase">{rec.impact}</span>
                     </div>
                     <p className="text-[10px] text-slate-500 font-medium leading-tight">{rec.description}</p>
                   </div>
                 ))}
               </div>
             </div>
             
             <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm col-span-2">
               <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                 <TrendingUp size={14} className="text-indigo-600" /> Performance Intelligence
               </h4>
               <div className="h-64">
                 <ResponsiveContainer width="100%" height="100%">
                   <AreaChart data={auditLogs.slice(0, 10).map((_, i) => ({ name: `Day ${i}`, value: 80 + Math.random() * 20 }))}>
                     <defs>
                       <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                         <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                         <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                       </linearGradient>
                     </defs>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                     <XAxis dataKey="name" hide />
                     <YAxis hide />
                     <RechartsTooltip />
                     <Area type="monotone" dataKey="value" stroke="#6366f1" fillOpacity={1} fill="url(#colorVal)" strokeWidth={3} />
                   </AreaChart>
                 </ResponsiveContainer>
               </div>
             </div>
          </div>
        </div>
      )}

      {activeTab === 'COMPLIANCE' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
              <div className="p-3 bg-emerald-600 rounded-2xl text-white"><ShieldCheck size={20} /></div>
              AI Compliance Analyst
            </h3>
            <button 
              onClick={runComplianceAnalysis}
              disabled={loading}
              className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3 shadow-lg shadow-emerald-600/20"
            >
              {loading ? <RefreshCcw size={16} className="animate-spin" /> : <Brain size={16} />}
              Run Deep Audit Analysis
            </button>
          </div>

          {!complianceReport ? (
            <div className="bg-white border border-slate-200 border-dashed rounded-[3rem] p-20 flex flex-col items-center text-center">
              <Stethoscope size={64} className="text-slate-200 mb-6" />
              <h4 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Ready for Analysis</h4>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-2 max-w-md">Our AI analyst will review the last 50 platform events to detect anomalies, policy violations, and audit gaps.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1 space-y-8">
                <div className="bg-white border border-slate-200 rounded-[3rem] p-8 shadow-sm">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Audit Readiness Score</p>
                   <div className="text-6xl font-black text-slate-900 tracking-tighter italic">{complianceReport.auditReadinessScore}%</div>
                   <div className={`mt-4 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest inline-block ${
                     complianceReport.riskLevel === 'LOW' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                   }`}>
                     Risk Level: {complianceReport.riskLevel}
                   </div>
                </div>

                <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white">
                   <h4 className="text-sm font-black uppercase italic tracking-tighter mb-6">Analyst Recommendations</h4>
                   <div className="space-y-4">
                     {complianceReport.findings.map((finding: any, i: number) => (
                       <div key={i} className="p-4 bg-white/5 border border-white/10 rounded-2xl">
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{finding.type}</p>
                         <p className="text-xs font-medium text-slate-200 leading-relaxed">{finding.recommendation}</p>
                       </div>
                     ))}
                   </div>
                </div>
              </div>

              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
                 <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-8">Detailed Findings</h4>
                 <div className="space-y-6">
                    {complianceReport.findings.map((finding: any, i: number) => (
                      <div key={i} className="flex gap-6 pb-6 border-b border-slate-100 last:border-0">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                          finding.severity === 'CRITICAL' ? 'bg-rose-500/10 text-rose-600' : 'bg-amber-500/10 text-amber-600'
                        }`}>
                          <AlertCircle size={24} />
                        </div>
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                             <h5 className="font-black text-slate-900 uppercase tracking-tight">{finding.type}</h5>
                             <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${
                               finding.severity === 'CRITICAL' ? 'bg-rose-500 text-white' : 'bg-amber-500 text-white'
                             }`}>{finding.severity}</span>
                          </div>
                          <p className="text-[11px] text-slate-600 font-medium leading-relaxed">{finding.description}</p>
                        </div>
                      </div>
                    ))}
                 </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'TREASURY' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
           <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
              <div className="p-3 bg-indigo-600 rounded-2xl text-white"><PieChart size={20} /></div>
              Treasury & Asset Intelligence
            </h3>
            <button 
              onClick={runTreasuryIntel}
              disabled={loading}
              className="px-8 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3 shadow-xl shadow-indigo-600/10"
            >
              {loading ? <RefreshCcw size={16} className="animate-spin" /> : <BarChart3 size={16} />}
              Analyze Liquidity & Assets
            </button>
          </div>

          {!treasuryIntel ? (
            <div className="bg-white border border-slate-200 rounded-[3rem] p-20 flex flex-col items-center text-center">
              <Globe size={64} className="text-slate-200 mb-6" />
              <h4 className="text-2xl font-black text-slate-900 tracking-tight uppercase italic">Awaiting Telemetry</h4>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-2 max-w-md">Aggregate treasury accounts and digital asset portfolios to generate AI forecasts.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
               <div className="lg:col-span-2 space-y-8">
                  <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
                    <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-8">Liquidity Forecast</h4>
                    <p className="text-sm text-slate-600 font-medium leading-relaxed mb-8 italic">"{treasuryIntel.liquidityForecast}"</p>
                    <div className="h-80">
                       <ResponsiveContainer width="100%" height="100%">
                         <BarChart data={[...Array(7)].map((_, i) => ({ name: `W${i+1}`, value: 500000 + Math.random() * 200000 }))}>
                           <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                           <XAxis dataKey="name" hide />
                           <YAxis hide />
                           <RechartsTooltip />
                           <Bar dataKey="value" fill="#6366f1" radius={[10, 10, 0, 0]} />
                         </BarChart>
                       </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
                    <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-8">Optimization Strategies</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       {treasuryIntel.optimizationSuggestions.map((suggestion: string, i: number) => (
                         <div key={i} className="p-6 bg-slate-50 border border-slate-100 rounded-3xl hover:border-indigo-200 transition-all">
                           <div className="w-8 h-8 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-indigo-600 mb-4 font-black italic">{i+1}</div>
                           <p className="text-[11px] font-bold text-slate-700 leading-relaxed">{suggestion}</p>
                         </div>
                       ))}
                    </div>
                  </div>
               </div>

               <div className="space-y-8">
                  <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl">
                    <h4 className="text-sm font-black uppercase italic tracking-tighter mb-8 text-indigo-400">Asset Risk Scoring</h4>
                    <div className="space-y-8">
                       {treasuryIntel.assetRiskScores.map((score: any, i: number) => (
                         <div key={i} className="space-y-3">
                           <div className="flex justify-between items-center">
                             <span className="text-[10px] font-black uppercase tracking-widest">{score.asset}</span>
                             <span className={`text-xs font-black italic ${score.riskScore > 80 ? 'text-emerald-400' : 'text-amber-400'}`}>
                               {score.riskScore}/100
                             </span>
                           </div>
                           <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                             <div className={`h-full transition-all duration-1000 ${score.riskScore > 80 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${score.riskScore}%` }}></div>
                           </div>
                           <p className="text-[10px] text-slate-500 font-medium leading-relaxed">{score.analysis}</p>
                         </div>
                       ))}
                    </div>
                  </div>
               </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'TOOLS' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in slide-in-from-bottom-4 duration-500">
           {/* Document Reviewer */}
           <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
             <div className="flex items-center gap-4 mb-8">
               <div className="p-3 bg-violet-600 rounded-2xl text-white"><FileText size={20} /></div>
               <div>
                 <h3 className="font-black text-slate-900 uppercase tracking-tight">Document Reviewer</h3>
                 <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Risk & Entity Extraction</p>
               </div>
             </div>
             <textarea 
               value={docContent}
               onChange={(e) => setDocContent(e.target.value)}
               placeholder="Paste document content..."
               className="w-full h-48 bg-slate-50 border border-slate-100 rounded-2xl p-6 text-[11px] font-medium leading-relaxed focus:border-indigo-500 outline-none transition-all mb-4"
             />
             <button 
                onClick={async () => {
                  setLoading(true);
                  const res = await sprint4Api.reviewDocument(docContent);
                  setReviewResult(res);
                  setLoading(false);
                }}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest"
             >
               Analyze Document
             </button>
             {reviewResult && (
               <div className="mt-8 p-6 bg-slate-50 rounded-2xl space-y-4">
                 <p className="text-[11px] text-slate-600 font-medium leading-relaxed italic">"{reviewResult.summary}"</p>
                 <div className="flex flex-wrap gap-2">
                    {reviewResult.risks.map((r: string, i: number) => (
                      <span key={i} className="px-2 py-1 bg-rose-50 text-rose-600 text-[8px] font-black rounded uppercase">{r}</span>
                    ))}
                 </div>
               </div>
             )}
           </div>

           {/* Log Analyst */}
           <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
             <div className="flex items-center gap-4 mb-8">
               <div className="p-3 bg-indigo-600 rounded-2xl text-white"><Search size={20} /></div>
               <div>
                 <h3 className="font-black text-slate-900 uppercase tracking-tight">Log Intelligence</h3>
                 <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Natural Language Queries</p>
               </div>
             </div>
             <div className="relative mb-6">
               <input 
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 placeholder="Search platform logs..."
                 className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 text-xs font-bold"
               />
               <button 
                 onClick={async () => {
                   setLoading(true);
                   const res = await sprint4Api.searchLogsAI(searchQuery, auditLogs.slice(0, 50));
                   setSearchAnswer(res.answer);
                   setLoading(false);
                 }}
                 className="absolute right-2 top-2 bottom-2 px-4 bg-slate-900 text-white rounded-xl text-[8px] font-black uppercase"
               >
                 Ask AI
               </button>
             </div>
             {searchAnswer && (
               <div className="p-6 bg-indigo-50 border border-indigo-100 rounded-3xl">
                 <p className="text-xs text-indigo-900 font-medium leading-relaxed">{searchAnswer}</p>
               </div>
             )}
           </div>
        </div>
      )}
    </div>
  );
};

export default AIIntelligenceHub;
