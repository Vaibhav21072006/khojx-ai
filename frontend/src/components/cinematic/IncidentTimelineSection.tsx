import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  Filter,
  ShieldAlert,
  KeyRound,
  Terminal,
  Activity,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  Layers,
} from 'lucide-react';
import { cyberAudio } from '../../utils/cyberAudio';

export const IncidentTimelineSection: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'AUTH' | 'ENDPOINT' | 'NETWORK'>('ALL');

  const events = [
    {
      id: 'EVT-01',
      time: '02:14:10 UTC',
      type: 'AUTH' as const,
      category: 'AUTHENTICATION FAILURE',
      title: 'Mass Inbound SSH Password Guessing',
      description: '42 consecutive failed password attempts against accounts admin, root, and dev_vikram from Tor exit node 198.51.100.44.',
      actor: '198.51.100.44',
      target: 'Bastion-01 (Port 22)',
      severity: 'HIGH',
      mitre: 'T1110 (Brute Force)',
      evidenceRef: 'EVD-001',
    },
    {
      id: 'EVT-02',
      time: '02:14:23 UTC',
      type: 'AUTH' as const,
      category: 'AUTHENTICATION COMPROMISE',
      title: 'Compromised Session Established',
      description: 'Successful SSH authentication for dev_vikram account from 198.51.100.44. Interactive session 441 initialized.',
      actor: 'dev_vikram (compromised)',
      target: 'apex-prod-db-01',
      severity: 'CRITICAL',
      mitre: 'T1078 (Valid Accounts)',
      evidenceRef: 'EVD-001',
    },
    {
      id: 'EVT-03',
      time: '02:15:44 UTC',
      type: 'ENDPOINT' as const,
      category: 'PRIVILEGE ESCALATION',
      title: 'Unauthorized Sudo Root Invocation',
      description: 'dev_vikram invoked sudo /bin/bash without credential challenge via unapproved sudoers wildcard override.',
      actor: 'dev_vikram -> root',
      target: '/bin/bash (PID 4128)',
      severity: 'CRITICAL',
      mitre: 'T1068 (Privilege Escalation)',
      evidenceRef: 'EVD-002',
    },
    {
      id: 'EVT-04',
      time: '02:16:02 UTC',
      type: 'ENDPOINT' as const,
      category: 'DATABASE STAGING',
      title: 'PostgreSQL Relational DB Compression',
      description: 'Executed tar -czf /tmp/apex_dump.enc on production schema storing 1.2M financial customer records.',
      actor: 'root',
      target: '/tmp/apex_dump.enc (418.5 MB)',
      severity: 'HIGH',
      mitre: 'T1005 (Data from Local System)',
      evidenceRef: 'EVD-002',
    },
    {
      id: 'EVT-05',
      time: '02:16:15 UTC',
      type: 'ENDPOINT' as const,
      category: 'ANTI-FORENSICS',
      title: 'Syslog Erasure & Timestamp Zeroing',
      description: 'Attempted to truncate /var/log/syslog and overwrite unallocated block timestamps. Detected via Khoj AI SHA-256 seal mismatch.',
      actor: 'root',
      target: '/var/log/syslog*',
      severity: 'CRITICAL',
      mitre: 'T1070 (Indicator Removal)',
      evidenceRef: 'EVD-002',
    },
    {
      id: 'EVT-06',
      time: '02:25:01 UTC',
      type: 'NETWORK' as const,
      category: 'DATA EXFILTRATION',
      title: 'Outbound High-Entropy TLS Transmission',
      description: 'Outbound HTTP POST stream to https://transfer.sh/apex_dump.enc. 418.5 MB encrypted archive exfiltrated to external drop.',
      actor: '10.0.4.15 (apex-prod-db-01)',
      target: '185.199.110.153:443 (transfer.sh)',
      severity: 'CRITICAL',
      mitre: 'T1048 (Exfiltration Over Web Service)',
      evidenceRef: 'EVD-003',
    },
  ];

  const filteredEvents = events.filter((e) => activeFilter === 'ALL' || e.type === activeFilter);

  const getTypeStyle = (type: 'AUTH' | 'ENDPOINT' | 'NETWORK') => {
    switch (type) {
      case 'AUTH':
        return {
          icon: KeyRound,
          badge: 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40',
          dot: 'bg-cyan-400 shadow-[0_0_12px_rgba(0,229,255,0.8)]',
        };
      case 'ENDPOINT':
        return {
          icon: Terminal,
          badge: 'bg-violet-950/80 text-violet-300 border-violet-500/40',
          dot: 'bg-violet-400 shadow-[0_0_12px_rgba(139,92,246,0.8)]',
        };
      case 'NETWORK':
        return {
          icon: Activity,
          badge: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40',
          dot: 'bg-emerald-400 shadow-[0_0_12px_rgba(34,197,94,0.8)]',
        };
    }
  };

  return (
    <section id="timeline" className="relative py-28 px-4 sm:px-6 lg:px-8 bg-[#070A12] overflow-hidden">
      <div className="max-w-5xl mx-auto space-y-14">
        {/* Section Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-400 text-xs font-mono">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>CAUSAL EVENT RECONSTRUCTION</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            “Reconstruct What Happened.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-violet-400">
              One Event at a Time.”
            </span>
          </h2>

          <p className="text-base sm:text-lg text-slate-400 font-light">
            Align multi-source evidence into a tamper-evident chronological timeline. Track the attacker
            from the initial reconnaissance ping to final exfiltration.
          </p>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {[
              { id: 'ALL', label: 'All Telemetry (6)' },
              { id: 'AUTH', label: 'Authentication (2)' },
              { id: 'ENDPOINT', label: 'Endpoint Execution (3)' },
              { id: 'NETWORK', label: 'Network Flows (1)' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  cyberAudio.playChirp(600, 0.03);
                  setActiveFilter(f.id as typeof activeFilter);
                }}
                className={`px-4 py-1.5 rounded-full font-mono text-xs transition-all cursor-pointer ${
                  activeFilter === f.id
                    ? 'bg-gradient-to-r from-cyan-500 to-violet-600 text-slate-950 font-bold shadow-[0_0_15px_rgba(0,229,255,0.4)]'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Vertical Interactive Timeline */}
        <div className="relative border-l-2 border-slate-800 ml-4 sm:ml-32 space-y-8 pl-6 sm:pl-8">
          {filteredEvents.map((evt, idx) => {
            const style = getTypeStyle(evt.type);
            const Icon = style.icon;

            return (
              <motion.div
                key={evt.id}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="relative group"
              >
                {/* Timeline Dot Marker */}
                <div
                  className={`absolute -left-[31px] sm:-left-[39px] top-4 w-4 h-4 rounded-full border-2 border-slate-950 ${style.dot} transition-transform group-hover:scale-125`}
                />

                {/* Left Timestamp Label (Desktop) */}
                <div className="hidden sm:block absolute -left-36 top-3.5 font-mono text-xs text-slate-400 w-24 text-right">
                  {evt.time}
                </div>

                {/* Event Card */}
                <div className="rounded-2xl bg-slate-950 border border-slate-800 p-5 space-y-3 shadow-md hover:border-cyan-500/40 transition-all">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800/80 font-mono text-xs">
                    <div className="flex items-center space-x-2">
                      <Icon className="w-4 h-4 text-slate-400" />
                      <span className="sm:hidden text-slate-400 font-bold">{evt.time}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] border ${style.badge}`}>
                        {evt.category}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-500/40 text-[10px] font-bold">
                        {evt.severity}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                        {evt.mitre}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-white font-sans">{evt.title}</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed font-light">
                      {evt.description}
                    </p>
                  </div>

                  {/* Actor -> Target Vector Bar */}
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80">
                    <div className="flex items-center space-x-2">
                      <span className="text-slate-500">Vector:</span>
                      <span className="text-cyan-300 font-semibold">{evt.actor}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
                      <span className="text-violet-300 font-semibold">{evt.target}</span>
                    </div>
                    <span className="text-slate-400 font-mono text-[10px] px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
                      Ref: {evt.evidenceRef}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default IncidentTimelineSection;
