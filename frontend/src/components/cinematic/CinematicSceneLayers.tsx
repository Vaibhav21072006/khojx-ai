import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  KeyRound,
  Terminal,
  Activity,
  AlertTriangle,
  ShieldAlert,
  Server,
  Cpu,
  Layers,
  ArrowRight,
  Clock,
  Sparkles,
  ExternalLink,
  Lock,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cyberAudio } from '../../utils/cyberAudio';

interface CinematicSceneLayersProps {
  activeScene: number; // 1 to 9
  localT: number;      // 0.0 to 1.0 within current scene
  scrollProgress: number;
}

export const CinematicSceneLayers: React.FC<CinematicSceneLayersProps> = ({
  activeScene,
  localT,
  scrollProgress,
}) => {
  const navigate = useNavigate();

  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center p-4 sm:p-8">
      {/* ─────────────────────────────────────────────────────────────
          SCENE 1: Digital Evidence Collection
      ─────────────────────────────────────────────────────────────── */}
      {activeScene === 1 && (
        <div className="w-full max-w-6xl mx-auto flex flex-col items-center justify-center h-full">
          {/* Top Title Tag */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8 sm:mb-12"
          >
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-red-950/80 border border-red-600/50 text-red-400 font-mono text-xs">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              <span>PHASE 01 // MULTI-SOURCE ARTIFACT INGESTION</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white font-mono tracking-wider mt-2">
              DIGITAL EVIDENCE COLLECTION
            </h2>
            <p className="text-xs sm:text-sm text-red-400/80 font-mono mt-1">
              Scroll down to activate the central neural engine
            </p>
          </motion.div>

          {/* Three Floating Holographic Evidence Panels */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 w-full">
            {/* Panel 1: Authentication Logs */}
            <motion.div
              style={{
                transform: `translateY(${localT * -25}px) scale(${1 + localT * 0.05})`,
              }}
              className="rounded-2xl bg-black/85 border border-red-600/60 p-5 shadow-[0_0_35px_rgba(255,30,45,0.35)] backdrop-blur-xl relative overflow-hidden group"
            >
              <div className="flex items-center justify-between pb-3 border-b border-red-950/80">
                <div className="flex items-center space-x-2.5">
                  <KeyRound className="w-5 h-5 text-red-500" />
                  <span className="font-mono font-bold text-sm text-white">Authentication Logs</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950/90 text-red-400 border border-red-900">
                  12,941 events
                </span>
              </div>
              <div className="mt-3.5 space-y-2 font-mono text-xs text-red-200/90 leading-relaxed">
                <div className="flex justify-between text-slate-300">
                  <span className="text-red-400/80">09:41:12</span>
                  <span>Failed login</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-red-400/80">09:45:12</span>
                  <span>Successful login</span>
                </div>
                <div className="flex justify-between text-red-400 font-bold">
                  <span className="text-red-400/80">09:45:21</span>
                  <span>IP location change</span>
                </div>
              </div>
              <div className="mt-4 pt-2.5 border-t border-red-950/60 flex items-center justify-between text-[10px] font-mono text-red-500">
                <span>SHA-256 SEALED</span>
                <span>CASCADE ACTIVE</span>
              </div>
            </motion.div>

            {/* Panel 2: Endpoint Records */}
            <motion.div
              style={{
                transform: `translateY(${localT * -35}px) scale(${1 + localT * 0.08})`,
              }}
              className="rounded-2xl bg-black/85 border border-red-600/60 p-5 shadow-[0_0_35px_rgba(255,30,45,0.35)] backdrop-blur-xl relative overflow-hidden group"
            >
              <div className="flex items-center justify-between pb-3 border-b border-red-950/80">
                <div className="flex items-center space-x-2.5">
                  <Terminal className="w-5 h-5 text-red-500" />
                  <span className="font-mono font-bold text-sm text-white">Endpoint Records</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950/90 text-red-400 border border-red-900">
                  8,237 events
                </span>
              </div>
              <div className="mt-3.5 space-y-2 font-mono text-xs text-red-200/90 leading-relaxed">
                <div className="flex justify-between text-slate-300">
                  <span className="text-red-400/80">PID 4128</span>
                  <span>Process execution</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-red-400/80">OFFSET 0x4</span>
                  <span>File access</span>
                </div>
                <div className="flex justify-between text-red-400 font-bold">
                  <span className="text-red-400/80">KERNEL HOOK</span>
                  <span>Suspicious activity</span>
                </div>
              </div>
              <div className="mt-4 pt-2.5 border-t border-red-950/60 flex items-center justify-between text-[10px] font-mono text-red-500">
                <span>SHA-256 SEALED</span>
                <span>CASCADE ACTIVE</span>
              </div>
            </motion.div>

            {/* Panel 3: Network Logs */}
            <motion.div
              style={{
                transform: `translateY(${localT * -25}px) scale(${1 + localT * 0.05})`,
              }}
              className="rounded-2xl bg-black/85 border border-red-600/60 p-5 shadow-[0_0_35px_rgba(255,30,45,0.35)] backdrop-blur-xl relative overflow-hidden group"
            >
              <div className="flex items-center justify-between pb-3 border-b border-red-950/80">
                <div className="flex items-center space-x-2.5">
                  <Activity className="w-5 h-5 text-red-500" />
                  <span className="font-mono font-bold text-sm text-white">Network Logs</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950/90 text-red-400 border border-red-900">
                  21,560 events
                </span>
              </div>
              <div className="mt-3.5 space-y-2 font-mono text-xs text-red-200/90 leading-relaxed">
                <div className="flex justify-between text-slate-300">
                  <span className="text-red-400/80">TCP SYN</span>
                  <span>Inbound connection</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-red-400/80">418.5 MB</span>
                  <span>Data transfer</span>
                </div>
                <div className="flex justify-between text-red-400 font-bold">
                  <span className="text-red-400/80">TOR EXIT</span>
                  <span>External IP detected</span>
                </div>
              </div>
              <div className="mt-4 pt-2.5 border-t border-red-950/60 flex items-center justify-between text-[10px] font-mono text-red-500">
                <span>SHA-256 SEALED</span>
                <span>CASCADE ACTIVE</span>
              </div>
            </motion.div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SCENE 2: AI Analysis Engine Activation
      ─────────────────────────────────────────────────────────────── */}
      {activeScene === 2 && (
        <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-between h-full py-20 text-center">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
            <span className="font-mono text-xs text-red-500 tracking-widest uppercase">
              PHASE 02 // NEURAL CORE SYNCHRONIZATION
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white font-mono">
              AI ANALYSIS ENGINE ACTIVATION
            </h2>
            <p className="text-xs sm:text-sm text-red-400/80 font-mono">
              Concentric neural rings rotating • Vertical energy column engaging
            </p>
          </motion.div>

          {/* Engine Center Badge Callout */}
          <motion.div
            style={{
              transform: `scale(${1 + localT * 0.12}) rotate(${localT * 15}deg)`,
            }}
            className="p-6 rounded-3xl bg-black/90 border-2 border-red-500 shadow-[0_0_50px_rgba(255,30,45,0.7)] backdrop-blur-2xl"
          >
            <div className="flex items-center space-x-3 text-red-500 font-mono font-bold tracking-widest text-lg sm:text-2xl">
              <Cpu className="w-8 h-8 text-red-500 animate-spin" />
              <span>AI ANALYSIS ENGINE</span>
            </div>
            <div className="mt-2 text-xs font-mono text-red-300">
              CORE STATUS: OPERATIONAL // 3.8 GHZ PARALLEL TENSORS
            </div>
          </motion.div>

          <div className="font-mono text-xs text-red-500/80">
            [SCROLL TO PULL BACK AND CONNECT EVIDENCE STREAMS]
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SCENE 3: Evidence Convergence
      ─────────────────────────────────────────────────────────────── */}
      {activeScene === 3 && (
        <div className="w-full max-w-5xl mx-auto flex flex-col items-center justify-between h-full py-16 text-center">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
            <span className="font-mono text-xs text-red-500 tracking-widest uppercase">
              PHASE 03 // MULTI-STREAM CONVERGENCE
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white font-mono">
              EVIDENCE CONVERGENCE PIPELINE
            </h2>
            <p className="text-xs sm:text-sm text-red-400/80 font-mono">
              3 Disconnected log formats streaming into unified forensic intelligence
            </p>
          </motion.div>

          {/* Central convergence telemetry HUD */}
          <div className="p-5 rounded-2xl bg-black/85 border border-red-600/70 shadow-[0_0_40px_rgba(255,30,45,0.4)] backdrop-blur-xl font-mono text-xs text-slate-200 space-y-2">
            <div className="text-red-400 font-bold tracking-wider">
              STREAM INGESTION // 42,738 TOTAL CORRELATED TELEMETRY ROWS
            </div>
            <div className="text-slate-400 text-[11px]">
              Authentication ➔ Endpoint ➔ Network normalized to RFC-5424 timestamp order
            </div>
          </div>

          <div className="font-mono text-xs text-red-500/80">
            [SCROLL TO ENTER SERVER INFRASTRUCTURE MESH]
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SCENE 4: Forensic Infrastructure
      ─────────────────────────────────────────────────────────────── */}
      {activeScene === 4 && (
        <div className="w-full max-w-5xl mx-auto flex flex-col items-center justify-between h-full py-16 text-center">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
            <span className="font-mono text-xs text-red-500 tracking-widest uppercase">
              PHASE 04 // ENTERPRISE RACK DEPLOYMENT
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white font-mono">
              FORENSIC INFRASTRUCTURE MESH
            </h2>
            <p className="text-xs sm:text-sm text-red-400/80 font-mono">
              Air-gapped server racks • High-throughput immutable evidence storage
            </p>
          </motion.div>

          {/* Server status pill */}
          <div className="p-4 rounded-2xl bg-black/90 border border-red-600/60 shadow-[0_0_30px_rgba(255,30,45,0.4)] font-mono text-xs text-red-300 flex items-center space-x-3">
            <Server className="w-5 h-5 text-red-500" />
            <span>PRIMARY DATACENTER // CLUSTER 04 // RACK 12-B CONNECTED</span>
          </div>

          <div className="font-mono text-xs text-red-500/80">
            [SCROLL TO RECONSTRUCT THE INCIDENT TIMELINE]
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SCENE 5: Incident Timeline Reconstruction
      ─────────────────────────────────────────────────────────────── */}
      {activeScene === 5 && (
        <div className="w-full max-w-5xl mx-auto flex flex-col items-center justify-between h-full py-16">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center space-y-2">
            <span className="font-mono text-xs text-red-500 tracking-widest uppercase">
              PHASE 05 // TEMPORAL EVENT RECONSTRUCTION
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white font-mono">
              INCIDENT TIMELINE RECONSTRUCTION
            </h2>
            <p className="text-xs sm:text-sm text-red-400/80 font-mono">
              Sequential activation along the laser timeline axis
            </p>
          </motion.div>

          {/* Floating Timeline Labels */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
            <div className="p-3.5 rounded-xl bg-black/90 border border-red-600/60 shadow-[0_0_20px_rgba(255,30,45,0.3)]">
              <div className="text-red-400 font-bold">02:14:10 UTC</div>
              <div className="text-white text-xs mt-0.5">SSH Inbound Brute-Force</div>
              <div className="text-[10px] text-slate-400 mt-1">Origin: 198.51.100.44</div>
            </div>

            <div className="p-3.5 rounded-xl bg-black/90 border border-red-600/60 shadow-[0_0_20px_rgba(255,30,45,0.3)]">
              <div className="text-red-400 font-bold">02:15:44 UTC</div>
              <div className="text-white text-xs mt-0.5">Sudoers Root Escalation</div>
              <div className="text-[10px] text-slate-400 mt-1">Account: dev_vikram ➔ root</div>
            </div>

            <div className="p-3.5 rounded-xl bg-black/90 border border-red-600/60 shadow-[0_0_20px_rgba(255,30,45,0.3)]">
              <div className="text-red-400 font-bold">02:25:01 UTC</div>
              <div className="text-white text-xs mt-0.5">Outbound TLS Exfiltration</div>
              <div className="text-[10px] text-slate-400 mt-1">Destination: transfer.sh (418 MB)</div>
            </div>
          </div>

          <div className="font-mono text-xs text-red-500/80 text-center">
            [SCROLL TO DETECT ACTIVE SUSPICIOUS THREATS]
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SCENE 6: Suspicious Activity Detection
      ─────────────────────────────────────────────────────────────── */}
      {activeScene === 6 && (
        <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center h-full text-center space-y-6">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="p-8 sm:p-12 rounded-3xl bg-black/95 border-2 border-red-500 shadow-[0_0_60px_rgba(255,30,45,0.7)] backdrop-blur-2xl space-y-5"
          >
            <div className="inline-flex p-4 rounded-2xl bg-red-950/80 border border-red-600">
              <AlertTriangle className="w-12 h-12 text-red-500 animate-pulse" />
            </div>

            <div>
              <div className="font-mono text-xs text-red-400 tracking-widest uppercase">
                CRITICAL FORENSIC ALERT // ANOMALY SCORE: 0.98
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-white font-mono tracking-wider mt-1 text-red-500">
                SUSPICIOUS IP DETECTED
              </h2>
              <div className="font-mono text-lg sm:text-xl text-white mt-2 font-bold tracking-wider">
                198.51.100.44 (Bucharest Tor Exit Node)
              </div>
            </div>

            <div className="pt-4 border-t border-red-950 grid grid-cols-2 gap-4 font-mono text-xs text-left">
              <div>
                <span className="text-slate-500 block">ATTACK TECHNIQUE:</span>
                <span className="text-red-300 font-semibold">MITRE ATT&CK T1078 (Valid Accounts)</span>
              </div>
              <div>
                <span className="text-slate-500 block">TARGET HOST:</span>
                <span className="text-red-300 font-semibold">apex-prod-db-01 (Port 22 SSH)</span>
              </div>
            </div>
          </motion.div>

          <div className="font-mono text-xs text-red-500/80">
            [SCROLL TO INSPECT UNIFIED INTELLIGENCE]
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SCENE 7: Unified Forensic Intelligence
      ─────────────────────────────────────────────────────────────── */}
      {activeScene === 7 && (
        <div className="w-full max-w-5xl mx-auto flex flex-col items-center justify-between h-full py-16 text-center">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
            <span className="font-mono text-xs text-red-500 tracking-widest uppercase">
              PHASE 07 // HOLISTIC ARCHITECTURE
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white font-mono">
              UNIFIED FORENSIC INTELLIGENCE
            </h2>
            <p className="text-xs sm:text-sm text-red-400/80 font-mono">
              Evidence logs floating above • AI core in center • Hardware endpoints anchored below
            </p>
          </motion.div>

          <div className="p-4 rounded-2xl bg-black/90 border border-red-600/60 shadow-[0_0_30px_rgba(255,30,45,0.4)] font-mono text-xs text-red-300">
            ALL COMPONENTS LINKED VIA IMMUTABLE MERKLE DAG // ZERO EVIDENCE TAMPERING
          </div>

          <div className="font-mono text-xs text-red-500/80">
            [SCROLL TO WITNESS THE AI INTELLIGENCE SURGE]
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SCENE 8: AI Intelligence Surge
      ─────────────────────────────────────────────────────────────── */}
      {activeScene === 8 && (
        <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center h-full text-center space-y-6">
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: [0.98, 1.02, 0.98] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="p-8 sm:p-12 rounded-3xl bg-black/90 border-2 border-red-500 shadow-[0_0_80px_rgba(255,30,45,0.9)] backdrop-blur-2xl space-y-4"
          >
            <div className="font-mono text-xs text-red-400 tracking-widest uppercase">
              PHASE 08 // CLIMACTIC INFERENCE BURST
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white font-mono tracking-wider">
              AI INTELLIGENCE SURGE
            </h2>
            <p className="text-xs sm:text-sm text-red-200 font-mono max-w-lg mx-auto">
              Google Gemini 3.8 Flash & Isolation Forest radiating radial shockwaves across the entire
              investigation perimeter.
            </p>
          </motion.div>

          <div className="font-mono text-xs text-red-500/80">
            [SCROLL TO REVEAL THE FINAL COMPLETE ECOSYSTEM]
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SCENE 9: Final Ecosystem Reveal & Platform Entry
      ─────────────────────────────────────────────────────────────── */}
      {activeScene === 9 && (
        <div className="w-full max-w-5xl mx-auto flex flex-col items-center justify-center h-full text-center space-y-8 pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-red-950 border border-red-500 text-red-400 font-mono text-xs shadow-[0_0_20px_rgba(255,30,45,0.5)]">
              <ShieldAlert className="w-4 h-4 text-red-500 animate-pulse" />
              <span>NYAYATRACE AI FORENSIC PLATFORM READY</span>
            </div>

            <h1 className="text-4xl sm:text-6xl xl:text-7xl font-extrabold text-white font-mono tracking-wider">
              NYAYATRACE AI
            </h1>

            <p className="text-lg sm:text-2xl text-red-200 font-light font-sans max-w-2xl mx-auto">
              “Digital Evidence. Connected Intelligence. Human-Led Investigations.”
            </p>

            <p className="text-xs sm:text-sm text-slate-400 font-mono max-w-xl mx-auto">
              Investigate faster, understand deeper, and keep every conclusion grounded in cryptographically
              verified evidence.
            </p>
          </motion.div>

          {/* Call to Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2 pointer-events-auto">
            <button
              onClick={() => {
                cyberAudio.playChirp(600, 0.08);
                navigate('/dashboard');
              }}
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-red-600 via-red-500 to-red-700 text-white font-mono font-bold text-sm tracking-wider shadow-[0_0_35px_rgba(255,30,45,0.6)] hover:shadow-[0_0_50px_rgba(255,30,45,0.9)] transition-all flex items-center space-x-2 cursor-pointer"
            >
              <span>ENTER SOC INVESTIGATION PLATFORM</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                cyberAudio.playChirp(400, 0.05);
                navigate('/cases/CASE-2024-089/graph');
              }}
              className="px-6 py-4 rounded-xl bg-black border border-red-600/70 hover:border-red-400 text-red-300 font-mono text-sm transition-all flex items-center space-x-2 cursor-pointer"
            >
              <Cpu className="w-4 h-4 text-red-500" />
              <span>LAUNCH ATTACK GRAPH</span>
            </button>
          </div>

          {/* Footer note */}
          <div className="font-mono text-[11px] text-slate-500 pt-6">
            Indian Evidence Act Sec 65B Compliant • Powered by Google Gemini 3.8 Flash • SHA-256 Verified
          </div>
        </div>
      )}
    </div>
  );
};

export default CinematicSceneLayers;
