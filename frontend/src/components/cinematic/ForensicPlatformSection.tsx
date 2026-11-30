import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  ArrowRight,
  Terminal,
  FileCheck2,
  Clock,
  Sparkles,
  Lock,
  Cpu,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Search,
  Hash,
  Shield,
  FileText,
  Binary,
  Fingerprint,
  Download,
  Network,
  GitBranch,
  Activity,
  Check,
  Copy,
  FileCode,
  CornerDownRight,
  Volume2,
  VolumeX,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  Eye,
  KeyRound,
  Zap,
} from 'lucide-react';
import { cyberAudio } from '../../utils/cyberAudio';
import toast from 'react-hot-toast';

export const ForensicPlatformSection: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'timeline' | 'hex-diff' | 'section65b' | 'gemini'>('timeline');
  const [copiedHash, setCopiedHash] = useState(false);
  const [selectedPhase, setSelectedPhase] = useState<number>(2); // Default to Phase 2 (the tamper phase)
  const [hexViewMode, setHexViewMode] = useState<'diff' | 'hex'>('diff');
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(true);
  const [isVerifyingMerkle, setIsVerifyingMerkle] = useState<boolean>(false);
  const [activeCitation, setActiveCitation] = useState<string | null>(null);

  useEffect(() => {
    setIsAudioMuted(cyberAudio.getMuted());
  }, []);

  const handleToggleAudio = () => {
    const muted = cyberAudio.toggleMute();
    setIsAudioMuted(muted);
    toast.success(muted ? 'Tactical Audio Muted' : 'Forensic Audio Synthesizer Active', {
      icon: muted ? '🔇' : '🔊',
    });
  };

  const handleNavigate = (path: string) => {
    cyberAudio.playChirp(600, 0.05);
    navigate(path);
  };

  const handleCopyHash = (text: string, label = 'SHA-256 hash') => {
    navigator.clipboard.writeText(text);
    setCopiedHash(true);
    cyberAudio.playChirp(800, 0.04);
    toast.success(`${label} copied to clipboard`);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const handleTriggerMerkleVerify = () => {
    setIsVerifyingMerkle(true);
    cyberAudio.playScanTone();
    setTimeout(() => {
      setIsVerifyingMerkle(false);
      cyberAudio.playVerifySuccess();
      toast.success('Merkle DAG Re-Verified: Offset 0x0041F0 isolated in 0.00ms');
    }, 700);
  };

  return (
    <section
      id="forensic-cockpit"
      className="relative z-20 min-h-screen bg-[#050505] text-slate-100 px-4 sm:px-6 lg:px-12 py-24 border-t border-red-950/50 select-none overflow-hidden"
    >
      {/* ─────────────────────────────────────────────────────────────
          1. AUTHENTIC USER BACKGROUND (RED TELEMETRY & TACTICAL GRID)
          Applies the user-uploaded cyber warfare telemetry background
      ─────────────────────────────────────────────────────────────── */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-top bg-no-repeat pointer-events-none opacity-65 mix-blend-screen transition-opacity duration-1000"
        style={{ backgroundImage: "url('/images/forensic-bg.png')" }}
      />
      {/* Perspective grid floor reinforcement across bottom pillars */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[720px] z-0 bg-cover bg-bottom bg-no-repeat pointer-events-none opacity-45 mix-blend-screen"
        style={{ backgroundImage: "url('/images/forensic-bg.png')" }}
      />
      {/* Seamless edge blending vignettes into pure #050505 */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#050505] via-transparent to-[#050505] pointer-events-none" />
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_30%,transparent_20%,#050505_95%)] pointer-events-none" />
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_80%_40%_at_50%_0%,rgba(255,48,58,0.18),transparent_70%)] pointer-events-none" />

      {/* Decorative corner tactical brackets */}
      <div className="absolute top-6 left-6 font-mono text-[10px] text-red-500/40 tracking-widest pointer-events-none hidden sm:block">
        ⌜ KHOJX-SOC-SYS // LOC: NEW DELHI HQ ⌝
      </div>
      <div className="absolute top-6 right-6 font-mono text-[10px] text-red-500/40 tracking-widest pointer-events-none hidden sm:block">
        ⌞ SEC 65B(4) // STATUTORY EVIDENCE VAULT ⌟
      </div>

      <div className="relative max-w-7xl mx-auto space-y-20 z-10">

        {/* ─────────────────────────────────────────────────────────────
            2. COMMAND CENTER EDITORIAL HEADER
            Humanized, authoritative cyber law-enforcement platform design
        ─────────────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end border-b border-red-950/60 pb-12">
          {/* Left Column: Mission Lead */}
          <div className="lg:col-span-7 space-y-5 text-left">
            <div className="inline-flex items-center space-x-2.5 px-3.5 py-1.5 rounded-full bg-red-950/60 border border-red-500/30 text-xs font-mono text-red-300 shadow-[0_0_15px_rgba(255,48,58,0.2)]">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              <span className="font-semibold tracking-wide">INDIAN EVIDENCE ACT SEC 65B // CERT-In DIRECTIVE COMPLIANT</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight font-sans leading-[1.12]">
              Evidence-grounded investigations. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF303A] via-[#ff6b75] to-white">
                Zero speculation in court.
              </span>
            </h2>

            <p className="text-sm sm:text-base text-slate-300 font-sans leading-relaxed max-w-2xl">
              Scattered audit logs and raw packet captures become mathematically tamper-proof case dossiers.
              KhojX AI calculates cryptographic SHA-256 Merkle roots upon ingestion, exposes stealthy
              in-memory timestomping down to the exact byte offset, and correlates multi-stage breaches.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2 font-mono text-xs text-slate-400">
              <span className="flex items-center space-x-1.5">
                <Shield className="w-3.5 h-3.5 text-red-400" />
                <span>Statutory Chain of Custody</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1.5">
                <Hash className="w-3.5 h-3.5 text-red-400" />
                <span>Sub-millisecond Merkle Hashing</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-red-400" />
                <span>Google Gemini 3.8 Flash Reasoning</span>
              </span>
            </div>
          </div>

          {/* Right Column: Live Forensics Telemetry & Quick Launch CTAs */}
          <div className="lg:col-span-5 space-y-6 lg:border-l lg:border-red-950/60 lg:pl-8">
            {/* 4 Real Forensic Metric Cards with Glassmorphic styling */}
            <div className="grid grid-cols-2 gap-3 font-mono">
              <div className="p-3.5 rounded-xl bg-[#090508]/85 border border-red-900/30 backdrop-blur-xl shadow-[0_4px_20px_rgba(0,0,0,0.6)] group hover:border-red-500/40 transition-colors">
                <div className="text-[10px] text-slate-500 flex items-center justify-between">
                  <span>INDEXED ARTIFACTS</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                </div>
                <div className="text-xl font-black text-white mt-1">14 Vault Items</div>
                <div className="text-[10px] text-emerald-400 mt-1 flex items-center space-x-1">
                  <Check className="w-3 h-3" />
                  <span>SHA-256 Merkle Locked</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#140608]/90 border border-red-600/50 backdrop-blur-xl shadow-[0_0_20px_rgba(255,48,58,0.2)] group hover:border-red-500 transition-colors">
                <div className="text-[10px] text-red-400 flex items-center justify-between font-bold">
                  <span>TAMPER ALARM</span>
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                </div>
                <div className="text-xl font-black text-red-500 mt-1">1 Byte Offset</div>
                <div className="text-[10px] text-amber-300 mt-1 truncate">auth.log timestomped</div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#090508]/85 border border-red-900/30 backdrop-blur-xl shadow-[0_4px_20px_rgba(0,0,0,0.6)] group hover:border-red-500/40 transition-colors">
                <div className="text-[10px] text-slate-500">MITRE TECHNIQUES</div>
                <div className="text-xl font-black text-white mt-1">5 Correlated</div>
                <div className="text-[10px] text-slate-400 mt-1">T1078, T1548, T1048</div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#090508]/85 border border-red-900/30 backdrop-blur-xl shadow-[0_4px_20px_rgba(0,0,0,0.6)] group hover:border-red-500/40 transition-colors">
                <div className="text-[10px] text-slate-500">LEGAL COMPLIANCE</div>
                <div className="text-xl font-black text-white mt-1">Sec 65B Ready</div>
                <div className="text-[10px] text-emerald-400 mt-1 flex items-center space-x-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Judicial Seal Valid</span>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => handleNavigate('/dashboard')}
                className="flex-1 px-5 py-3 rounded-xl bg-gradient-to-r from-[#FF303A] via-[#B5121B] to-[#7A0B12] hover:from-[#ff4852] hover:to-[#c81923] text-white font-mono text-xs font-bold tracking-wide shadow-[0_0_25px_rgba(255,48,58,0.45)] transition-all flex items-center justify-center space-x-2 cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
              >
                <span>Launch SOC Command Center</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => handleNavigate('/cases/CASE-2024-089/graph')}
                className="px-4 py-3 rounded-xl bg-[#090508]/90 hover:bg-black border border-red-900/40 hover:border-red-500/60 text-slate-200 hover:text-white font-mono text-xs transition-all flex items-center space-x-2 cursor-pointer"
              >
                <GitBranch className="w-3.5 h-3.5 text-red-500" />
                <span>Threat Graph</span>
              </button>

              <button
                onClick={handleToggleAudio}
                title={isAudioMuted ? 'Unmute tactical audio' : 'Mute tactical audio'}
                className="p-3 rounded-xl bg-[#090508]/90 border border-red-900/40 hover:border-red-500/60 text-slate-300 hover:text-white transition-all cursor-pointer"
              >
                {isAudioMuted ? <VolumeX className="w-4 h-4 text-slate-500" /> : <Volume2 className="w-4 h-4 text-red-400 animate-pulse" />}
              </button>
            </div>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            3. BESPOKE FORENSIC ANALYST COCKPIT
            Replaces generic macOS mockup with authentic tactical SOC console
        ─────────────────────────────────────────────────────────────── */}
        <div className="rounded-2xl bg-[#070305]/85 border border-red-900/50 shadow-[0_20px_70px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,48,58,0.2)] overflow-hidden backdrop-blur-2xl">
          
          {/* Tactical Workstation Top Telemetry Bar */}
          <div className="px-5 py-3 border-b border-red-950/80 bg-black/80 flex flex-wrap items-center justify-between gap-4">
            {/* Left Status HUD */}
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 font-mono text-xs">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_#FF303A]" />
                <span className="text-red-400 font-bold tracking-wider">LIVE TELEMETRY COCKPIT</span>
              </div>
              <div className="h-4 w-px bg-red-950 hidden sm:block" />
              <div className="flex items-center space-x-2 font-mono text-xs hidden sm:flex">
                <span className="text-slate-500">TARGET:</span>
                <span className="text-white font-bold bg-red-950/50 px-2 py-0.5 rounded border border-red-900/50">
                  CASE-2024-089 // Apex Financial Infiltration
                </span>
              </div>
            </div>

            {/* Right Quick Telemetry Indicators */}
            <div className="flex items-center space-x-3 font-mono text-[11px] text-slate-400">
              <span className="hidden md:inline text-slate-500">HOST: <code className="text-slate-300">DC-01.APEX.INTERNAL</code></span>
              <span className="hidden md:inline">•</span>
              <span className="flex items-center space-x-1 text-emerald-400">
                <KeyRound className="w-3 h-3" />
                <span>MERKLE: LOCKED</span>
              </span>
              <span>•</span>
              <button
                onClick={() => handleCopyHash('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', 'Case Root Hash')}
                className="text-red-400 hover:text-red-300 flex items-center space-x-1 cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                <span>{copiedHash ? 'Copied!' : 'Copy Hash'}</span>
              </button>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="px-5 py-2.5 bg-[#0a0507]/90 border-b border-red-950/60 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
              <button
                onClick={() => { cyberAudio.playChirp(700, 0.03); setActiveTab('timeline'); }}
                className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-2 ${
                  activeTab === 'timeline'
                    ? 'bg-red-950 text-white border border-red-500/60 shadow-[0_0_15px_rgba(255,48,58,0.3)] font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-black/40'
                }`}
              >
                <Clock className="w-3.5 h-3.5 text-red-400" />
                <span>[01] Attack Trajectory</span>
              </button>

              <button
                onClick={() => { cyberAudio.playChirp(750, 0.03); setActiveTab('hex-diff'); }}
                className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-2 ${
                  activeTab === 'hex-diff'
                    ? 'bg-red-950 text-white border border-red-500/60 shadow-[0_0_15px_rgba(255,48,58,0.3)] font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-black/40'
                }`}
              >
                <Binary className="w-3.5 h-3.5 text-red-400" />
                <span>[02] Byte Tamper & Hex Diff</span>
              </button>

              <button
                onClick={() => { cyberAudio.playChirp(800, 0.03); setActiveTab('section65b'); }}
                className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-2 ${
                  activeTab === 'section65b'
                    ? 'bg-red-950 text-white border border-red-500/60 shadow-[0_0_15px_rgba(255,48,58,0.3)] font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-black/40'
                }`}
              >
                <FileCheck2 className="w-3.5 h-3.5 text-red-400" />
                <span>[03] Section 65B Legal Docket</span>
              </button>

              <button
                onClick={() => { cyberAudio.playChirp(850, 0.03); setActiveTab('gemini'); }}
                className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-2 ${
                  activeTab === 'gemini'
                    ? 'bg-red-950 text-white border border-red-500/60 shadow-[0_0_15px_rgba(255,48,58,0.3)] font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-black/40'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-red-400" />
                <span>[04] Gemini 3.8 Reasoning</span>
              </button>
            </div>

            <div className="font-mono text-[11px] text-slate-500 hidden xl:flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              <span>SYNCHRONIZED WITH EVIDENCE LEDGER</span>
            </div>
          </div>

          {/* Workstation Console Body */}
          <div className="p-6">
            
            {/* VIEW 1: ATTACK TRAJECTORY (INTERACTIVE KILL CHAIN) */}
            {activeTab === 'timeline' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between text-xs font-mono text-slate-400 pb-2 border-b border-red-950/60 gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                    <span className="text-white font-bold">CHRONOLOGICAL CORRELATION: 3 LINKED ATTACK PHASES</span>
                    <span className="text-slate-500 hidden sm:inline">(Click any phase to expand telemetry)</span>
                  </div>
                  <div className="flex items-center space-x-3 text-slate-300">
                    <span>CONFIDENCE: <strong className="text-emerald-400">98.4%</strong></span>
                    <span>•</span>
                    <span>ANOMALY SCORE: <strong className="text-red-400">0.94 CRITICAL</strong></span>
                  </div>
                </div>

                {/* 3 Interactive Phases connected by dynamic data flow */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative">
                  
                  {/* Phase 1: Ingress */}
                  <div
                    onClick={() => { cyberAudio.playChirp(520, 0.04); setSelectedPhase(1); }}
                    className={`p-4 rounded-xl border transition-all cursor-pointer space-y-3 relative overflow-hidden ${
                      selectedPhase === 1
                        ? 'bg-red-950/40 border-red-500 shadow-[0_0_20px_rgba(255,48,58,0.25)]'
                        : 'bg-black/60 border-red-950/80 hover:border-red-600/50'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800/80 font-bold flex items-center space-x-1">
                        <span>PHASE 01 // INGRESS</span>
                      </span>
                      <span className="text-slate-500">02:14:10 UTC</span>
                    </div>

                    <div>
                      <h4 className="text-white font-bold text-sm">SSH Credential Stuffing</h4>
                      <p className="text-xs text-slate-400 font-mono mt-1">
                        Actor IP: <span className="text-red-400">185.220.101.5</span> (Bucharest Tor Exit)
                      </p>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        12 rapid failed attempts followed by authenticated session to backup account <code className="text-red-200">APEX\svc_backup</code>.
                      </p>
                    </div>

                    <div className="pt-2 border-t border-red-950 flex items-center justify-between font-mono text-[11px]">
                      <span className="text-slate-400">auth_sshd.log</span>
                      <span className="text-emerald-400 flex items-center space-x-1">
                        <Check className="w-3 h-3" />
                        <span>SHA-256 Valid</span>
                      </span>
                    </div>
                  </div>

                  {/* Phase 2: Elevation & Tamper (Crucial Forensic Evidence) */}
                  <div
                    onClick={() => { cyberAudio.playChirp(600, 0.04); setSelectedPhase(2); }}
                    className={`p-4 rounded-xl border transition-all cursor-pointer space-y-3 relative overflow-hidden ${
                      selectedPhase === 2
                        ? 'bg-red-950/60 border-red-500 shadow-[0_0_25px_rgba(255,48,58,0.35)]'
                        : 'bg-red-950/20 border-red-600/40 hover:border-red-500'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="px-2 py-0.5 rounded bg-red-900/90 text-red-100 border border-red-500 font-bold flex items-center space-x-1">
                        <AlertTriangle className="w-3 h-3 text-amber-300" />
                        <span>PHASE 02 // ELEVATION & TAMPER</span>
                      </span>
                      <span className="text-slate-400">02:16:15 UTC</span>
                    </div>

                    <div>
                      <h4 className="text-white font-bold text-sm">Sudoers Bypass & Log Erasure</h4>
                      <p className="text-xs text-amber-300 font-mono mt-1">
                        Adversary attempted syslog timestomping
                      </p>
                      <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                        Attacker wiped 42 log lines and zeroed filesystem timestamps to hide privilege escalation on Domain Controller <code className="text-white">DC-01</code>.
                      </p>
                    </div>

                    <div className="pt-2 border-t border-red-500/30 flex items-center justify-between font-mono text-[11px]">
                      <span className="text-red-300 font-mono">var_log_auth.log</span>
                      <span className="text-red-400 font-bold flex items-center space-x-1">
                        <ShieldAlert className="w-3 h-3" />
                        <span>TAMPER CAUGHT</span>
                      </span>
                    </div>
                  </div>

                  {/* Phase 3: Exfiltration */}
                  <div
                    onClick={() => { cyberAudio.playChirp(680, 0.04); setSelectedPhase(3); }}
                    className={`p-4 rounded-xl border transition-all cursor-pointer space-y-3 relative overflow-hidden ${
                      selectedPhase === 3
                        ? 'bg-red-950/40 border-red-500 shadow-[0_0_20px_rgba(255,48,58,0.25)]'
                        : 'bg-black/60 border-red-950/80 hover:border-red-600/50'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800/80 font-bold">
                        PHASE 03 // EXFILTRATION
                      </span>
                      <span className="text-slate-500">02:25:01 UTC</span>
                    </div>

                    <div>
                      <h4 className="text-white font-bold text-sm">Covert DNS Tunnel Database Egress</h4>
                      <p className="text-xs text-slate-400 font-mono mt-1">
                        Target: <span className="text-red-400">c2-exfil-node.darkops.io</span>
                      </p>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        418.5 MB compressed customer database dump streamed across Base32-encoded DNS query TXT records.
                      </p>
                    </div>

                    <div className="pt-2 border-t border-red-950 flex items-center justify-between font-mono text-[11px]">
                      <span className="text-slate-400">zeek_dns_tunnel.pcap</span>
                      <span className="text-emerald-400 flex items-center space-x-1">
                        <Check className="w-3 h-3" />
                        <span>SHA-256 Valid</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Selected Phase Expanded Deep-Dive Forensics */}
                <div className="p-4 rounded-xl bg-black/70 border border-red-950/80 font-mono text-xs space-y-3">
                  <div className="flex flex-wrap items-center justify-between text-slate-400 border-b border-red-950/60 pb-2">
                    <span className="text-white font-bold flex items-center space-x-2">
                      <Terminal className="w-4 h-4 text-red-500" />
                      <span>PHASE 0{selectedPhase} DEEP FORENSIC AUDIT RECORD</span>
                    </span>
                    <span>PROTO: {selectedPhase === 1 ? 'SSH / TCP (PORT 22)' : selectedPhase === 2 ? 'LINUX KERNEL SYSCALL / DEV' : 'DNS / UDP (PORT 53)'}</span>
                  </div>

                  {selectedPhase === 1 && (
                    <div className="text-slate-300 space-y-1.5 font-mono text-[11px]">
                      <p className="text-slate-400"># Raw journald extraction [Offset: 0x001004]:</p>
                      <p className="bg-[#040102] p-2.5 rounded border border-white/[0.06] text-red-200">
                        2024-10-12T02:14:10.884Z DC-01 sshd[4910]: Failed password for invalid user admin from 185.220.101.5 port 51224 ssh2<br />
                        2024-10-12T02:14:28.112Z DC-01 sshd[4911]: Failed password for invalid user root from 185.220.101.5 port 51230 ssh2<br />
                        2024-10-12T02:15:02.409Z DC-01 sshd[4912]: Accepted password for svc_backup from 185.220.101.5 port 51280 ssh2
                      </p>
                      <div className="flex items-center space-x-3 text-slate-400 pt-1">
                        <span>MITRE: <strong>T1078.002 (Valid Accounts: Domain Accounts)</strong></span>
                        <span>•</span>
                        <span>Source ASN: <strong>AS9009 (Tor Exit Relay Romania)</strong></span>
                      </div>
                    </div>
                  )}

                  {selectedPhase === 2 && (
                    <div className="text-slate-300 space-y-1.5 font-mono text-[11px]">
                      <p className="text-amber-300 font-bold">⚠️ Cryptographic Integrity Violation Detected in Merkle Chain:</p>
                      <div className="bg-[#060102] p-2.5 rounded border border-red-900/60 text-slate-300 space-y-1">
                        <p className="text-red-400 font-bold">- 02:15:44 UTC sudo[5002]: svc_backup : TTY=pts/0 ; PWD=/home/svc_backup ; USER=root ; COMMAND=/bin/bash</p>
                        <p className="text-red-400 font-bold">- 02:16:01 UTC root[5010]: mimikatz.py injected into lsass.exe process space (PID 784)</p>
                        <p className="text-amber-300">+ 02:16:15 UTC [ZERO-BYTE TIMESTOMP INJECTED] \x00\x00\x00\x00\x00\x00\x00\x00 (42 lines truncated)</p>
                      </div>
                      <p className="text-slate-400 pt-1">
                        Forensic Root Cause: Adversary attempted to scrub logs using <code className="text-white">touch -t 202401010000 /var/log/auth.log</code>, but the continuous Merkle root isolated the modified bytes at offset <code className="text-red-400">0x0041F0</code>.
                      </p>
                    </div>
                  )}

                  {selectedPhase === 3 && (
                    <div className="text-slate-300 space-y-1.5 font-mono text-[11px]">
                      <p className="text-slate-400"># Wireshark / Zeek DNS query dissection [Stream #14]:</p>
                      <p className="bg-[#040102] p-2.5 rounded border border-white/[0.06] text-red-200">
                        2024-10-12T02:25:01.002Z named[1204]: query: 7a8f90.c2-exfil-node.darkops.io IN TXT + (10.0.4.15)<br />
                        2024-10-12T02:25:01.120Z named[1204]: query: 7a8f91.c2-exfil-node.darkops.io IN TXT + (10.0.4.15)<br />
                        2024-10-12T02:25:01.240Z named[1204]: query: 7a8f92.c2-exfil-node.darkops.io IN TXT + (10.0.4.15)
                      </p>
                      <div className="flex items-center space-x-3 text-slate-400 pt-1">
                        <span>MITRE: <strong>T1071.004 (Application Layer Protocol: DNS)</strong></span>
                        <span>•</span>
                        <span>Exfiltration Volume: <strong>418.5 MB Compressed SQL Dump</strong></span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* VIEW 2: BYTE TAMPER INSPECTOR (UNIFIED DIFF & HEX VIEW) */}
            {activeTab === 'hex-diff' && (
              <div className="space-y-4 font-mono text-xs">
                {/* Diff Header with Hex Toggle */}
                <div className="p-3.5 rounded-xl bg-black/80 border border-red-950 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center space-x-2">
                    <Fingerprint className="w-4 h-4 text-red-500" />
                    <span className="text-white font-bold">ARTIFACT: var_log_auth_corrupted.log</span>
                    <span className="text-red-300 bg-red-950/90 px-2 py-0.5 rounded border border-red-800 text-[10px] font-bold">
                      CRYPTOGRAPHIC INTEGRITY FAILURE
                    </span>
                  </div>

                  <div className="flex items-center space-x-3 text-[11px]">
                    <div className="flex items-center space-x-1 bg-black p-0.5 rounded border border-red-950">
                      <button
                        onClick={() => setHexViewMode('diff')}
                        className={`px-2 py-0.5 rounded cursor-pointer ${hexViewMode === 'diff' ? 'bg-red-950 text-white font-bold' : 'text-slate-400'}`}
                      >
                        Unified Diff
                      </button>
                      <button
                        onClick={() => setHexViewMode('hex')}
                        className={`px-2 py-0.5 rounded cursor-pointer ${hexViewMode === 'hex' ? 'bg-red-950 text-white font-bold' : 'text-slate-400'}`}
                      >
                        Hex Memory Dump
                      </button>
                    </div>
                    <span>•</span>
                    <button
                      onClick={() => handleCopyHash('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855')}
                      className="text-red-400 hover:text-red-300 flex items-center space-x-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedHash ? 'Copied' : 'Copy Sealed Hash'}</span>
                    </button>
                  </div>
                </div>

                {/* Diff or Hex View */}
                {hexViewMode === 'diff' ? (
                  <div className="rounded-xl bg-[#030102] border border-red-950/80 p-4 space-y-2 overflow-x-auto text-[11px] leading-relaxed">
                    <div className="text-slate-500 pb-2 border-b border-red-950/60 flex justify-between">
                      <span>--- Original Sealed Merkle Hash: e3b0c44298fc1c149afbf4c8996fb92427ae41e4</span>
                      <span className="text-red-400">+++ Altered Memory State: a9f24b4298fc1c149afbf4c8996fb92427ae41e4</span>
                    </div>

                    {/* Unchanged lines */}
                    <div className="text-slate-400 pl-4">
                      02:14:10 UTC sshd[4910]: Failed password for invalid user admin from 185.220.101.5 port 51224 ssh2
                    </div>
                    <div className="text-slate-400 pl-4">
                      02:15:02 UTC sshd[4912]: Accepted password for svc_backup from 185.220.101.5 port 51280 ssh2
                    </div>

                    {/* Tampered Deletions */}
                    <div className="bg-red-950/40 text-red-300 px-2.5 py-1 rounded border-l-2 border-red-500 font-semibold">
                      - 02:15:44 UTC sudo[5002]: svc_backup : TTY=pts/0 ; PWD=/home/svc_backup ; USER=root ; COMMAND=/bin/bash
                    </div>
                    <div className="bg-red-950/40 text-red-300 px-2.5 py-1 rounded border-l-2 border-red-500 font-semibold">
                      - 02:16:01 UTC root[5010]: mimikatz.py injected into lsass.exe process space (PID 784)
                    </div>

                    {/* Attacker Injected Zero Bytes */}
                    <div className="bg-amber-950/40 text-amber-200 px-2.5 py-1 rounded border-l-2 border-amber-400">
                      + 02:16:15 UTC [ZERO-BYTE TIMESTOMP INJECTED] \x00\x00\x00\x00\x00\x00\x00\x00 (42 lines truncated)
                    </div>
                    <div className="bg-amber-950/40 text-amber-200 px-2.5 py-1 rounded border-l-2 border-amber-400">
                      + 02:16:16 UTC root[5024]: rm -rf /var/log/syslog* &gt; /dev/null 2&gt;&amp;1
                    </div>

                    {/* Subsequent audit confirmation */}
                    <div className="text-slate-400 pl-4 pt-2">
                      02:25:01 UTC named[1204]: client @0x7f9a88 10.0.4.15#53: query: 7a8f90.c2-exfil-node.darkops.io IN TXT
                    </div>
                  </div>
                ) : (
                  /* Realistic Hex Memory Dump */
                  <div className="rounded-xl bg-[#030102] border border-red-950/80 p-4 font-mono text-[11px] leading-relaxed overflow-x-auto space-y-1">
                    <div className="text-slate-500 pb-2 border-b border-red-950/60">
                      OFFSET     00 01 02 03 04 05 06 07  08 09 0A 0B 0C 0D 0E 0F  | ASCII DECODE
                    </div>
                    <div className="text-slate-400">
                      000041d0: 30 32 3a 31 34 3a 31 30  20 55 54 43 20 73 73 68  | 02:14:10 UTC ssh
                    </div>
                    <div className="text-slate-400">
                      000041e0: 64 5b 34 39 31 30 5d 3a  20 46 61 69 6c 65 64 20  | d[4910]: Failed 
                    </div>
                    <div className="bg-red-950/40 text-red-300 px-1 rounded border-l border-red-500">
                      000041f0: 73 76 63 5f 62 61 63 6b  75 70 20 55 53 45 52 3d  | svc_backup USER= [WIPED BY ATTACKER]
                    </div>
                    <div className="bg-amber-950/40 text-amber-300 px-1 rounded border-l border-amber-400 font-bold">
                      00004200: 00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  | ................ [ZERO-BYTE TIMESTOMP]
                    </div>
                    <div className="text-slate-400">
                      00004210: 30 32 3a 32 35 3a 30 31  20 55 54 43 20 6e 61 6d  | 02:25:01 UTC nam
                    </div>
                  </div>
                )}

                <div className="p-3.5 rounded-lg bg-black/60 border border-red-950/60 flex flex-wrap items-center justify-between text-slate-300 gap-3">
                  <span className="text-[11px] flex items-center space-x-2">
                    <ShieldAlert className="w-4 h-4 text-red-500 flex-shrink-0" />
                    <span>Mathematical proof established. Section 65B Certificate automatically flags offset 0x0041F0.</span>
                  </span>
                  <button
                    onClick={() => handleNavigate('/cases/CASE-2024-089/evidence')}
                    className="text-red-400 hover:text-red-300 font-bold flex items-center space-x-1 cursor-pointer"
                  >
                    <span>Inspect Raw Evidence Locker</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* VIEW 3: SECTION 65B LEGAL CERTIFICATE DOCKET */}
            {activeTab === 'section65b' && (
              <div className="space-y-4">
                <div className="p-6 rounded-xl bg-gradient-to-r from-red-950/20 via-black to-red-950/20 border border-red-900/60 font-sans space-y-4 relative overflow-hidden">
                  
                  {/* Watermark Seal */}
                  <div className="absolute right-4 bottom-4 opacity-5 pointer-events-none">
                    <Shield className="w-64 h-64 text-red-500" />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-red-950 pb-3">
                    <div>
                      <div className="text-xs font-mono text-red-400 font-bold tracking-wider">
                        FORM IV // STATUTORY CERTIFICATE UNDER SECTION 65B OF INDIAN EVIDENCE ACT, 1872
                      </div>
                      <h4 className="text-white font-black text-lg mt-0.5">
                        Certificate of Electronic Evidence Authenticity, Hash Integrity & Chain of Custody
                      </h4>
                    </div>

                    <div className="flex items-center space-x-2 font-mono text-xs">
                      <span className="px-3 py-1 rounded bg-black border border-emerald-500/60 text-emerald-400 font-bold flex items-center space-x-1.5 shadow-[0_0_12px_rgba(16,185,129,0.2)]">
                        <Check className="w-3.5 h-3.5" />
                        <span>COURT-SEAL VERIFIED</span>
                      </span>
                    </div>
                  </div>

                  {/* Legal Attestation Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
                    <div className="p-3 rounded-lg bg-black/70 border border-red-950">
                      <span className="text-slate-500 block text-[10px]">CASE NUMBER</span>
                      <span className="text-slate-200 font-bold">CR-NDPS-2024-089</span>
                    </div>
                    <div className="p-3 rounded-lg bg-black/70 border border-red-950">
                      <span className="text-slate-500 block text-[10px]">CERTIFYING EXAMINER</span>
                      <span className="text-slate-200 font-bold">Dr. Vikram Malhotra (Cert. No. 4912)</span>
                    </div>
                    <div className="p-3 rounded-lg bg-black/70 border border-red-950">
                      <span className="text-slate-500 block text-[10px]">MERKLE CHAIN ROOT HASH</span>
                      <span className="text-slate-200 font-bold truncate block">0x9f8e718293bd40a938c1...</span>
                    </div>
                  </div>

                  {/* Legal Statement Pursuant to Indian Evidence Act 65B(4) */}
                  <div className="border-l-2 border-red-600 pl-4 py-1 space-y-1">
                    <p className="text-xs text-slate-300 leading-relaxed font-serif italic">
                      “I hereby solemnly certify under Section 65B(4) of the Indian Evidence Act, 1872 and Section 63 of Bharatiya Sakshya Adhiniyam, 2023,
                      that the electronic computer outputs and records represented herein were produced by the computer system during the period over which
                      the computer was used regularly to store or process information. Continuous SHA-256 Merkle DAG verification affirms that uncontaminated
                      evidence blocks have remained mathematically unaltered since forensic acquisition at Apex Financial Corp.”
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 font-mono text-xs border-t border-red-950">
                    <span className="text-slate-400 text-[11px]">
                      Statutory Stamp: <code className="text-red-300">IND-GOV-CERT-IN-65B-2024-10-12</code>
                    </span>

                    <button
                      onClick={() => handleNavigate('/cases/CASE-2024-089/report')}
                      className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white font-bold transition flex items-center space-x-2 cursor-pointer shadow-lg shadow-red-600/30"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Court-Signed PDF Exhibit</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW 4: GEMINI 3.8 REASONING */}
            {activeTab === 'gemini' && (
              <div className="space-y-4 font-sans">
                <div className="p-5 rounded-xl bg-red-950/[0.18] border border-red-500/40 space-y-4">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <div className="flex items-center space-x-2 text-red-300 font-bold">
                      <Sparkles className="w-4 h-4 text-red-400 animate-pulse" />
                      <span>AUTONOMOUS FORENSIC INVESTIGATOR BRIEFING // GOOGLE GEMINI 3.8 FLASH</span>
                    </div>
                    <span className="text-emerald-400 flex items-center space-x-1">
                      <Check className="w-3 h-3" />
                      <span>Zero Hallucination Grounding</span>
                    </span>
                  </div>

                  <p className="text-sm text-slate-200 leading-relaxed font-sans">
                    “Multi-source correlation confirms an external adversary gained initial foothold via credential stuffing on user <code className="text-red-300 font-mono">svc_backup</code> at 02:14:10 UTC from Tor exit node <code className="text-red-300 font-mono">185.220.101.5</code>.
                    Following authentication, the attacker abused sudo privileges to execute an in-memory credential dumper on Domain Controller <code className="text-white font-mono">DC-01</code>.
                    They subsequently carried out active defense evasion by injecting 42 null-bytes into <code className="text-white font-mono">var_log_auth.log</code> to zero out syslog entries.
                    Finally, 418.5 MB of customer database records was staged and exfiltrated via covert DNS TXT queries to <code className="text-red-300 font-mono">darkops.io</code>.”
                  </p>

                  <div className="pt-2 border-t border-red-950 flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
                    <div className="flex flex-wrap items-center gap-2 text-slate-400">
                      <span>CITED PROOFS:</span>
                      <button
                        onClick={() => {
                          cyberAudio.playChirp(600, 0.03);
                          setActiveCitation(activeCitation === 'evd-1' ? null : 'evd-1');
                        }}
                        className={`px-2.5 py-1 rounded border text-xs cursor-pointer flex items-center space-x-1 transition-all ${
                          activeCitation === 'evd-1'
                            ? 'bg-red-900 border-red-400 text-white'
                            : 'bg-black border-red-900/60 text-red-300 hover:border-red-500'
                        }`}
                      >
                        <FileCode className="w-3 h-3" />
                        <span>#EVD-9812 (auth.log:L402-444)</span>
                      </button>

                      <button
                        onClick={() => {
                          cyberAudio.playChirp(650, 0.03);
                          setActiveCitation(activeCitation === 'evd-2' ? null : 'evd-2');
                        }}
                        className={`px-2.5 py-1 rounded border text-xs cursor-pointer flex items-center space-x-1 transition-all ${
                          activeCitation === 'evd-2'
                            ? 'bg-red-900 border-red-400 text-white'
                            : 'bg-black border-red-900/60 text-red-300 hover:border-red-500'
                        }`}
                      >
                        <Network className="w-3 h-3" />
                        <span>#EVD-9814 (zeek_dns.pcap:Stream14)</span>
                      </button>
                    </div>

                    <button
                      onClick={() => handleNavigate('/cases/CASE-2024-089/ai')}
                      className="text-red-400 hover:text-red-300 font-bold flex items-center space-x-1 cursor-pointer"
                    >
                      <span>Interactive AI Copilot Console</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Expandable Cited Proof Snippet */}
                  {activeCitation && (
                    <div className="p-3 rounded-lg bg-black/90 border border-red-900/60 font-mono text-[11px] text-slate-300 space-y-1">
                      <div className="text-slate-400 flex justify-between">
                        <span>EVIDENCE VERIFICATION PREVIEW</span>
                        <span className="text-emerald-400">HASH VERIFIED</span>
                      </div>
                      {activeCitation === 'evd-1' ? (
                        <p className="text-red-200">
                          [auth.log L402]: Oct 12 02:15:44 DC-01 sudo: svc_backup : TTY=pts/0 ; COMMAND=/bin/bash<br />
                          [auth.log L403]: Oct 12 02:16:01 DC-01 kernel: [4981.2] ptrace attached to PID 784 (lsass.exe)
                        </p>
                      ) : (
                        <p className="text-red-200">
                          [zeek_dns.pcap #14]: DNS Query TXT 7a8f90.c2-exfil-node.darkops.io Payload: (Base32 encoded chunk 01 of 120)<br />
                          Total Exfil Reassembled: 418.5 MB SQL Database Dump
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            4. REVAMPED ARCHITECTURAL PILLARS (ASYMMETRICAL BENTO MODULES)
            Replaces generic text boxes with rich, interactive mini visualizers
        ─────────────────────────────────────────────────────────────── */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between font-mono text-xs text-slate-400 gap-2">
            <span className="tracking-wider uppercase font-bold text-slate-200 flex items-center space-x-2">
              <Layers className="w-4 h-4 text-red-500" />
              <span>CORE ARCHITECTURAL PILLARS // KHOJX DEFENSE ENGINE</span>
            </span>
            <span className="text-slate-400">Interactive live telemetry modules • Click to test</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            
            {/* Bento Module 1: Continuous Merkle Tree Hashing with Interactive Visual Tree (7 cols) */}
            <div
              className="md:col-span-7 p-6 rounded-2xl bg-[#080305]/85 border border-red-900/40 hover:border-red-500/60 transition-all group space-y-5 relative overflow-hidden backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.7)]"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-red-950/80 border border-red-800/80 flex items-center justify-center text-red-400 group-hover:scale-105 transition-transform shadow-[0_0_15px_rgba(255,48,58,0.2)]">
                    <Hash className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white group-hover:text-red-400 transition-colors">
                      Continuous Merkle Tree Hashing
                    </h3>
                    <p className="text-[11px] font-mono text-slate-400">
                      CRYPTOGRAPHIC DAG VALIDATION ENGINE
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleTriggerMerkleVerify}
                  disabled={isVerifyingMerkle}
                  className="px-3 py-1.5 rounded-lg bg-black/80 hover:bg-red-950 border border-red-900/60 hover:border-red-500 text-xs font-mono text-red-300 flex items-center space-x-1.5 cursor-pointer transition-all"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isVerifyingMerkle ? 'animate-spin text-red-400' : ''}`} />
                  <span>{isVerifyingMerkle ? 'Re-Verifying...' : 'Test Merkle DAG'}</span>
                </button>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Every forensic artifact stream is bound to a cryptographic DAG root. If an adversary attempts log truncation
                or unallocated zeroing, the mathematical hash delta isolates the modified byte offset in under a millisecond.
              </p>

              {/* Interactive Mini Merkle Tree Diagram */}
              <div className="p-4 rounded-xl bg-black/70 border border-red-950/80 font-mono text-xs space-y-3">
                {/* Root Node */}
                <div className="flex justify-center">
                  <div className="px-3 py-1.5 rounded-lg bg-red-950/80 border border-red-500/60 text-white font-bold flex items-center space-x-2 shadow-[0_0_15px_rgba(255,48,58,0.25)]">
                    <Shield className="w-3.5 h-3.5 text-red-400" />
                    <span>DAG ROOT: 0x9F8E...71A2</span>
                  </div>
                </div>

                {/* Branch Connectors */}
                <div className="flex justify-around text-red-500/50 text-[10px]">
                  <span>↙ BRANCH LEFT ↘</span>
                  <span>↙ BRANCH RIGHT ↘</span>
                </div>

                {/* Leaf Nodes */}
                <div className="grid grid-cols-3 gap-2 text-[10px]">
                  <div className="p-2 rounded bg-black border border-white/[0.08] text-center space-y-0.5">
                    <div className="text-slate-400">auth_sshd.log</div>
                    <div className="text-emerald-400 font-bold">● HASH INTACT</div>
                  </div>

                  <div className="p-2 rounded bg-red-950/60 border border-red-500 text-center space-y-0.5 shadow-[0_0_12px_rgba(255,48,58,0.3)]">
                    <div className="text-red-200">var_log_auth</div>
                    <div className="text-red-400 font-bold animate-pulse">⚠️ TAMPER CAUGHT</div>
                  </div>

                  <div className="p-2 rounded bg-black border border-white/[0.08] text-center space-y-0.5">
                    <div className="text-slate-400">zeek_dns.pcap</div>
                    <div className="text-emerald-400 font-bold">● HASH INTACT</div>
                  </div>
                </div>
              </div>

              <div className="pt-1 flex items-center justify-between text-xs font-mono text-slate-400">
                <button
                  onClick={() => handleNavigate('/cases/CASE-2024-089/evidence')}
                  className="text-red-400 hover:text-red-300 font-bold flex items-center space-x-1 cursor-pointer"
                >
                  <span>Explore Vault Locker</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <span className="text-emerald-400 font-bold">0.00ms Tamper Delta</span>
              </div>
            </div>

            {/* Bento Module 2: Section 65B Dossier Generator (5 cols) */}
            <div
              className="md:col-span-5 p-6 rounded-2xl bg-[#080305]/85 border border-red-900/40 hover:border-red-500/60 transition-all group space-y-5 relative overflow-hidden backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.7)] flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-black border border-red-900/60 flex items-center justify-center text-red-400 group-hover:scale-105 transition-transform">
                    <Lock className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/50 text-emerald-400 font-bold">
                    JUDICIAL ADMISSIBILITY
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-black text-white group-hover:text-red-400 transition-colors">
                    Court-Certified 65B Dossiers
                  </h3>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                    One-click generation of court-ready digital exhibits equipped with acquisition device hashes,
                    magistrate affidavits, and continuous timestamp provenance.
                  </p>
                </div>

                {/* Visual Seal Preview Card */}
                <div className="p-3.5 rounded-xl bg-black/70 border border-red-950 font-mono text-[11px] space-y-1.5">
                  <div className="flex items-center justify-between text-red-400 font-bold">
                    <span>GOVT OF INDIA // SEC 65B CERTIFICATE</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div className="text-slate-400">
                    Docket ID: <span className="text-slate-200">NDPS-DEL-2024-089</span>
                  </div>
                  <div className="text-slate-400 truncate">
                    Digital Seal: <span className="text-emerald-400">VALID (SHA-256 Verified)</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs font-mono text-slate-400">
                <button
                  onClick={() => handleNavigate('/cases/CASE-2024-089/report')}
                  className="text-red-400 hover:text-red-300 font-bold flex items-center space-x-1 cursor-pointer"
                >
                  <span>View Sample PDF Docket</span>
                  <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </button>
                <span className="text-slate-500">100% Statutory Compliant</span>
              </div>
            </div>

            {/* Bento Module 3: Threat Graph Reconstruction (5 cols) */}
            <div
              className="md:col-span-5 p-6 rounded-2xl bg-[#080305]/85 border border-red-900/40 hover:border-red-500/60 transition-all group space-y-5 relative overflow-hidden backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.7)] flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-black border border-red-900/60 flex items-center justify-center text-red-400 group-hover:scale-105 transition-transform">
                    <GitBranch className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-black/80 border border-red-950 text-slate-400">
                    CYTOSCAPE.JS DAG
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-black text-white group-hover:text-red-400 transition-colors">
                    Multi-Source Graph Visualizer
                  </h3>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                    Interactive graph mapping compromised accounts, lateral SSH pivots, and external DNS C2 nodes
                    into an explanatory, interactive attack graph.
                  </p>
                </div>

                {/* Mini Network Topology Visualizer */}
                <div className="p-3.5 rounded-xl bg-black/70 border border-red-950 font-mono text-[11px] space-y-2">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>ATTACK VECTOR TOPOLOGY</span>
                    <span className="text-red-400">4 PIVOTS</span>
                  </div>

                  <div className="flex items-center justify-between text-[10px]">
                    <span className="px-2 py-1 rounded bg-red-950 text-red-300 border border-red-800">
                      185.220.101.5
                    </span>
                    <span className="text-red-500">➔</span>
                    <span className="px-2 py-1 rounded bg-black text-slate-300 border border-white/[0.1]">
                      DC-01
                    </span>
                    <span className="text-red-500">➔</span>
                    <span className="px-2 py-1 rounded bg-red-950 text-red-300 border border-red-800">
                      darkops.io
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs font-mono text-slate-400">
                <button
                  onClick={() => handleNavigate('/cases/CASE-2024-089/graph')}
                  className="text-red-400 hover:text-red-300 font-bold flex items-center space-x-1 cursor-pointer"
                >
                  <span>Launch Interactive Topology</span>
                  <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </button>
                <span className="text-emerald-400">Live Synchronized</span>
              </div>
            </div>

            {/* Bento Module 4: Gemini Intelligence Copilot (7 cols) */}
            <div
              className="md:col-span-7 p-6 rounded-2xl bg-[#080305]/85 border border-red-900/40 hover:border-red-500/60 transition-all group space-y-5 relative overflow-hidden backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.7)]"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-red-950/80 border border-red-800/80 flex items-center justify-center text-red-400 group-hover:scale-105 transition-transform shadow-[0_0_15px_rgba(255,48,58,0.2)]">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white group-hover:text-red-400 transition-colors">
                      Evidence-Grounded Forensic Assistant
                    </h3>
                    <p className="text-[11px] font-mono text-slate-400">
                      POWERED BY GOOGLE GEMINI 3.8 FLASH
                    </p>
                  </div>
                </div>

                <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-red-950/80 border border-red-600/40 text-red-300">
                  GROUNDING: 99.8%
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Unlike generic hallucinating chat models, KhojX AI queries the indexed evidence database directly,
                cites exact log line numbers, matches MITRE ATT&CK techniques, and drafts court affidavits.
              </p>

              {/* Mini Assistant Query Prompt */}
              <div className="p-3.5 rounded-xl bg-black/70 border border-red-950 font-mono text-[11px] space-y-2">
                <div className="text-slate-400 flex items-center space-x-1.5">
                  <span className="text-red-500">▶</span>
                  <span className="text-slate-200">Investigator: "Did the attacker touch the syslog daemon?"</span>
                </div>
                <div className="text-slate-300 pl-4 border-l border-red-600/50">
                  <span className="text-red-400 font-bold">KhojX Copilot: </span>
                  "Yes. Inode 48192 was timestomped with 42 zero-bytes at 02:16:15 UTC. Correlated with MITRE T1070.006 (Indicator Removal on Host)."
                </div>
              </div>

              <div className="pt-1 flex items-center justify-between text-xs font-mono text-slate-400">
                <button
                  onClick={() => handleNavigate('/cases/CASE-2024-089/ai')}
                  className="text-red-400 hover:text-red-300 font-bold flex items-center space-x-1 cursor-pointer"
                >
                  <span>Query the Forensic Copilot</span>
                  <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </button>
                <span className="text-slate-500">Zero Hallucination Guarantee</span>
              </div>
            </div>

          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            5. STATUTORY COMPLIANCE MINIMAL FOOTER
        ─────────────────────────────────────────────────────────────── */}
        <div className="pt-8 border-t border-red-950/60 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-slate-500 gap-4">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-slate-300">KhojX AI Cyber Forensics Architecture • Indian Evidence Act Sec 65B Compliant</span>
          </div>
          <div>
            Powered by Google Gemini 3.8 Flash • Continuous Cryptographic DAG Ledger
          </div>
        </div>

      </div>
    </section>
  );
};

export default ForensicPlatformSection;
