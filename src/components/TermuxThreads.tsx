import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Terminal as TerminalIcon,
  Cpu,
  Database,
  Play,
  Square,
  RefreshCw,
  Plus,
  Trash2,
  List,
  Activity,
  Info,
  Layers,
  Sparkles,
  Zap,
  HelpCircle,
  Clock,
  Settings,
  Flame,
  Shield,
  Smartphone
} from 'lucide-react';

interface TerminalLine {
  text: string;
  type: 'input' | 'output' | 'error' | 'success' | 'system' | 'banner';
}

interface SystemThread {
  pid: number;
  name: string;
  status: 'RUNNING' | 'PAUSED' | 'IDLE' | 'TERMINATED';
  cpu: number;
  mem: number;
  uptime: number; // in seconds
  role: string;
  loops: number;
  logs: string[];
}

export default function TermuxThreads() {
  // Terminal commands history and active inputs
  const [commandInput, setCommandInput] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [installedPackages, setInstalledPackages] = useState<string[]>(['stable-repo', 'bash', 'coreutils']);
  const [isInstalling, setIsInstalling] = useState(false);
  const [installProgress, setInstallProgress] = useState(0);
  const [installPkgName, setInstallPkgName] = useState('');

  // Initial terminal output lines
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>([
    { text: 'Welcome to Termux!', type: 'banner' },
    { text: 'Wiki:            https://wiki.termux.com', type: 'system' },
    { text: 'Community forum: https://termux.com/community', type: 'system' },
    { text: 'Gitter chat:     https://gitter.im/termux/termux', type: 'system' },
    { text: 'IRC channel:     #termux on freenode', type: 'system' },
    { text: '', type: 'output' },
    { text: 'Working with packages:', type: 'system' },
    { text: '  * Search packages:   pkg search <query>', type: 'system' },
    { text: '  * Install package:   pkg install <package>', type: 'system' },
    { text: '  * Upgrade packages:  pkg upgrade', type: 'system' },
    { text: '', type: 'output' },
    { text: 'Sovereign Trust Thread Control System (v2.6-termux)', type: 'success' },
    { text: 'Type "help" or "thread list" to begin managing active workers.', type: 'output' },
    { text: '', type: 'output' },
  ]);

  // Simulated Fiduciary OS state within Termux
  const [isFiduciaryTampered, setIsFiduciaryTampered] = useState(false);
  const [fiduciaryAccounts, setFiduciaryAccounts] = useState([
    { accountNumber: 'TR-OCC-88392', name: 'The Beverly H. Sterling Trust Pool', value: 15000000, cash: 450000, status: 'NOMINAL' },
    { accountNumber: 'ER-PLAN-90122', name: 'Delta Corp 401(k) Retirement Plan Trust', value: 42500000, cash: 1200000, status: 'NOMINAL' },
    { accountNumber: 'UPM-END-77491', name: 'Manhattan Charitable Foundation Endowment', value: 4850000, cash: 150000, status: 'NOMINAL' }
  ]);

  const [fiduciaryLedger, setFiduciaryLedger] = useState([
    { block: 1, action: 'GENESIS_POOL_ONBOARD', target: 'TR-OCC-88392', amount: 15000000, hash: '0x0000e120bc7fd8fa9a30' },
    { block: 2, action: 'DISCRETIONARY_HEMS_RELEASE', target: 'TR-OCC-88392', amount: 150000, hash: '0x39a1de40fbcd8922de8f' },
    { block: 3, action: 'SWIFT_STATEMENT_RECON', target: 'ER-PLAN-90122', amount: 750000, hash: '0x5c8e3100fe324ab219d1' }
  ]);

  // Simulated Thread Worker State
  const [threads, setThreads] = useState<SystemThread[]>([
    {
      pid: 3012,
      name: 'fiduciary_policy_engine_daemon',
      status: 'RUNNING',
      cpu: 6.5,
      mem: 8.4,
      uptime: 450,
      role: 'Sovereign Fiduciary Trust OS Rule Engine and Ledger Auditor',
      loops: 112,
      logs: [
        '[FIDUCIARY] Kernel initialized with tenant-sovereign-alpha.',
        '[FIDUCIARY] Scanning ledger sequence... Genesis block verified.',
        '[FIDUCIARY] Polling HEMS discretionary distribution cases... All clear.'
      ]
    },
    {
      pid: 2192,
      name: 'circle_cctp_gateway_listener',
      status: 'RUNNING',
      cpu: 5.2,
      mem: 4.5,
      uptime: 3410,
      role: 'Cross-chain bridging listener for USDC',
      loops: 842,
      logs: [
        '[INFO] CCTP Listener initialized on Arbitrum & Base.',
        '[INFO] Syncing block heads for Circle message transmitter...',
        '[OK] Block heads synced. Standing by for deposit events...'
      ]
    },
    {
      pid: 8840,
      name: 'arc_network_adapter_secure',
      status: 'RUNNING',
      cpu: 4.8,
      mem: 3.2,
      uptime: 5120,
      role: 'Zero-trust communication bridge',
      loops: 1450,
      logs: [
        '[SECURE] Key-exchange completed with Reno Hub Node 1.',
        '[TRAFFIC] Adapter active. Encrypted packet relay operational.'
      ]
    },
    {
      pid: 1044,
      name: 'hsm_heartbeat_service',
      status: 'RUNNING',
      cpu: 1.5,
      mem: 2.1,
      uptime: 12450,
      role: 'Hardware Security Module health checks',
      loops: 3120,
      logs: [
        '[HSM] Performing heartbeat loop. HSM status: SECURE_NOMINAL.',
        '[HSM] Key storage cryptographic integrity validated successfully.'
      ]
    },
    {
      pid: 5122,
      name: 'probate_form_indexer_daemon',
      status: 'IDLE',
      cpu: 0.0,
      mem: 1.8,
      uptime: 920,
      role: 'California Probate Forms compiler',
      loops: 104,
      logs: [
        '[DAEMON] Indexer idle. Awaiting file submission triggers.',
        '[OK] California court schemas pre-cached into system memory.'
      ]
    }
  ]);

  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll the Termux window to bottom
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalLines, isInstalling]);

  // Periodic Thread updates (loops incrementing, CPU/Mem fluctuations)
  useEffect(() => {
    const interval = setInterval(() => {
      setThreads(prevThreads =>
        prevThreads.map(t => {
          if (t.status === 'RUNNING') {
            const cpuFluctuate = parseFloat((Math.max(0.1, t.cpu + (Math.random() * 2 - 1))).toFixed(1));
            const memFluctuate = parseFloat((Math.max(0.5, t.mem + (Math.random() * 0.4 - 0.2))).toFixed(1));
            const newUptime = t.uptime + 2;
            const newLoops = t.loops + 1;
            const newLogs = [...t.logs];
            
            // Random logging events
            if (Math.random() > 0.8) {
              let event = '';
              if (t.name === 'fiduciary_policy_engine_daemon') {
                const fEvents = [
                  `[FIDUCIARY] Tick: ${newLoops}. Scanning ledger integrity... ${isFiduciaryTampered ? 'TAMPER DETECTED!' : 'OK'}`,
                  `[FIDUCIARY] Polled pending HEMS cases. Quorum signatures nominal.`,
                  `[FIDUCIARY] Matched Physical Gold HIFO tax lots for audit ledger.`,
                  `[FIDUCIARY] Regular OCC Reg 9 automated asset re-valuation run completed.`
                ];
                event = fEvents[Math.floor(Math.random() * fEvents.length)];
              } else {
                const events = [
                  `[METRICS] CPU usage fluctuating around ${cpuFluctuate}%`,
                  `[PROCESS] Cycle ${newLoops} executed with zero faults.`,
                  `[HEALTH] Nominal parameters maintained. Memory usage is ${memFluctuate}MB`,
                  `[OK] Secure thread handshake confirmed by Root Node B.`
                ];
                event = events[Math.floor(Math.random() * events.length)];
              }
              newLogs.push(event);
              if (newLogs.length > 20) newLogs.shift();
            }

            return {
              ...t,
              cpu: cpuFluctuate,
              mem: memFluctuate,
              uptime: newUptime,
              loops: newLoops,
              logs: newLogs
            };
          }
          return t;
        })
      );
    }, 2000);

    return () => clearInterval(interval);
  }, [isFiduciaryTampered]);

  // Handle auto-generator for new Threads based on users requirements
  const handleAutoGenerate = () => {
    const predefinedNames = [
      'medallion_payout_watchdog',
      'audit_log_hashing_thread',
      'fedwire_gateway_relay',
      'fiduciary_policy_engine_daemon',
      'compliance_watchdog_agent',
      'double_entry_balance_verifier',
      'reconciliation_cron_agent'
    ];
    const roles = [
      'Monitors real-time Medallion payouts against reserves',
      'Hashes audit trail records into local Merkle Trees',
      'Processes incoming Fedwire transaction messages',
      'Sovereign Fiduciary Trust OS Rule Engine and Ledger Auditor',
      'Scans for unauthorized delegation signatures',
      'Recalculates ledger debits and credits continuously',
      'Performs bank account reconciliation matches'
    ];

    const idx = Math.floor(Math.random() * predefinedNames.length);
    const selectedName = predefinedNames[idx];
    const selectedRole = roles[idx];

    // Check if thread already exists
    if (threads.some(t => t.name === selectedName && t.status !== 'TERMINATED')) {
      addTerminalLine(`Thread "${selectedName}" is already active and running!`, 'error');
      return;
    }

    const newPid = Math.floor(1000 + Math.random() * 8999);
    const newThread: SystemThread = {
      pid: newPid,
      name: selectedName,
      status: 'RUNNING',
      cpu: parseFloat((3 + Math.random() * 8).toFixed(1)),
      mem: parseFloat((2 + Math.random() * 10).toFixed(1)),
      uptime: 0,
      role: selectedRole,
      loops: 0,
      logs: [`[SPAWN] Thread auto-generated under PID ${newPid}.`, `[ROLE] ${selectedRole}.`, '[OK] Executing boot scripts...']
    };

    setThreads(prev => [...prev, newThread]);
    addTerminalLine(`[OK] Spawned new Sovereign thread: ${selectedName} (PID ${newPid})`, 'success');
  };

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandInput.trim()) return;

    const cmd = commandInput.trim();
    setCommandHistory(prev => [...prev, cmd]);
    setHistoryIndex(-1);
    addTerminalLine(`~ $ ${cmd}`, 'input');
    setCommandInput('');

    // Process commands
    executeCommand(cmd);
  };

  const addTerminalLine = (text: string, type: TerminalLine['type'] = 'output') => {
    setTerminalLines(prev => [...prev, { text, type }]);
  };

  const executeCommand = (cmdStr: string) => {
    const parts = cmdStr.split(' ');
    const command = parts[0].toLowerCase();
    const args = parts.slice(1);

    switch (command) {
      case 'clear':
        setTerminalLines([]);
        break;

      case 'help':
        addTerminalLine('Available Commands in Termux-Threads:', 'system');
        addTerminalLine('  help                      Show this help message', 'output');
        addTerminalLine('  ls                        List simulated directory files', 'output');
        addTerminalLine('  cat <file>                Display file contents', 'output');
        addTerminalLine('  neofetch                  Display node hardware & system specifications', 'output');
        addTerminalLine('  pkg install <package>     Simulate installing specialized utilities', 'output');
        addTerminalLine('  pkg list                  List active repositories and packages', 'output');
        addTerminalLine('  threads / thread list     View and monitor all active thread daemons', 'output');
        addTerminalLine('  thread spawn <name>       Create a custom worker thread process', 'output');
        addTerminalLine('  thread kill <pid>         Force-stop an active process by PID', 'output');
        addTerminalLine('  thread status <pid>       Display deep logging and metrics of a thread', 'output');
        addTerminalLine('  thread autogenerate       Trigger AI automation generator to stress-test threads', 'success');
        addTerminalLine('  thread pause <pid>        Pause a running thread process', 'output');
        addTerminalLine('  thread resume <pid>       Resume a paused thread process', 'output');
        addTerminalLine('  fiduciary status          Show live Sovereign Fiduciary Trust OS registry', 'output');
        addTerminalLine('  fiduciary audit           Retrieve current audit block ledger sequences', 'output');
        addTerminalLine('  fiduciary verify          Run cryptographic hashing check on the ledger', 'success');
        addTerminalLine('  fiduciary tamper          Simulate a malicious database ledger attack', 'error');
        addTerminalLine('  fiduciary repair          Trigger automatic block re-hash repair', 'success');
        break;

      case 'fiduciary':
        if (!args[0]) {
          addTerminalLine('Fiduciary Subsystem CLI Commands:', 'system');
          addTerminalLine('  fiduciary status          Show live Sovereign Fiduciary Trust OS registry', 'output');
          addTerminalLine('  fiduciary audit           Retrieve current audit block ledger sequences', 'output');
          addTerminalLine('  fiduciary verify          Run cryptographic hashing check on the ledger', 'success');
          addTerminalLine('  fiduciary tamper          Simulate a malicious database ledger attack', 'error');
          addTerminalLine('  fiduciary repair          Trigger automatic block re-hash repair', 'success');
          break;
        }
        const fSub = args[0].toLowerCase();
        if (fSub === 'status') {
          addTerminalLine('=== SOVEREIGN FIDUCIARY REGISTER ===', 'banner');
          fiduciaryAccounts.forEach(acc => {
            addTerminalLine(`Account:   ${acc.name} (${acc.accountNumber})`, 'output');
            addTerminalLine(`Value:     $${acc.value.toLocaleString()} | Cash: $${acc.cash.toLocaleString()}`, 'output');
            addTerminalLine(`Status:    ${acc.status} | Audit Verification: ${isFiduciaryTampered ? 'CRITICAL_FAIL' : 'VERIFIED'}`, isFiduciaryTampered ? 'error' : 'success');
            addTerminalLine('--------------------------------------------', 'system');
          });
        } else if (fSub === 'audit') {
          addTerminalLine('=== CRYPTOGRAPHIC FIDUCIARY AUDIT TRAIL ===', 'banner');
          fiduciaryLedger.forEach(item => {
            const displayHash = isFiduciaryTampered && item.block === 2 ? '0xMALICIOUS_ALTERATION_FAIL' : item.hash;
            addTerminalLine(`Block #${item.block} | ${item.action} | Target: ${item.target}`, 'output');
            addTerminalLine(`  Value: $${item.amount.toLocaleString()} | Checksum: ${displayHash}`, isFiduciaryTampered && item.block === 2 ? 'error' : 'system');
          });
        } else if (fSub === 'verify') {
          addTerminalLine('Initializing SHA-256 state-transition verification...', 'system');
          addTerminalLine('Computing hashes on active block sequence...', 'system');
          setTimeout(() => {
            if (isFiduciaryTampered) {
              addTerminalLine('[FAIL] CRYPTOGRAPHIC INTEGRITY VIOLATION ENCOUNTERED!', 'error');
              addTerminalLine('[FAIL] Block #2 computed hash mismatch. Original state altered!', 'error');
              addTerminalLine('[FAIL] Alert forwarded to Sentinel Fiduciary root nodes.', 'error');
            } else {
              addTerminalLine('[OK] SHA-256 chain validation completed successfully.', 'success');
              addTerminalLine('[OK] All block transition hashes match state-checksums.', 'success');
            }
          }, 300);
        } else if (fSub === 'tamper') {
          setIsFiduciaryTampered(true);
          addTerminalLine('[ATTACK] Maliciously altering Block #2 payload in database...', 'error');
          addTerminalLine('[ATTACK] Injected fraudulent transaction values without re-hashing.', 'error');
          addTerminalLine('[ALERT] Run "fiduciary verify" to test system response.', 'system');
        } else if (fSub === 'repair') {
          setIsFiduciaryTampered(false);
          addTerminalLine('[REPAIR] Re-computing state transition hashes...', 'system');
          addTerminalLine('[REPAIR] Corrected block payloads and restored cryptography.', 'success');
          addTerminalLine('[OK] Chain repair successfully completed.', 'success');
        } else {
          addTerminalLine(`Unknown fiduciary subcommand: "${fSub}"`, 'error');
        }
        break;

      case 'ls':
        addTerminalLine('certs/          probate_deeds/  scripts/       threads/', 'success');
        addTerminalLine('config.json     readme.md       node_modules/  package.json', 'output');
        break;

      case 'cat':
        if (!args[0]) {
          addTerminalLine('Error: "cat" requires a filename argument. Usage: cat readme.md', 'error');
          break;
        }
        const file = args[0].toLowerCase();
        if (file === 'readme.md') {
          addTerminalLine('=== Sovereign Node Termux Thread Console ===', 'banner');
          addTerminalLine('This interface simulates a highly secure Termux client running on a mobile dev terminal.', 'output');
          addTerminalLine('It is connected directly to the Sovereign Trust B-covenant microservices pool.', 'output');
          addTerminalLine('Allows executing thread-level CPU allocations, starting/stopping and monitoring.', 'output');
        } else if (file === 'config.json') {
          addTerminalLine('{', 'output');
          addTerminalLine('  "node_id": "RENO_MAIN_01",', 'output');
          addTerminalLine('  "environment": "termux-container-pro",', 'output');
          addTerminalLine('  "security_level": "ZERO_TRUST_FIPS_140",', 'output');
          addTerminalLine('  "active_ledger_sync": true,', 'output');
          addTerminalLine('  "allowed_threads_max": 16', 'output');
          addTerminalLine('}', 'output');
        } else {
          addTerminalLine(`cat: ${args[0]}: No such file or directory in this environment partition.`, 'error');
        }
        break;

      case 'neofetch':
        addTerminalLine('         /\\_ /\\          root@sovereign-vault-b', 'success');
        addTerminalLine('        ( o.o  )         ----------------------', 'success');
        addTerminalLine('         > ^ <           OS: Termux on Android 14 (Sovereign Node OS)', 'output');
        addTerminalLine('        /  |  \\          Host: Sovereign Trust Node B (Centurion-Edge)', 'output');
        addTerminalLine('       (  _|_  )         Kernel: Linux 6.1.12-sovereign-arm64', 'output');
        addTerminalLine('      /        \\         Uptime: 14 days, 3 hours, 21 mins', 'output');
        addTerminalLine('     |   |  |   |        Shell: bash 5.2.15', 'output');
        addTerminalLine('     |   |  |   |        CPU: ARMv8-A Kryo 8-Core @ 3.20GHz', 'output');
        addTerminalLine('     (___|__|___)        Memory: 11.45 GB / 32.00 GB (35% allocated)', 'output');
        addTerminalLine('                         Active Covenants: Probate Forms & Escrow', 'system');
        break;

      case 'pkg':
        if (!args[0]) {
          addTerminalLine('Usage: pkg [install | list | upgrade | search]', 'error');
          break;
        }
        const subAction = args[0].toLowerCase();
        if (subAction === 'list') {
          addTerminalLine('Instaled Packages:', 'success');
          installedPackages.forEach(p => addTerminalLine(`  - ${p}`, 'output'));
        } else if (subAction === 'install') {
          if (!args[1]) {
            addTerminalLine('Error: Please specify package to install (e.g., pkg install thread-tools)', 'error');
            break;
          }
          const pkg = args[1].toLowerCase();
          triggerPkgInstall(pkg);
        } else if (subAction === 'upgrade') {
          addTerminalLine('All packages are already at their latest versions. Secure updates enforced.', 'success');
        } else {
          addTerminalLine(`Unknown pkg command: "${args[0]}"`, 'error');
        }
        break;

      case 'threads':
      case 'thread':
        handleThreadSubcommand(args);
        break;

      default:
        addTerminalLine(`command not found: "${command}". Type "help" for valid options.`, 'error');
    }
  };

  const handleThreadSubcommand = (args: string[]) => {
    if (!args[0]) {
      addTerminalLine('Thread Subsystem Commands:', 'system');
      addTerminalLine('  thread list           List active background processes / threads', 'output');
      addTerminalLine('  thread spawn <name>   Create and boot a new background worker process', 'output');
      addTerminalLine('  thread kill <pid>     Stop and purge a process from the worker pool', 'output');
      addTerminalLine('  thread status <pid>   Show process logs and live resource utilization', 'output');
      addTerminalLine('  thread pause <pid>    Halt process execution (preserves memory)', 'output');
      addTerminalLine('  thread resume <pid>   Restart a halted process', 'output');
      addTerminalLine('  thread autogenerate   Auto-spawn workloads as system needs arise', 'success');
      return;
    }

    const sub = args[0].toLowerCase();
    const targetArg = args[1];

    if (sub === 'list') {
      addTerminalLine('PID\tNAME\t\tSTATUS\tCPU%\tMEM%\tUPTIME(s)\tROOPS', 'success');
      addTerminalLine('--------------------------------------------------------------------------------', 'system');
      threads.forEach(t => {
        const tab = t.name.length < 16 ? '\t\t' : '\t';
        addTerminalLine(`${t.pid}\t${t.name}${tab}${t.status}\t${t.cpu}%\t${t.mem}MB\t${t.uptime}s\t${t.loops}`, t.status === 'RUNNING' ? 'output' : 'error');
      });
    } else if (sub === 'spawn' || sub === 'start') {
      if (!targetArg) {
        addTerminalLine('Error: Specify a unique name for the new thread (e.g. thread spawn telemetry_relay)', 'error');
        return;
      }
      const existing = threads.find(t => t.name === targetArg && t.status !== 'TERMINATED');
      if (existing) {
        addTerminalLine(`Error: A thread named "${targetArg}" is already active with PID ${existing.pid}`, 'error');
        return;
      }
      const newPid = Math.floor(1000 + Math.random() * 8999);
      const newThread: SystemThread = {
        pid: newPid,
        name: targetArg,
        status: 'RUNNING',
        cpu: 1.2,
        mem: 4.8,
        uptime: 0,
        role: 'Custom Termux Spawned worker thread',
        loops: 0,
        logs: [`[BOOT] Thread spawned via manual Termux CLI.`, `[INIT] PID assigned: ${newPid}`]
      };
      setThreads(prev => [...prev, newThread]);
      addTerminalLine(`[OK] Thread "${targetArg}" launched successfully. PID: ${newPid}`, 'success');
    } else if (sub === 'kill' || sub === 'terminate') {
      if (!targetArg) {
        addTerminalLine('Error: Please specify the PID of the process to kill.', 'error');
        return;
      }
      const pidNum = parseInt(targetArg);
      const index = threads.findIndex(t => t.pid === pidNum);
      if (index === -1) {
        addTerminalLine(`Error: Process with PID ${pidNum} not found.`, 'error');
        return;
      }
      setThreads(prev =>
        prev.map(t => (t.pid === pidNum ? { ...t, status: 'TERMINATED', cpu: 0, mem: 0 } : t))
      );
      addTerminalLine(`[SIGTERM] Sent termination signal to PID ${pidNum}. Process stopped.`, 'success');
    } else if (sub === 'pause') {
      if (!targetArg) {
        addTerminalLine('Error: Specify the PID of the process to pause.', 'error');
        return;
      }
      const pidNum = parseInt(targetArg);
      setThreads(prev =>
        prev.map(t => (t.pid === pidNum ? { ...t, status: 'PAUSED', cpu: 0 } : t))
      );
      addTerminalLine(`[HALT] Process PID ${pidNum} paused successfully. Resource cycles halted.`, 'success');
    } else if (sub === 'resume') {
      if (!targetArg) {
        addTerminalLine('Error: Specify the PID of the process to resume.', 'error');
        return;
      }
      const pidNum = parseInt(targetArg);
      setThreads(prev =>
        prev.map(t => (t.pid === pidNum ? { ...t, status: 'RUNNING', cpu: 2.0 } : t))
      );
      addTerminalLine(`[RESUME] Process PID ${pidNum} resumed. Re-allocating core cycles...`, 'success');
    } else if (sub === 'status') {
      if (!targetArg) {
        addTerminalLine('Error: Specify a valid PID to inspect status.', 'error');
        return;
      }
      const pidNum = parseInt(targetArg);
      const t = threads.find(x => x.pid === pidNum);
      if (!t) {
        addTerminalLine(`Error: Thread with PID ${pidNum} not found.`, 'error');
        return;
      }
      addTerminalLine(`=== THREAD INSPECTION RECORD (PID: ${t.pid}) ===`, 'banner');
      addTerminalLine(`Name:        ${t.name}`, 'output');
      addTerminalLine(`Status:      ${t.status}`, t.status === 'RUNNING' ? 'success' : 'error');
      addTerminalLine(`Role:        ${t.role}`, 'output');
      addTerminalLine(`Uptime:      ${t.uptime} seconds`, 'output');
      addTerminalLine(`CPU Share:   ${t.cpu}%`, 'output');
      addTerminalLine(`Memory Pool: ${t.mem} MB`, 'output');
      addTerminalLine(`Cycles run:  ${t.loops} operations`, 'output');
      addTerminalLine('Process Logs:', 'system');
      t.logs.forEach(l => addTerminalLine(`  ${l}`, 'output'));
    } else if (sub === 'autogenerate' || sub === 'auto') {
      handleAutoGenerate();
    } else {
      addTerminalLine(`Unknown thread command parameter: "${sub}"`, 'error');
    }
  };

  const triggerPkgInstall = (pkgName: string) => {
    setIsInstalling(true);
    setInstallPkgName(pkgName);
    setInstallProgress(0);

    const interval = setInterval(() => {
      setInstallProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsInstalling(false);
            setInstalledPackages(prevPkgs => [...prevPkgs, pkgName]);
            addTerminalLine(`[OK] Successfully installed package: ${pkgName}`, 'success');
            if (pkgName === 'thread-tools' || pkgName === 'threading') {
              addTerminalLine('System unlocked "thread autogenerate" shortcut features.', 'success');
            }
          }, 400);
          return 100;
        }
        return prev + 15;
      });
    }, 150);
  };

  // Keyboard shortcut arrows for history
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      const nextIndex = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setCommandInput(commandHistory[nextIndex]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      const nextIndex = historyIndex + 1;
      if (nextIndex >= commandHistory.length) {
        setHistoryIndex(-1);
        setCommandInput('');
      } else {
        setHistoryIndex(nextIndex);
        setCommandInput(commandHistory[nextIndex]);
      }
    }
  };

  // Calculate stats for thread deck
  const activeCount = threads.filter(t => t.status === 'RUNNING').length;
  const avgCpu = (threads.reduce((acc, t) => acc + t.cpu, 0)).toFixed(1);
  const totalMem = (threads.reduce((acc, t) => acc + t.mem, 0)).toFixed(1);

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden" id="termux-threads-root">
      <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(30,41,59,0.05)_10px,rgba(30,41,59,0.05)_20px)] pointer-events-none" />
      
      {/* Header section with status badges */}
      <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400">
              <TerminalIcon size={18} className="animate-pulse" />
            </span>
            <h2 className="text-sm font-black text-slate-200 uppercase tracking-widest font-mono">
              Termux Thread Dispatcher
            </h2>
          </div>
          <p className="text-[10px] text-slate-400 font-mono mt-1">
            Secure client-side emulator interfacing with physical Sovereign Trust thread layers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleAutoGenerate}
            className="px-3.5 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-xl text-[9px] font-bold uppercase tracking-widest transition-all font-mono flex items-center gap-1.5 active:scale-95"
            title="Automatically spawn workload thread for stress test"
          >
            <Sparkles size={10} className="animate-spin" /> Auto-Generate Thread
          </button>
          
          <span className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-xl text-[9px] font-black text-emerald-400 uppercase tracking-widest font-mono flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" /> {activeCount} Active
          </span>
          <span className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-xl text-[9px] font-black text-blue-400 uppercase tracking-widest font-mono">
            Avg CPU: {avgCpu}%
          </span>
          <span className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-xl text-[9px] font-black text-purple-400 uppercase tracking-widest font-mono">
            RAM Pool: {totalMem} MB
          </span>
        </div>
      </div>

      {/* Main Grid: Interactive Termux (Left) and Thread Monitor Deck (Right) */}
      <div className="relative z-10 grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Termux Terminal Simulator Box (7 Columns) */}
        <div className="xl:col-span-7 flex flex-col">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-inner flex flex-col h-[520px]">
            
            {/* Termux Header Info bar */}
            <div className="px-4 py-2 bg-slate-950/80 border-b border-slate-800 flex justify-between items-center text-[10px] font-mono text-slate-400">
              <div className="flex items-center gap-1.5">
                <Smartphone size={12} className="text-slate-500" />
                <span>Termux Console (bash)</span>
              </div>
              <div className="flex items-center gap-3">
                <span>PID: 312</span>
                <span className="text-emerald-500 font-bold">● CONNECTED</span>
              </div>
            </div>

            {/* Terminal output lines area */}
            <div className="p-4 flex-1 overflow-y-auto font-mono text-xs space-y-1.5 bg-slate-950 text-slate-300 selection:bg-emerald-500 selection:text-slate-950">
              {terminalLines.map((line, i) => {
                let colorClass = 'text-slate-300';
                if (line.type === 'input') colorClass = 'text-emerald-400 font-semibold';
                if (line.type === 'error') colorClass = 'text-rose-400 font-bold';
                if (line.type === 'success') colorClass = 'text-cyan-400 font-semibold';
                if (line.type === 'system') colorClass = 'text-slate-500';
                if (line.type === 'banner') colorClass = 'text-rose-500 font-black tracking-tight uppercase';

                return (
                  <div key={i} className={`whitespace-pre-wrap ${colorClass}`}>
                    {line.text}
                  </div>
                );
              })}

              {/* Package installation screen overlay */}
              {isInstalling && (
                <div className="mt-2 p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1 text-[11px]">
                  <p className="text-emerald-400 font-black uppercase tracking-widest text-[9px] font-mono">
                    Installing package: {installPkgName}...
                  </p>
                  <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                    <div 
                      className="bg-emerald-500 h-full transition-all duration-150" 
                      style={{ width: `${installProgress}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                    <span>Retrieving mirrors...</span>
                    <span>{installProgress}%</span>
                  </div>
                </div>
              )}

              <div ref={terminalEndRef} />
            </div>

            {/* Quick Helper touch keys for Termux style */}
            <div className="px-3 py-1.5 bg-slate-950 border-t border-slate-800/60 flex items-center gap-1 overflow-x-auto text-[10px] font-mono text-slate-400">
              <span className="px-2 py-0.5 bg-slate-900 border border-slate-800/80 rounded hover:text-slate-200 cursor-pointer" onClick={() => executeCommand('help')}>HELP</span>
              <span className="px-2 py-0.5 bg-slate-900 border border-slate-800/80 rounded hover:text-slate-200 cursor-pointer" onClick={() => executeCommand('neofetch')}>NEOFETCH</span>
              <span className="px-2 py-0.5 bg-slate-900 border border-slate-800/80 rounded hover:text-slate-200 cursor-pointer" onClick={() => executeCommand('thread list')}>THREADS</span>
              <span className="px-2 py-0.5 bg-slate-900 border border-slate-800/80 rounded hover:text-slate-200 cursor-pointer" onClick={() => executeCommand('pkg install thread-tools')}>PKG INSTALL</span>
              <span className="px-2 py-0.5 bg-slate-900 border border-slate-800/80 rounded hover:text-slate-200 cursor-pointer" onClick={() => executeCommand('clear')}>CLEAR</span>
              <span className="ml-auto px-2 py-0.5 bg-slate-900 border border-slate-800/80 rounded hover:text-slate-200 cursor-pointer text-rose-400 font-bold" onClick={handleAutoGenerate}>AUTO_GEN</span>
            </div>

            {/* Interactive command input form */}
            <form onSubmit={handleCommandSubmit} className="px-4 py-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2">
              <span className="text-emerald-500 font-black font-mono text-xs select-none">~ $</span>
              <input
                type="text"
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder='Type a command (e.g. "thread list", "help")...'
                className="bg-transparent text-slate-100 font-mono text-xs outline-none flex-1 border-none focus:ring-0 p-0"
                autoComplete="off"
                autoCapitalize="none"
              />
              <button 
                type="submit" 
                className="p-1 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-slate-950 border border-emerald-500/20 rounded-lg transition-all"
              >
                <Plus size={14} />
              </button>
            </form>

          </div>
        </div>

        {/* Real-time Thread Worker Monitor Deck (5 Columns) */}
        <div className="xl:col-span-5 space-y-4">
          
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 space-y-4 h-[520px] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
                <Cpu size={14} className="text-emerald-400" /> Live Sovereign Threads Deck
              </h3>
              <span className="text-[10px] text-slate-500 font-mono">
                Total Allocated: {threads.length}
              </span>
            </div>

            <div className="space-y-3">
              {threads.map((t) => {
                let statusColor = 'bg-slate-800 text-slate-400 border-slate-700';
                if (t.status === 'RUNNING') statusColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
                if (t.status === 'PAUSED') statusColor = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
                if (t.status === 'TERMINATED') statusColor = 'bg-rose-500/10 text-rose-400 border-rose-500/20';

                return (
                  <div 
                    key={t.pid} 
                    className="p-3.5 bg-slate-950 border border-slate-800/80 rounded-2xl hover:border-slate-700 transition-all space-y-2.5 relative group"
                  >
                    {/* Thread Info Line */}
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-black font-mono text-slate-200">
                            {t.name}
                          </span>
                          <span className="text-[9px] text-slate-500 font-mono">
                            PID {t.pid}
                          </span>
                        </div>
                        <p className="text-[9px] text-slate-400 font-sans mt-0.5">
                          {t.role}
                        </p>
                      </div>

                      <span className={`px-2 py-0.5 border text-[8px] font-bold uppercase tracking-wider font-mono rounded ${statusColor}`}>
                        {t.status}
                      </span>
                    </div>

                    {/* Resources Progress bars (CPU & MEM) */}
                    <div className="grid grid-cols-2 gap-3 text-[9px] font-mono">
                      <div className="space-y-1">
                        <div className="flex justify-between text-slate-500">
                          <span>CPU UTILITY</span>
                          <span className="text-emerald-400 font-bold">{t.cpu}%</span>
                        </div>
                        <div className="w-full bg-slate-900 rounded-full h-1 overflow-hidden">
                          <div 
                            className="bg-emerald-400 h-full transition-all duration-500" 
                            style={{ width: `${Math.min(100, t.cpu * 10)}%` }}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-slate-500">
                          <span>MEMORY SHARE</span>
                          <span className="text-purple-400 font-bold">{t.mem}MB</span>
                        </div>
                        <div className="w-full bg-slate-900 rounded-full h-1 overflow-hidden">
                          <div 
                            className="bg-purple-400 h-full transition-all duration-500" 
                            style={{ width: `${Math.min(100, t.mem * 4)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Quick Interactive buttons for thread manipulation */}
                    <div className="flex items-center gap-2 pt-1 border-t border-slate-900 text-[8px] font-black uppercase font-mono tracking-widest text-slate-500">
                      <span>Uptime: {t.uptime}s</span>
                      <span className="ml-auto">Cycles: {t.loops}</span>
                      
                      <div className="flex gap-1 ml-2">
                        {t.status === 'RUNNING' ? (
                          <button
                            onClick={() => executeCommand(`thread pause ${t.pid}`)}
                            className="p-1 hover:bg-amber-500/20 hover:text-amber-400 rounded transition-colors"
                            title="Pause Thread process"
                          >
                            <Square size={10} />
                          </button>
                        ) : (
                          t.status === 'PAUSED' && (
                            <button
                              onClick={() => executeCommand(`thread resume ${t.pid}`)}
                              className="p-1 hover:bg-emerald-500/20 hover:text-emerald-400 rounded transition-colors"
                              title="Resume Thread process"
                            >
                              <Play size={10} />
                            </button>
                          )
                        )}
                        
                        {t.status !== 'TERMINATED' && (
                          <button
                            onClick={() => executeCommand(`thread kill ${t.pid}`)}
                            className="p-1 hover:bg-rose-500/20 hover:text-rose-400 rounded transition-colors"
                            title="Kill Thread process"
                          >
                            <Trash2 size={10} />
                          </button>
                        )}
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
