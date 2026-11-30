import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BrainCircuit,
  Cpu,
  Sparkles,
  Search,
  Network,
  GitBranch,
  ShieldAlert,
  UserCheck,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { cyberAudio } from '../../utils/cyberAudio';

export const AIEngineSection: React.FC = () => {
  const [activeStage, setActiveStage] = useState<number>(0);

  const stages = [
    {
      title: 'Pattern Detection',
      tag: 'STAGE 1 // NLP EXTRACTION',
      icon: Search,
      color: 'border-cyan-500/40 text-cyan-400 bg-cyan-950/20',
      description:
        'spaCy language models parse unstructured system logs, isolating high-entropy parameters, suspicious usernames, and shell commands.',
      stats: '14 Entities Extracted (IPs, Usernames, CVEs)',
      sampleOutput: [
        { label: 'Attacker IP', val: '198.51.100.44 (Tor Exit / AS208294)', risk: '95%' },
        { label: 'Compromised User', val: 'dev_vikram (Junior DevOps)', risk: '88%' },
        { label: 'Execution Payload', val: '/usr/bin/bash -c rm -rf /var/log/syslog*', risk: '99%' },
      ],
    },
    {
      title: 'Event Correlation',
      tag: 'STAGE 2 // TEMPORAL MULTI-SOURCE',
      icon: GitBranch,
      color: 'border-violet-500/40 text-violet-400 bg-violet-950/20',
      description:
        'Maps chronological causality across disparate data sources. Links the external SSH brute force to the local sudo escalation and subsequent C2 outbound flow.',
      stats: '3 Disconnected Sources Unified in 60s Window',
      sampleOutput: [
        { label: 'T+00:00', val: 'SSH Inbound accepted from 198.51.100.44', risk: '85%' },
        { label: 'T+01:34', val: 'Sudoers privilege escalation without password', risk: '94%' },
        { label: 'T+09:17', val: 'TLS Egress 418.5 MB to transfer.sh', risk: '92%' },
      ],
    },
    {
      title: 'Suspicious Activity Identification',
      tag: 'STAGE 3 // ISOLATION FOREST ML',
      icon: BrainCircuit,
      color: 'border-emerald-500/40 text-emerald-400 bg-emerald-950/20',
      description:
        'Scikit-learn unsupervised anomaly detection assigns multidimensional outlier scores to every entity, prioritizing high-risk signals for human investigators.',
      stats: 'Overall Case Risk Score: 0.79 (Critical)',
      sampleOutput: [
        { label: 'MITRE T1078', val: 'Valid Accounts / Credential Abuse', risk: 'HIGH' },
        { label: 'MITRE T1068', val: 'Exploitation for Privilege Escalation', risk: 'CRITICAL' },
        { label: 'MITRE T1048', val: 'Exfiltration Over Alternative Protocol', risk: 'CRITICAL' },
      ],
    },
  ];

  return (
    <section id="ai-engine" className="relative py-28 px-4 sm:px-6 lg:px-8 bg-[#070A12] overflow-hidden">
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Section Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-400 text-xs font-mono">
            <Cpu className="w-3.5 h-3.5 text-violet-400" />
            <span>NEURAL REASONING & MACHINE LEARNING</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            “From Isolated Events to{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-purple-300 to-cyan-400">
              Investigative Leads.”
            </span>
          </h2>

          <p className="text-base sm:text-lg text-slate-400 font-light">
            Cyberattacks are not single moments; they are coordinated sequences. Khoj AI correlates
            millions of telemetry rows into actionable incident clusters without hallucinating guilt.
          </p>

          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-xs font-mono text-slate-400">
            <UserCheck className="w-4 h-4 text-cyan-400" />
            <span>AI identifies candidate relationships for human analyst validation</span>
          </div>
        </div>

        {/* 3 Processing Stages Navigation */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
          {stages.map((stg, i) => {
            const Icon = stg.icon;
            const isSelected = activeStage === i;
            return (
              <button
                key={stg.title}
                onClick={() => {
                  cyberAudio.playChirp(500 + i * 150, 0.04);
                  setActiveStage(i);
                }}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? `${stg.color} shadow-[0_0_20px_rgba(139,92,246,0.2)]`
                    : 'bg-slate-900/40 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Icon className="w-5 h-5 text-violet-400" />
                  <span className="font-mono text-[10px] text-slate-500">0{i + 1}</span>
                </div>
                <div className="font-mono text-[10px] text-slate-400">{stg.tag}</div>
                <div className="font-bold text-sm text-white mt-1">{stg.title}</div>
              </button>
            );
          })}
        </div>

        {/* Active Stage Deep Dive Visualization Container */}
        <div className="relative rounded-3xl bg-slate-950 border border-slate-800 p-6 sm:p-10 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Description & Metric */}
            <div className="lg:col-span-5 space-y-5">
              <div className="inline-block font-mono text-xs text-violet-400 px-2.5 py-1 rounded bg-violet-950/60 border border-violet-500/30">
                {stages[activeStage].tag}
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                {stages[activeStage].title}
              </h3>

              <p className="text-sm text-slate-400 font-light leading-relaxed">
                {stages[activeStage].description}
              </p>

              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Telemetry Status:</span>
                <span className="text-emerald-400 font-semibold">{stages[activeStage].stats}</span>
              </div>
            </div>

            {/* Right Column: Dynamic Stage Output Visualizer */}
            <div className="lg:col-span-7 rounded-2xl bg-slate-900/80 border border-slate-800 p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 font-mono text-xs">
                <span className="flex items-center space-x-2 text-cyan-400">
                  <BrainCircuit className="w-4 h-4" />
                  <span>PARSED THREAT VECTOR CLUSTER</span>
                </span>
                <span className="text-slate-500">CONFIDENCE: 92%</span>
              </div>

              <div className="space-y-3 font-mono text-xs">
                {stages[activeStage].sampleOutput.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase">{item.label}</div>
                      <div className="text-slate-200 mt-0.5">{item.val}</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-bold self-start sm:self-center bg-red-950/80 text-red-300 border border-red-500/40">
                      {item.risk}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span>Algorithm: spaCy en_core_web_sm + Scikit-Learn IsolationForest</span>
                <span className="text-cyan-400">Explainable AI Ready</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AIEngineSection;
