import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Network,
  User,
  Globe,
  Terminal,
  FileCode,
  ShieldAlert,
  ShieldCheck,
  Info,
  Maximize2,
  CheckCircle2,
  Share2,
  Eye,
  Filter,
} from 'lucide-react';
import { cyberAudio } from '../../utils/cyberAudio';

interface GraphNode {
  id: string;
  label: string;
  type: 'IP' | 'USER' | 'AUTH' | 'PROCESS' | 'FILE' | 'NETWORK' | 'INCIDENT';
  x: number; // percentage
  y: number; // percentage
  risk: number;
  evidenceId: string;
  source: string;
  timestamp: string;
  hash: string;
  explanation: string;
  relatedIds: string[];
}

export const SignatureGraphSection: React.FC = () => {
  const nodes: GraphNode[] = [
    {
      id: 'node-ip-attacker',
      label: '198.51.100.44',
      type: 'IP',
      x: 18,
      y: 28,
      risk: 0.98,
      evidenceId: 'EVD-001',
      source: 'AUTH_LOG',
      timestamp: '2026-10-14 02:14:10 UTC',
      hash: '3ef96fad444c493e9f320697bd014639d7990645e3a790a69c41873273561b36',
      explanation: 'Tor exit node originating 42 rapid failed SSH authentication attempts within 13 seconds.',
      relatedIds: ['node-auth-event', 'node-user-victim'],
    },
    {
      id: 'node-user-victim',
      label: 'dev_vikram',
      type: 'USER',
      x: 38,
      y: 22,
      risk: 0.88,
      evidenceId: 'EVD-001',
      source: 'AUTH_LOG',
      timestamp: '2026-10-14 02:14:23 UTC',
      hash: '3ef96fad444c493e9f320697bd014639d7990645e3a790a69c41873273561b36',
      explanation: 'Targeted developer credential compromised via credential stuffing; accepted SSH session 441.',
      relatedIds: ['node-ip-attacker', 'node-auth-event', 'node-proc-sudo'],
    },
    {
      id: 'node-auth-event',
      label: 'SSH Compromise',
      type: 'AUTH',
      x: 28,
      y: 52,
      risk: 0.85,
      evidenceId: 'EVD-001',
      source: 'AUTH_LOG',
      timestamp: '2026-10-14 02:14:23 UTC',
      hash: '3ef96fad444c493e9f320697bd014639d7990645e3a790a69c41873273561b36',
      explanation: 'Accepted password authorization event triggering interactive remote shell session.',
      relatedIds: ['node-ip-attacker', 'node-user-victim', 'node-incident-apex'],
    },
    {
      id: 'node-proc-sudo',
      label: 'Sudoers Escalation',
      type: 'PROCESS',
      x: 52,
      y: 36,
      risk: 0.95,
      evidenceId: 'EVD-002',
      source: 'ENDPOINT',
      timestamp: '2026-10-14 02:15:44 UTC',
      hash: '7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b',
      explanation: 'Privilege escalation to root using unapproved /usr/bin/bash override without credential challenge.',
      relatedIds: ['node-user-victim', 'node-file-dump', 'node-incident-apex'],
    },
    {
      id: 'node-file-dump',
      label: 'apex_dump.enc',
      type: 'FILE',
      x: 68,
      y: 24,
      risk: 0.92,
      evidenceId: 'EVD-003',
      source: 'ENDPOINT',
      timestamp: '2026-10-14 02:16:02 UTC',
      hash: '11b1ec629b80ab70abe92edd32681301c3424e15ae254cb8308743feeeb75bdb',
      explanation: 'Encrypted tarball containing PostgreSQL production user database and financial tables.',
      relatedIds: ['node-proc-sudo', 'node-net-tunnel', 'node-incident-apex'],
    },
    {
      id: 'node-net-tunnel',
      label: 'transfer.sh (418 MB)',
      type: 'NETWORK',
      x: 82,
      y: 45,
      risk: 0.94,
      evidenceId: 'EVD-003',
      source: 'NETWORK',
      timestamp: '2026-10-14 02:25:01 UTC',
      hash: '11b1ec629b80ab70abe92edd32681301c3424e15ae254cb8308743feeeb75bdb',
      explanation: 'Outbound HTTP POST exfiltrating 418.5 MB payload over TLS 1.3 to third-party file repository.',
      relatedIds: ['node-file-dump', 'node-incident-apex'],
    },
    {
      id: 'node-incident-apex',
      label: 'CRITICAL INCIDENT',
      type: 'INCIDENT',
      x: 52,
      y: 72,
      risk: 1.0,
      evidenceId: 'CASE-2026-001',
      source: 'CORRELATED_GRAPH',
      timestamp: '2026-10-14 02:25:16 UTC',
      hash: 'MERKLE_ROOT_0x84912_SEALED',
      explanation: 'Correlated multi-stage attack trajectory: Initial Access -> Privilege Escalation -> Data Exfiltration.',
      relatedIds: ['node-auth-event', 'node-proc-sudo', 'node-file-dump', 'node-net-tunnel'],
    },
  ];

  const edges = [
    { from: 'node-ip-attacker', to: 'node-auth-event', label: 'ATTEMPTS_AUTH' },
    { from: 'node-auth-event', to: 'node-user-victim', label: 'COMPROMISES' },
    { from: 'node-user-victim', to: 'node-proc-sudo', label: 'INVOKES_SUDO' },
    { from: 'node-proc-sudo', to: 'node-file-dump', label: 'PACKAGES_DATA' },
    { from: 'node-file-dump', to: 'node-net-tunnel', label: 'TRANSMITS_TO' },
    { from: 'node-auth-event', to: 'node-incident-apex', label: 'TRIGGERS' },
    { from: 'node-proc-sudo', to: 'node-incident-apex', label: 'ESCALATES_TO' },
    { from: 'node-file-dump', to: 'node-incident-apex', label: 'CONFIRMS' },
    { from: 'node-net-tunnel', to: 'node-incident-apex', label: 'CULMINATES_IN' },
  ];

  const [selectedNode, setSelectedNode] = useState<GraphNode>(nodes[6]); // Default to incident node

  const getNodeColor = (type: GraphNode['type']) => {
    switch (type) {
      case 'IP':
        return 'bg-cyan-950/90 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(0,229,255,0.4)]';
      case 'USER':
        return 'bg-violet-950/90 border-violet-400 text-violet-300 shadow-[0_0_15px_rgba(139,92,246,0.4)]';
      case 'AUTH':
        return 'bg-amber-950/90 border-amber-400 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.4)]';
      case 'PROCESS':
        return 'bg-sky-950/90 border-sky-400 text-sky-300 shadow-[0_0_15px_rgba(56,189,248,0.4)]';
      case 'FILE':
        return 'bg-emerald-950/90 border-emerald-400 text-emerald-300 shadow-[0_0_15px_rgba(34,197,94,0.4)]';
      case 'NETWORK':
        return 'bg-teal-950/90 border-teal-400 text-teal-300 shadow-[0_0_15px_rgba(20,184,166,0.4)]';
      case 'INCIDENT':
        return 'bg-red-950/95 border-red-500 text-red-200 shadow-[0_0_25px_rgba(239,68,68,0.6)] animate-pulse';
    }
  };

  const getNodeIcon = (type: GraphNode['type']) => {
    switch (type) {
      case 'IP':
        return Globe;
      case 'USER':
        return User;
      case 'AUTH':
        return ShieldAlert;
      case 'PROCESS':
        return Terminal;
      case 'FILE':
        return FileCode;
      case 'NETWORK':
        return Network;
      case 'INCIDENT':
        return ShieldAlert;
    }
  };

  return (
    <section id="signature-graph" className="relative py-28 px-4 sm:px-6 lg:px-8 bg-[#070A12] overflow-hidden">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Section Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-400 text-xs font-mono">
            <Share2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>EXPLAINABLE FORENSIC KNOWLEDGE GRAPH</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            “Connect the Evidence.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-violet-400">
              Reveal the Pattern.”
            </span>
          </h2>

          <p className="text-base sm:text-lg text-slate-400 font-light">
            Explore relationships across verified evidence sources with an explainable incident graph.
            Click any entity node to inspect its cryptographic chain and causal trajectory.
          </p>
        </div>

        {/* Large Interactive Cytoscape-Style Canvas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Graph Canvas */}
          <div className="lg:col-span-8 rounded-3xl bg-slate-950 border border-slate-800 p-6 relative h-[560px] overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.7)] flex flex-col justify-between">
            {/* Background grid */}
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-35" />

            {/* SVG Connecting Edges */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {edges.map((edge, idx) => {
                const src = nodes.find((n) => n.id === edge.from);
                const dst = nodes.find((n) => n.id === edge.to);
                if (!src || !dst) return null;

                const isConnectedToSelected =
                  selectedNode.id === src.id || selectedNode.id === dst.id;

                return (
                  <g key={idx}>
                    <line
                      x1={`${src.x}%`}
                      y1={`${src.y}%`}
                      x2={`${dst.x}%`}
                      y2={`${dst.y}%`}
                      stroke={
                        isConnectedToSelected
                          ? 'rgba(0, 229, 255, 0.85)'
                          : 'rgba(51, 65, 85, 0.45)'
                      }
                      strokeWidth={isConnectedToSelected ? 2.5 : 1.2}
                      strokeDasharray={isConnectedToSelected ? 'none' : '4 4'}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Top Graph Controls Bar */}
            <div className="relative z-10 flex items-center justify-between pb-3 border-b border-slate-800/80 text-xs font-mono">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span className="text-slate-300 font-semibold">ATTACK TRAJECTORY DAG // CYTOSCAPE</span>
              </div>
              <div className="flex items-center space-x-3 text-slate-500">
                <span>7 Nodes</span>
                <span>•</span>
                <span>9 Directed Edges</span>
                <span>•</span>
                <span className="text-emerald-400">Layout: Hierarchical</span>
              </div>
            </div>

            {/* Interactive Graph Nodes */}
            <div className="relative w-full h-full">
              {nodes.map((node) => {
                const Icon = getNodeIcon(node.type);
                const isSelected = selectedNode.id === node.id;
                const isRelated = selectedNode.relatedIds.includes(node.id);

                return (
                  <motion.div
                    key={node.id}
                    onClick={() => {
                      cyberAudio.playChirp(450 + node.risk * 500, 0.04);
                      setSelectedNode(node);
                    }}
                    style={{
                      left: `${node.x}%`,
                      top: `${node.y}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    whileHover={{ scale: 1.1 }}
                    className={`absolute z-20 cursor-pointer p-3 rounded-2xl border transition-all ${
                      isSelected
                        ? 'ring-2 ring-cyan-400 scale-105 z-30 shadow-[0_0_25px_rgba(0,229,255,0.7)]'
                        : isRelated
                        ? 'opacity-100 ring-1 ring-cyan-500/50'
                        : 'opacity-85 hover:opacity-100'
                    } ${getNodeColor(node.type)}`}
                  >
                    <div className="flex items-center space-x-2">
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <span className="font-mono text-xs font-bold whitespace-nowrap">{node.label}</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Bottom Graph Legend */}
            <div className="relative z-10 pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-3 text-[10px] font-mono text-slate-400">
              <span className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <span>Source IP</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-violet-400" />
                <span>Account</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-sky-400" />
                <span>Process</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>File Artifact</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-red-400" />
                <span>Incident Root</span>
              </span>
            </div>
          </div>

          {/* Right Column: Node Inspector Side Panel */}
          <div className="lg:col-span-4 rounded-3xl bg-slate-950 border border-slate-800 p-6 space-y-6 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 font-mono text-xs">
              <div className="flex items-center space-x-2 text-cyan-400">
                <Info className="w-4 h-4" />
                <span className="font-bold">ENTITY INSPECTOR</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                {selectedNode.type}
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <span className="text-[10px] font-mono text-slate-500 uppercase">Selected Entity</span>
                <h3 className="text-xl font-bold font-mono text-white mt-0.5">{selectedNode.label}</h3>
              </div>

              {/* Threat Risk Pill */}
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between font-mono text-xs">
                <span className="text-slate-400">Correlation Risk:</span>
                <span
                  className={`px-2 py-0.5 rounded font-bold ${
                    selectedNode.risk >= 0.9
                      ? 'bg-red-950 text-red-300 border border-red-500/50'
                      : 'bg-amber-950 text-amber-300 border border-amber-500/50'
                  }`}
                >
                  {(selectedNode.risk * 100).toFixed(0)}% THREAT INDEX
                </span>
              </div>

              {/* Forensic Details */}
              <div className="space-y-2.5 font-mono text-xs">
                <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80 space-y-1">
                  <div className="text-[10px] text-slate-500">EVIDENCE ARTIFACT ID</div>
                  <div className="text-cyan-300 font-semibold">{selectedNode.evidenceId}</div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80 space-y-1">
                  <div className="text-[10px] text-slate-500">TIMESTAMP (UTC)</div>
                  <div className="text-slate-300">{selectedNode.timestamp}</div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80 space-y-1">
                  <div className="text-[10px] text-slate-500">TELEMETRY SOURCE</div>
                  <div className="text-violet-300">{selectedNode.source}</div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80 space-y-1">
                  <div className="text-[10px] text-slate-500">SHA-256 HASH SEAL</div>
                  <div className="text-emerald-400 text-[10px] truncate select-all">{selectedNode.hash}</div>
                </div>
              </div>

              {/* Explainable Relationship Commentary */}
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-cyan-500/30 space-y-1.5 font-mono text-xs">
                <div className="flex items-center space-x-1.5 text-cyan-400 font-bold text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>EXPLAINABLE GRAPH CORRELATION</span>
                </div>
                <p className="text-slate-300 text-[11px] leading-relaxed font-sans">
                  {selectedNode.explanation}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SignatureGraphSection;
