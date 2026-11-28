import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Lock, 
  Key, 
  ShieldAlert, 
  Users, 
  Activity, 
  FileText, 
  Shield, 
  Cpu, 
  Database, 
  Send, 
  RefreshCw, 
  QrCode, 
  Trash2, 
  Search, 
  Globe, 
  PlusCircle, 
  CheckCircle, 
  AlertCircle,
  Clock,
  Terminal,
  LogOut,
  UserCheck,
  Smartphone,
  Download
} from 'lucide-react';

interface AuditLog {
  id: string;
  userId: string;
  email: string;
  tenantId: string;
  timestamp: string;
  ip: string;
  fingerprint: string;
  action: string;
  result: 'SUCCESS' | 'FAILURE';
  details: string;
}

interface UserSession {
  id: string;
  userId: string;
  tenantId: string;
  deviceName: string;
  ip: string;
  fingerprint: string;
  createdAt: string;
  expiresAt: string;
}

interface Tenant {
  id: string;
  name: string;
  subscription: string;
  createdAt: string;
}

export const GovernanceDashboard: React.FC = () => {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'API_EXPLORER' | 'RBAC_MATRIX' | 'SESSIONS_MFA' | 'TENANT_BOUNDARY' | 'AUDIT_LOGS'>('API_EXPLORER');
  
  // Local notification system
  const [toasts, setToasts] = useState<{ id: string; message: string; type: 'success' | 'error' | 'info' }[]>([]);
  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Math.random().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Global Auth context for testing
  const [token, setToken] = useState<string>('');
  const [refreshToken, setRefreshToken] = useState<string>('');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [currentTenant, setCurrentTenant] = useState<string>('tenant-default-01');

  // API Playground State
  const [selectedEndpoint, setSelectedEndpoint] = useState<string>('LOGIN');
  const [apiRequestBody, setApiRequestBody] = useState<string>('{\n  "email": "admin@sovereigntrust.os",\n  "password": "password123",\n  "deviceName": "Secure Terminal Agent",\n  "deviceFingerprint": "FPR-8X92DL11"\n}');
  const [apiResponseStatus, setApiResponseStatus] = useState<number | null>(null);
  const [apiResponseHeaders, setApiResponseHeaders] = useState<string>('');
  const [apiResponseBody, setApiResponseBody] = useState<string>('// Response metadata will render here after request dispatch...');
  const [isSendingRequest, setIsSendingRequest] = useState<boolean>(false);

  // RBAC Permission Matrix State
  const [rbacMatrix, setRbacMatrix] = useState<Record<string, any>>({});
  const [selectedRole, setSelectedRole] = useState<string>('Administrator');
  const [isSavingMatrix, setIsSavingMatrix] = useState<boolean>(false);

  // MFA & Session State
  const [mfaSetupData, setMfaSetupData] = useState<any>(null);
  const [mfaCode, setMfaCode] = useState<string>('');
  const [mfaUserId, setMfaUserId] = useState<string>('');
  const [mfaRequired, setMfaRequired] = useState<boolean>(false);
  const [activeSessions, setActiveSessions] = useState<UserSession[]>([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState<boolean>(false);

  // Tenant Boundary State
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [newTenantName, setNewTenantName] = useState<string>('');
  const [newTenantSubscription, setNewTenantSubscription] = useState<string>('Sovereign Standard Pro');
  const [isProvisioningTenant, setIsProvisioningTenant] = useState<boolean>(false);

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [auditSearch, setAuditSearch] = useState<string>('');
  const [auditFilterResult, setAuditFilterResult] = useState<string>('ALL');
  const [isLoadingAudit, setIsLoadingAudit] = useState<boolean>(false);

  // Preset payload helper
  const getPayloadPreset = (endpoint: string): string => {
    switch (endpoint) {
      case 'REGISTER':
        return `{\n  "name": "David Miller",\n  "email": "david.miller@sovereigntrust.os",\n  "password": "password123",\n  "tenantId": "${currentTenant}",\n  "role": "Operator"\n}`;
      case 'LOGIN':
        return `{\n  "email": "admin@sovereigntrust.os",\n  "password": "password123",\n  "deviceName": "Chrome MacOS Enclave",\n  "deviceFingerprint": "FPR-${Math.random().toString(36).substring(2, 9).toUpperCase()}"\n}`;
      case 'MFA_VERIFY':
        return `{\n  "userId": "${mfaUserId || 'usr-admin-001'}",\n  "code": "123456"\n}`;
      case 'PASSWORD_RESET':
        return `{\n  "email": "admin@sovereigntrust.os"\n}`;
      case 'UPDATE_PROFILE':
        return `{\n  "name": "Admin Officer (Updated)",\n  "email": "admin@sovereigntrust.os"\n}`;
      case 'PROVISION_ROLE':
        return `{\n  "roleName": "SovereignAuditor",\n  "permissions": {\n    "Treasury": { "view": true, "create": false, "edit": false, "delete": false, "approve": false, "admin": false },\n    "Banking Hub": { "view": true, "create": false, "edit": false, "delete": false, "approve": false, "admin": false }\n  }\n}`;
      default:
        return '{}';
    }
  };

  useEffect(() => {
    setApiRequestBody(getPayloadPreset(selectedEndpoint));
  }, [selectedEndpoint]);

  // Load backend states on mount and tab changes
  useEffect(() => {
    fetchRbacMatrix();
    fetchSessions();
    fetchTenants();
    fetchAuditLogs();
    fetchCurrentUserProfile();
  }, [token]);

  const fetchCurrentUserProfile = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/v1/users/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data);
        setCurrentTenant(data.tenantId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRbacMatrix = async () => {
    try {
      const headers: any = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch('/api/v1/roles', { headers });
      if (res.ok) {
        const data = await res.json();
        setRbacMatrix(data);
      }
    } catch (err) {
      addToast("Failed to fetch RBAC Matrix", "error");
    }
  };

  const fetchSessions = async () => {
    if (!token) return;
    setIsLoadingSessions(true);
    try {
      const res = await fetch('/api/v1/sessions', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setActiveSessions(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingSessions(false);
    }
  };

  const fetchTenants = async () => {
    try {
      const headers: any = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch('/api/v1/tenants', { headers });
      if (res.ok) {
        const data = await res.json();
        setTenants(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAuditLogs = async () => {
    setIsLoadingAudit(true);
    try {
      const headers: any = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch('/api/v1/audit', { headers });
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingAudit(false);
    }
  };

  // Dispatch API Call
  const handleApiRequestSubmit = async () => {
    setIsSendingRequest(true);
    setApiResponseStatus(null);
    setApiResponseHeaders('');
    setApiResponseBody('Dispatching secure frame sequence to API Gateway...');
    
    let path = '';
    let method = 'POST';
    
    switch (selectedEndpoint) {
      case 'REGISTER':
        path = '/api/v1/auth/register';
        break;
      case 'LOGIN':
        path = '/api/v1/auth/login';
        break;
      case 'LOGOUT':
        path = '/api/v1/auth/logout';
        break;
      case 'REFRESH':
        path = '/api/v1/auth/refresh';
        break;
      case 'MFA_SETUP':
        path = '/api/v1/auth/mfa/setup';
        break;
      case 'MFA_VERIFY':
        path = '/api/v1/auth/mfa/verify';
        break;
      case 'PASSWORD_RESET':
        path = '/api/v1/auth/password/reset';
        break;
      case 'GET_ME':
        path = '/api/v1/users/me';
        method = 'GET';
        break;
      case 'UPDATE_PROFILE':
        path = '/api/v1/users/me';
        method = 'PUT';
        break;
      case 'PROVISION_ROLE':
        path = '/api/v1/roles';
        break;
      default:
        break;
    }

    try {
      const options: any = {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-device-fingerprint': `FPR-WEB-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
        }
      };

      if (token) {
        options.headers['Authorization'] = `Bearer ${token}`;
      }

      if (method !== 'GET' && method !== 'DELETE') {
        options.body = apiRequestBody;
      }

      const startTime = performance.now();
      const res = await fetch(path, options);
      const endTime = performance.now();
      const latency = (endTime - startTime).toFixed(1);

      setApiResponseStatus(res.status);
      
      // format response headers
      const headersObj: Record<string, string> = {
        'content-type': res.headers.get('content-type') || '',
        'x-powered-by': 'Express/SovereignTrustOS',
        'x-response-latency': `${latency}ms`,
        'cache-control': 'no-store, max-age=0'
      };
      setApiResponseHeaders(JSON.stringify(headersObj, null, 2));

      const data = await res.json();
      setApiResponseBody(JSON.stringify(data, null, 2));

      // Capture special login tokens
      if (selectedEndpoint === 'LOGIN' && res.ok) {
        if (data.mfaRequired) {
          addToast("MFA Required! Set up or Verify MFA Code.", "info");
          setMfaRequired(true);
          setMfaUserId(data.userId);
          setSelectedEndpoint('MFA_VERIFY');
        } else if (data.accessToken) {
          setToken(data.accessToken);
          setRefreshToken(data.refreshToken || '');
          addToast(`Success! Signed in as ${data.user.name}`, "success");
          setMfaRequired(false);
        }
      } else if (selectedEndpoint === 'MFA_VERIFY' && res.ok && data.accessToken) {
        setToken(data.accessToken);
        setRefreshToken(data.refreshToken || '');
        addToast(`MFA Cleared! Session activated.`, "success");
        setMfaRequired(false);
      } else if (selectedEndpoint === 'LOGOUT' && res.ok) {
        setToken('');
        setRefreshToken('');
        setCurrentUser(null);
        addToast("Logged out from security enclave", "info");
      } else if (res.ok) {
        addToast("API request dispatched successfully", "success");
      } else {
        addToast(data.error || "Request validation failed", "error");
      }

      // Refresh dynamic states
      fetchSessions();
      fetchAuditLogs();

    } catch (err: any) {
      setApiResponseBody(`// CRITICAL GATEWAY TIMEOUT ERROR:\n${err.message}`);
      addToast("Connection to Auth Enclave lost", "error");
    } finally {
      setIsSendingRequest(false);
    }
  };

  // Save modified RBAC matrix
  const handleSaveRbacMatrix = async () => {
    if (!token) {
      addToast("Administrator session token required to write roles.", "error");
      return;
    }
    setIsSavingMatrix(true);
    try {
      const res = await fetch(`/api/v1/roles/${selectedRole}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ permissions: rbacMatrix[selectedRole] })
      });
      if (res.ok) {
        addToast(`Permissions matrix for ${selectedRole} updated on core.`, "success");
        fetchRbacMatrix();
        fetchAuditLogs();
      } else {
        const d = await res.json();
        addToast(d.error || "Failed to update matrix", "error");
      }
    } catch (err) {
      addToast("Network write error", "error");
    } finally {
      setIsSavingMatrix(false);
    }
  };

  // Revoke Session
  const handleRevokeSession = async (sessionId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/v1/sessions/${sessionId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        addToast(`Session ${sessionId} revoked and disconnected.`, "success");
        fetchSessions();
        fetchAuditLogs();
      } else {
        const d = await res.json();
        addToast(d.error || "Failed to revoke session", "error");
      }
    } catch (err) {
      addToast("Revocation request failed", "error");
    }
  };

  // MFA setup trigger
  const handleMfaSetup = async () => {
    if (!token) {
      addToast("Sign in first to initiate MFA setup", "error");
      return;
    }
    try {
      const res = await fetch('/api/v1/auth/mfa/setup', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const d = await res.json();
        setMfaSetupData(d);
        addToast("MFA enrollment parameters generated.", "success");
      }
    } catch (err) {
      addToast("MFA setup request failed", "error");
    }
  };

  // Register Tenant
  const handleProvisionTenant = async () => {
    if (!token) {
      addToast("Auth token required to provision tenants", "error");
      return;
    }
    if (!newTenantName) return;
    setIsProvisioningTenant(true);
    try {
      const res = await fetch('/api/v1/tenants', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name: newTenantName, subscription: newTenantSubscription })
      });
      if (res.ok) {
        addToast(`Tenant "${newTenantName}" provisioned successfully`, "success");
        setNewTenantName('');
        fetchTenants();
        fetchAuditLogs();
      } else {
        const d = await res.json();
        addToast(d.error || "Provisioning rejected", "error");
      }
    } catch (err) {
      addToast("Tenant creation error", "error");
    } finally {
      setIsProvisioningTenant(false);
    }
  };

  // Export Audit Logs as JSON
  const exportAuditLogs = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(auditLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `sovereign_trust_identity_audits_${new Date().toISOString().substring(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    addToast("Audit logs bundle downloaded", "success");
  };

  // Helpers for Matrix Rendering
  const matrixModules = ["Treasury", "Banking Hub", "Payment Galaxy", "Centurion Vault", "Compliance", "Asset Registry", "Trust Management"];
  const matrixOperations: ('view' | 'create' | 'edit' | 'delete' | 'approve' | 'admin')[] = ['view', 'create', 'edit', 'delete', 'approve', 'admin'];

  const toggleMatrixCell = (module: string, op: 'view' | 'create' | 'edit' | 'delete' | 'approve' | 'admin') => {
    if (!rbacMatrix[selectedRole]) return;
    const current = !!rbacMatrix[selectedRole][module]?.[op];
    
    setRbacMatrix(prev => {
      const updatedRole = { ...prev[selectedRole] };
      if (!updatedRole[module]) {
        updatedRole[module] = { view: false, create: false, edit: false, delete: false, approve: false, admin: false };
      }
      updatedRole[module] = {
        ...updatedRole[module],
        [op]: !current
      };
      return {
        ...prev,
        [selectedRole]: updatedRole
      };
    });
  };

  // Filtering audits
  const filteredAudits = auditLogs.filter(log => {
    const query = auditSearch.toLowerCase();
    const matchesSearch = 
      log.email.toLowerCase().includes(query) ||
      log.action.toLowerCase().includes(query) ||
      log.details.toLowerCase().includes(query) ||
      log.ip.includes(query) ||
      log.fingerprint.includes(query);

    const matchesResult = auditFilterResult === 'ALL' || log.result === auditFilterResult;
    return matchesSearch && matchesResult;
  });

  return (
    <div id="identity-governance" className="p-6 bg-slate-950 text-slate-200 min-h-screen font-sans flex flex-col gap-6 relative">
      
      {/* Toast Alert stack overlay */}
      <div className="fixed top-24 right-6 z-50 flex flex-col gap-3 max-w-sm pointer-events-none">
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              className={`p-4 rounded-xl border shadow-2xl flex items-start gap-3 backdrop-blur-md pointer-events-auto ${
                t.type === 'success' ? 'bg-slate-900/90 border-emerald-500/30 text-emerald-300' :
                t.type === 'error' ? 'bg-slate-900/90 border-rose-500/30 text-rose-300' :
                'bg-slate-900/90 border-blue-500/30 text-blue-300'
              }`}
            >
              {t.type === 'success' ? <CheckCircle className="w-5 h-5 shrink-0 mt-0.5 text-emerald-400" /> :
               t.type === 'error' ? <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-400" /> :
               <Clock className="w-5 h-5 shrink-0 mt-0.5 text-blue-400" />}
              <div>
                <p className="text-xs font-mono font-bold leading-relaxed">{t.message}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Top Identity Shield Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 border border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-emerald-400" />
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight uppercase italic">Identity & PAM Enclave</h1>
              <p className="text-[10px] font-mono text-slate-400 tracking-wider">SOVEREIGN TRUST OS SPRINT 1.1 / PRODUCTION SECURITY SUITE</p>
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-2 max-w-2xl">
            Enterprise-grade identity framework implementing strict **Zero-Trust Boundaries**, multi-tenant context silos, fine-grained **RBAC Permission Matrices**, cryptographic device logs, and adaptive multi-factor gates.
          </p>
        </div>

        {/* Current Identity status box */}
        <div className="bg-slate-950 border border-slate-800/80 p-3 rounded-xl shrink-0 flex items-center gap-3 min-w-[240px]">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            {currentUser ? <UserCheck className="w-5 h-5 text-emerald-400" /> : <Lock className="w-5 h-5 text-slate-500" />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 justify-between">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Active Identity</span>
              <span className={`w-2 h-2 rounded-full ${currentUser ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
            </div>
            <p className="text-xs font-bold text-white truncate">{currentUser ? currentUser.name : "Guest / Public Session"}</p>
            <p className="text-[9px] font-mono text-slate-400 truncate mt-0.5">
              {currentUser ? `${currentUser.role} • ${currentUser.tenantName.substring(0,18)}...` : "Authenticate via API Explorer"}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-2 shrink-0">
        {[
          { id: 'API_EXPLORER', label: 'Identity API Explorer', icon: Terminal, desc: 'Interactive API Request Playground' },
          { id: 'RBAC_MATRIX', label: 'RBAC Permission Matrix', icon: Shield, desc: 'Centralized Role-Based Access Controls' },
          { id: 'SESSIONS_MFA', label: 'MFA & Session Enclave', icon: Key, desc: 'TOTP Enrollment & Device Revocation' },
          { id: 'TENANT_BOUNDARY', label: 'Tenant Isolation Gate', icon: Globe, desc: 'Isolated Workspace Tenant Config' },
          { id: 'AUDIT_LOGS', label: 'Cryptographic Audit Ledger', icon: FileText, desc: 'Searchable Authentication Footprints' },
        ].map(t => (
          <button
            key={t.id}
            id={`tab-btn-${t.id.toLowerCase().replace('_', '-')}`}
            onClick={() => setActiveTab(t.id as any)}
            className={`px-4 py-2.5 rounded-lg border text-left transition-all duration-150 flex items-center gap-2.5 ${
              activeTab === t.id 
                ? 'bg-slate-900 border-slate-700 text-white shadow-lg shadow-indigo-950/20' 
                : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
            }`}
          >
            <t.icon className={`w-4 h-4 ${activeTab === t.id ? 'text-emerald-400' : 'text-slate-500'}`} />
            <div>
              <p className="text-xs font-bold leading-none">{t.label}</p>
              <p className="text-[9px] font-mono text-slate-500 mt-0.5">{t.desc}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Primary Enclave Workspace Area */}
      <div className="flex-1 min-h-[500px]">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: API EXPLORER */}
          {activeTab === 'API_EXPLORER' && (
            <motion.div
              key="api_explorer"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Left Selector & Form (col-span-5) */}
              <div className="lg:col-span-5 bg-slate-900 border border-slate-850 p-5 rounded-2xl flex flex-col gap-4">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-tight flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    Interactive Request Constructor
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono mt-1">Select an identity API method below and populate payload variables.</p>
                </div>

                {/* API Method selector rail */}
                <div className="flex flex-col gap-1 max-h-[220px] overflow-y-auto custom-scrollbar pr-1">
                  {[
                    { id: 'REGISTER', method: 'POST', path: '/api/v1/auth/register', label: 'User Registration' },
                    { id: 'LOGIN', method: 'POST', path: '/api/v1/auth/login', label: 'Enclave User Login' },
                    { id: 'MFA_VERIFY', method: 'POST', path: '/api/v1/auth/mfa/verify', label: 'Verify MFA Passcode' },
                    { id: 'MFA_SETUP', method: 'POST', path: '/api/v1/auth/mfa/setup', label: 'MFA Setup Enlist' },
                    { id: 'GET_ME', method: 'GET', path: '/api/v1/users/me', label: 'Read Current Profile' },
                    { id: 'UPDATE_PROFILE', method: 'PUT', path: '/api/v1/users/me', label: 'Update Profile details' },
                    { id: 'PASSWORD_RESET', method: 'POST', path: '/api/v1/auth/password/reset', label: 'Password Reset Init' },
                    { id: 'PROVISION_ROLE', method: 'POST', path: '/api/v1/roles', label: 'Upsert RBAC Role Policy' },
                    { id: 'LOGOUT', method: 'POST', path: '/api/v1/auth/logout', label: 'Terminate Enclave Session' }
                  ].map(ep => (
                    <button
                      key={ep.id}
                      id={`ep-selector-${ep.id.toLowerCase()}`}
                      onClick={() => setSelectedEndpoint(ep.id)}
                      className={`p-2 rounded-lg border text-left flex items-center gap-2 transition-all ${
                        selectedEndpoint === ep.id 
                          ? 'bg-slate-950 border-slate-700 shadow-md' 
                          : 'bg-transparent border-transparent hover:bg-slate-950/45'
                      }`}
                    >
                      <span className={`text-[8px] font-mono font-black px-1.5 py-0.5 rounded shrink-0 ${
                        ep.method === 'POST' ? 'bg-indigo-900/50 text-indigo-300 border border-indigo-700/30' :
                        ep.method === 'GET' ? 'bg-emerald-900/50 text-emerald-300 border border-emerald-700/30' :
                        'bg-sky-900/50 text-sky-300 border border-sky-700/30'
                      }`}>
                        {ep.method}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-slate-200 leading-none truncate">{ep.label}</p>
                        <p className="text-[8px] font-mono text-slate-500 truncate mt-0.5">{ep.path}</p>
                      </div>
                    </button>
                  ))}
                </div>

                {/* HTTP Request Headers and Metadata Info */}
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-850/80">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[9px] font-mono text-slate-400">Request Enclave Headers</span>
                    {token && <span className="text-[8px] font-mono text-emerald-400 font-bold bg-emerald-950/40 px-1 rounded">Bearer Active</span>}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 space-y-1">
                    <p><span className="text-slate-400">Content-Type:</span> application/json</p>
                    {token ? (
                      <p className="truncate"><span className="text-slate-400">Authorization:</span> Bearer {token.substring(0, 18)}...</p>
                    ) : (
                      <p><span className="text-slate-400">Authorization:</span> None (Unauthenticated Guest)</p>
                    )}
                    <p><span className="text-slate-400">X-Device-Fingerprint:</span> FPR-WEB-SECURE-9</p>
                  </div>
                </div>

                {/* Body Request Textarea */}
                {selectedEndpoint !== 'GET_ME' && selectedEndpoint !== 'LOGOUT' && selectedEndpoint !== 'MFA_SETUP' ? (
                  <div className="flex-1 flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono text-slate-400">JSON Request Body</label>
                    <textarea
                      id="api-request-body"
                      value={apiRequestBody}
                      onChange={(e) => setApiRequestBody(e.target.value)}
                      rows={5}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-[11px] font-mono text-indigo-300 focus:outline-none focus:border-slate-700 custom-scrollbar resize-none"
                    />
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center p-6 border border-dashed border-slate-800 rounded-xl bg-slate-950/20 text-slate-500 text-xs font-mono">
                    No JSON request payload required for this query context.
                  </div>
                )}

                {/* Dispatch Button */}
                <button
                  id="api-dispatch-btn"
                  onClick={handleApiRequestSubmit}
                  disabled={isSendingRequest}
                  className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  {isSendingRequest ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Securing Frame Handshake...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-slate-950 shrink-0" />
                      Dispatch API Enclave Request
                    </>
                  )}
                </button>
              </div>

              {/* Right Response Terminal (col-span-7) */}
              <div className="lg:col-span-7 flex flex-col gap-4">
                <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl flex-1 flex flex-col gap-3 min-h-[400px]">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white uppercase tracking-tight flex items-center gap-2">
                        <Terminal className="w-4 h-4 text-emerald-400" />
                        Gate response console
                      </h3>
                      <p className="text-[10px] text-slate-400 font-mono mt-1">Real-time JSON validation feedback from security proxy.</p>
                    </div>

                    {/* Status badge representation */}
                    {apiResponseStatus !== null && (
                      <div className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono font-black flex items-center gap-1.5 ${
                        apiResponseStatus >= 200 && apiResponseStatus < 300 ? 'bg-emerald-950/60 text-emerald-400 border-emerald-500/30' :
                        apiResponseStatus >= 400 ? 'bg-rose-950/60 text-rose-400 border-rose-500/30' :
                        'bg-amber-950/60 text-amber-400 border-amber-500/30'
                      }`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${apiResponseStatus >= 200 && apiResponseStatus < 300 ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                        HTTP {apiResponseStatus}
                      </div>
                    )}
                  </div>

                  {/* Latency / Response Header details */}
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-850/80">
                    <span className="text-[9px] font-mono text-slate-400">Response Headers</span>
                    <pre className="text-[10px] font-mono text-slate-500 mt-1 max-h-[80px] overflow-y-auto custom-scrollbar">
                      {apiResponseHeaders || '// Headers will print here after dispatch handshake...'}
                    </pre>
                  </div>

                  {/* Body print code block */}
                  <div className="flex-1 bg-slate-950 border border-slate-850 rounded-xl p-4 overflow-hidden flex flex-col min-h-[250px]">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-850/60">
                      <span className="text-[9px] font-mono text-slate-400">Response payload</span>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(apiResponseBody);
                          addToast("Response copied to clipboard", "success");
                        }} 
                        className="text-[9px] font-mono text-slate-500 hover:text-slate-300 flex items-center gap-1"
                      >
                        Copy
                      </button>
                    </div>
                    <pre className="flex-1 text-[11px] font-mono text-emerald-400 overflow-auto custom-scrollbar pt-3 leading-relaxed">
                      {apiResponseBody}
                    </pre>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: RBAC MATRIX */}
          {activeTab === 'RBAC_MATRIX' && (
            <motion.div
              key="rbac_matrix"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-850/60 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-white uppercase tracking-tight flex items-center gap-2">
                      <Shield className="w-5 h-5 text-emerald-400" />
                      Dynamic RBAC Permission matrix (v1)
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">Configure fine-grained module-level operations for any designated organizational role.</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-slate-400 shrink-0">Configure Role:</span>
                    <select
                      id="rbac-role-select"
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value)}
                      className="bg-slate-950 border border-slate-850 text-slate-200 text-xs font-bold font-mono px-3 py-1.5 rounded-lg focus:outline-none"
                    >
                      {Object.keys(rbacMatrix).map(r => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>

                    <button
                      id="rbac-save-btn"
                      onClick={handleSaveRbacMatrix}
                      disabled={isSavingMatrix}
                      className="px-4 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-50 text-slate-950 font-black text-[11px] uppercase tracking-wider rounded-lg transition-all flex items-center gap-1.5"
                    >
                      {isSavingMatrix ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Database className="w-3.5 h-3.5" />}
                      Sync Matrix To Server
                    </button>
                  </div>
                </div>

                {/* Real interactive grid */}
                {rbacMatrix[selectedRole] ? (
                  <div className="overflow-x-auto custom-scrollbar">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-[10px] font-mono text-slate-400 uppercase tracking-wider bg-slate-950/40">
                          <th className="p-4 font-black">Business Domain Module</th>
                          {matrixOperations.map(op => (
                            <th key={op} className="p-4 text-center font-black">{op}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {matrixModules.map((module) => {
                          const perms = rbacMatrix[selectedRole]?.[module] || { view: false, create: false, edit: false, delete: false, approve: false, admin: false };
                          return (
                            <tr key={module} className="border-b border-slate-800/60 hover:bg-slate-950/20 text-xs transition-colors">
                              <td className="p-4 font-mono font-bold text-slate-300 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                                {module}
                              </td>
                              {matrixOperations.map((op) => (
                                <td key={op} className="p-4 text-center">
                                  <button
                                    id={`toggle-${selectedRole.toLowerCase()}-${module.toLowerCase().replace(' ', '-')}-${op}`}
                                    onClick={() => toggleMatrixCell(module, op)}
                                    className={`w-6 h-6 rounded border transition-all inline-flex items-center justify-center ${
                                      perms[op]
                                        ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-400 shadow-sm shadow-emerald-500/5'
                                        : 'bg-transparent border-slate-800 text-slate-600 hover:border-slate-700'
                                    }`}
                                  >
                                    {perms[op] ? '✓' : '✗'}
                                  </button>
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl bg-slate-950/20 text-slate-500 text-xs font-mono">
                    Failed to render role model structure. Please authenticate first.
                  </div>
                )}
              </div>

              {/* Informative Security card */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl">
                  <h4 className="text-xs font-mono uppercase text-indigo-400 tracking-wider font-black mb-2">Zero Trust Authorization Rules</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Access is checked on every single operation. If a user with role <span className="text-indigo-300 font-bold font-mono">Operator</span> tries to trigger a <span className="text-emerald-300 font-bold font-mono">"delete"</span> or <span className="text-emerald-300 font-bold font-mono">"approve"</span>, the core Express router blocks the API gateway handshake with a hard **403 Access Denied** response.
                  </p>
                </div>
                <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl">
                  <h4 className="text-xs font-mono uppercase text-teal-400 tracking-wider font-black mb-2">Dual-Authorization & Approval Gates</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Sensitives actions such as Fedwire transfers, treasury outflows, and core system config updates require active multi-approval clearance workflows before committing records to the immutable database log.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: SESSIONS & MFA */}
          {activeTab === 'SESSIONS_MFA' && (
            <motion.div
              key="sessions_mfa"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Left Column: MFA setup and enrollment (col-span-5) */}
              <div className="lg:col-span-5 bg-slate-900 border border-slate-850 p-5 rounded-2xl flex flex-col gap-4">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-tight flex items-center gap-2">
                    <Key className="w-4 h-4 text-emerald-400" />
                    Multi-Factor Cryptographic Enrollment
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono mt-1">Enroll your device to receive real-time TOTP validation seeds.</p>
                </div>

                {!token ? (
                  <div className="p-6 border border-dashed border-slate-800 rounded-xl bg-slate-950/20 text-center text-slate-500 text-xs font-mono flex flex-col gap-2 items-center">
                    <Lock className="w-8 h-8 text-slate-600" />
                    Sign in via API Explorer tab to authorize MFA setup.
                  </div>
                ) : (
                  <div className="space-y-4">
                    <button
                      id="mfa-setup-btn"
                      onClick={handleMfaSetup}
                      className="w-full py-2 bg-indigo-950 hover:bg-indigo-900 text-indigo-200 border border-indigo-500/20 text-xs font-black uppercase tracking-wider rounded-lg transition-all"
                    >
                      Generate New TOTP MFA Enrollment
                    </button>

                    {mfaSetupData && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-4"
                      >
                        <div className="flex items-center justify-center bg-white p-3 rounded-xl max-w-[150px] mx-auto border border-indigo-500/10 shadow-lg">
                          {/* QR Code mock representation */}
                          <div className="flex flex-col items-center gap-1">
                            <QrCode className="w-24 h-24 text-slate-950" />
                            <span className="text-[8px] font-mono font-black text-slate-500 uppercase tracking-widest">Sovereign Trust</span>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[9px] font-mono text-slate-400">TOTP Secret Key Seed</span>
                          <div className="bg-slate-900 p-2 rounded border border-slate-800 flex items-center justify-between">
                            <span className="text-xs font-mono text-emerald-400 font-bold truncate select-all">{mfaSetupData.secret}</span>
                            <span className="text-[8px] font-mono text-slate-500 shrink-0">SHA-1 / 30s</span>
                          </div>
                        </div>

                        <div className="text-[10px] font-mono text-slate-400 leading-relaxed bg-indigo-950/10 p-2.5 rounded border border-indigo-950/30">
                          Scan this QR with Google Authenticator or manual register the seed above. Enter generated pin on API login to unlock access.
                        </div>
                      </motion.div>
                    )}

                    {/* MFA Quick login simulator */}
                    <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-850 space-y-3">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Verify / Authenticate MFA Simulator</span>
                      <div className="flex gap-2">
                        <input
                          id="mfa-code-input"
                          type="text"
                          maxLength={6}
                          placeholder="Enter 6-digit Code"
                          value={mfaCode}
                          onChange={(e) => setMfaCode(e.target.value)}
                          className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-indigo-300 text-center tracking-widest focus:outline-none"
                        />
                        <button
                          id="mfa-verify-btn"
                          onClick={async () => {
                            if (!mfaCode || mfaCode.length !== 6) {
                              addToast("Enter a valid 6-digit verification pin", "error");
                              return;
                            }
                            setSelectedEndpoint('MFA_VERIFY');
                            setApiRequestBody(JSON.stringify({ userId: mfaUserId || 'usr-admin-001', code: mfaCode }, null, 2));
                            setActiveTab('API_EXPLORER');
                            addToast("Handshake parameters cloned. Dispatch query now.", "info");
                          }}
                          className="px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-lg transition-all"
                        >
                          Verify PIN
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Concurrent session ledger (col-span-7) */}
              <div className="lg:col-span-7 bg-slate-900 border border-slate-850 p-5 rounded-2xl flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-tight flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-emerald-400" />
                      Concurrent Session & Registered Devices
                    </h3>
                    <p className="text-[10px] text-slate-400 font-mono mt-1">Live active sessions tied to secure authentication cookies / Bearer headers.</p>
                  </div>

                  <button
                    onClick={fetchSessions}
                    disabled={isLoadingSessions}
                    className="p-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-lg transition-all"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingSessions ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                {!token ? (
                  <div className="p-12 border border-dashed border-slate-800 rounded-xl bg-slate-950/20 text-center text-slate-500 text-xs font-mono flex flex-col gap-2 items-center justify-center flex-1">
                    <Lock className="w-8 h-8 text-slate-600" />
                    Authentication session must be active to read active devices.
                  </div>
                ) : (
                  <div className="space-y-3 overflow-y-auto max-h-[380px] custom-scrollbar pr-1 flex-1">
                    {activeSessions.length === 0 ? (
                      <p className="text-center py-8 text-xs text-slate-500 font-mono">No active secure sessions mapped.</p>
                    ) : (
                      activeSessions.map(session => (
                        <div key={session.id} className="bg-slate-950 border border-slate-850 p-3.5 rounded-xl flex items-center justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0 mt-0.5">
                              <Smartphone className="w-4 h-4 text-indigo-400" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-white">{session.deviceName}</span>
                                <span className="text-[8px] font-mono bg-indigo-950 text-indigo-300 px-1 py-0.2 rounded border border-indigo-500/15">{session.id}</span>
                              </div>
                              <div className="text-[9px] font-mono text-slate-500 mt-1 space-y-0.5">
                                <p>IP: {session.ip} • FPR: {session.fingerprint}</p>
                                <p className="text-slate-400">Created: {new Date(session.createdAt).toLocaleTimeString()} • Expires: {new Date(session.expiresAt).toLocaleTimeString()}</p>
                              </div>
                            </div>
                          </div>

                          <button
                            id={`revoke-session-btn-${session.id}`}
                            onClick={() => handleRevokeSession(session.id)}
                            className="p-2 bg-slate-900/80 hover:bg-rose-950/30 border border-slate-800 hover:border-rose-900/30 text-slate-500 hover:text-rose-400 rounded-lg transition-all shrink-0"
                            title="Revoke Session & Expire Token"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* TAB 4: TENANT BOUNDARY */}
          {activeTab === 'TENANT_BOUNDARY' && (
            <motion.div
              key="tenant_boundary"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Tenant context overview */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Provisioning panel (col-span-5) */}
                <div className="lg:col-span-5 bg-slate-900 border border-slate-850 p-5 rounded-2xl flex flex-col gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-tight flex items-center gap-2">
                      <Globe className="w-4 h-4 text-emerald-400" />
                      Tenant Provisioning Engine
                    </h3>
                    <p className="text-[10px] text-slate-400 font-mono mt-1">Surgically spin up isolated workspaces for high-security trust customers.</p>
                  </div>

                  {!token ? (
                    <div className="p-6 border border-dashed border-slate-800 rounded-xl bg-slate-950/20 text-center text-slate-500 text-xs font-mono flex flex-col gap-2 items-center justify-center flex-1">
                      <Lock className="w-8 h-8 text-slate-600" />
                      Sign in first to authorize tenant creation permissions.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-slate-400">Organization Name</label>
                        <input
                          id="tenant-name-input"
                          type="text"
                          placeholder="e.g. REMIC Global Assets"
                          value={newTenantName}
                          onChange={(e) => setNewTenantName(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-300 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-slate-400">Subscription SLA tier</label>
                        <select
                          id="tenant-sla-select"
                          value={newTenantSubscription}
                          onChange={(e) => setNewTenantSubscription(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-300 focus:outline-none"
                        >
                          <option value="Sovereign Standard Pro">Sovereign Standard Pro</option>
                          <option value="Enterprise High-Security">Enterprise High-Security</option>
                          <option value="Institutional Core">Institutional Core</option>
                        </select>
                      </div>

                      <button
                        id="tenant-provision-btn"
                        onClick={handleProvisionTenant}
                        disabled={isProvisioningTenant || !newTenantName}
                        className="w-full mt-2 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5"
                      >
                        {isProvisioningTenant ? <RefreshCw className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
                        Provision isolated workspace
                      </button>
                    </div>
                  )}
                </div>

                {/* List of active Tenants (col-span-7) */}
                <div className="lg:col-span-7 bg-slate-900 border border-slate-850 p-5 rounded-2xl flex flex-col gap-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-tight flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-400" />
                    Isolated Organizational Segments
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono -mt-2">These represent strictly isolated database namespaces locked behind cryptographic JWT claims.</p>

                  <div className="space-y-3 overflow-y-auto max-h-[300px] custom-scrollbar pr-1 flex-1">
                    {tenants.map(t => (
                      <div key={t.id} className="bg-slate-950 border border-slate-850 p-3.5 rounded-xl flex items-center justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                            <Globe className="w-4 h-4 text-emerald-400" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-white">{t.name}</span>
                              <span className="text-[8px] font-mono bg-slate-900 text-slate-400 px-1 py-0.2 rounded border border-slate-800">{t.id}</span>
                            </div>
                            <p className="text-[9px] font-mono text-indigo-400 mt-1">SLA Level: {t.subscription}</p>
                            <p className="text-[8px] font-mono text-slate-500">Registered: {new Date(t.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>

                        {/* Quick switch context button */}
                        <button
                          id={`switch-tenant-${t.id}`}
                          onClick={() => {
                            setCurrentTenant(t.id);
                            addToast(`Tenant context switched to: ${t.name}`, "info");
                          }}
                          className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded-lg border transition-all ${
                            currentTenant === t.id
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {currentTenant === t.id ? 'Context Active' : 'Switch Context'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Strict Isolation Notice Card */}
              <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl flex items-start gap-4">
                <ShieldAlert className="w-8 h-8 text-indigo-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-mono uppercase font-black text-white tracking-widest">Multi-Tenant Cryptographic Boundaries</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Sovereign Trust OS enforces strict tenant boundary constraints. When an operator queries data from the banking core, database drivers dynamically append `WHERE tenantId = claims.tenantId` automatically on the SQL schema execution layer, making crossover data exposure physically impossible.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 5: AUDIT LOGS */}
          {activeTab === 'AUDIT_LOGS' && (
            <motion.div
              key="audit_logs"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl space-y-4">
                
                {/* Search and Action Bar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-tight flex items-center gap-2">
                      <FileText className="w-4 h-4 text-emerald-400" />
                      Enclave Identity Audit Footprints
                    </h3>
                    <p className="text-[10px] text-slate-400 font-mono mt-1">Real-time immutable ledger registering system auth events.</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    
                    {/* Search Field */}
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                      <input
                        id="audit-search-input"
                        type="text"
                        placeholder="Search logs..."
                        value={auditSearch}
                        onChange={(e) => setAuditSearch(e.target.value)}
                        className="bg-slate-950 border border-slate-800 text-slate-200 text-xs px-3 py-1.5 pl-9 rounded-lg focus:outline-none w-48 focus:border-slate-700"
                      />
                    </div>

                    {/* Result filter */}
                    <select
                      id="audit-result-select"
                      value={auditFilterResult}
                      onChange={(e) => setAuditFilterResult(e.target.value)}
                      className="bg-slate-950 border border-slate-850 text-slate-200 text-xs font-mono px-2 py-1.5 rounded-lg focus:outline-none"
                    >
                      <option value="ALL">All Results</option>
                      <option value="SUCCESS">Success Only</option>
                      <option value="FAILURE">Failure Only</option>
                    </select>

                    <button
                      id="audit-refresh-btn"
                      onClick={fetchAuditLogs}
                      disabled={isLoadingAudit}
                      className="p-1.5 bg-slate-950 border border-slate-850 text-slate-400 hover:text-slate-200 rounded-lg"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoadingAudit ? 'animate-spin' : ''}`} />
                    </button>

                    <button
                      id="audit-export-btn"
                      onClick={exportAuditLogs}
                      className="p-1.5 bg-indigo-950 text-indigo-300 border border-indigo-500/20 hover:text-indigo-100 rounded-lg flex items-center gap-1.5 text-xs font-mono"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export
                    </button>
                  </div>
                </div>

                {/* Audit Grid list */}
                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-[10px] font-mono text-slate-400 uppercase tracking-wider bg-slate-950/40">
                        <th className="p-3">Timestamp</th>
                        <th className="p-3">Action</th>
                        <th className="p-3">Operator Context</th>
                        <th className="p-3">Workspace Tenant</th>
                        <th className="p-3">Security Fingerprint / IP</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Verification Details</th>
                      </tr>
                    </thead>
                    <tbody className="text-[11px] font-mono">
                      {filteredAudits.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center py-12 text-slate-500">
                            No cryptographic logs found matching query parameters.
                          </td>
                        </tr>
                      ) : (
                        filteredAudits.map(log => (
                          <tr key={log.id} className="border-b border-slate-800/60 hover:bg-slate-950/20 transition-colors">
                            <td className="p-3 text-slate-500 whitespace-nowrap">
                              {new Date(log.timestamp).toLocaleTimeString()}
                            </td>
                            <td className="p-3 font-bold">
                              <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-850 text-slate-300">
                                {log.action}
                              </span>
                            </td>
                            <td className="p-3 text-slate-300">
                              {log.email}
                              <p className="text-[8px] text-slate-500">User: {log.userId}</p>
                            </td>
                            <td className="p-3 text-slate-400">
                              {log.tenantId}
                            </td>
                            <td className="p-3 text-slate-400">
                              <span className="text-slate-300">{log.ip}</span>
                              <p className="text-[8px] text-slate-500">FPR: {log.fingerprint}</p>
                            </td>
                            <td className="p-3">
                              <span className={`px-1.5 py-0.5 rounded text-[9px] font-black tracking-wider ${
                                log.result === 'SUCCESS' 
                                  ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-500/25' 
                                  : 'bg-rose-950/50 text-rose-400 border border-rose-500/25'
                              }`}>
                                {log.result}
                              </span>
                            </td>
                            <td className="p-3 text-slate-400 max-w-xs truncate" title={log.details}>
                              {log.details}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

    </div>
  );
};
