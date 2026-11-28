
import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  Lock, 
  Key, 
  RotateCw, 
  Search, 
  CheckCircle2, 
  AlertTriangle, 
  Info,
  ExternalLink,
  Fingerprint,
  Zap,
  Activity,
  ChevronRight,
  Database,
  Eye,
  Settings
} from 'lucide-react';
import { sprint4Api } from '../lib/api';

const SecurityCenter: React.FC = () => {
  const [scanResults, setScanResults] = useState<any>(null);
  const [checkpoints, setCheckpoints] = useState<any[]>([]);
  const [policy, setPolicy] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [rotating, setRotating] = useState<string | null>(null);

  useEffect(() => {
    fetchSecurityData();
  }, []);

  const fetchSecurityData = async () => {
    try {
      setLoading(true);
      const [scans, checks, pol] = await Promise.all([
        sprint4Api.getSecurityScans(),
        sprint4Api.getReadinessCheckpoints(),
        sprint4Api.getSecurityPolicy()
      ]);
      setScanResults(scans);
      setCheckpoints(checks.checkpoints);
      setPolicy(pol);
    } catch (error) {
      console.error('Failed to fetch security data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRotate = async (service: string) => {
    try {
      setRotating(service);
      await sprint4Api.rotateKeys(service);
      // Refresh data or show success
      fetchSecurityData();
    } catch (error) {
      console.error('Rotation failed:', error);
    } finally {
      setRotating(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Activity className="animate-spin text-indigo-500" size={32} />
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Decrypting Security Enclave...</p>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 bg-indigo-600 rounded-[2rem] flex items-center justify-center text-white shadow-2xl shadow-indigo-500/20">
            <Shield size={32} />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">Security Center</h2>
              <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 text-[10px] font-black rounded-full border border-emerald-500/20 uppercase tracking-widest">
                GA READY
              </span>
            </div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
              Zero-Trust Posture & Global Vulnerability Assessment
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Security Score</p>
            <p className="text-2xl font-black text-slate-900 tracking-tighter">{scanResults?.overallScore}%</p>
          </div>
          <div className="w-12 h-12 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin-slow"></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Readiness Checklist */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white border border-slate-200 rounded-[3rem] shadow-sm overflow-hidden">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-slate-900 rounded-2xl text-white">
                  <CheckCircle2 size={20} />
                </div>
                <h3 className="font-black text-slate-900 uppercase tracking-tight">GA Readiness Checklist</h3>
              </div>
              <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">
                {checkpoints.filter(c => c.status === 'COMPLETED').length} / {checkpoints.length} PASSED
              </p>
            </div>
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {checkpoints.map((cp, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-indigo-200 transition-all">
                  <div className="flex items-center gap-3">
                    <div className={`p-1.5 rounded-lg ${
                      cp.status === 'COMPLETED' ? 'bg-emerald-500 text-white' : 'bg-amber-100 text-amber-600'
                    }`}>
                      {cp.status === 'COMPLETED' ? <ShieldCheck size={14} /> : <Activity size={14} className="animate-pulse" />}
                    </div>
                    <span className="text-[11px] font-black text-slate-700 uppercase tracking-tight">{cp.label}</span>
                  </div>
                  <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${
                    cp.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'
                  }`}>
                    {cp.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Security Scan Results */}
          <div className="bg-[#0f172a] rounded-[3.5rem] p-10 text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
            <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-indigo-500/20 rounded-2xl text-indigo-400">
                  <Search size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-black uppercase italic tracking-tighter">Vulnerability Scans</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Last full scan: {new Date(scanResults?.lastScan).toLocaleString()}</p>
                </div>
              </div>
              <button onClick={fetchSecurityData} className="px-6 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
                Run New Scan
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {scanResults?.scans.map((scan: any, i: number) => (
                <div key={i} className="p-6 bg-white/5 border border-white/10 rounded-3xl hover:border-indigo-500/50 transition-all group">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{scan.type} Analysis</span>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${
                      scan.status === 'PASSED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {scan.status}
                    </span>
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-black tracking-tighter mb-1">{scan.findings}</p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Total Findings</p>
                    </div>
                    <div className="flex gap-2">
                      <div className="text-center">
                        <p className="text-[10px] font-black text-rose-500">{scan.critical}</p>
                        <p className="text-[7px] text-slate-500 font-black uppercase">Crit</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[10px] font-black text-amber-500">{scan.high}</p>
                        <p className="text-[7px] text-slate-500 font-black uppercase">High</p>
                      </div>
                    </div>
                  </div>
                  {scan.note && (
                    <p className="mt-4 text-[9px] text-slate-500 font-medium italic border-t border-white/5 pt-3">
                      Note: {scan.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Controls */}
        <div className="space-y-8">
          {/* Secrets Management */}
          <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm p-8">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-amber-500/10 rounded-2xl text-amber-600">
                <Key size={20} />
              </div>
              <h3 className="font-black text-slate-900 uppercase tracking-tight">Secrets Lifecycle</h3>
            </div>

            <div className="space-y-4">
              {['KMS_ROOT_KEY', 'JWT_SIGNING_SECRET', 'DATABASE_CREDENTIALS', 'THIRD_PARTY_API_KEYS'].map((service, i) => (
                <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{service.replace(/_/g, ' ')}</span>
                    <span className="text-[8px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">ACTIVE</span>
                  </div>
                  <button 
                    onClick={() => handleRotate(service)}
                    disabled={rotating === service}
                    className="w-full py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-[9px] font-black text-slate-700 uppercase tracking-widest transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <RotateCw size={12} className={rotating === service ? 'animate-spin' : ''} />
                    {rotating === service ? 'Rotating...' : 'Rotate Key'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Security Policy */}
          <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-indigo-500/20 rounded-2xl text-indigo-400">
                <Settings size={20} />
              </div>
              <h3 className="font-black uppercase tracking-tight">Security Policy</h3>
            </div>

            <div className="space-y-6">
              <PolicyItem label="Auth Enforcement" value="MFA Required" active={policy?.mfaRequired} />
              <PolicyItem label="Min Password" value={`${policy?.minPasswordLength} Characters`} active={true} />
              <PolicyItem label="Session TTL" value={`${policy?.sessionTimeoutMs / 3600000} Hour`} active={true} />
              <PolicyItem label="Encryption" value={policy?.encryptionAlgorithm} active={true} />
              <PolicyItem label="Data Residency" value={policy?.allowedRegions.join(', ')} active={true} />
            </div>

            <button className="w-full mt-10 py-4 bg-indigo-600 hover:bg-indigo-700 rounded-2xl text-xs font-black uppercase tracking-widest transition-all">
              Update Security Policies
            </button>
          </div>

          {/* Identity Posture */}
          <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm p-8">
             <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-rose-500/10 rounded-2xl text-rose-600">
                  <Fingerprint size={20} />
                </div>
                <h3 className="font-black text-slate-900 uppercase tracking-tight">Identity Guard</h3>
             </div>
             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-6">Real-time authentication anomalies</p>
             
             <div className="space-y-3">
               <div className="p-3 bg-rose-50 rounded-xl border border-rose-100 flex items-center gap-3">
                 <ShieldAlert size={14} className="text-rose-500" />
                 <span className="text-[10px] font-black text-rose-700 uppercase">3 Blocked Attempts (CN)</span>
               </div>
               <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center gap-3">
                 <ShieldCheck size={14} className="text-emerald-500" />
                 <span className="text-[10px] font-black text-emerald-700 uppercase">MFA Coverage: 100%</span>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const PolicyItem: React.FC<{ label: string; value: string; active: boolean }> = ({ label, value, active }) => (
  <div className="flex justify-between items-center">
    <div>
      <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-xs font-bold text-white">{value}</p>
    </div>
    <div className={`w-2 h-2 rounded-full ${active ? 'bg-emerald-500' : 'bg-slate-700'}`}></div>
  </div>
);

export default SecurityCenter;
