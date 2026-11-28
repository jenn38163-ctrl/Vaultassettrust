import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { initAuth, googleSignIn, logout } from '../services/FirebaseAuth';
import { googleDriveService } from '../services/GoogleDriveService';
import { googleOAuthService, ScopeStatus } from '../services/GoogleOAuthService';
import { googleDocsService } from '../services/GoogleDocsService';
import { googleFormsService } from '../services/GoogleFormsService';
import { gmailService } from '../services/GmailService';
import { googlePickerService } from '../services/GooglePickerService';
import { googleTasksService, TaskList, Task } from '../services/GoogleTasksService';
import { HardDrive, Mail, LogOut, RefreshCw, FileText, AlertCircle, UploadCloud, Table, FormInput, ShieldCheck, CheckCircle2, Lock, Sparkles, KeyRound, Send, Plus, ExternalLink, File, Check, ListChecks, CheckSquare, Square, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
}

interface EmailMessage {
  id: string;
  snippet: string;
  internalDate: string;
}

export const WorkspaceDashboard: React.FC<{ addToast?: (message: string) => void }> = ({ addToast }) => {
  const [needsAuth, setNeedsAuth] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [files, setFiles] = useState<DriveFile[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [emails, setEmails] = useState<EmailMessage[]>([]);
  const [loadingEmails, setLoadingEmails] = useState(false);
  const [sheets, setSheets] = useState<DriveFile[]>([]);
  const [loadingSheets, setLoadingSheets] = useState(false);
  const [forms, setForms] = useState<DriveFile[]>([]);
  const [loadingForms, setLoadingForms] = useState(false);
  const [taskLists, setTaskLists] = useState<TaskList[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [selectedTaskListId, setSelectedTaskListId] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isCreatingTask, setIsCreatingTask] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isBackingUp, setIsBackingUp] = useState(false);

  // Real-time OAuth2 scope verification state
  const [scopeStatus, setScopeStatus] = useState<ScopeStatus>({
    hasDriveAccess: false,
    hasGmailAccess: false,
    hasSheetsAccess: false,
    hasFormsAccess: false,
    hasDocsAccess: false,
    hasTasksAccess: false
  });
  const [verifyingScopes, setVerifyingScopes] = useState(false);

  // New states for Docs, Gmail composing, and Google Picker
  const [docs, setDocs] = useState<any[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocContent, setNewDocContent] = useState('');
  const [isCreatingDoc, setIsCreatingDoc] = useState(false);

  const [newFormTitle, setNewFormTitle] = useState('');
  const [isCreatingForm, setIsCreatingForm] = useState(false);

  const [gmailTo, setGmailTo] = useState('');
  const [gmailSubject, setGmailSubject] = useState('');
  const [gmailBody, setGmailBody] = useState('');
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  const [pickedFile, setPickedFile] = useState<any>(null);
  const [pickerError, setPickerError] = useState<string | null>(null);

  const checkScopes = async () => {
    setVerifyingScopes(true);
    try {
      const status = await googleOAuthService.verifyScopePermissions();
      setScopeStatus(status);
    } catch (err) {
      console.error('Error verifying OAuth scopes:', err);
    } finally {
      setVerifyingScopes(false);
    }
  };

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setNeedsAuth(false);
        setUser(user);
        setToken(token);
        fetchFiles(token);
        fetchEmails(token);
        fetchSheets(token);
        fetchForms();
        fetchDocs();
        fetchTaskLists();
        // Verify Google OAuth2 scope consents
        checkScopes();
      },
      () => {
        setNeedsAuth(true);
        setUser(null);
        setToken(null);
        setFiles([]);
        setEmails([]);
        setSheets([]);
        setForms([]);
        setDocs([]);
        setPickedFile(null);
        setScopeStatus({
          hasDriveAccess: false,
          hasGmailAccess: false,
          hasSheetsAccess: false,
          hasFormsAccess: false,
          hasDocsAccess: false,
          hasTasksAccess: false
        });
      }
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setToken(result.accessToken);
        setUser(result.user);
        setNeedsAuth(false);
        fetchFiles(result.accessToken);
        fetchEmails(result.accessToken);
        fetchSheets(result.accessToken);
        fetchForms();
        fetchDocs();
        fetchTaskLists();
        checkScopes();
      }
    } catch (err: any) {
      console.error('Login failed:', err);
      setError('Login failed: ' + err.message);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  const fetchDocs = async () => {
    setLoadingDocs(true);
    try {
      const documents = await googleDocsService.fetchDocuments();
      setDocs(documents);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoadingDocs(false);
    }
  };

  const fetchFiles = async (accessToken: string) => {
    setLoadingFiles(true);
    try {
      const res = await fetch('https://www.googleapis.com/drive/v3/files?pageSize=10&orderBy=modifiedTime desc', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) throw new Error('Failed to fetch files');
      const data = await res.json();
      setFiles(data.files || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoadingFiles(false);
    }
  };

  const fetchEmails = async (accessToken: string) => {
    setLoadingEmails(true);
    try {
      const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=10', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) throw new Error('Failed to fetch messages');
      const data = await res.json();
      
      const messagesWithDetails = await Promise.all(
        (data.messages || []).map(async (msg: any) => {
          const detailRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
          return await detailRes.json();
        })
      );
      
      setEmails(messagesWithDetails);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoadingEmails(false);
    }
  };

  const fetchSheets = async (accessToken: string) => {
    setLoadingSheets(true);
    try {
      const q = encodeURIComponent("mimeType='application/vnd.google-apps.spreadsheet' and trashed=false");
      const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=10&orderBy=modifiedTime desc`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) throw new Error('Failed to fetch sheets');
      const data = await res.json();
      setSheets(data.files || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoadingSheets(false);
    }
  };

  const fetchForms = async () => {
    setLoadingForms(true);
    try {
      const formList = await googleFormsService.fetchForms();
      setForms(formList);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoadingForms(false);
    }
  };

  const fetchTaskLists = async () => {
    setLoadingTasks(true);
    try {
      const lists = await googleTasksService.fetchTaskLists();
      setTaskLists(lists);
      if (lists.length > 0 && !selectedTaskListId) {
        setSelectedTaskListId(lists[0].id);
        fetchTasks(lists[0].id);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoadingTasks(false);
    }
  };

  const fetchTasks = async (listId: string) => {
    setLoadingTasks(true);
    try {
      const taskList = await googleTasksService.fetchTasks(listId);
      setTasks(taskList);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoadingTasks(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !selectedTaskListId) return;
    setIsCreatingTask(true);
    try {
      await googleTasksService.createTask(selectedTaskListId, newTaskTitle);
      setNewTaskTitle('');
      fetchTasks(selectedTaskListId);
      if (addToast) addToast('Task created successfully');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsCreatingTask(false);
    }
  };

  const handleToggleTask = async (taskId: string, currentStatus: 'needsAction' | 'completed') => {
    if (!selectedTaskListId) return;
    try {
      await googleTasksService.toggleTaskStatus(selectedTaskListId, taskId, currentStatus);
      fetchTasks(selectedTaskListId);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!selectedTaskListId) return;
    try {
      await googleTasksService.deleteTask(selectedTaskListId, taskId);
      fetchTasks(selectedTaskListId);
      if (addToast) addToast('Task deleted');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleBackup = async (type: 'audit' | 'security' | 'fiduciary') => {
    setIsBackingUp(true);
    setError(null);
    try {
      if (type === 'audit') {
        await googleDriveService.syncAuditReport({
          reportId: 'AUDIT-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
          status: 'COMPLIANT',
          reviewedBy: user?.email || 'SYSTEM_AUTO',
          timestamp: new Date().toISOString(),
          findings: ['No critical vulnerabilities found.', 'All fiduciary reserves verified.']
        });
        if (addToast) addToast('Audit Report synced to Google Drive');
      } else if (type === 'security') {
        await googleDriveService.syncSecurityLogs([
          '[INFO] ' + new Date().toISOString() + ' - Firewall rules synchronized.',
          '[WARN] ' + new Date().toISOString() + ' - Unauthorized access attempt blocked from IP 192.168.1.104',
          '[INFO] ' + new Date().toISOString() + ' - Zero Trust access granted to ' + user?.email
        ]);
        if (addToast) addToast('Security Logs synced to Google Drive');
      } else if (type === 'fiduciary') {
        const html = `
          <html>
            <head><title>Fiduciary Certificate</title></head>
            <body style="font-family: monospace; padding: 20px;">
              <h2>Fiduciary Certificate of Trust</h2>
              <p>Issued to: ${user?.email}</p>
              <p>Date: ${new Date().toLocaleDateString()}</p>
              <p>Status: VERIFIED AND SECURED</p>
              <hr/>
              <p>Authorized by Central Banking Hub</p>
            </body>
          </html>
        `;
        await googleDriveService.syncFiduciaryCertificate(html);
        if (addToast) addToast('Fiduciary Certificate synced to Google Drive');
      }
      
      // Refresh files list to show the new backup
      if (token) {
        fetchFiles(token);
      }
    } catch (err: any) {
      console.error('Backup failed:', err);
      setError(err.message || 'Backup failed');
      if (addToast) addToast('Backup failed: ' + err.message);
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleCreateDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocTitle.trim()) return;
    setIsCreatingDoc(true);
    setError(null);
    try {
      await googleDocsService.createDocument(newDocTitle, newDocContent || "This is a secured Fiduciary Document.");
      if (addToast) addToast(`Document "${newDocTitle}" successfully created!`);
      setNewDocTitle('');
      setNewDocContent('');
      fetchDocs();
      if (token) fetchFiles(token);
    } catch (err: any) {
      console.error('Failed to create doc:', err);
      setError('Failed to create document: ' + err.message);
      if (addToast) addToast('Error: ' + err.message);
    } finally {
      setIsCreatingDoc(false);
    }
  };

  const handleCreateForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFormTitle.trim()) return;
    setIsCreatingForm(true);
    setError(null);
    try {
      await googleFormsService.createForm(newFormTitle);
      if (addToast) addToast(`Form "${newFormTitle}" successfully created!`);
      setNewFormTitle('');
      fetchForms();
      if (token) fetchFiles(token);
    } catch (err: any) {
      console.error('Failed to create form:', err);
      setError('Failed to create form: ' + err.message);
      if (addToast) addToast('Error: ' + err.message);
    } finally {
      setIsCreatingForm(false);
    }
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gmailTo.trim() || !gmailSubject.trim() || !gmailBody.trim()) return;
    setIsSendingEmail(true);
    setError(null);
    try {
      await gmailService.sendEmail(gmailTo, gmailSubject, gmailBody);
      if (addToast) addToast(`Email successfully sent to ${gmailTo}!`);
      setGmailTo('');
      setGmailSubject('');
      setGmailBody('');
      if (token) fetchEmails(token);
    } catch (err: any) {
      console.error('Failed to send email:', err);
      setError('Failed to send email: ' + err.message);
      if (addToast) addToast('Error: ' + err.message);
    } finally {
      setIsSendingEmail(false);
    }
  };

  const handleTriggerPicker = () => {
    if (!token) return;
    setPickerError(null);
    googlePickerService.openPicker(
      token,
      (file: any) => {
        setPickedFile(file);
        if (addToast) addToast(`Picked file: ${file.name}`);
      },
      (err: any) => {
        setPickerError(err.message || 'Failed to open file picker');
      }
    );
  };

  if (needsAuth) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-slate-900 rounded-xl border border-slate-800 p-8 text-center space-y-6">
        <div className="flex -space-x-4">
          <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center border-4 border-slate-900 shadow-xl">
            <HardDrive className="w-8 h-8 text-blue-400" />
          </div>
          <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center border-4 border-slate-900 shadow-xl">
            <Mail className="w-8 h-8 text-rose-400" />
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">Connect Workspace</h2>
          <p className="text-slate-400 max-w-sm mb-6 leading-relaxed">Sign in with Google to integrate Drive and Gmail into your operating console.</p>
        </div>
        
        <button onClick={handleLogin} disabled={isLoggingIn} className="gsi-material-button w-64 h-12 bg-white rounded-lg flex items-center px-4 hover:bg-slate-50 transition-colors shadow-lg active:scale-95 disabled:opacity-50">
          <svg className="w-5 h-5 mr-3" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
          </svg>
          <span className="text-sm font-semibold text-gray-700">
            {isLoggingIn ? 'Connecting...' : 'Sign in with Google'}
          </span>
        </button>

        {error && (
           <div className="mt-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg flex items-center gap-2 text-rose-400">
             <AlertCircle size={14} />
             <span className="text-xs">{error}</span>
           </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full space-y-6">
      <header className="flex justify-between items-center bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            Workspace Hub
          </h2>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest">{user?.email}</p>
        </div>
        <button onClick={handleLogout} className="text-xs font-semibold uppercase tracking-widest px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg flex items-center gap-2 transition-colors">
          <LogOut size={14} /> Disconnect
        </button>
      </header>

      {/* OAuth2 Suite Permissions Monitor */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <KeyRound size={16} className="text-indigo-400" /> OAuth2 Suite Permissions Monitor
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Active verification of user-authorized access scopes for the Treasury suite.
            </p>
          </div>
          <button
            onClick={checkScopes}
            disabled={verifyingScopes}
            className="text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700/50 flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw size={12} className={verifyingScopes ? 'animate-spin' : ''} />
            {verifyingScopes ? 'Verifying...' : 'Verify Scopes'}
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="p-3 bg-slate-950/40 rounded-lg border border-slate-850 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className={`p-1.5 rounded-md ${scopeStatus.hasDriveAccess ? 'bg-indigo-500/10 text-indigo-400' : 'bg-slate-800 text-slate-500'}`}>
                <HardDrive size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-200 truncate">Google Drive</p>
                <p className="text-[10px] text-slate-500 truncate">Files & Backups</p>
              </div>
            </div>
            <span className={`w-2 h-2 rounded-full ${scopeStatus.hasDriveAccess ? 'bg-indigo-400 shadow-sm shadow-indigo-400/50' : 'bg-rose-500'}`} />
          </div>

          <div className="p-3 bg-slate-950/40 rounded-lg border border-slate-850 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className={`p-1.5 rounded-md ${scopeStatus.hasGmailAccess ? 'bg-indigo-500/10 text-indigo-400' : 'bg-slate-800 text-slate-500'}`}>
                <Mail size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-200 truncate">Gmail</p>
                <p className="text-[10px] text-slate-500 truncate">Settle Alerts</p>
              </div>
            </div>
            <span className={`w-2 h-2 rounded-full ${scopeStatus.hasGmailAccess ? 'bg-indigo-400 shadow-sm shadow-indigo-400/50' : 'bg-rose-500'}`} />
          </div>

          <div className="p-3 bg-slate-950/40 rounded-lg border border-slate-850 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className={`p-1.5 rounded-md ${scopeStatus.hasSheetsAccess ? 'bg-indigo-500/10 text-indigo-400' : 'bg-slate-800 text-slate-500'}`}>
                <Table size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-200 truncate">Google Sheets</p>
                <p className="text-[10px] text-slate-500 truncate">Reconciliation</p>
              </div>
            </div>
            <span className={`w-2 h-2 rounded-full ${scopeStatus.hasSheetsAccess ? 'bg-indigo-400 shadow-sm shadow-indigo-400/50' : 'bg-rose-500'}`} />
          </div>

          <div className="p-3 bg-slate-950/40 rounded-lg border border-slate-850 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className={`p-1.5 rounded-md ${scopeStatus.hasFormsAccess ? 'bg-indigo-500/10 text-indigo-400' : 'bg-slate-800 text-slate-500'}`}>
                <FormInput size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-200 truncate">Google Forms</p>
                <p className="text-[10px] text-slate-500 truncate">Filing Logs</p>
              </div>
            </div>
            <span className={`w-2 h-2 rounded-full ${scopeStatus.hasFormsAccess ? 'bg-indigo-400 shadow-sm shadow-indigo-400/50' : 'bg-rose-500'}`} />
          </div>

          <div className="p-3 bg-slate-950/40 rounded-lg border border-slate-850 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className={`p-1.5 rounded-md ${scopeStatus.hasDocsAccess ? 'bg-indigo-500/10 text-indigo-400' : 'bg-slate-800 text-slate-500'}`}>
                <FileText size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-200 truncate">Google Docs</p>
                <p className="text-[10px] text-slate-500 truncate">Fiduciary Memos</p>
              </div>
            </div>
            <span className={`w-2 h-2 rounded-full ${scopeStatus.hasDocsAccess ? 'bg-indigo-400 shadow-sm shadow-indigo-400/50' : 'bg-rose-500'}`} />
          </div>

          <div className="p-3 bg-slate-950/40 rounded-lg border border-slate-850 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className={`p-1.5 rounded-md ${scopeStatus.hasTasksAccess ? 'bg-indigo-500/10 text-indigo-400' : 'bg-slate-800 text-slate-500'}`}>
                <ListChecks size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-200 truncate">Google Tasks</p>
                <p className="text-[10px] text-slate-500 truncate">Todo Items</p>
              </div>
            </div>
            <span className={`w-2 h-2 rounded-full ${scopeStatus.hasTasksAccess ? 'bg-indigo-400 shadow-sm shadow-indigo-400/50' : 'bg-rose-500'}`} />
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-widest">Backup Operations (Google Drive)</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button onClick={() => handleBackup('audit')} disabled={isBackingUp} className="flex flex-col items-center justify-center p-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors group disabled:opacity-50">
            <UploadCloud className="w-6 h-6 text-indigo-400 mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">Audit Report</span>
          </button>
          <button onClick={() => handleBackup('security')} disabled={isBackingUp} className="flex flex-col items-center justify-center p-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors group disabled:opacity-50">
            <ShieldCheck className="w-6 h-6 text-emerald-400 mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">Security Logs</span>
          </button>
          <button onClick={() => handleBackup('fiduciary')} disabled={isBackingUp} className="flex flex-col items-center justify-center p-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors group disabled:opacity-50">
            <CheckCircle2 className="w-6 h-6 text-amber-400 mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">Fiduciary Cert</span>
          </button>
        </div>
      </div>

      {/* Google Picker Selected File Panel */}
      {pickedFile && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-indigo-950/20 border border-indigo-500/30 rounded-xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-2">
              <Sparkles size={14} /> Selected Workspace File (via Google Picker)
            </h4>
            <p className="text-sm font-semibold text-slate-100 mt-1.5 truncate">{pickedFile.name}</p>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5 truncate">
              ID: {pickedFile.id} | Type: {pickedFile.mimeType.split('.').pop() || 'Unknown'} {pickedFile.sizeBytes ? `| Size: ${(pickedFile.sizeBytes / 1024).toFixed(1)} KB` : ''}
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <a
              href={pickedFile.url}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-bold uppercase tracking-widest px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink size={14} /> View File
            </a>
            <button
              onClick={() => setPickedFile(null)}
              className="text-xs font-bold uppercase tracking-widest px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
            >
              Dismiss
            </button>
          </div>
        </motion.div>
      )}

      {pickerError && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg flex items-center gap-2 text-rose-400 text-xs">
          <AlertCircle size={14} />
          <span>Picker error: {pickerError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 flex-1 min-h-0 overflow-y-auto custom-scrollbar pb-6">
        {/* Drive Widget */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col min-h-0 h-[320px]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 tracking-widest uppercase">
              <HardDrive className="text-blue-400" size={16} /> Google Drive
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={handleTriggerPicker}
                title="Launch Google Picker"
                className="text-slate-300 hover:text-white transition-colors px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 flex items-center gap-1"
              >
                <Sparkles size={12} className="text-blue-400" />
                <span className="text-[9px] uppercase tracking-wider font-bold">Picker</span>
              </button>
              <button onClick={() => token && fetchFiles(token)} disabled={loadingFiles} className="text-slate-400 hover:text-white transition-colors disabled:opacity-50">
                 <RefreshCw size={14} className={loadingFiles ? "animate-spin" : ""} />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2">
            {files.length === 0 && !loadingFiles && (
               <div className="text-center text-slate-500 py-10 text-sm">No files found.</div>
            )}
            {files.map(file => (
               <div key={file.id} className="p-3 bg-slate-800/50 hover:bg-slate-800 rounded-lg border border-slate-700/50 flex items-start justify-between gap-3 transition-colors group">
                  <div className="flex items-start gap-3 min-w-0">
                    <FileText className="text-slate-400 mt-0.5 group-hover:text-blue-400 transition-colors" size={16} />
                    <div className="min-w-0">
                      <p className="text-sm text-slate-200 truncate font-semibold">{file.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{file.mimeType.split('.').pop()}</p>
                    </div>
                  </div>
                  <a
                    href={`https://drive.google.com/file/d/${file.id}/view`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-500 hover:text-slate-300 transition-colors shrink-0 self-center"
                  >
                    <ExternalLink size={12} />
                  </a>
               </div>
            ))}
          </div>
        </div>

        {/* Google Documents Widget */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col min-h-0 h-[320px]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 tracking-widest uppercase">
              <FileText className="text-indigo-400" size={16} /> Google Docs
            </h3>
            <button onClick={fetchDocs} disabled={loadingDocs} className="text-slate-400 hover:text-white transition-colors disabled:opacity-50">
               <RefreshCw size={14} className={loadingDocs ? "animate-spin" : ""} />
            </button>
          </div>

          {/* Create Document Inline Form */}
          <form onSubmit={handleCreateDoc} className="mb-4 flex gap-1.5 shrink-0">
            <input
              type="text"
              placeholder="Fiduciary doc title..."
              value={newDocTitle}
              onChange={e => setNewDocTitle(e.target.value)}
              className="flex-1 min-w-0 bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-indigo-500"
              disabled={isCreatingDoc}
            />
            <button
              type="submit"
              disabled={isCreatingDoc || !newDocTitle.trim()}
              className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition-colors shrink-0"
            >
              <Plus size={12} /> {isCreatingDoc ? '...' : 'Create'}
            </button>
          </form>

          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2">
            {docs.length === 0 && !loadingDocs && (
               <div className="text-center text-slate-500 py-10 text-sm">No documents found.</div>
            )}
            {docs.map(doc => (
              <a
                href={`https://docs.google.com/document/d/${doc.id}/edit`}
                target="_blank"
                rel="noreferrer"
                key={doc.id}
                className="p-3 bg-slate-800/50 hover:bg-slate-800 rounded-lg border border-slate-700/50 flex items-center justify-between transition-colors group"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <FileText className="text-indigo-400 mt-0.5 group-hover:scale-110 transition-transform" size={16} />
                  <div className="min-w-0">
                    <p className="text-sm text-slate-200 truncate font-semibold">{doc.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Google Document</p>
                  </div>
                </div>
                <ExternalLink size={12} className="text-slate-500 group-hover:text-slate-300 transition-colors shrink-0" />
              </a>
            ))}
          </div>
        </div>

        {/* Gmail Widget */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col min-h-0 h-[320px]">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2.5">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 tracking-widest uppercase">
                <Mail className="text-rose-400" size={16} /> Gmail
              </h3>
              <div className="flex bg-slate-950 p-0.5 rounded border border-slate-850">
                <button
                  type="button"
                  onClick={() => {
                    setGmailTo('');
                    setGmailSubject('');
                    setGmailBody('');
                    if (token) fetchEmails(token);
                  }}
                  className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-rose-500/10 text-rose-400"
                >
                  Inbox
                </button>
              </div>
            </div>
            <button onClick={() => token && fetchEmails(token)} disabled={loadingEmails} className="text-slate-400 hover:text-white transition-colors disabled:opacity-50">
               <RefreshCw size={14} className={loadingEmails ? "animate-spin" : ""} />
            </button>
          </div>

          {/* Quick Send Compose Inline form */}
          <form onSubmit={handleSendEmail} className="mb-4 bg-slate-950/40 border border-slate-800/80 p-2.5 rounded-lg flex flex-col gap-1.5 shrink-0">
            <div className="flex justify-between items-center mb-0.5">
              <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1"><Send size={8} /> Settle Mailer</span>
            </div>
            <div className="flex gap-1.5">
              <input
                type="email"
                placeholder="To..."
                value={gmailTo}
                onChange={e => setGmailTo(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 rounded px-2.5 py-1 text-[10px] focus:outline-none focus:border-rose-500"
                required
                disabled={isSendingEmail}
              />
              <input
                type="text"
                placeholder="Subject..."
                value={gmailSubject}
                onChange={e => setGmailSubject(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 rounded px-2.5 py-1 text-[10px] focus:outline-none focus:border-rose-500"
                required
                disabled={isSendingEmail}
              />
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                placeholder="Secure alert body text..."
                value={gmailBody}
                onChange={e => setGmailBody(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 rounded px-2.5 py-1 text-[10px] focus:outline-none focus:border-rose-500"
                required
                disabled={isSendingEmail}
              />
              <button
                type="submit"
                disabled={isSendingEmail || !gmailTo || !gmailSubject || !gmailBody}
                className="px-2.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors shrink-0"
              >
                Send
              </button>
            </div>
          </form>

          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2">
            {emails.length === 0 && !loadingEmails && (
               <div className="text-center text-slate-500 py-10 text-sm">No recent emails.</div>
            )}
            {emails.map(email => (
              <div key={email.id} className="p-3 bg-slate-800/50 hover:bg-slate-800 rounded-lg border border-slate-700/50 flex flex-col gap-1 transition-colors group">
                 <div className="flex justify-between items-baseline mb-1">
                   <span className="text-[10px] uppercase font-bold tracking-widest text-rose-400/80">Received</span>
                   <span className="text-[10px] text-slate-500 font-mono">{new Date(parseInt(email.internalDate)).toLocaleDateString()}</span>
                 </div>
                 <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{email.snippet}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Sheets Widget */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col min-h-0 h-[320px]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 tracking-widest uppercase">
              <Table className="text-emerald-400" size={16} /> Google Sheets
            </h3>
            <button onClick={() => token && fetchSheets(token)} disabled={loadingSheets} className="text-slate-400 hover:text-white transition-colors disabled:opacity-50">
               <RefreshCw size={14} className={loadingSheets ? "animate-spin" : ""} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2">
            {sheets.length === 0 && !loadingSheets && (
               <div className="text-center text-slate-500 py-10 text-sm">No spreadsheets found.</div>
            )}
            {sheets.map(sheet => (
              <a
                href={`https://docs.google.com/spreadsheets/d/${sheet.id}/edit`}
                target="_blank"
                rel="noreferrer"
                key={sheet.id}
                className="p-3 bg-slate-800/50 hover:bg-slate-800 rounded-lg border border-slate-700/50 flex items-center justify-between transition-colors group"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <Table className="text-slate-400 mt-0.5 group-hover:text-emerald-400 transition-colors" size={16} />
                  <div className="min-w-0">
                    <p className="text-sm text-slate-200 truncate font-semibold">{sheet.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Spreadsheet</p>
                  </div>
                </div>
                <ExternalLink size={12} className="text-slate-500 group-hover:text-slate-300 transition-colors shrink-0" />
              </a>
            ))}
          </div>
        </div>

        {/* Forms Widget */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col min-h-0 h-[320px]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 tracking-widest uppercase">
              <FormInput className="text-purple-400" size={16} /> Google Forms
            </h3>
            <button onClick={() => fetchForms()} disabled={loadingForms} className="text-slate-400 hover:text-white transition-colors disabled:opacity-50">
               <RefreshCw size={14} className={loadingForms ? "animate-spin" : ""} />
            </button>
          </div>

          {/* Create Form Inline Form */}
          <form onSubmit={handleCreateForm} className="mb-4 flex gap-1.5 shrink-0">
            <input
              type="text"
              placeholder="Filing log title..."
              value={newFormTitle}
              onChange={e => setNewFormTitle(e.target.value)}
              className="flex-1 min-w-0 bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-purple-500"
              disabled={isCreatingForm}
            />
            <button
              type="submit"
              disabled={isCreatingForm || !newFormTitle.trim()}
              className="px-2.5 py-1.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white rounded text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition-colors shrink-0"
            >
              <Plus size={12} /> {isCreatingForm ? '...' : 'Create'}
            </button>
          </form>

          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2">
            {forms.length === 0 && !loadingForms && (
               <div className="text-center text-slate-500 py-10 text-sm">No forms found.</div>
            )}
            {forms.map(form => (
              <a
                href={`https://docs.google.com/forms/d/${form.id}/edit`}
                target="_blank"
                rel="noreferrer"
                key={form.id}
                className="p-3 bg-slate-800/50 hover:bg-slate-800 rounded-lg border border-slate-700/50 flex items-center justify-between transition-colors group"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <FormInput className="text-slate-400 mt-0.5 group-hover:text-purple-400 transition-colors" size={16} />
                  <div className="min-w-0">
                    <p className="text-sm text-slate-200 truncate font-semibold">{form.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Google Form</p>
                  </div>
                </div>
                <ExternalLink size={12} className="text-slate-500 group-hover:text-slate-300 transition-colors shrink-0" />
              </a>
            ))}
          </div>
        </div>

        {/* Google Tasks Widget */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col min-h-0 h-[320px]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 tracking-widest uppercase">
              <ListChecks className="text-yellow-400" size={16} /> Google Tasks
            </h3>
            <button onClick={() => fetchTaskLists()} disabled={loadingTasks} className="text-slate-400 hover:text-white transition-colors disabled:opacity-50">
               <RefreshCw size={14} className={loadingTasks ? "animate-spin" : ""} />
            </button>
          </div>

          {/* Task List Selector */}
          <div className="mb-4 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {taskLists.map(list => (
              <button
                key={list.id}
                onClick={() => {
                  setSelectedTaskListId(list.id);
                  fetchTasks(list.id);
                }}
                className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${
                  selectedTaskListId === list.id
                    ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                    : 'bg-slate-800 text-slate-500 border border-slate-700 hover:text-slate-300'
                }`}
              >
                {list.title}
              </button>
            ))}
          </div>

          {/* Create Task Form */}
          <form onSubmit={handleCreateTask} className="mb-4 flex gap-1.5 shrink-0">
            <input
              type="text"
              placeholder="Add a task..."
              value={newTaskTitle}
              onChange={e => setNewTaskTitle(e.target.value)}
              className="flex-1 min-w-0 bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-yellow-500"
              disabled={isCreatingTask || !selectedTaskListId}
            />
            <button
              type="submit"
              disabled={isCreatingTask || !newTaskTitle.trim() || !selectedTaskListId}
              className="px-2.5 py-1.5 bg-yellow-600 hover:bg-yellow-500 disabled:opacity-40 text-white rounded text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition-colors shrink-0"
            >
              <Plus size={12} />
            </button>
          </form>

          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2">
            {tasks.length === 0 && !loadingTasks && (
               <div className="text-center text-slate-500 py-10 text-sm">No tasks in this list.</div>
            )}
            <AnimatePresence mode="popLayout">
              {tasks.map(task => (
                <motion.div
                  layout
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  key={task.id}
                  className="p-3 bg-slate-800/50 hover:bg-slate-800 rounded-lg border border-slate-700/50 flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={() => handleToggleTask(task.id, task.status)}
                      className={`shrink-0 transition-colors ${
                        task.status === 'completed' ? 'text-yellow-400' : 'text-slate-500 hover:text-yellow-400'
                      }`}
                    >
                      {task.status === 'completed' ? <CheckSquare size={18} /> : <Square size={18} />}
                    </button>
                    <p className={`text-sm truncate transition-all ${
                      task.status === 'completed' ? 'text-slate-500 line-through' : 'text-slate-200'
                    }`}>
                      {task.title}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition-all p-1"
                  >
                    <Trash2 size={14} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

      </div>
    </div>
  );
};
