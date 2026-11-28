import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cloud, 
  Terminal, 
  Code, 
  Smartphone, 
  Cpu, 
  Key, 
  Database, 
  Activity, 
  ShieldCheck, 
  Plus, 
  Check, 
  RefreshCw, 
  Copy, 
  Server, 
  Network, 
  FileText, 
  Sliders,
  Award,
  BookOpen
} from 'lucide-react';

interface FirebaseAppRecord {
  appId: string;
  displayName: string;
  platform: 'Web' | 'Android' | 'iOS';
  projectId: string;
  packageName?: string;
  apiKey?: string;
  authDomain?: string;
  databaseURL?: string;
  storageBucket?: string;
  shaCertificates?: Array<{ shaHash: string; certType: string }>;
}

export default function FirebaseConsole({ addToast }: { addToast?: (msg: string) => void }) {
  const [activeSubTab, setActiveSubTab] = useState<'CONSOLE' | 'SDK_SETUP' | 'API_SPEC'>('CONSOLE');
  const [apps, setApps] = useState<{ android: FirebaseAppRecord[], ios: FirebaseAppRecord[], web: FirebaseAppRecord[], total: number }>({
    android: [],
    ios: [],
    web: [],
    total: 0
  });
  const [projectId, setProjectId] = useState('gen-lang-client-0823405736');
  const [clientConfig, setClientConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // New App form state
  const [newApp, setNewApp] = useState({
    platform: 'Web' as 'Web' | 'Android' | 'iOS',
    displayName: '',
    packageName: '',
    sha1: '',
    sha256: ''
  });

  const fetchProjectDetails = async () => {
    try {
      setLoading(true);
      // Fetch dynamic client configuration
      const configRes = await fetch('/api/v1/firebase/config');
      const configData = await configRes.json();
      if (configData.success) {
        setClientConfig(configData.config);
        if (configData.config.projectId) {
          setProjectId(configData.config.projectId);
        }
      }

      // Fetch apps registered in getProjectManagement
      const projectRes = await fetch('/api/v1/firebase/project');
      const projectData = await projectRes.json();
      if (projectData.success) {
        setApps(projectData.apps);
      }
    } catch (err) {
      console.error("Failed to fetch Firebase Console metrics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
  }, []);

  const handleRegisterApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newApp.displayName) {
      if (addToast) addToast("Please enter an App Display Name.");
      return;
    }
    setRegistering(true);
    try {
      const res = await fetch('/api/v1/firebase/apps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newApp)
      });
      const data = await res.json();
      if (data.success) {
        if (addToast) addToast(`Successfully registered ${newApp.displayName} using getProjectManagement().`);
        // Reset form
        setNewApp({
          platform: 'Web',
          displayName: '',
          packageName: '',
          sha1: '',
          sha256: ''
        });
        fetchProjectDetails(); // reload list
      } else {
        if (addToast) addToast(`Registration failed: ${data.error}`);
      }
    } catch (err: any) {
      if (addToast) addToast(`Network failure: ${err.message}`);
    } finally {
      setRegistering(false);
    }
  };

  const handleCopyConfig = () => {
    if (!clientConfig) return;
    const codeString = `import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "${clientConfig.apiKey || 'AIzaSyCi2XNgxJqVc8YUoj4A0U9knUEGjf1P-jU'}",
  authDomain: "${clientConfig.authDomain || 'gen-lang-client-0823405736.firebaseapp.com'}",
  databaseURL: "${clientConfig.databaseURL || 'https://gen-lang-client-0823405736-default-rtdb.firebaseio.com'}",
  projectId: "${clientConfig.projectId || 'gen-lang-client-0823405736'}",
  storageBucket: "${clientConfig.storageBucket || 'gen-lang-client-0823405736.firebasestorage.app'}",
  messagingSenderId: "${clientConfig.messagingSenderId || '108288465189'}",
  appId: "${clientConfig.appId || '1:108288465189:web:741427c5f21ecf18f762cc'}"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);`;

    navigator.clipboard.writeText(codeString);
    setIsCopied(true);
    if (addToast) addToast("Firebase Client JS SDK configuration copied to clipboard.");
    setTimeout(() => setIsCopied(false), 3000);
  };

  return (
    <div className="space-y-6" id="firebase-console-root">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-gradient-to-l from-indigo-500/5 to-transparent pointer-events-none" />
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-violet-500/10 border border-violet-500/30 text-violet-400 text-[10px] font-black uppercase tracking-[0.2em] rounded-full">Sovereign Cloud</span>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">• Project Management Portal</span>
          </div>
          <h1 className="text-3xl font-black text-white italic uppercase tracking-tighter flex items-center gap-3">
            <Cloud className="text-violet-400" /> Sovereign Cloud Console
          </h1>
          <p className="text-slate-400 text-sm max-w-xl">
            Register client application credentials, review active SHA certificates, monitor active databases, and sync server-side configurations powered by the <code className="text-violet-400 font-mono text-xs">firebase-admin.project-management</code> API.
          </p>
        </div>
        <div className="flex bg-slate-950 border border-slate-800 rounded-2xl p-1 shrink-0">
          <button 
            onClick={() => setActiveSubTab('CONSOLE')}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${activeSubTab === 'CONSOLE' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Console
          </button>
          <button 
            onClick={() => setActiveSubTab('SDK_SETUP')}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${activeSubTab === 'SDK_SETUP' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            SDK Setup
          </button>
          <button 
            onClick={() => setActiveSubTab('API_SPEC')}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${activeSubTab === 'API_SPEC' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            API Specifications
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loading ? (
        <div className="bg-slate-900 border border-slate-800 p-16 rounded-3xl text-center text-slate-500 font-bold uppercase tracking-widest space-y-3">
          <RefreshCw size={24} className="animate-spin mx-auto text-indigo-500" />
          <p className="text-xs">Connecting to Google Cloud Project...</p>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {activeSubTab === 'CONSOLE' && (
            <motion.div 
              key="console"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              
              {/* Left 2 Columns: Client node registry */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Active Firebase project stats */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-1">
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Active Google Cloud Project</p>
                    <p className="text-sm font-bold text-white font-mono break-all">{projectId}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Total Client Applications</p>
                    <p className="text-sm font-bold text-indigo-400">{apps.total} Client App Nodes</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Linked hosting CDN</p>
                    <p className="text-sm font-bold text-emerald-400 font-mono">gen-lang-client-0823405736</p>
                  </div>
                </div>

                {/* Android / iOS / Web App registry list */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/60 flex justify-between items-center">
                    <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                      <Cpu size={14} className="text-violet-400" /> App Console Nodes ({apps.total})
                    </h3>
                    <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest bg-slate-950 px-2 py-0.5 border border-slate-800 rounded">Project-Management SDK</span>
                  </div>

                  <div className="p-6 space-y-6">
                    {/* Web Apps Section */}
                    {apps.web.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                          <Code size={12} className="text-blue-400" /> Web Platforms ({apps.web.length})
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {apps.web.map((app, idx) => (
                            <div key={idx} className="bg-slate-950 p-4 rounded-xl border border-slate-800 relative overflow-hidden">
                              <span className="absolute top-4 right-4 text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded">WEB</span>
                              <div className="space-y-1">
                                <h5 className="text-xs font-black text-slate-200 uppercase truncate pr-8">{app.displayName}</h5>
                                <p className="font-mono text-[9px] text-slate-500 font-semibold truncate select-all">{app.appId}</p>
                                <p className="text-[10px] text-slate-400 font-semibold italic mt-1">Hosting domain: {app.projectId}.firebaseapp.com</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Android Apps Section */}
                    {apps.android.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                          <Smartphone size={12} className="text-emerald-400" /> Android Platforms ({apps.android.length})
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {apps.android.map((app, idx) => (
                            <div key={idx} className="bg-slate-950 p-4 rounded-xl border border-slate-800 relative overflow-hidden space-y-3">
                              <span className="absolute top-4 right-4 text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">ANDROID</span>
                              <div className="space-y-1">
                                <h5 className="text-xs font-black text-slate-200 uppercase truncate pr-16">{app.displayName}</h5>
                                <p className="font-mono text-[9px] text-slate-500 font-semibold truncate select-all">{app.appId}</p>
                                <p className="text-[10px] font-bold text-slate-400 font-mono truncate">pkg: {app.packageName}</p>
                              </div>
                              {app.shaCertificates && app.shaCertificates.length > 0 && (
                                <div className="space-y-1 pt-2 border-t border-slate-900">
                                  <p className="text-[8px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1"><Key size={8} /> SHA Certificates ({app.shaCertificates.length})</p>
                                  <div className="space-y-1">
                                    {app.shaCertificates.map((cert, cIdx) => (
                                      <div key={cIdx} className="flex justify-between items-center bg-slate-900 px-2 py-1 rounded border border-slate-800/60 font-mono text-[8px] font-bold text-slate-400">
                                        <span className="text-indigo-400">{cert.certType}</span>
                                        <span className="truncate max-w-[180px] text-[8px]" title={cert.shaHash}>{cert.shaHash}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* iOS Apps Section */}
                    {apps.ios.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                          <Smartphone size={12} className="text-indigo-400" /> iOS Platforms ({apps.ios.length})
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {apps.ios.map((app, idx) => (
                            <div key={idx} className="bg-slate-950 p-4 rounded-xl border border-slate-800 relative overflow-hidden">
                              <span className="absolute top-4 right-4 text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded">IOS</span>
                              <div className="space-y-1">
                                <h5 className="text-xs font-black text-slate-200 uppercase truncate pr-12">{app.displayName}</h5>
                                <p className="font-mono text-[9px] text-slate-500 font-semibold truncate select-all">{app.appId}</p>
                                <p className="text-[10px] font-bold text-slate-400 font-mono truncate">bundle: {app.packageName}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right 1 Column: Register app form */}
              <div className="space-y-6">
                
                {/* App Registration Form */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                      <Plus className="text-indigo-400" /> Register Client App
                    </h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Invokes admin.projectManagement()</p>
                  </div>

                  <form onSubmit={handleRegisterApp} className="space-y-4 pt-2">
                    
                    {/* Platform Selector */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Target platform</label>
                      <div className="grid grid-cols-3 gap-2">
                        {['Web', 'Android', 'iOS'].map(plat => (
                          <button
                            type="button"
                            key={plat}
                            onClick={() => setNewApp({ ...newApp, platform: plat as any })}
                            className={`py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer border ${newApp.platform === plat ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400 font-black' : 'bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300'}`}
                          >
                            {plat}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* App nickname */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">App Display Name (Nickname)</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. ai-studio-applet-webapp"
                        value={newApp.displayName}
                        onChange={(e) => setNewApp({ ...newApp, displayName: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs font-semibold rounded-xl px-3.5 py-2 focus:outline-none transition-all placeholder:text-slate-700"
                      />
                    </div>

                    {/* Package Name / Bundle ID (Android/iOS only) */}
                    {newApp.platform !== 'Web' && (
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">
                          {newApp.platform === 'Android' ? 'Android Package Name' : 'iOS Bundle ID'}
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. com.sovereign.trust.app"
                          value={newApp.packageName}
                          onChange={(e) => setNewApp({ ...newApp, packageName: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs font-mono font-semibold rounded-xl px-3.5 py-2 focus:outline-none transition-all placeholder:text-slate-700"
                        />
                      </div>
                    )}

                    {/* SHA Certificates (Android only) */}
                    {newApp.platform === 'Android' && (
                      <div className="space-y-2 pt-2 border-t border-slate-800/60">
                        <div className="space-y-1">
                          <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">SHA-1 Certificate hash (Optional)</label>
                          <input
                            type="text"
                            placeholder="e.g. 5E:96:A2:C8:D2:C1:F8..."
                            value={newApp.sha1}
                            onChange={(e) => setNewApp({ ...newApp, sha1: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-[10px] font-mono rounded-xl px-3.5 py-2 focus:outline-none transition-all placeholder:text-slate-700"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">SHA-256 Certificate hash (Optional)</label>
                          <input
                            type="text"
                            placeholder="e.g. A1:B2:C3:D4:E5:F6..."
                            value={newApp.sha256}
                            onChange={(e) => setNewApp({ ...newApp, sha256: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-[10px] font-mono rounded-xl px-3.5 py-2 focus:outline-none transition-all placeholder:text-slate-700"
                          />
                        </div>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={registering}
                      className="w-full py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl border border-indigo-500 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/10"
                    >
                      {registering ? (
                        <>
                          <RefreshCw size={12} className="animate-spin" /> Provisioning Credentials...
                        </>
                      ) : (
                        <>
                          <Server size={12} /> Register Node App
                        </>
                      )}
                    </button>
                  </form>
                </div>

                {/* Cloud Database Monitor */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                  <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                    <Database className="text-emerald-400" /> Database Status
                  </h3>
                  <div className="space-y-3.5 text-[11px] pt-2">
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-bold uppercase">Firestore ID</span>
                      <span className="text-slate-200 font-mono font-bold">default_trust_db</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-bold uppercase">Security rules</span>
                      <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[9px] font-bold uppercase tracking-wider rounded border border-emerald-500/20">DEPLOYED (v2.0)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-bold uppercase">Region</span>
                      <span className="text-slate-200 font-bold uppercase">us-central1 (Iowa)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-bold uppercase">RTDB endpoint</span>
                      <span className="text-indigo-400 font-mono font-bold text-[10px] truncate max-w-[140px]">gen-lang-client-08234...</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeSubTab === 'SDK_SETUP' && (
            <motion.div 
              key="sdk_setup"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              {/* Left 2 Columns: Client Initializer SDK Code */}
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/60 flex justify-between items-center">
                    <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                      <Code size={14} className="text-indigo-400" /> Client Javascript SDK Setup
                    </h3>
                    <button
                      onClick={handleCopyConfig}
                      className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[10px] font-black uppercase tracking-wider rounded-lg flex items-center gap-1.5 border border-slate-700 transition-all cursor-pointer"
                    >
                      {isCopied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                      {isCopied ? "Copied" : "Copy Configuration"}
                    </button>
                  </div>
                  
                  {/* Code block */}
                  <div className="p-6 bg-slate-950 font-mono text-xs text-indigo-300 overflow-x-auto select-all leading-relaxed max-h-[450px]">
                    <pre>{`// Sovereign Trust OS: Client SDK Initializer
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "${clientConfig?.apiKey || 'AIzaSyCi2XNgxJqVc8YUoj4A0U9knUEGjf1P-jU'}",
  authDomain: "${clientConfig?.authDomain || 'gen-lang-client-0823405736.firebaseapp.com'}",
  databaseURL: "${clientConfig?.databaseURL || 'https://gen-lang-client-0823405736-default-rtdb.firebaseio.com'}",
  projectId: "${clientConfig?.projectId || 'gen-lang-client-0823405736'}",
  storageBucket: "${clientConfig?.storageBucket || 'gen-lang-client-0823405736.firebasestorage.app'}",
  messagingSenderId: "${clientConfig?.messagingSenderId || '108288465189'}",
  appId: "${clientConfig?.appId || '1:108288465189:web:741427c5f21ecf18f762cc'}"
};

// Initialize Firebase client context
const app = initializeApp(firebaseConfig);

// Export active database handles for secure queries
export const db = getFirestore(app);
export const auth = getAuth(app);`}</pre>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-3">
                  <div className="flex items-center gap-2">
                    <BookOpen size={16} className="text-indigo-400" />
                    <h4 className="text-xs font-black text-white uppercase tracking-widest">Bootstrap Instructions</h4>
                  </div>
                  <ul className="text-slate-400 text-xs space-y-2.5 list-decimal list-inside pl-1 leading-relaxed">
                    <li>Run <code className="text-indigo-400 font-mono bg-black px-1 py-0.5 rounded">npm install firebase</code> in your client directory.</li>
                    <li>Save the configuration file above inside <code className="text-indigo-400 font-mono bg-black px-1 py-0.5 rounded">src/lib/firebase.ts</code>.</li>
                    <li>Import <code className="text-indigo-400 font-mono bg-black px-1 py-0.5 rounded">db</code> and <code className="text-indigo-400 font-mono bg-black px-1 py-0.5 rounded">auth</code> within your functional views to initiate zero-trust secure data synchronization.</li>
                  </ul>
                </div>
              </div>

              {/* Right 1 Column: Useful links and package info */}
              <div className="space-y-6">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
                  <h4 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                    <Server size={14} className="text-emerald-400" /> Server NPM Packages
                  </h4>
                  <div className="space-y-3 font-mono text-[11px]">
                    <div className="flex justify-between items-center border-b border-slate-800/60 pb-2">
                      <span className="text-slate-400">firebase-admin</span>
                      <span className="text-white font-bold bg-slate-950 px-2 py-0.5 border border-slate-800 rounded">v12.0.0</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-slate-800/60 pb-2">
                      <span className="text-slate-400">@google/genai</span>
                      <span className="text-white font-bold bg-slate-950 px-2 py-0.5 border border-slate-800 rounded">v0.1.1</span>
                    </div>
                    <div className="flex justify-between items-center pb-1">
                      <span className="text-slate-400">express</span>
                      <span className="text-white font-bold bg-slate-950 px-2 py-0.5 border border-slate-800 rounded">v4.19.2</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
                  <h4 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                    <Sliders size={14} className="text-indigo-400" /> Platform Security Rules
                  </h4>
                  <div className="space-y-2 text-xs leading-relaxed text-slate-400">
                    <p>Security rules are configured and compiled automatically inside the deployment pipeline using our automated ruleset compiling system. Secure database structures are enforced by the platform.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeSubTab === 'API_SPEC' && (
            <motion.div 
              key="api_spec"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 lg:p-8 space-y-6"
            >
              <div className="space-y-2 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2 text-violet-400 font-bold text-xs">
                  <Award size={14} />
                  <span>firebase-admin.project-management reference specs</span>
                </div>
                <h3 className="text-xl font-black text-white uppercase italic tracking-tight">Project Management API</h3>
                <p className="text-slate-400 text-sm">
                  Official specifications used by the Sovereign Trust OS server to manage multi-tenant Firebase web, iOS, and Android applications programmatically.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="text-xs font-black text-white uppercase tracking-widest border-b border-slate-800 pb-2 flex items-center gap-2">
                    <Terminal size={14} className="text-indigo-400" /> Critical SDK Functions
                  </h4>
                  <div className="space-y-4 text-xs">
                    <div className="space-y-1 bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <p className="font-mono text-indigo-400 font-bold">getProjectManagement(app)</p>
                      <p className="text-slate-400 leading-relaxed pt-1">Gets the ProjectManagement service for the default app or a given app. It can be called with no arguments to access the default app's ProjectManagement service, or as getProjectManagement(app) to access the ProjectManagement service associated with a specific app.</p>
                    </div>
                    <div className="space-y-1 bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <p className="font-mono text-indigo-400 font-bold">ProjectManagement.listAndroidApps()</p>
                      <p className="text-slate-400 leading-relaxed pt-1">Retrieves a list of all existing Android apps associated with this project as instances of AndroidApp.</p>
                    </div>
                    <div className="space-y-1 bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <p className="font-mono text-indigo-400 font-bold">ProjectManagement.createAndroidApp(pkg, name)</p>
                      <p className="text-slate-400 leading-relaxed pt-1">Dynamically registers a new Android app in the active Firebase project with the specified package name and display nickname.</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs font-black text-white uppercase tracking-widest border-b border-slate-800 pb-2 flex items-center gap-2">
                    <Cpu size={14} className="text-violet-400" /> Platform SDK Classes
                  </h4>
                  <div className="space-y-4 text-xs">
                    <div className="space-y-1 bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <p className="font-mono text-violet-400 font-bold">AndroidApp</p>
                      <p className="text-slate-400 leading-relaxed pt-1">A reference to a Firebase Android app. Do not call this constructor directly. Instead, use ProjectManagement.androidApp() or getProjectManagement().androidApp().</p>
                    </div>
                    <div className="space-y-1 bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <p className="font-mono text-violet-400 font-bold">IosApp</p>
                      <p className="text-slate-400 leading-relaxed pt-1">A reference to a Firebase iOS app. Do not call this constructor directly. Instead, use ProjectManagement.iosApp() or getProjectManagement().iosApp().</p>
                    </div>
                    <div className="space-y-1 bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <p className="font-mono text-violet-400 font-bold">ShaCertificate</p>
                      <p className="text-slate-400 leading-relaxed pt-1">A SHA-1 or SHA-256 certificate associated with an AndroidApp. Use ProjectManagement.shaCertificate(hash) to create a certificate object to assign to the application.</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
