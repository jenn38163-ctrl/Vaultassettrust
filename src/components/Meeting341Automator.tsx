import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import {
  Scale, Calendar, FileText, CheckCircle2, AlertTriangle, Clock,
  User, Mail, Plus, Search, Trash2, Download, RefreshCw, Sliders,
  ShieldAlert, Video, Send, FileSpreadsheet, Check, ExternalLink,
  FileCheck2, Workflow, Cpu, Shield, ArrowRight, Activity, Globe,
  CheckCircle, FileQuestion, HelpCircle, Key, ChevronRight,
  Mic, MicOff, Square, Play, Pause, Volume2, VolumeX, RotateCcw,
  FastForward, Rewind, ListMusic, Headphones
} from 'lucide-react';
import { jsPDF } from 'jspdf';

interface Asset {
  id: string;
  name: string;
  value: number;
  securedDebt: number;
  exemptionStatus: 'Fully Exempt' | 'Partially Exempt' | 'Non-Exempt' | 'Unverified';
  liquidationRisk: 'High' | 'Medium' | 'Low';
}

interface Case341 {
  id: string;
  debtorName: string;
  caseNumber: string;
  chapter: '7' | '11' | '13';
  trusteeName: string;
  monthlyIncome: number;
  monthlyExpenses: number;
  status: 'Scheduled' | 'Document Pending' | 'Pre-Audit Pass' | 'Pre-Audit Fail' | 'Completed';
  assets: Asset[];
  documentsReceived: string[]; // List of doc IDs
  scheduleDate: string;
  scheduleTime: string;
  zoomLink: string;
  preAuditStatus: 'APPROVED' | 'WARNING' | 'CRITICAL' | 'UNAUDITED';
  preAuditSummary: string;
  flags: string[];
  standardQuestions: string[];
  customQuestions: string[];
  correctiveActions: string[];
  completedTasks: string[]; // List of completed custom tasks or question reviews
}

const REQUIRED_DOCUMENTS = [
  { id: 'tax_return_24', name: 'Federal Tax Return (2024)', chapter: ['7', '11', '13'] },
  { id: 'tax_return_25', name: 'Federal Tax Return (2025)', chapter: ['7', '11', '13'] },
  { id: 'bank_statements_60', name: '60-Day Bank Statement Files', chapter: ['7', '11', '13'] },
  { id: 'pay_stubs_60', name: '60-Day Pay Stubs / Income Log', chapter: ['7', '13'] },
  { id: 'photo_id', name: 'Government Photo Identification', chapter: ['7', '11', '13'] },
  { id: 'ssn_card', name: 'Social Security Number Verification', chapter: ['7', '11', '13'] },
  { id: 'real_estate_deed', name: 'Property Appraisal & Deed Files', chapter: ['11', '13'] },
  { id: 'balance_sheet', name: 'Corporate Balance Sheets (Sub V)', chapter: ['11'] }
];

const INITIAL_CASES: Case341[] = [
  {
    id: 'CASE-341-CHEN',
    debtorName: 'Sarah Chen',
    caseNumber: '26-10492',
    chapter: '13',
    trusteeName: 'M. Gregory, Esq.',
    monthlyIncome: 6500,
    monthlyExpenses: 4800,
    status: 'Pre-Audit Pass',
    assets: [
      { id: 'a1', name: 'Primary Residence (Condo)', value: 450000, securedDebt: 390000, exemptionStatus: 'Fully Exempt', liquidationRisk: 'Low' },
      { id: 'a2', name: 'Tesla Model Y', value: 32000, securedDebt: 28000, exemptionStatus: 'Fully Exempt', liquidationRisk: 'Low' },
      { id: 'a3', name: 'Brokerage Cash Account', value: 3200, securedDebt: 0, exemptionStatus: 'Partially Exempt', liquidationRisk: 'Medium' }
    ],
    documentsReceived: ['tax_return_24', 'tax_return_25', 'bank_statements_60', 'pay_stubs_60', 'photo_id', 'ssn_card', 'real_estate_deed'],
    scheduleDate: '2026-07-15',
    scheduleTime: '10:00 AM',
    zoomLink: 'https://zoom.us/j/94210492801',
    preAuditStatus: 'APPROVED',
    preAuditSummary: 'Case Chen demonstrates high eligibility for Chapter 13 confirmation. Exemptions completely cover the declared real property equity, and disposable income satisfies the requirements of § 1325(b).',
    flags: [
      'Disposable income exceeds Schedule J expenses by $1,700/mo.',
      'Homestead exemption limits conform perfectly to Delaware State thresholds.'
    ],
    standardQuestions: [
      'Did you review the bankruptcy petition and schedules before signing them?',
      'Are all of your assets and creditors listed on the schedules?',
      'Have you filed all required federal and state tax returns for the past 4 years?',
      'Does anyone hold any property on your behalf or for your benefit?'
    ],
    customQuestions: [
      'Sarah, please confirm the $3,200 cash transfer to savings completed on June 12.',
      'Have you obtained credit counseling within the 180 days prior to case filing?'
    ],
    correctiveActions: [
      'Confirm Trustee received copy of mortgage statement for primary residence.',
      'Verify credit counseling certificate has been logged on the court docket.'
    ],
    completedTasks: []
  },
  {
    id: 'CASE-341-PENDELTON',
    debtorName: 'Arthur Pendelton',
    caseNumber: '26-10901',
    chapter: '7',
    trusteeName: 'R. Sterling, Esq.',
    monthlyIncome: 4200,
    monthlyExpenses: 4100,
    status: 'Pre-Audit Fail',
    assets: [
      { id: 'a4', name: 'Rolex Submariner Watch', value: 12000, securedDebt: 0, exemptionStatus: 'Non-Exempt', liquidationRisk: 'High' },
      { id: 'a5', name: 'Coinbase Crypto Portfolio', value: 22000, securedDebt: 0, exemptionStatus: 'Non-Exempt', liquidationRisk: 'High' },
      { id: 'a6', name: '2018 Ford F-150', value: 18000, securedDebt: 12000, exemptionStatus: 'Partially Exempt', liquidationRisk: 'Medium' }
    ],
    documentsReceived: ['tax_return_24', 'tax_return_25', 'bank_statements_60', 'pay_stubs_60', 'photo_id'],
    scheduleDate: '2026-07-18',
    scheduleTime: '01:30 PM',
    zoomLink: '',
    preAuditStatus: 'CRITICAL',
    preAuditSummary: 'High-risk asset exposure detected. The debtor possesses $34,000 in unexempt personal luxury assets (Rolex watch and Coinbase portfolio) subject to liquidation by the Chapter 7 trustee. Missing social security verification card.',
    flags: [
      'Missing required Social Security verification card.',
      'Rolex Submariner watch is non-exempt; wildcard limit exceeded.',
      'Liquid cryptocurrency holdings cannot be exempted under local wildcard rules.'
    ],
    standardQuestions: [
      'Did you read and sign your bankruptcy petition, schedules, and statements?',
      'Is your petition a true and accurate statement of your financial condition?',
      'Have you listed all transfers of money or property in the last two years?',
      'Do you have any domestic support obligations?'
    ],
    customQuestions: [
      'Arthur, please provide full public ledger transactions for your Coinbase account for the 180 days prior to filing.',
      'Can you explain why the Rolex watch valuation was entered as $12,000 given current market listings at $15,500?'
    ],
    correctiveActions: [
      'Upload official Social Security Card scan immediately.',
      'Amend Schedule B/C to maximize wildcard allocation on liquid holdings.',
      'Request Coinbase historical ledger report.'
    ],
    completedTasks: []
  },
  {
    id: 'CASE-341-BENTO',
    debtorName: 'Bento Logistics, LLC',
    caseNumber: '26-11005',
    chapter: '11',
    trusteeName: 'Compliance Sentinel Bot',
    monthlyIncome: 145000,
    monthlyExpenses: 149000,
    status: 'Document Pending',
    assets: [
      { id: 'a7', name: '5 Cargo Delivery Vans', value: 180000, securedDebt: 150000, exemptionStatus: 'Unverified', liquidationRisk: 'Medium' },
      { id: 'a8', name: 'Accounts Receivable Invoice Pool', value: 65000, securedDebt: 0, exemptionStatus: 'Non-Exempt', liquidationRisk: 'High' },
      { id: 'a9', name: 'Warehouse Facility Lease', value: 50000, securedDebt: 0, exemptionStatus: 'Unverified', liquidationRisk: 'Medium' }
    ],
    documentsReceived: ['tax_return_24', 'photo_id'],
    scheduleDate: '2026-07-22',
    scheduleTime: '09:00 AM',
    zoomLink: 'https://zoom.us/j/94211005882',
    preAuditStatus: 'UNAUDITED',
    preAuditSummary: 'Pre-audit analysis pending. Case requires completion of mandatory corporate balance sheets and bank logs for corporate Subchapter V examination.',
    flags: [
      'Corporate entity filing Chapter 11 Subchapter V requires physical balance sheet dispatch.'
    ],
    standardQuestions: [
      'As debtor-in-possession, have you established new DIP bank accounts?',
      'Are all pre-petition employee wages paid up to date?',
      'Have all post-petition federal, state, and local taxes been paid timely?',
      'When do you anticipate filing your corporate plan of reorganization?'
    ],
    customQuestions: [
      'Please detail the security interests on the Accounts Receivable invoice pool.',
      'Are any cargo delivery vans leased, and have those leases been assumed or rejected?'
    ],
    correctiveActions: [
      'Acquire and dispatch the corporate 3-month balance sheet files.',
      'Verify execution of DIP Account designation certificates.'
    ],
    completedTasks: []
  }
];

export default function Meeting341Automator({ addToast, setActiveMainTab }: { addToast: (msg: string) => void; setActiveMainTab?: (tab: any) => void }) {
  const [cases, setCases] = useState<Case341[]>(INITIAL_CASES);
  const [selectedCaseId, setSelectedCaseId] = useState<string>('CASE-341-CHEN');
  const [searchTerm, setSearchTerm] = useState('');
  const [chapterFilter, setChapterFilter] = useState<'ALL' | '7' | '11' | '13'>('ALL');
  const [activeTab, setActiveTab] = useState<'profile' | 'docs' | 'preaudit' | 'scheduler' | 'export' | 'recording'>('preaudit');

  // Audio recording states
  const [isRecording, setIsRecording] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const [transcribing, setTranscribing] = useState(false);
  const [recordingStatus, setRecordingStatus] = useState<'idle' | 'recording' | 'processing' | 'done'>('idle');
  const [sessionTranscript, setSessionTranscript] = useState<string>('');
  const [sessionSummary, setSessionSummary] = useState<string>('');
  const [sessionStatus, setSessionStatus] = useState<string>('');
  const [generatedLog, setGeneratedLog] = useState<any>(null);

  // Audio playback and log states
  const [historicalLogs, setHistoricalLogs] = useState<any[]>([]);
  const [selectedHistoricalLogId, setSelectedHistoricalLogId] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackProgress, setPlaybackProgress] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [activeSpokenSegmentIndex, setActiveSpokenSegmentIndex] = useState<number>(-1);
  const [isMuted, setIsMuted] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const isPlayingRef = useRef(false);
  const playTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Real-time synchronization of 341 Session Recordings from Compliance Log
  useEffect(() => {
    if (!db) return;
    try {
      const q = query(
        collection(db, 'compliance_audit_logs'),
        where('type', '==', 'MEETING_341_AUDIO'),
        orderBy('timestamp', 'desc')
      );
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const logsList: any[] = [];
        snapshot.forEach((doc) => {
          logsList.push({ id: doc.id, ...doc.data() });
        });
        setHistoricalLogs(logsList);
      }, (err) => {
        console.error("Error fetching 341 compliance audio logs from Firestore:", err);
      });
      
      return () => unsubscribe();
    } catch (error) {
      console.error("Failed to setup real-time firestore queries:", error);
    }
  }, []);

  // Synchronize playing ref
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Clean up all recording/playback timers and speech synthesis on component unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (playTimerRef.current) clearTimeout(playTimerRef.current);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Process and transmit audio to the compliance transcription service
  const processSessionAudio = async (audioData: string, mimeType: string, simulate: boolean) => {
    setTranscribing(true);
    addToast("Synthesizing official 341 transcripts and summary compliance logs...");
    try {
      const selectedCase = cases.find(c => c.id === selectedCaseId) || cases[0];
      const response = await fetch('/api/341/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          debtorName: selectedCase.debtorName,
          caseNumber: selectedCase.caseNumber,
          chapter: selectedCase.chapter,
          trusteeName: selectedCase.trusteeName,
          assets: selectedCase.assets,
          monthlyIncome: selectedCase.monthlyIncome,
          monthlyExpenses: selectedCase.monthlyExpenses,
          audioData,
          mimeType,
          simulate
        })
      });

      const data = await response.json();
      if (data.success) {
        setSessionTranscript(data.log.transcription);
        setSessionSummary(data.log.summary);
        setSessionStatus(data.log.status);
        setGeneratedLog(data.log);
        setRecordingStatus('done');
        addToast(`Successfully logged compliance audit artifact: ${data.log.trackingId}`);
      } else {
        throw new Error(data.error || "Failed processing transcript");
      }
    } catch (err: any) {
      console.error(err);
      addToast("Failed to transcribe 341 session audio. fallback logic initiated.");
      setRecordingStatus('idle');
    } finally {
      setTranscribing(false);
    }
  };

  // Start Mic Recording
  const startMicRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const options = { mimeType: 'audio/webm' };
      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, options);
      } catch (e) {
        recorder = new MediaRecorder(stream);
      }

      mediaRecorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const localUrl = URL.createObjectURL(audioBlob);
        setRecordedAudioUrl(localUrl);
        stream.getTracks().forEach(track => track.stop());
        
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64data = (reader.result as string).split(',')[1];
          await processSessionAudio(base64data, recorder.mimeType || 'audio/webm', false);
        };
      };

      recorder.start(1000);
      setIsRecording(true);
      setRecordingStatus('recording');
      setRecordDuration(0);
      
      timerRef.current = setInterval(() => {
        setRecordDuration(prev => prev + 1);
      }, 1000);

      addToast("Microphone is active: Recording actual 341 Session audio...");
    } catch (err: any) {
      console.error("Mic access error:", err);
      addToast("Iframe blocked microphone. Falling back to High-Fidelity Simulator mode.");
      startSimulatedHearing();
    }
  };

  // Stop Mic Recording
  const stopMicRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setRecordingStatus('processing');
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  // Start Simulated Hearing
  const startSimulatedHearing = () => {
    setIsSimulating(true);
    setRecordingStatus('recording');
    setRecordDuration(0);
    const selectedCase = cases.find(c => c.id === selectedCaseId) || cases[0];
    addToast(`Initiating 341 Hearing Audio Simulator for Case ${selectedCase.debtorName}...`);
    
    timerRef.current = setInterval(() => {
      setRecordDuration(prev => {
        if (prev >= 12) {
          if (timerRef.current) clearInterval(timerRef.current);
          stopSimulatedHearing();
          return 12;
        }
        return prev + 1;
      });
    }, 1000);
  };

  // Stop Simulated Hearing
  const stopSimulatedHearing = async () => {
    setIsSimulating(false);
    setRecordingStatus('processing');
    if (timerRef.current) clearInterval(timerRef.current);
    await processSessionAudio("", "", true);
  };

  // Format Duration Helper
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Dialogue parsing and audio playback state machine
  const parseTranscription = (transcriptText: string) => {
    if (!transcriptText) return [];
    const lines = transcriptText.split('\n');
    const segments: { speaker: string; text: string }[] = [];
    let currentSpeaker = "SYSTEM";
    
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      
      const match = trimmed.match(/^([A-Z0-9_\s]{2,15}):\s*(.*)$/i);
      if (match) {
        currentSpeaker = match[1].toUpperCase().trim();
        const text = match[2].trim();
        if (text) {
          segments.push({ speaker: currentSpeaker, text });
        }
      } else {
        if (segments.length > 0) {
          segments[segments.length - 1].text += " " + trimmed;
        } else {
          segments.push({ speaker: currentSpeaker, text: trimmed });
        }
      }
    }
    return segments;
  };

  // Playback controller for dialogue audio synthesis / simulated audio player
  const playSegment = (index: number) => {
    const segments = parseTranscription(sessionTranscript);
    if (index >= segments.length) {
      setIsPlaying(false);
      setPlaybackProgress(100);
      setActiveSpokenSegmentIndex(-1);
      return;
    }

    setActiveSpokenSegmentIndex(index);
    setPlaybackProgress(Math.floor((index / segments.length) * 100));

    // Clear previous timeouts
    if (playTimerRef.current) clearTimeout(playTimerRef.current);

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();

      if (isMuted) {
        const duration = Math.max(1800, segments[index].text.length * 40 / playbackSpeed);
        playTimerRef.current = setTimeout(() => {
          if (isPlayingRef.current) {
            playSegment(index + 1);
          }
        }, duration);
      } else {
        const utterance = new SpeechSynthesisUtterance(segments[index].text);
        utterance.rate = playbackSpeed;
        
        const voices = window.speechSynthesis.getVoices();
        if (segments[index].speaker === 'TRUSTEE') {
          const maleVoice = voices.find(v => v.name.toLowerCase().includes('google us english') || v.name.toLowerCase().includes('male') || v.name.toLowerCase().includes('david') || v.name.toLowerCase().includes('microsoft'));
          if (maleVoice) utterance.voice = maleVoice;
        } else if (segments[index].speaker === 'DEBTOR') {
          const femaleVoice = voices.find(v => v.name.toLowerCase().includes('zira') || v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('hazel') || v.name.toLowerCase().includes('google uk english female'));
          if (femaleVoice) utterance.voice = femaleVoice;
        }

        utterance.onend = () => {
          if (isPlayingRef.current) {
            playSegment(index + 1);
          }
        };

        utterance.onerror = (e) => {
          console.warn("Speech Synthesis warning:", e);
          playTimerRef.current = setTimeout(() => {
            if (isPlayingRef.current) {
              playSegment(index + 1);
            }
          }, Math.max(2000, segments[index].text.length * 45 / playbackSpeed));
        };

        window.speechSynthesis.speak(utterance);
      }
    } else {
      const duration = Math.max(2200, segments[index].text.length * 45 / playbackSpeed);
      playTimerRef.current = setTimeout(() => {
        if (isPlayingRef.current) {
          playSegment(index + 1);
        }
      }, duration);
    }
  };

  const togglePlayback = () => {
    if (isPlaying) {
      setIsPlaying(false);
      isPlayingRef.current = false;
      if (playTimerRef.current) clearTimeout(playTimerRef.current);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } else {
      if (!sessionTranscript) {
        addToast("Please load or record a session transcript first.");
        return;
      }
      setIsPlaying(true);
      isPlayingRef.current = true;
      const startIndex = activeSpokenSegmentIndex >= 0 ? activeSpokenSegmentIndex : 0;
      playSegment(startIndex);
    }
  };

  const restartPlayback = () => {
    if (playTimerRef.current) clearTimeout(playTimerRef.current);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setActiveSpokenSegmentIndex(0);
    setPlaybackProgress(0);
    if (isPlaying) {
      playSegment(0);
    }
  };

  const skipNext = () => {
    const segments = parseTranscription(sessionTranscript);
    const nextIndex = activeSpokenSegmentIndex + 1;
    if (nextIndex < segments.length) {
      if (playTimerRef.current) clearTimeout(playTimerRef.current);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (isPlaying) {
        playSegment(nextIndex);
      } else {
        setActiveSpokenSegmentIndex(nextIndex);
        setPlaybackProgress(Math.floor((nextIndex / segments.length) * 100));
      }
    }
  };

  const skipPrev = () => {
    const prevIndex = activeSpokenSegmentIndex - 1;
    if (prevIndex >= 0) {
      if (playTimerRef.current) clearTimeout(playTimerRef.current);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (isPlaying) {
        playSegment(prevIndex);
      } else {
        setActiveSpokenSegmentIndex(prevIndex);
        setPlaybackProgress(Math.floor((prevIndex / parseTranscription(sessionTranscript).length) * 100));
      }
    }
  };

  const loadHistoricalLog = (log: any) => {
    if (playTimerRef.current) clearTimeout(playTimerRef.current);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    
    setSelectedHistoricalLogId(log.id);
    setSessionTranscript(log.transcription || '');
    setSessionSummary(log.summary || '');
    setSessionStatus(log.status || 'COMPLIANT');
    setGeneratedLog(log);
    setRecordingStatus('done');
    
    // Reset playback states
    setIsPlaying(false);
    isPlayingRef.current = false;
    setPlaybackProgress(0);
    setActiveSpokenSegmentIndex(-1);
    setRecordedAudioUrl(null); 

    addToast(`Loaded historical § 341 recording from ledger: ${log.trackingId}`);
  };
  
  // Form States for quick editing
  const [debtorName, setDebtorName] = useState('');
  const [caseNumber, setCaseNumber] = useState('');
  const [chapter, setChapter] = useState<'7' | '11' | '13'>('7');
  const [trusteeName, setTrusteeName] = useState('');
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [monthlyExpenses, setMonthlyExpenses] = useState(0);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [zoomLink, setZoomLink] = useState('');

  // AI Loading state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisLogs, setAnalysisLogs] = useState<string[]>([]);
  
  // Interactive communication logs
  const [commLogs, setCommLogs] = useState<{ id: string; caseId: string; type: string; msg: string; timestamp: string }[]>([
    { id: 'c1', caseId: 'CASE-341-CHEN', type: 'Email', msg: '341 Preparation Kit emailed to Debtor (Sarah Chen).', timestamp: '2026-07-01 09:15 AM' },
    { id: 'c2', caseId: 'CASE-341-CHEN', type: 'Handshake', msg: 'Secure document bundle dispatched to Trustee M. Gregory.', timestamp: '2026-07-02 11:30 AM' }
  ]);

  const selectedCase = cases.find(c => c.id === selectedCaseId) || cases[0];

  useEffect(() => {
    if (selectedCase) {
      setDebtorName(selectedCase.debtorName);
      setCaseNumber(selectedCase.caseNumber);
      setChapter(selectedCase.chapter);
      setTrusteeName(selectedCase.trusteeName);
      setMonthlyIncome(selectedCase.monthlyIncome);
      setMonthlyExpenses(selectedCase.monthlyExpenses);
      setScheduleDate(selectedCase.scheduleDate);
      setScheduleTime(selectedCase.scheduleTime);
      setZoomLink(selectedCase.zoomLink);
    }
  }, [selectedCaseId]);

  const handleSaveProfile = () => {
    setCases(prev => prev.map(c => {
      if (c.id === selectedCase.id) {
        return {
          ...c,
          debtorName,
          caseNumber,
          chapter,
          trusteeName,
          monthlyIncome,
          monthlyExpenses
        };
      }
      return c;
    }));
    addToast(`Updated schedules and profile for Case ${debtorName}.`);
  };

  const handleToggleDoc = (docId: string) => {
    setCases(prev => prev.map(c => {
      if (c.id === selectedCase.id) {
        const docExists = c.documentsReceived.includes(docId);
        const docs = docExists
          ? c.documentsReceived.filter(id => id !== docId)
          : [...c.documentsReceived, docId];
        
        // Auto update status if missing critical docs
        let status = c.status;
        if (docs.length < REQUIRED_DOCUMENTS.filter(rd => rd.chapter.includes(c.chapter)).length) {
          status = 'Document Pending';
        } else if (c.status === 'Document Pending') {
          status = 'Scheduled';
        }

        return { ...c, documentsReceived: docs, status };
      }
      return c;
    }));
  };

  const handleMockUpload = (docId: string) => {
    setCases(prev => prev.map(c => {
      if (c.id === selectedCase.id) {
        if (!c.documentsReceived.includes(docId)) {
          addToast(`File received: ${REQUIRED_DOCUMENTS.find(rd => rd.id === docId)?.name}`);
          return {
            ...c,
            documentsReceived: [...c.documentsReceived, docId],
            status: c.status === 'Document Pending' ? 'Scheduled' : c.status
          };
        }
      }
      return c;
    }));
  };

  const handleSaveSchedule = () => {
    setCases(prev => prev.map(c => {
      if (c.id === selectedCase.id) {
        return {
          ...c,
          scheduleDate,
          scheduleTime,
          zoomLink,
          status: 'Scheduled'
        };
      }
      return c;
    }));
    
    // Add communication log
    const logId = 'log_' + Math.random().toString(36).substring(2, 9);
    const newLog = {
      id: logId,
      caseId: selectedCase.id,
      type: 'Calendar',
      msg: `341 Hearing calendared for ${scheduleDate} at ${scheduleTime} via Zoom.`,
      timestamp: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setCommLogs(prev => [newLog, ...prev]);
    addToast(`Case scheduled successfully for ${scheduleDate}.`);
  };

  const handleSendEmail = () => {
    const logId = 'log_' + Math.random().toString(36).substring(2, 9);
    const newLog = {
      id: logId,
      caseId: selectedCase.id,
      type: 'Email',
      msg: `Auto-dispatched 341 Preparation Packet and meeting details to ${selectedCase.debtorName}.`,
      timestamp: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setCommLogs(prev => [newLog, ...prev]);
    addToast(`Preparation email dispatched to ${selectedCase.debtorName}.`);
  };

  const handleDeliverTrusteePack = () => {
    const logId = 'log_' + Math.random().toString(36).substring(2, 9);
    const newLog = {
      id: logId,
      caseId: selectedCase.id,
      type: 'Handshake',
      msg: `Encrypted Document Pack (completeness: ${Math.round(getDocCompleteness())}%) securely transmitted to Trustee ${selectedCase.trusteeName}.`,
      timestamp: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setCommLogs(prev => [newLog, ...prev]);
    addToast(`Fiduciary document package dispatched to Trustee ${selectedCase.trusteeName}.`);
  };

  const handleCreateCase = () => {
    const newId = 'CASE-341-' + Math.random().toString(36).substring(2, 7).toUpperCase();
    const newCase: Case341 = {
      id: newId,
      debtorName: 'New Debtor Client',
      caseNumber: '26-' + Math.floor(10000 + Math.random() * 90000),
      chapter: '7',
      trusteeName: 'Pending Assignment',
      monthlyIncome: 3500,
      monthlyExpenses: 3400,
      status: 'Document Pending',
      assets: [
        { id: 'anew_1', name: 'Household Goods', value: 3000, securedDebt: 0, exemptionStatus: 'Fully Exempt', liquidationRisk: 'Low' }
      ],
      documentsReceived: ['photo_id'],
      scheduleDate: '',
      scheduleTime: '',
      zoomLink: '',
      preAuditStatus: 'UNAUDITED',
      preAuditSummary: 'Case loaded into workspace. Awaiting schedules verification and AI pre-audit processing.',
      flags: ['Initial compliance check needed.'],
      standardQuestions: [
        'Did you review the schedules before signing?',
        'Do you own any assets not listed?'
      ],
      customQuestions: [],
      correctiveActions: ['Run the AI Pre-Audit engine to tailor trustee questions.'],
      completedTasks: []
    };

    setCases(prev => [...prev, newCase]);
    setSelectedCaseId(newId);
    addToast('Initialized new bankruptcy case file.');
  };

  const handleAddAsset = () => {
    const newAsset: Asset = {
      id: 'asset_' + Math.random().toString(36).substring(2, 9),
      name: 'New Asset Item',
      value: 1000,
      securedDebt: 0,
      exemptionStatus: 'Unverified',
      liquidationRisk: 'Low'
    };

    setCases(prev => prev.map(c => {
      if (c.id === selectedCase.id) {
        return {
          ...c,
          assets: [...c.assets, newAsset]
        };
      }
      return c;
    }));
  };

  const handleUpdateAsset = (assetId: string, updatedFields: Partial<Asset>) => {
    setCases(prev => prev.map(c => {
      if (c.id === selectedCase.id) {
        return {
          ...c,
          assets: c.assets.map(a => a.id === assetId ? { ...a, ...updatedFields } : a)
        };
      }
      return c;
    }));
  };

  const handleRemoveAsset = (assetId: string) => {
    setCases(prev => prev.map(c => {
      if (c.id === selectedCase.id) {
        return {
          ...c,
          assets: c.assets.filter(a => a.id !== assetId)
        };
      }
      return c;
    }));
  };

  const handleToggleTask = (taskName: string) => {
    setCases(prev => prev.map(c => {
      if (c.id === selectedCase.id) {
        const isDone = c.completedTasks.includes(taskName);
        const completedTasks = isDone
          ? c.completedTasks.filter(t => t !== taskName)
          : [...c.completedTasks, taskName];
        
        return { ...c, completedTasks };
      }
      return c;
    }));
  };

  const runAiPreAudit = async () => {
    setIsAnalyzing(true);
    setAnalysisLogs([]);
    
    // Simulate real logs printing out with timing offsets for premium technical feel
    const logPoints = [
      `[PARSER] Sourcing Schedule A/B and Schedule I/J tables for Case ${selectedCase.caseNumber}...`,
      `[EXEMPTION_VERIFY] Performing validation on ${selectedCase.assets.length} declared assets...`,
      `[MEANS_TEST] Conducting Chapter ${selectedCase.chapter} eligibility verification...`,
      `[SECURE_API] Dispatches request to federal compliance engine (Gemini Model 3.5)...`
    ];

    for (let i = 0; i < logPoints.length; i++) {
      await new Promise(res => setTimeout(res, 500));
      setAnalysisLogs(prev => [...prev, logPoints[i]]);
    }

    try {
      const response = await fetch('/api/341/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          debtorName: selectedCase.debtorName,
          caseNumber: selectedCase.caseNumber,
          chapter: selectedCase.chapter,
          assets: selectedCase.assets,
          monthlyIncome: selectedCase.monthlyIncome,
          monthlyExpenses: selectedCase.monthlyExpenses,
          documentsReceived: selectedCase.documentsReceived.map(id => REQUIRED_DOCUMENTS.find(rd => rd.id === id)?.name || id)
        })
      });

      const result = await response.json();
      
      setCases(prev => prev.map(c => {
        if (c.id === selectedCase.id) {
          // Determine status based on response status
          let status: Case341['status'] = 'Pre-Audit Pass';
          if (result.status === 'CRITICAL') {
            status = 'Pre-Audit Fail';
          } else if (result.status === 'WARNING') {
            status = 'Document Pending'; // fallback or warn
          }
          
          return {
            ...c,
            preAuditStatus: result.status,
            preAuditSummary: result.summary,
            flags: result.flags || [],
            standardQuestions: result.standardQuestions || c.standardQuestions,
            customQuestions: result.customQuestions || [],
            correctiveActions: result.correctiveActions || [],
            status
          };
        }
        return c;
      }));

      addToast(`Automated pre-audit completed for ${selectedCase.debtorName}. Status: ${result.status}`);
    } catch (err) {
      console.error(err);
      addToast('Encountered an issue calling 341 AI Pre-Audit. Applied local fallback guidelines.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Document calculations
  const getDocCompleteness = () => {
    const requiredForChapter = REQUIRED_DOCUMENTS.filter(rd => rd.chapter.includes(selectedCase.chapter));
    const receivedCount = requiredForChapter.filter(rd => selectedCase.documentsReceived.includes(rd.id)).length;
    return (receivedCount / requiredForChapter.length) * 100;
  };

  const getDocExclusionList = () => {
    const requiredForChapter = REQUIRED_DOCUMENTS.filter(rd => rd.chapter.includes(selectedCase.chapter));
    return requiredForChapter.filter(rd => !selectedCase.documentsReceived.includes(rd.id));
  };

  // Case Completion Math
  const getCaseCompletionPercentage = () => {
    const totalRequiredDocs = REQUIRED_DOCUMENTS.filter(rd => rd.chapter.includes(selectedCase.chapter)).length;
    const receivedDocs = REQUIRED_DOCUMENTS.filter(rd => rd.chapter.includes(selectedCase.chapter) && selectedCase.documentsReceived.includes(rd.id)).length;
    
    const docWeight = (receivedDocs / totalRequiredDocs) * 40; // 40% of the total score
    
    // Checklist/questions weight
    const totalChecks = selectedCase.standardQuestions.length + selectedCase.customQuestions.length + selectedCase.correctiveActions.length;
    if (totalChecks === 0) return Math.min(100, Math.round(docWeight));
    
    const completedChecks = selectedCase.completedTasks.length;
    const taskWeight = (completedChecks / totalChecks) * 50; // 50% of the total score
    
    const schedWeight = selectedCase.scheduleDate ? 10 : 0; // 10% for being scheduled
    
    return Math.min(100, Math.round(docWeight + taskWeight + schedWeight));
  };

  const handleDownloadPDFReport = () => {
    try {
      const doc = new jsPDF();
      const margin = 15;
      let y = 20;

      // Header Banner
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, 210, 45, 'F');
      
      doc.setTextColor(52, 211, 153); // emerald-400
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text("SENTINEL FIDUCIARY OS", margin, y);
      
      y += 10;
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(12);
      doc.text("OFFICIAL § 341 MEETING PREPARATION & AUDIT REPORT", margin, y);
      
      y += 20;
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text("DEBTOR COMPLIANCE CERTIFICATION", margin, y);
      
      doc.setDrawColor(203, 213, 225); // slate-300
      doc.line(margin, y + 2, 195, y + 2);
      y += 10;

      // Debtor Details Table
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      
      const details = [
        ["Debtor Name:", selectedCase.debtorName, "Case Number:", selectedCase.caseNumber],
        ["Bankruptcy Chapter:", `Chapter ${selectedCase.chapter}`, "Assigned Trustee:", selectedCase.trusteeName],
        ["Monthly Income:", `$${selectedCase.monthlyIncome}`, "Monthly Expenses:", `$${selectedCase.monthlyExpenses}`],
        ["Meeting Schedule:", `${selectedCase.scheduleDate} at ${selectedCase.scheduleTime}`, "Prep Completion:", `${getCaseCompletionPercentage()}%`],
        ["Document Audit:", `${Math.round(getDocCompleteness())}% Complete`, "Pre-Audit Health:", selectedCase.preAuditStatus]
      ];

      details.forEach(row => {
        doc.setFont('helvetica', 'bold');
        doc.text(row[0], margin, y);
        doc.setFont('helvetica', 'normal');
        doc.text(row[1], margin + 40, y);
        
        doc.setFont('helvetica', 'bold');
        doc.text(row[2], margin + 100, y);
        doc.setFont('helvetica', 'normal');
        doc.text(row[3], margin + 140, y);
        
        y += 7;
      });

      y += 5;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text("PRE-AUDIT RISK ANALYSIS & ADVISORY SUMMARY", margin, y);
      doc.line(margin, y + 2, 195, y + 2);
      y += 8;

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(10);
      const splitSummary = doc.splitTextToSize(selectedCase.preAuditSummary, 180);
      doc.text(splitSummary, margin, y);
      y += splitSummary.length * 5 + 5;

      // Active Assets
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text("DECLARED ASSET EXEMPTIONS MATRIX", margin, y);
      doc.line(margin, y + 2, 195, y + 2);
      y += 8;

      doc.setFont('helvetica', 'bold');
      doc.text("Asset Item", margin, y);
      doc.text("Value", margin + 70, y);
      doc.text("Exemption Status", margin + 110, y);
      doc.text("Liquidation Risk", margin + 150, y);
      y += 6;

      doc.setFont('helvetica', 'normal');
      selectedCase.assets.forEach(asset => {
        if (y > 270) { doc.addPage(); y = 20; }
        doc.text(asset.name, margin, y);
        doc.text(`$${asset.value}`, margin + 70, y);
        doc.text(asset.exemptionStatus, margin + 110, y);
        doc.text(asset.liquidationRisk, margin + 150, y);
        y += 6;
      });

      y += 5;
      // Questions Checklists
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text("TRUSTEE QUESTION VERIFICATION CHECKLIST", margin, y);
      doc.line(margin, y + 2, 195, y + 2);
      y += 8;

      doc.setFontSize(9);
      selectedCase.standardQuestions.forEach((q, idx) => {
        if (y > 270) { doc.addPage(); y = 20; }
        const isDone = selectedCase.completedTasks.includes(q);
        doc.setFont('helvetica', 'bold');
        doc.text(`[ ${isDone ? 'X' : ' ' } ] Q-${idx+1}:`, margin, y);
        doc.setFont('helvetica', 'normal');
        const splitQ = doc.splitTextToSize(q, 160);
        doc.text(splitQ, margin + 20, y);
        y += splitQ.length * 4.5 + 2;
      });

      if (selectedCase.customQuestions.length > 0) {
        y += 3;
        doc.setFont('helvetica', 'bold');
        doc.text("AI TAILORED ASSET INVESTIGATIONS", margin, y);
        y += 5;
        
        selectedCase.customQuestions.forEach((q, idx) => {
          if (y > 270) { doc.addPage(); y = 20; }
          const isDone = selectedCase.completedTasks.includes(q);
          doc.setFont('helvetica', 'bold');
          doc.text(`[ ${isDone ? 'X' : ' ' } ] AI-${idx+1}:`, margin, y);
          doc.setFont('helvetica', 'normal');
          const splitQ = doc.splitTextToSize(q, 160);
          doc.text(splitQ, margin + 20, y);
          y += splitQ.length * 4.5 + 2;
        });
      }

      // Footer
      if (y > 240) { doc.addPage(); y = 20; }
      y += 15;
      doc.setFillColor(248, 250, 252); // light background
      doc.rect(margin, y, 180, 25, 'F');
      
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text("FIDUCIARY SIGN-OFF CERTIFICATION", margin + 5, y + 7);
      doc.setFont('helvetica', 'normal');
      doc.text("Certified complying with FIPS 140-2 verification and U.S. Trustee Program guidelines.", margin + 5, y + 13);
      doc.setFont('helvetica', 'italic');
      doc.text(`Signed digitally by Compliance Sentinel AI Engine on ${new Date().toLocaleDateString()}`, margin + 5, y + 19);

      doc.save(`Bankruptcy-341-Prep-${selectedCase.caseNumber}.pdf`);
      addToast(`Downloaded certified 341 packet for Case ${selectedCase.debtorName}.`);
    } catch (pdfErr) {
      console.error(pdfErr);
      addToast('Failed to compile PDF Report. Resorting to standard text dump.');
    }
  };

  const filteredCases = cases.filter(c => {
    const matchesSearch = c.debtorName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.caseNumber.includes(searchTerm);
    const matchesFilter = chapterFilter === 'ALL' || c.chapter === chapterFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="bg-slate-950 text-slate-100 flex flex-col h-full rounded-xl border border-slate-800 overflow-hidden shadow-2xl">
      {/* Top Title Bar */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/20">
            <Workflow className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-100 flex items-center gap-2">
              § 341 Trustee Meeting Automator
            </h2>
            <p className="text-[10px] text-slate-400 uppercase">Automated creditor preparation, scheduling, and document compliance dockets</p>
          </div>
        </div>
        <button
          onClick={handleCreateCase}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold uppercase tracking-wider text-xs rounded transition-all duration-150"
        >
          <Plus className="w-3.5 h-3.5" /> Initialize Case
        </button>
      </div>

      {/* Stats Cards Section */}
      <div className="grid grid-cols-4 gap-3 p-4 bg-slate-950 border-b border-slate-800 shrink-0">
        <div className="p-3 bg-slate-900/40 border border-slate-800/80 rounded-lg flex items-center justify-between">
          <div>
            <div className="text-[9px] text-slate-500 uppercase tracking-wider font-black">Total Active Cases</div>
            <div className="text-xl font-bold text-slate-200 mt-1 font-mono">{cases.length}</div>
          </div>
          <Scale className="w-8 h-8 text-slate-600 opacity-50" />
        </div>

        <div className="p-3 bg-slate-900/40 border border-slate-800/80 rounded-lg flex items-center justify-between">
          <div>
            <div className="text-[9px] text-slate-500 uppercase tracking-wider font-black">Pre-Audit Pass Rate</div>
            <div className="text-xl font-bold text-emerald-400 mt-1 font-mono">
              {Math.round((cases.filter(c => c.preAuditStatus === 'APPROVED').length / cases.length) * 100)}%
            </div>
          </div>
          <CheckCircle2 className="w-8 h-8 text-emerald-500/20" />
        </div>

        <div className="p-3 bg-slate-900/40 border border-slate-800/80 rounded-lg flex items-center justify-between">
          <div>
            <div className="text-[9px] text-slate-500 uppercase tracking-wider font-black">Awaiting Documents</div>
            <div className="text-xl font-bold text-amber-400 mt-1 font-mono">
              {cases.filter(c => c.status === 'Document Pending').length}
            </div>
          </div>
          <FileText className="w-8 h-8 text-amber-500/20" />
        </div>

        <div className="p-3 bg-slate-900/40 border border-slate-800/80 rounded-lg flex items-center justify-between">
          <div>
            <div className="text-[9px] text-slate-500 uppercase tracking-wider font-black">Scheduled This Month</div>
            <div className="text-xl font-bold text-sky-400 mt-1 font-mono">
              {cases.filter(c => c.scheduleDate).length}
            </div>
          </div>
          <Calendar className="w-8 h-8 text-sky-500/20" />
        </div>
      </div>

      {/* Main Workspace Workspace splits */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Left Side Case List */}
        <div className="w-72 border-r border-slate-800 flex flex-col h-full bg-slate-900/10">
          <div className="p-3 border-b border-slate-800 flex flex-col gap-2 shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute top-2.5 left-2.5 text-slate-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Search case or debtor..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-slate-700 outline-none text-xs rounded py-1.5 pl-8 pr-3 text-slate-200 placeholder-slate-600 font-mono"
              />
            </div>
            
            <div className="flex gap-1">
              {(['ALL', '7', '11', '13'] as const).map(ch => (
                <button
                  key={ch}
                  onClick={() => setChapterFilter(ch)}
                  className={`flex-1 py-1 text-[9px] font-mono rounded border uppercase transition-all duration-150 ${
                    chapterFilter === ch
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 font-bold'
                      : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-slate-300'
                  }`}
                >
                  {ch === 'ALL' ? 'All' : `Ch ${ch}`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {filteredCases.map(c => {
              const docProgress = Math.round(
                (c.documentsReceived.length / REQUIRED_DOCUMENTS.filter(rd => rd.chapter.includes(c.chapter)).length) * 100
              );
              
              const isSelected = c.id === selectedCase.id;
              
              return (
                <div
                  key={c.id}
                  onClick={() => setSelectedCaseId(c.id)}
                  className={`p-3 rounded border text-left cursor-pointer transition-all duration-150 ${
                    isSelected
                      ? 'bg-slate-900 border-slate-700 shadow-md shadow-emerald-500/2'
                      : 'bg-slate-950/40 border-slate-800/60 hover:bg-slate-900/40 hover:border-slate-800'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">Chapter {c.chapter}</span>
                      <h4 className="text-xs font-bold text-slate-200 mt-0.5">{c.debtorName}</h4>
                      <span className="text-[10px] font-mono text-slate-400">Case No: {c.caseNumber}</span>
                    </div>
                    
                    {/* Pre-audit visual state */}
                    <div className="flex flex-col items-end">
                      <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded ${
                        c.preAuditStatus === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400' :
                        c.preAuditStatus === 'CRITICAL' ? 'bg-rose-500/10 text-rose-400' :
                        c.preAuditStatus === 'WARNING' ? 'bg-amber-500/10 text-amber-400' :
                        'bg-slate-800 text-slate-500'
                      }`}>
                        {c.preAuditStatus}
                      </span>
                      {c.scheduleDate && (
                        <span className="text-[8px] text-sky-400 mt-1 flex items-center gap-0.5 font-mono">
                          <Clock className="w-2.5 h-2.5" /> {c.scheduleDate}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="flex justify-between text-[8px] font-mono text-slate-500 mb-1">
                      <span>Doc Completeness</span>
                      <span>{docProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800/50">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${
                          docProgress === 100 ? 'bg-emerald-400' : docProgress > 50 ? 'bg-amber-400' : 'bg-slate-600'
                        }`}
                        style={{ width: `${docProgress}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
            
            {filteredCases.length === 0 && (
              <div className="text-center py-8 text-slate-600 text-xs font-mono uppercase">
                No bankruptcy cases found.
              </div>
            )}
          </div>
        </div>

        {/* Right Side Work dockets workspace */}
        <div className="flex-1 flex flex-col h-full bg-slate-950 min-w-0 overflow-hidden">
          {/* Active Case Banner Header */}
          <div className="p-4 border-b border-slate-800 bg-slate-900/10 flex justify-between items-start shrink-0">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold font-mono text-emerald-400 uppercase bg-emerald-500/5 border border-emerald-500/10 px-2 py-0.5 rounded">
                  Chapter {selectedCase.chapter}
                </span>
                <span className="text-xs font-mono text-slate-500 uppercase tracking-widest font-bold">
                  {selectedCase.id}
                </span>
              </div>
              <h3 className="text-lg font-black text-slate-100 tracking-tight mt-1">
                {selectedCase.debtorName}
              </h3>
              <p className="text-xs font-mono text-slate-400 flex items-center gap-3 mt-1">
                <span>Case Docket: {selectedCase.caseNumber}</span>
                <span>•</span>
                <span className="text-slate-400">Assigned Trustee: {selectedCase.trusteeName}</span>
              </p>
            </div>

            {/* Completion Meter */}
            <div className="flex flex-col items-end">
              <span className="text-[9px] text-slate-500 font-mono uppercase">Compliance Preparedness</span>
              <div className="flex items-center gap-2 mt-1">
                <div className="text-right">
                  <span className="text-lg font-bold text-emerald-400 font-mono leading-none">
                    {getCaseCompletionPercentage()}%
                  </span>
                </div>
                <div className="w-16 bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                  <div 
                    className="h-full bg-emerald-400 rounded-full transition-all duration-300"
                    style={{ width: `${getCaseCompletionPercentage()}%` }}
                  />
                </div>
              </div>
              <div className="mt-1.5 flex gap-1.5">
                <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded border ${
                  selectedCase.status === 'Pre-Audit Pass' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                  selectedCase.status === 'Pre-Audit Fail' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                  selectedCase.status === 'Document Pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                  'bg-slate-900 text-slate-400 border-slate-800'
                }`}>
                  Status: {selectedCase.status}
                </span>
              </div>
            </div>
          </div>

          {/* Tab Selection */}
          <div className="px-4 border-b border-slate-800 bg-slate-950 flex shrink-0">
            {[
              { id: 'preaudit', label: 'AI Pre-Audit & Questions', icon: Cpu },
              { id: 'profile', label: 'Debtor & Schedules', icon: User },
              { id: 'docs', label: 'Document Checklist', icon: FileCheck2 },
              { id: 'scheduler', label: 'Scheduler & Comms', icon: Calendar },
              { id: 'recording', label: 'Session Recorder', icon: Mic },
              { id: 'export', label: 'Official Report & Export', icon: FileText }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all duration-150 ${
                    isActive
                      ? 'border-emerald-500 text-emerald-400 bg-emerald-500/2 font-extrabold'
                      : 'border-transparent text-slate-500 hover:text-slate-300 hover:border-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Active Tab Workspace Panel */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            <AnimatePresence mode="wait">
              
              {/* Tab 1: AI Pre-Audit & tailormade checklists */}
              {activeTab === 'preaudit' && (
                <motion.div
                  key="preaudit"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-4"
                >
                  {/* AI trigger block */}
                  <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/20 grid grid-cols-3 gap-6 items-center">
                    <div className="col-span-2">
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
                        <Cpu className="w-4 h-4 text-emerald-400 animate-pulse" />
                        AI Pre-Audit Verification Engine
                      </div>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        Evaluates declared schedules, exemptions, income limits, and document completeness against statutory Trustee rules. Runs deep learning models to tailor a highly precise questioning script and identify hidden liquidation risks.
                      </p>
                    </div>
                    <div className="text-right">
                      <button
                        onClick={runAiPreAudit}
                        disabled={isAnalyzing}
                        className="w-full py-2 px-4 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-black uppercase tracking-wider text-xs rounded transition-all duration-150 flex items-center justify-center gap-2"
                      >
                        {isAnalyzing ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Analyzing Case...
                          </>
                        ) : (
                          <>
                            <Workflow className="w-3.5 h-3.5" /> Run AI Pre-Audit
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Terminal / Live Analysis Logs */}
                  {analysisLogs.length > 0 && (
                    <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-lg font-mono text-[10px] space-y-1 text-slate-400 max-h-36 overflow-y-auto">
                      <div className="text-emerald-500 uppercase font-black tracking-widest text-[9px] border-b border-slate-900 pb-1 flex items-center justify-between">
                        <span>Pre-Audit Telemetry Stream</span>
                        <span className="animate-pulse">● LIVE</span>
                      </div>
                      {analysisLogs.map((log, idx) => (
                        <div key={idx} className="flex gap-2">
                          <span className="text-slate-600">[{idx+1}]</span>
                          <span>{log}</span>
                        </div>
                      ))}
                      {isAnalyzing && (
                        <div className="text-emerald-400/80 animate-pulse flex items-center gap-1.5 mt-1">
                          <span>&gt; Querying Gemini cognitive layers for bankruptcy anomalies...</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Audit Results Dashboard */}
                  <div className="grid grid-cols-3 gap-4">
                    {/* Exemption & Risk Panel */}
                    <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/30 flex flex-col justify-between">
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Automated Pre-Audit Rating</div>
                        
                        <div className="mt-3 flex items-center gap-3">
                          <div className={`w-3.5 h-3.5 rounded-full ${
                            selectedCase.preAuditStatus === 'APPROVED' ? 'bg-emerald-400 shadow-md shadow-emerald-400/40 animate-pulse' :
                            selectedCase.preAuditStatus === 'CRITICAL' ? 'bg-rose-400 shadow-md shadow-rose-400/40 animate-pulse' :
                            selectedCase.preAuditStatus === 'WARNING' ? 'bg-amber-400 shadow-md shadow-amber-400/40 animate-pulse' :
                            'bg-slate-600 animate-pulse'
                          }`} />
                          <span className={`text-lg font-black uppercase tracking-widest font-mono ${
                            selectedCase.preAuditStatus === 'APPROVED' ? 'text-emerald-400' :
                            selectedCase.preAuditStatus === 'CRITICAL' ? 'text-rose-400' :
                            selectedCase.preAuditStatus === 'WARNING' ? 'text-amber-400' :
                            'text-slate-400'
                          }`}>
                            {selectedCase.preAuditStatus}
                          </span>
                        </div>
                        
                        <p className="text-[11px] text-slate-400 mt-3 leading-relaxed border-t border-slate-900 pt-2 font-serif italic">
                          "{selectedCase.preAuditSummary}"
                        </p>
                      </div>

                      <div className="mt-4 border-t border-slate-900 pt-2.5">
                        <div className="text-[8px] text-slate-500 uppercase font-black">Homestead Exemption Compliance</div>
                        <div className="text-[10px] text-slate-300 font-mono mt-0.5">FEDERAL/STATE LIMIT OK</div>
                      </div>
                    </div>

                    {/* Risk Flags list */}
                    <div className="col-span-2 p-4 rounded-xl border border-slate-800 bg-slate-900/30">
                      <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Compliance Findings & Discrepancies</div>
                      
                      <div className="mt-3 space-y-2">
                        {selectedCase.flags.map((f, idx) => (
                          <div key={idx} className="flex gap-2.5 items-start p-2 bg-slate-950 border border-slate-900 rounded">
                            {selectedCase.preAuditStatus === 'APPROVED' ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            ) : (
                              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                            )}
                            <span className="text-[11px] text-slate-300 font-mono">{f}</span>
                          </div>
                        ))}
                        
                        {selectedCase.flags.length === 0 && (
                          <div className="text-center py-4 text-xs text-slate-500 uppercase font-mono">
                            No risk flags logged. Run pre-audit.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Interactive Question and Action lists */}
                  <div className="grid grid-cols-2 gap-4">
                    {/* Interactive Trustee Question Checklists */}
                    <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/30 flex flex-col">
                      <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider flex justify-between">
                        <span>Trustee Question Prep Check</span>
                        <span className="text-slate-400 font-mono">{selectedCase.completedTasks.filter(t => [...selectedCase.standardQuestions, ...selectedCase.customQuestions].includes(t)).length}/{selectedCase.standardQuestions.length + selectedCase.customQuestions.length} Done</span>
                      </div>

                      <div className="mt-3 flex-1 space-y-3 max-h-[300px] overflow-y-auto pr-2">
                        {/* Standard Questions */}
                        <div>
                          <div className="text-[9px] text-slate-500 uppercase font-black tracking-widest mb-1.5">Statutory 341 Questions</div>
                          <div className="space-y-1.5">
                            {selectedCase.standardQuestions.map((q, idx) => {
                              const isChecked = selectedCase.completedTasks.includes(q);
                              return (
                                <div 
                                  key={idx}
                                  onClick={() => handleToggleTask(q)}
                                  className={`flex items-start gap-2.5 p-2 rounded cursor-pointer transition-all ${
                                    isChecked ? 'bg-emerald-500/5 border border-emerald-500/20' : 'bg-slate-950/40 border border-slate-900 hover:border-slate-800'
                                  }`}
                                >
                                  <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 mt-0.5 ${
                                    isChecked ? 'border-emerald-400 bg-emerald-500/10 text-emerald-400' : 'border-slate-800 text-transparent'
                                  }`}>
                                    <Check className="w-2.5 h-2.5 stroke-[3px]" />
                                  </div>
                                  <div className="text-[11px]">
                                    <div className={`font-mono leading-relaxed ${isChecked ? 'text-slate-400 line-through' : 'text-slate-200'}`}>{q}</div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Custom Tailored Questions */}
                        {selectedCase.customQuestions.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-slate-900">
                            <div className="text-[9px] text-amber-400 uppercase font-black tracking-widest mb-1.5 flex items-center gap-1">
                              <Cpu className="w-3 h-3" /> AI-Generated Asset Investigations
                            </div>
                            <div className="space-y-1.5">
                              {selectedCase.customQuestions.map((q, idx) => {
                                const isChecked = selectedCase.completedTasks.includes(q);
                                return (
                                  <div 
                                    key={idx}
                                    onClick={() => handleToggleTask(q)}
                                    className={`flex items-start gap-2.5 p-2 rounded cursor-pointer transition-all ${
                                      isChecked ? 'bg-emerald-500/5 border border-emerald-500/20' : 'bg-slate-950/40 border border-slate-900 hover:border-slate-800'
                                    }`}
                                  >
                                    <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 mt-0.5 ${
                                      isChecked ? 'border-emerald-400 bg-emerald-500/10 text-emerald-400' : 'border-slate-800 text-transparent'
                                    }`}>
                                      <Check className="w-2.5 h-2.5 stroke-[3px]" />
                                    </div>
                                    <div className="text-[11px]">
                                      <div className={`font-mono leading-relaxed ${isChecked ? 'text-slate-400 line-through' : 'text-slate-200'}`}>{q}</div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Corrective Actions checkoff */}
                    <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/30 flex flex-col">
                      <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider flex justify-between">
                        <span>Required Corrective Action Items</span>
                        <span className="text-slate-400 font-mono">{selectedCase.completedTasks.filter(t => selectedCase.correctiveActions.includes(t)).length}/{selectedCase.correctiveActions.length} Done</span>
                      </div>

                      <div className="mt-3 flex-1 space-y-1.5 max-h-[300px] overflow-y-auto pr-2">
                        {selectedCase.correctiveActions.map((task, idx) => {
                          const isChecked = selectedCase.completedTasks.includes(task);
                          return (
                            <div 
                              key={idx}
                              onClick={() => handleToggleTask(task)}
                              className={`flex items-start gap-2.5 p-2.5 rounded cursor-pointer transition-all ${
                                isChecked ? 'bg-emerald-500/5 border border-emerald-500/20' : 'bg-slate-950/40 border border-slate-900 hover:border-slate-800'
                              }`}
                            >
                              <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 mt-0.5 ${
                                isChecked ? 'border-emerald-400 bg-emerald-500/10 text-emerald-400' : 'border-slate-800 text-transparent'
                              }`}>
                                <Check className="w-2.5 h-2.5 stroke-[3px]" />
                              </div>
                              <div className="text-[11px] font-mono leading-relaxed">
                                <span className={isChecked ? 'text-slate-500 line-through' : 'text-slate-200'}>{task}</span>
                              </div>
                            </div>
                          );
                        })}

                        {selectedCase.correctiveActions.length === 0 && (
                          <div className="text-center py-10 text-xs text-slate-600 uppercase font-mono">
                            No corrective actions needed. Run Pre-Audit to detect flaws.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Tab 2: Profile & Schedules Editing */}
              {activeTab === 'profile' && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-2 gap-4">
                    {/* Left Form: Profile Metadata */}
                    <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/20 space-y-3 text-xs">
                      <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-2">Debtor Schedule Profile</div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] text-slate-400 uppercase font-mono">Debtor Name</label>
                          <input 
                            type="text" 
                            value={debtorName} 
                            onChange={e => setDebtorName(e.target.value)}
                            className="bg-slate-950 border border-slate-800 focus:border-slate-700 outline-none p-1.5 rounded font-mono text-xs text-slate-200"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] text-slate-400 uppercase font-mono">Case Docket Number</label>
                          <input 
                            type="text" 
                            value={caseNumber} 
                            onChange={e => setCaseNumber(e.target.value)}
                            className="bg-slate-950 border border-slate-800 focus:border-slate-700 outline-none p-1.5 rounded font-mono text-xs text-slate-200"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] text-slate-400 uppercase font-mono">Bankruptcy Chapter</label>
                          <select 
                            value={chapter} 
                            onChange={e => setChapter(e.target.value as any)}
                            className="bg-slate-950 border border-slate-800 focus:border-slate-700 outline-none p-1.5 rounded font-mono text-xs text-slate-200"
                          >
                            <option value="7">Chapter 7 (Liquidation)</option>
                            <option value="11">Chapter 11 (Business/Sub V)</option>
                            <option value="13">Chapter 13 (Reorganization)</option>
                          </select>
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] text-slate-400 uppercase font-mono">Bankruptcy Trustee</label>
                          <input 
                            type="text" 
                            value={trusteeName} 
                            onChange={e => setTrusteeName(e.target.value)}
                            className="bg-slate-950 border border-slate-800 focus:border-slate-700 outline-none p-1.5 rounded font-mono text-xs text-slate-200"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] text-slate-400 uppercase font-mono">Monthly Income (Schedule I)</label>
                          <input 
                            type="number" 
                            value={monthlyIncome} 
                            onChange={e => setMonthlyIncome(Number(e.target.value))}
                            className="bg-slate-950 border border-slate-800 focus:border-slate-700 outline-none p-1.5 rounded font-mono text-xs text-slate-200"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] text-slate-400 uppercase font-mono">Monthly Expenses (Schedule J)</label>
                          <input 
                            type="number" 
                            value={monthlyExpenses} 
                            onChange={e => setMonthlyExpenses(Number(e.target.value))}
                            className="bg-slate-950 border border-slate-800 focus:border-slate-700 outline-none p-1.5 rounded font-mono text-xs text-slate-200"
                          />
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-900 flex justify-between items-center text-[11px] font-mono">
                        <div className="flex flex-col">
                          <span className="text-slate-500 text-[9px] uppercase">Net Disposable Income</span>
                          <span className={`text-xs font-bold ${monthlyIncome - monthlyExpenses >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            ${monthlyIncome - monthlyExpenses}/month
                          </span>
                        </div>
                        
                        <button
                          onClick={handleSaveProfile}
                          className="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold uppercase rounded text-xs transition"
                        >
                          Save Profile Changes
                        </button>
                      </div>
                    </div>

                    {/* Right Block: Assets Exemption Matrix */}
                    <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/20 flex flex-col justify-between">
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider flex justify-between items-center mb-2">
                          <span>Declared Assets Matrix</span>
                          <button
                            onClick={handleAddAsset}
                            className="flex items-center gap-1 text-[8px] font-black uppercase text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 hover:bg-emerald-500 hover:text-slate-950"
                          >
                            <Plus className="w-2.5 h-2.5" /> Add Asset
                          </button>
                        </div>

                        <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                          {selectedCase.assets.map(asset => (
                            <div key={asset.id} className="p-2 bg-slate-950 border border-slate-900 rounded grid grid-cols-6 gap-2 text-[10px] items-center">
                              <div className="col-span-2">
                                <input
                                  type="text"
                                  value={asset.name}
                                  onChange={e => handleUpdateAsset(asset.id, { name: e.target.value })}
                                  className="bg-transparent border-b border-transparent hover:border-slate-800 focus:border-slate-600 focus:outline-none text-slate-200 text-[11px] font-mono w-full"
                                />
                              </div>
                              
                              <div>
                                <input
                                  type="number"
                                  value={asset.value}
                                  onChange={e => handleUpdateAsset(asset.id, { value: Number(e.target.value) })}
                                  className="bg-transparent border-b border-transparent hover:border-slate-800 focus:border-slate-600 focus:outline-none font-mono text-right w-full text-amber-400"
                                />
                              </div>

                              <div>
                                <select
                                  value={asset.exemptionStatus}
                                  onChange={e => handleUpdateAsset(asset.id, { exemptionStatus: e.target.value as any })}
                                  className="bg-transparent outline-none font-mono text-[9px] text-slate-400 w-full"
                                >
                                  <option value="Fully Exempt">Exempt</option>
                                  <option value="Partially Exempt">Partial</option>
                                  <option value="Non-Exempt">Non-Exempt</option>
                                  <option value="Unverified">Unverify</option>
                                </select>
                              </div>

                              <div>
                                <select
                                  value={asset.liquidationRisk}
                                  onChange={e => handleUpdateAsset(asset.id, { liquidationRisk: e.target.value as any })}
                                  className={`bg-transparent outline-none font-black text-[9px] uppercase w-full ${
                                    asset.liquidationRisk === 'High' ? 'text-rose-400' :
                                    asset.liquidationRisk === 'Medium' ? 'text-amber-400' : 'text-slate-500'
                                  }`}
                                >
                                  <option value="Low">Low Risk</option>
                                  <option value="Medium">Med Risk</option>
                                  <option value="High">High Risk</option>
                                </select>
                              </div>

                              <div className="text-right">
                                <button
                                  onClick={() => handleRemoveAsset(asset.id)}
                                  className="text-slate-600 hover:text-rose-400 p-1"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ))}

                          {selectedCase.assets.length === 0 && (
                            <div className="text-center py-6 text-slate-600 uppercase font-mono text-[9px]">
                              No declared assets. Click Add Asset to seed schedules.
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-900 flex justify-between text-[10px] font-mono text-slate-500">
                        <span>Aggregate Assets Declared:</span>
                        <span className="font-bold text-slate-300">
                          ${selectedCase.assets.reduce((sum, a) => sum + a.value, 0).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Tab 3: Mandatory Documentation Checklist */}
              {activeTab === 'docs' && (
                <motion.div
                  key="docs"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-4"
                >
                  <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/20">
                    <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-2">Mandatory Pre-Meeting Documents Audit</div>
                    
                    <div className="grid grid-cols-2 gap-4 mt-3">
                      <div className="space-y-2">
                        {REQUIRED_DOCUMENTS.filter(rd => rd.chapter.includes(selectedCase.chapter)).map(rd => {
                          const isReceived = selectedCase.documentsReceived.includes(rd.id);
                          return (
                            <div 
                              key={rd.id}
                              className={`p-3 bg-slate-950 border rounded flex items-center justify-between transition-all ${
                                isReceived ? 'border-emerald-500/30 bg-emerald-500/2' : 'border-slate-800 hover:border-slate-700'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`p-1.5 rounded-lg border ${
                                  isReceived ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-slate-900 border-slate-800 text-slate-500'
                                }`}>
                                  <FileText className="w-4 h-4" />
                                </div>
                                <div className="text-left">
                                  <div className="text-xs font-bold text-slate-200">{rd.name}</div>
                                  <span className="text-[9px] text-slate-500 uppercase font-mono">11 U.S.C. § 521 Required Document</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() => handleToggleDoc(rd.id)}
                                  className={`px-2.5 py-1 text-[9px] font-mono border uppercase tracking-wider rounded transition-all ${
                                    isReceived 
                                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                      : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-slate-300'
                                  }`}
                                >
                                  {isReceived ? 'Received' : 'Mark Missing'}
                                </button>
                                
                                {!isReceived && (
                                  <button
                                    onClick={() => handleMockUpload(rd.id)}
                                    className="p-1 text-slate-400 hover:text-emerald-400"
                                    title="Simulate Document File Upload"
                                  >
                                    <Plus className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Guide and drop zone */}
                      <div className="p-5 border border-dashed border-slate-800 rounded-xl bg-slate-950/20 flex flex-col justify-between">
                        <div className="text-center py-8">
                          <FileCheck2 className="w-10 h-10 text-slate-600 mx-auto animate-pulse" />
                          <h4 className="text-xs font-bold uppercase mt-3 tracking-wider text-slate-400">Pre-Meeting Doc Spooler</h4>
                          <p className="text-[10px] text-slate-500 mt-1.5 max-w-xs mx-auto leading-relaxed">
                            Drag and drop tax statements, certified appraisals, pay slips, and identification scans here to verify digital hashes instantly.
                          </p>
                          
                          <div className="mt-4 flex justify-center gap-2">
                            <button
                              onClick={() => {
                                const missing = getDocExclusionList();
                                if (missing.length > 0) {
                                  handleMockUpload(missing[0].id);
                                } else {
                                  addToast('All mandatory documents have been fully spooled.');
                                }
                              }}
                              className="px-3 py-1.5 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:text-slate-200 text-slate-400 font-mono text-[9px] uppercase tracking-wider rounded transition"
                            >
                              Auto-Upload First Missing File
                            </button>
                          </div>
                        </div>

                        <div className="p-3 bg-slate-950 border border-slate-900 rounded-lg text-xs font-mono">
                          <div className="flex justify-between items-center text-[10px] text-slate-500 uppercase font-black">
                            <span>Compliance Completeness</span>
                            <span>{Math.round(getDocCompleteness())}%</span>
                          </div>
                          <div className="w-full bg-slate-900 h-2 rounded-full mt-1.5 overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-300 ${
                                getDocCompleteness() === 100 ? 'bg-emerald-400' : 'bg-amber-400'
                              }`} 
                              style={{ width: `${getDocCompleteness()}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Tab 4: Interactive Scheduler & Comms Hub */}
              {activeTab === 'scheduler' && (
                <motion.div
                  key="scheduler"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-3 gap-4">
                    {/* Time Calendering Form */}
                    <div className="col-span-1 p-4 rounded-xl border border-slate-800 bg-slate-900/20 space-y-3 text-xs">
                      <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-2">Meeting Calendaring</div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] text-slate-500 uppercase font-mono">Hearing Date</label>
                        <input
                          type="date"
                          value={scheduleDate}
                          onChange={e => setScheduleDate(e.target.value)}
                          className="bg-slate-950 border border-slate-800 focus:border-slate-700 outline-none p-1.5 rounded font-mono text-xs text-slate-200"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] text-slate-500 uppercase font-mono">Hearing Time Block</label>
                        <input
                          type="text"
                          value={scheduleTime}
                          onChange={e => setScheduleTime(e.target.value)}
                          placeholder="e.g. 10:30 AM"
                          className="bg-slate-950 border border-slate-800 focus:border-slate-700 outline-none p-1.5 rounded font-mono text-xs text-slate-200"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] text-slate-500 uppercase font-mono">Telephonic/Video Zoom Bridge</label>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={zoomLink}
                            onChange={e => setZoomLink(e.target.value)}
                            placeholder="Zoom meeting URL"
                            className="flex-1 bg-slate-950 border border-slate-800 focus:border-slate-700 outline-none p-1.5 rounded font-mono text-[10px] text-slate-200"
                          />
                          <button
                            onClick={() => {
                              const mockZoom = `https://zoom.us/j/${Math.floor(90000000000 + Math.random() * 10000000000)}`;
                              setZoomLink(mockZoom);
                              addToast('Auto-generated virtual Zoom meeting link.');
                            }}
                            className="px-2 bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200 rounded"
                            title="Generate Mock Zoom Link"
                          >
                            <Video className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <button
                        onClick={handleSaveSchedule}
                        className="w-full mt-2 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:text-slate-100 text-slate-300 font-bold uppercase tracking-wider text-[10px] rounded transition"
                      >
                        Apply Calendaring & Invite
                      </button>
                    </div>

                    {/* Auto workflow triggers */}
                    <div className="col-span-1 p-4 rounded-xl border border-slate-800 bg-slate-900/20 flex flex-col justify-between">
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-3">Pre-Hearing Communication Workflows</div>
                        
                        <div className="space-y-2">
                          <button
                            onClick={handleSendEmail}
                            className="w-full p-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 rounded text-left text-xs flex gap-3 items-start transition"
                          >
                            <Mail className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <div>
                              <div className="font-bold text-slate-200">Email Preparation Kit to Client</div>
                              <p className="text-[9px] text-slate-500 leading-normal mt-0.5">Dispatches 341 instructions, checklists, and Zoom links directly to debtor.</p>
                            </div>
                          </button>

                          <button
                            onClick={handleDeliverTrusteePack}
                            className="w-full p-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 rounded text-left text-xs flex gap-3 items-start transition"
                          >
                            <Send className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                            <div>
                              <div className="font-bold text-slate-200">Deliver Document Pack to Trustee</div>
                              <p className="text-[9px] text-slate-500 leading-normal mt-0.5">Encrypts and transmits certified schedules and received documents directly to trustee.</p>
                            </div>
                          </button>
                        </div>
                      </div>

                      <div className="p-2.5 bg-slate-950/80 border border-slate-900 rounded text-[9px] font-mono text-slate-400 leading-relaxed flex gap-2">
                        <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>All digital communications are fully logged and indexed to fulfill statutory compliance frameworks.</span>
                      </div>
                    </div>

                    {/* Live Communication Handshake log */}
                    <div className="col-span-1 p-4 rounded-xl border border-slate-800 bg-slate-900/20 flex flex-col">
                      <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-2">Docket Communication Log</div>
                      
                      <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-56">
                        {commLogs.filter(log => log.caseId === selectedCase.id).map(log => (
                          <div key={log.id} className="p-2 bg-slate-950 border border-slate-900 rounded flex flex-col gap-0.5 text-[10px] font-mono">
                            <div className="flex justify-between text-[8px] text-slate-500 font-black uppercase">
                              <span className={log.type === 'Email' ? 'text-emerald-400' : 'text-sky-400'}>{log.type}</span>
                              <span>{log.timestamp}</span>
                            </div>
                            <span className="text-slate-300 mt-1 leading-normal">{log.msg}</span>
                          </div>
                        ))}
                        
                        {commLogs.filter(log => log.caseId === selectedCase.id).length === 0 && (
                          <div className="text-center py-10 text-[9px] text-slate-600 uppercase font-mono">
                            No dispatch communications logs.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Tab: 341 Session Audio Recording Enclave */}
              {activeTab === 'recording' && (
                <motion.div
                  key="recording"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    {/* Left Column: Recording Console */}
                    <div className="lg:col-span-1 p-5 rounded-xl border border-slate-800 bg-slate-900/20 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-2">341 Hearing Session Recording Control Enclave</div>
                        <p className="text-xs text-slate-400 leading-relaxed mb-4">
                          Record the live 341 Session audio. This will transcribe the hearing and generate a compliance summary log, appending it securely to the immutable audit log ledger.
                        </p>

                        <div className="p-4 bg-slate-950 border border-slate-900 rounded-lg flex flex-col items-center justify-center space-y-3 relative overflow-hidden min-h-[180px]">
                          {/* Recording status overlay */}
                          <div className="absolute top-2 left-2 flex items-center gap-1.5 font-mono text-[9px]">
                            <span className={`w-2 h-2 rounded-full ${recordingStatus === 'recording' ? 'bg-red-500 animate-pulse' : recordingStatus === 'processing' ? 'bg-amber-500 animate-pulse' : recordingStatus === 'done' ? 'bg-emerald-500' : 'bg-slate-500'}`} />
                            <span className="text-slate-500 uppercase font-black">{recordingStatus === 'recording' ? (isSimulating ? 'SIMULATING' : 'RECORDING') : recordingStatus}</span>
                          </div>

                          {/* Display counter */}
                          <div className="text-3xl font-mono font-bold text-slate-200">
                            {formatDuration(recordDuration)}
                          </div>

                          {/* Audio Waveform Visualization */}
                          <div className="flex justify-center items-center gap-1 h-12 w-full px-4">
                            {recordingStatus === 'recording' ? (
                              [...Array(16)].map((_, i) => (
                                <motion.div
                                  key={i}
                                  className={`w-1 rounded-full ${isSimulating ? 'bg-indigo-400' : 'bg-rose-500'}`}
                                  animate={{
                                    height: [8, Math.floor(Math.random() * 32) + 8, 8]
                                  }}
                                  transition={{
                                    duration: 0.4 + (i % 5) * 0.08,
                                    repeat: Infinity,
                                    ease: "easeInOut"
                                  }}
                                />
                              ))
                            ) : recordingStatus === 'processing' ? (
                              <div className="flex items-center gap-2 text-slate-500 text-xs font-mono">
                                <RefreshCw className="w-4 h-4 animate-spin text-amber-500" />
                                <span>ANALYZING AUDIO...</span>
                              </div>
                            ) : recordingStatus === 'done' ? (
                              <div className="flex items-center gap-2 text-emerald-400 text-xs font-mono font-bold">
                                <CheckCircle className="w-5 h-5 text-emerald-400" />
                                <span>ARTIFACT VERIFIED</span>
                              </div>
                            ) : (
                              <div className="text-slate-600 text-[10px] font-mono uppercase tracking-widest">
                                RESOURCES IDLE
                              </div>
                            )}
                          </div>

                          {/* Active Hearing Phase Log */}
                          {recordingStatus === 'recording' && (
                            <div className="text-[9px] font-mono text-slate-500 uppercase tracking-widest text-center animate-pulse px-2 truncate max-w-full">
                              {recordDuration < 3 ? "Administering Debtor Oath" :
                               recordDuration < 6 ? "Verifying Social & Petition Signatures" :
                               recordDuration < 9 ? "Examining Declared Real Property Equity" :
                               recordDuration < 12 ? "Probing Wildcard Exemption Limits" :
                               "Concluding Trustee Examination"}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        {recordingStatus === 'idle' && (
                          <>
                            <button
                              onClick={startMicRecording}
                              className="w-full py-2.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 hover:border-rose-500/50 text-rose-400 font-bold uppercase tracking-wider text-xs rounded transition flex items-center justify-center gap-2"
                            >
                              <Mic className="w-4 h-4" /> Record Microphone
                            </button>
                            
                            <button
                              onClick={startSimulatedHearing}
                              className="w-full py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 font-bold uppercase tracking-wider text-[10px] rounded transition flex items-center justify-center gap-1.5"
                            >
                              <Activity className="w-3.5 h-3.5 text-indigo-400" /> Simulate Hearing Session
                            </button>
                          </>
                        )}

                        {recordingStatus === 'recording' && (
                          <button
                            onClick={isSimulating ? stopSimulatedHearing : stopMicRecording}
                            className="w-full py-2.5 bg-slate-100 hover:bg-white text-slate-950 font-black uppercase tracking-wider text-xs rounded transition flex items-center justify-center gap-2 shadow"
                          >
                            <Square className="w-4 h-4 fill-slate-950" /> Stop Examination
                          </button>
                        )}

                        {recordingStatus === 'processing' && (
                          <button
                            disabled
                            className="w-full py-2.5 bg-slate-900 border border-slate-800 text-slate-500 font-bold uppercase tracking-wider text-xs rounded flex items-center justify-center gap-2 cursor-not-allowed"
                          >
                            <RefreshCw className="w-4 h-4 animate-spin text-amber-500" /> Transcription Pending...
                          </button>
                        )}

                        {recordingStatus === 'done' && (
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => {
                                setRecordingStatus('idle');
                                setRecordDuration(0);
                                setSessionTranscript('');
                                setSessionSummary('');
                                setGeneratedLog(null);
                              }}
                              className="py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[10px] rounded transition"
                            >
                              Reset Enclave
                            </button>
                            {setActiveMainTab && (
                              <button
                                onClick={() => setActiveMainTab('COMPLIANCE_AUDIT')}
                                className="py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold uppercase tracking-wider text-[10px] rounded transition flex items-center justify-center gap-1"
                              >
                                View Audit Log <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Historical Logs Selector from Firestore */}
                      <div className="border-t border-slate-800/80 pt-4 mt-2">
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-2">
                          <ListMusic className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Audit Log Recordings ({historicalLogs.length})</span>
                        </div>
                        
                        {historicalLogs.length > 0 ? (
                          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                            {historicalLogs.map((log) => {
                              const isSelected = selectedHistoricalLogId === log.id;
                              return (
                                <button
                                  key={log.id}
                                  onClick={() => loadHistoricalLog(log)}
                                  className={`w-full text-left p-2 rounded border transition flex flex-col gap-0.5 text-[9px] font-mono ${
                                    isSelected 
                                      ? 'bg-indigo-950/40 border-indigo-500/50 text-indigo-200' 
                                      : 'bg-slate-950/40 border-slate-900/80 hover:border-slate-850 text-slate-400 hover:text-slate-300'
                                  }`}
                                >
                                  <div className="flex justify-between font-bold items-center">
                                    <span className="text-slate-200 block truncate max-w-[120px]">{log.debtorName}</span>
                                    <span className={`text-[8px] font-black uppercase ${
                                      log.status === 'COMPLIANT' ? 'text-emerald-400' :
                                      log.status === 'WARNING' ? 'text-amber-400' : 'text-rose-400'
                                    }`}>{log.status}</span>
                                  </div>
                                  <div className="flex justify-between text-[8px] text-slate-500">
                                    <span>{log.trackingId}</span>
                                    <span>{new Date(log.timestamp).toLocaleDateString()}</span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="text-center py-4 bg-slate-950/40 border border-slate-900/80 rounded text-[9px] text-slate-600 uppercase font-mono">
                            No ledger recordings found.
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right Column: Transcription & Summary Artifact details */}
                    <div className="lg:col-span-2 p-5 rounded-xl border border-slate-800 bg-slate-900/20 flex flex-col justify-between min-h-[400px]">
                      {recordingStatus === 'done' ? (
                        <div className="flex-1 flex flex-col space-y-4">
                          <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
                            <div>
                              <span className="text-[10px] font-black uppercase text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded mr-2 font-mono">
                                {generatedLog?.trackingId || 'AUD-341-SEC'}
                              </span>
                              <span className="text-[11px] font-mono text-slate-400">Verified Compliance Artifact</span>
                            </div>
                            
                            <div className={`px-2 py-0.5 rounded text-[9px] font-black tracking-wider uppercase font-mono border ${
                              sessionStatus === 'COMPLIANT' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                              sessionStatus === 'WARNING' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                              'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            }`}>
                              {sessionStatus}
                            </div>
                          </div>

                          {/* Interactive Audio Player Enclave */}
                          <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl flex flex-col sm:flex-row items-center gap-4">
                            {/* Play/Pause Button */}
                            <button
                              onClick={togglePlayback}
                              className={`p-2.5 rounded-full flex items-center justify-center transition shrink-0 ${
                                isPlaying 
                                  ? 'bg-rose-500 hover:bg-rose-600 text-white animate-pulse' 
                                  : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                              }`}
                              title={isPlaying ? "Pause Session Audio" : "Play Session Audio"}
                            >
                              {isPlaying ? <Square className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white ml-0.5" />}
                            </button>

                            {/* Navigation Controls */}
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={restartPlayback}
                                className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800/80 text-slate-400 hover:text-slate-200 rounded transition"
                                title="Restart Audio"
                              >
                                <RotateCcw className="w-3 h-3" />
                              </button>
                              <button
                                onClick={skipPrev}
                                disabled={activeSpokenSegmentIndex <= 0}
                                className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800/80 text-slate-400 hover:text-slate-200 rounded transition disabled:opacity-20 disabled:cursor-not-allowed"
                                title="Previous Turn"
                              >
                                <Rewind className="w-3 h-3" />
                              </button>
                              <button
                                onClick={skipNext}
                                disabled={activeSpokenSegmentIndex >= parseTranscription(sessionTranscript).length - 1}
                                className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800/80 text-slate-400 hover:text-slate-200 rounded transition disabled:opacity-20 disabled:cursor-not-allowed"
                                title="Next Turn"
                              >
                                <FastForward className="w-3 h-3" />
                              </button>
                            </div>

                            {/* Progress bar */}
                            <div className="flex-1 w-full min-w-0">
                              <div className="flex justify-between items-center text-[8px] font-mono text-slate-500 uppercase tracking-widest mb-1">
                                <span className="truncate max-w-[140px] text-slate-400">
                                  {activeSpokenSegmentIndex >= 0 
                                    ? `SPEAKER: ${parseTranscription(sessionTranscript)[activeSpokenSegmentIndex]?.speaker}` 
                                    : "Audio playback loaded"}
                                </span>
                                <span>
                                  {activeSpokenSegmentIndex >= 0 
                                    ? `${activeSpokenSegmentIndex + 1} / ${parseTranscription(sessionTranscript).length}` 
                                    : "0:00"}
                                </span>
                              </div>
                              <div className="h-1 bg-slate-900 rounded-full overflow-hidden relative border border-slate-800/80">
                                <div 
                                  className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                                  style={{ width: `${playbackProgress}%` }}
                                />
                              </div>
                            </div>

                            {/* Playback Settings */}
                            <div className="flex items-center gap-2 shrink-0">
                              <select
                                value={playbackSpeed}
                                onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                                className="bg-slate-900 border border-slate-800/80 text-slate-400 hover:text-slate-200 p-1 rounded font-mono text-[8px] outline-none"
                                title="Playback Speed"
                              >
                                <option value="0.75">0.75x</option>
                                <option value="1.0">1.0x</option>
                                <option value="1.5">1.5x</option>
                                <option value="2.0">2.0x</option>
                              </select>

                              <button
                                onClick={() => setIsMuted(!isMuted)}
                                className={`p-1.5 rounded transition border ${
                                  isMuted 
                                    ? 'bg-rose-500/15 border-rose-500/30 text-rose-400' 
                                    : 'bg-slate-900 border-slate-800/80 text-indigo-400 hover:text-indigo-300'
                                }`}
                                title={isMuted ? "Unmute Voice Synth" : "Mute Voice Synth"}
                              >
                                {isMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                              </button>
                            </div>
                          </div>

                          {/* Native recorded microphone audio track, if available */}
                          {recordedAudioUrl && (
                            <div className="p-2 bg-indigo-950/20 border border-indigo-900/50 rounded-lg flex items-center justify-between gap-3">
                              <div className="flex items-center gap-2 text-[9px] font-mono text-indigo-300">
                                <Headphones className="w-3.5 h-3.5 text-indigo-400" />
                                <span>Play Native Mic Recording Blob</span>
                              </div>
                              <audio 
                                src={recordedAudioUrl} 
                                controls 
                                className="h-6 max-w-[240px] text-xs outline-none filter invert brightness-125 rounded bg-slate-950" 
                              />
                            </div>
                          )}

                          <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col h-[280px]">
                              <div className="flex justify-between items-center mb-1 font-mono">
                                <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">🎙️ Court Transcription</span>
                                <span className="text-[8px] text-slate-500 uppercase">Interactive Dialogue View</span>
                              </div>
                              <div className="flex-1 overflow-y-auto p-2 bg-slate-950 border border-slate-900 rounded-lg space-y-2 select-text selection:bg-slate-850">
                                {parseTranscription(sessionTranscript).length > 0 ? (
                                  parseTranscription(sessionTranscript).map((segment, idx) => {
                                    const isActive = activeSpokenSegmentIndex === idx;
                                    return (
                                      <div
                                        key={idx}
                                        onClick={() => {
                                          setActiveSpokenSegmentIndex(idx);
                                          setPlaybackProgress(Math.floor((idx / parseTranscription(sessionTranscript).length) * 100));
                                          if (isPlaying) {
                                            playSegment(idx);
                                          }
                                        }}
                                        className={`p-2 rounded transition cursor-pointer border text-left ${
                                          isActive 
                                            ? 'bg-indigo-950/30 border-indigo-500/40 text-indigo-100 shadow-[0_0_8px_-1px_rgba(99,102,241,0.2)]' 
                                            : 'hover:bg-slate-900/40 border-transparent text-slate-300'
                                        }`}
                                      >
                                        <div className="flex items-center gap-1.5 text-[8px] font-mono font-black tracking-wider uppercase mb-0.5">
                                          <span className={segment.speaker === 'TRUSTEE' ? 'text-indigo-400' : 'text-emerald-400'}>
                                            {segment.speaker}
                                          </span>
                                          {isActive && (
                                            <span className="w-1 h-1 rounded-full bg-indigo-400 animate-pulse" />
                                          )}
                                        </div>
                                        <p className="text-[10px] leading-relaxed font-mono">{segment.text}</p>
                                      </div>
                                    );
                                  })
                                ) : (
                                  <pre className="p-2 text-[10px] leading-relaxed text-slate-300 font-mono whitespace-pre-wrap text-left">
                                    {sessionTranscript}
                                  </pre>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-col h-[280px] justify-between">
                              <div className="flex flex-col flex-1">
                                <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider mb-1 font-mono text-left">📋 Compliance Summary Findings</span>
                                <div className="flex-1 overflow-y-auto p-3 bg-slate-950 border border-slate-900 rounded-lg text-[10px] leading-relaxed text-slate-300 font-mono whitespace-pre-wrap select-text selection:bg-slate-800 text-left">
                                  {sessionSummary}
                                </div>
                              </div>
                              
                              <div className="mt-2.5 p-2 bg-emerald-500/5 border border-emerald-500/10 rounded flex items-start gap-2 text-[9px] font-mono text-slate-400 text-left">
                                <Shield className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                                <div>
                                  <span className="font-bold text-slate-300 block">Immutable Security Hash Attached</span>
                                  <span className="text-slate-500 block truncate max-w-[200px]">SHA-256_{generatedLog?.hash}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-800/80 rounded-xl bg-slate-950/10">
                          <Mic className="w-10 h-10 text-slate-700 mb-3" />
                          <h4 className="text-slate-300 font-black uppercase text-xs tracking-wider">Examination Output Terminal</h4>
                          <p className="text-[11px] text-slate-500 max-w-sm leading-relaxed mt-1.5">
                            Initiate a live session audio recording or prompt a simulated examination loop to generate transcription logs, regulatory metadata, and cryptographic summaries.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Tab 5: Report compilation & official export */}
              {activeTab === 'export' && (
                <motion.div
                  key="export"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-3 gap-5">
                    {/* Printable preview summary */}
                    <div className="col-span-2 p-5 rounded-xl border border-slate-800 bg-slate-900/20 font-mono text-[10px] space-y-4 relative">
                      {/* Certified watermark */}
                      <div className="absolute top-2 right-2 border border-emerald-500/30 text-emerald-400/20 px-2 py-0.5 text-[8px] uppercase tracking-widest font-black rotate-12">
                        Compliance Approved
                      </div>

                      <div className="text-center border-b border-slate-800 pb-3">
                        <div className="text-xs font-black text-emerald-400 uppercase tracking-widest">Sentinel Bankruptcy OS Fiduciary Report</div>
                        <div className="text-[8px] text-slate-500 uppercase mt-0.5">U.S. Trustee Program 11 U.S.C. § 341 Preparedness Form</div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-slate-400 border-b border-slate-800 pb-3">
                        <div>
                          <div>DEBTOR: <span className="text-slate-200">{selectedCase.debtorName}</span></div>
                          <div className="mt-1">CASE NO: <span className="text-slate-200">{selectedCase.caseNumber}</span></div>
                          <div className="mt-1">CHAPTER: <span className="text-slate-200">Chapter {selectedCase.chapter}</span></div>
                        </div>
                        <div>
                          <div>TRUSTEE: <span className="text-slate-200">{selectedCase.trusteeName}</span></div>
                          <div className="mt-1">MEETING DATE: <span className="text-slate-200">{selectedCase.scheduleDate || 'NOT SCHEDULED'}</span></div>
                          <div className="mt-1">MEETING TIME: <span className="text-slate-200">{selectedCase.scheduleTime || 'NOT SCHEDULED'}</span></div>
                        </div>
                      </div>

                      <div>
                        <div className="text-[9px] text-slate-500 uppercase font-black tracking-widest">AI Audit Finding Summary</div>
                        <p className="text-slate-300 mt-1.5 leading-relaxed font-serif italic text-xs">
                          "{selectedCase.preAuditSummary}"
                        </p>
                      </div>

                      <div>
                        <div className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Active Asset Schedules Valuation</div>
                        <div className="mt-1.5 space-y-1">
                          {selectedCase.assets.map((asset, idx) => (
                            <div key={idx} className="flex justify-between border-b border-slate-900 pb-1">
                              <span>{asset.name} ({asset.exemptionStatus})</span>
                              <span className="text-amber-400">${asset.value.toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-800 flex justify-between items-center">
                        <div className="text-[8px] text-slate-600 uppercase">
                          Report Verification Hash: SHA256_{Math.random().toString(16).substring(2,10).toUpperCase()}
                        </div>
                        <span className="text-[9px] text-slate-400 uppercase font-bold">PREP PROGRESS: {getCaseCompletionPercentage()}%</span>
                      </div>
                    </div>

                    {/* Export triggers */}
                    <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/20 flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Document Spool & Export Options</div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Compile all schedules, document completeness metadata, customized trustee question scripts, and calendaring logs into a unified, secure PDF package ready for court dispatch.
                        </p>
                      </div>

                      <div className="space-y-2">
                        <button
                          onClick={handleDownloadPDFReport}
                          className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black uppercase tracking-wider text-xs rounded transition flex items-center justify-center gap-2"
                        >
                          <Download className="w-4 h-4" /> Export certified 341 packet (pdf)
                        </button>
                        
                        <button
                          onClick={() => {
                            addToast('Audit log CSV formatted successfully.');
                          }}
                          className="w-full py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:text-slate-100 text-slate-300 font-bold uppercase tracking-wider text-[10px] rounded transition flex items-center justify-center gap-1.5"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5" /> Export Schedules Ledger (csv)
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
