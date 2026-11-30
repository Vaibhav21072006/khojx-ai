import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  KeyRound,
  Terminal,
  Activity,
  Layers,
  CheckCircle2,
  Cpu,
  ArrowRight,
  Filter,
  Flame,
} from 'lucide-react';
import { cyberAudio } from '../../utils/cyberAudio';

export const EvidenceCollectionSection: React.FC = () => {
  const [activeCard, setActiveCard] = useState<number | null>(null);

  const sources = [
    {
      id: 1,
      title: 'Authentication Logs',
      icon: KeyRound,
      color: 'border-cyan-500/40 text-cyan-400 bg-cyan-950/20 shadow-[0_0_20px_rgba(0,229,255,0.15)]',
      accent: 'text-cyan-400',
      description: 'SSH sessions, Kerberos tickets, PAM authentication & sudo escalations.',
      metrics: '42 Failed / 1 Compromised Session',
      sampleSnippet: `Oct 14 02:14:10 sshd[18221]: Failed password for invalid user admin from 198.51.100.44 port 49152 ssh2
Oct 14 02:14:23 sshd[18235]: Accepted password for dev_vikram from 198.51.100.44 port 49170 ssh2
Oct 14 02:15:44 sudo: dev_vikram : TTY=pts/2 ; USER=root ; COMMAND=/usr/bin/bash`,
      tags: ['AUTH_LOG', 'PAM', 'SUDOERS'],
    },
    {
      id: 2,
      title: 'Endpoint Records',
      icon: Terminal,
      color: 'border-violet-500/40 text-violet-400 bg-violet-950/20 shadow-[0_0_20px_rgba(139,92,246,0.15)]',
      accent: 'text-violet-400',
      description: 'Process telemetry, PowerShell script block executions, and unallocated journal edits.',
      metrics: '3 Suspicious Binaries Spawned',
      sampleSnippet: `02:15:48 PID 4128 [bash] -> spawned child PID 4129 [/usr/bin/python3 -c import pty; pty.spawn("/bin/bash")]
02:16:02 PID 4133 [tar] -czf /tmp/apex_dump.enc /var/lib/postgresql/data
02:16:15 PID 4140 [rm] -rf /var/log/syslog* (Anti-forensics zeroing)`,
      tags: ['ENDPOINT', 'PROCESS_TREE', 'FILE_IO'],
    },
    {
      id: 3,
      title: 'Network Logs',
      icon: Activity,
      color: 'border-emerald-500/40 text-emerald-400 bg-emerald-950/20 shadow-[0_0_20px_rgba(34,197,94,0.15)]',
      accent: 'text-emerald-400',
      description: 'Flow telemetry, PCAP packet streams, anomalous egress tunnels & Tor exit node hits.',
      metrics: '418.5 MB Transferred Outbound',
      sampleSnippet: `02:24:55 FLOW 10.0.4.15:52310 -> 185.199.110.153:443 [TLSv1.3 Client Hello]
02:25:01 HTTP POST https://transfer.sh/apex_dump.enc (418.5 MB high entropy payload)
02:25:15 Flow terminated with status 200 OK. Destination ASN 208294`,
      tags: ['PCAP', 'ZEEK_FLOW', 'DNS_TUNNEL'],
    },
  ];

  return (
    <section id="collection" className="relative py-28 px-4 sm:px-6 lg:px-8 overflow-hidden bg-[#070A12]">
      {/* Background divider line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />

      <div className="max-w-7xl mx-auto space-y-16">
        {/* Section Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-400 text-xs font-mono">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>CROSS-SOURCE FORENSIC INGESTION</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            “Evidence Is Everywhere.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-400">
              The Truth Is Connected.”
            </span>
          </h2>

          <p className="text-base sm:text-lg text-slate-400 font-light">
            Siloed logs conceal attacker trajectories. Khoj AI aggregates authentication, endpoint,
            and network telemetry into a synchronized ingestion funnel with zero data loss.
          </p>

          {/* Connected Sources Indicator */}
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 font-mono text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>3 Evidence Sources Connected & Synchronized</span>
          </div>
        </div>

        {/* 3 Floating Evidence Panels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 relative z-10">
          {sources.map((src, idx) => {
            const Icon = src.icon;
            const isHovered = activeCard === idx;
            return (
              <motion.div
                key={src.id}
                onMouseEnter={() => {
                  setActiveCard(idx);
                  cyberAudio.playChirp(400 + idx * 150, 0.03);
                }}
                onMouseLeave={() => setActiveCard(null)}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                className={`rounded-2xl p-6 border transition-all duration-300 flex flex-col justify-between backdrop-blur-xl ${
                  isHovered ? src.color : 'bg-slate-900/60 border-slate-800/80'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                      <Icon className={`w-5 h-5 ${src.accent}`} />
                    </div>
                    <span className="font-mono text-xs text-slate-400 px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
                      0{src.id}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-white font-sans">{src.title}</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{src.description}</p>
                  </div>

                  {/* Code Log preview */}
                  <div className="rounded-xl bg-slate-950/95 border border-slate-800/90 p-3 font-mono text-[10px] text-slate-300 overflow-x-auto leading-relaxed">
                    <div className="text-[9px] text-slate-500 pb-1.5 mb-1.5 border-b border-slate-800/80 flex justify-between">
                      <span>RAW CAPTURE STREAM</span>
                      <span className="text-emerald-400">SHA-256 SEALED</span>
                    </div>
                    <pre className="whitespace-pre-wrap font-mono text-[10px] text-slate-300">
                      {src.sampleSnippet}
                    </pre>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
                  <span className={`${src.accent} font-medium`}>{src.metrics}</span>
                  <div className="flex space-x-1.5">
                    {src.tags.map((t) => (
                      <span key={t} className="px-1.5 py-0.5 rounded bg-slate-800/60 text-[9px] text-slate-400">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Central Convergence Engine */}
        <div className="relative mt-12 p-8 rounded-2xl bg-gradient-to-r from-slate-900/90 via-slate-950 to-slate-900/90 border border-slate-800 text-center max-w-4xl mx-auto overflow-hidden">
          {/* Animated laser streams convergence */}
          <div className="absolute inset-0 bg-[radial-gradient(#00E5FF_1px,transparent_1px)] [background-size:24px_24px] opacity-10" />

          <div className="relative z-10 flex flex-col items-center space-y-4">
            <div className="p-3.5 rounded-2xl bg-cyan-950/60 border border-cyan-500/40 text-cyan-400 shadow-[0_0_20px_rgba(0,229,255,0.3)]">
              <Cpu className="w-8 h-8 animate-pulse" />
            </div>

            <div>
              <h4 className="text-lg font-bold text-white font-mono tracking-wide">
                NYAYATRACE MULTI-STREAM FUSION PIPELINE
              </h4>
              <p className="text-xs text-slate-400 max-w-lg mt-1">
                Concurrently normalizes heterogeneous syslog formats, Zeek conn.logs, and endpoint artifacts
                into a single unified, cryptographically verified timeline.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 font-mono text-xs text-slate-400 pt-2">
              <span className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-cyan-300">
                1. Stream Normalization
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-600 hidden sm:inline" />
              <span className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-violet-300">
                2. SHA-256 Hashing
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-600 hidden sm:inline" />
              <span className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-emerald-300">
                3. Entity Extraction
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EvidenceCollectionSection;
