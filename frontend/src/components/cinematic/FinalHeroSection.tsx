import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Shield,
  ArrowRight,
  ExternalLink,
  Cpu,
  Layers,
  Sparkles,
  GitBranch,
  FileCheck2,
} from 'lucide-react';
import { cyberAudio } from '../../utils/cyberAudio';

export const FinalHeroSection: React.FC = () => {
  const navigate = useNavigate();

  const scrollTo = (id: string) => {
    cyberAudio.playChirp(700, 0.03);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative py-32 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#070A12] via-slate-950 to-[#04060B] overflow-hidden text-center">
      {/* Background glow orb */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-cyan-500/10 via-violet-600/10 to-transparent rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-4xl mx-auto space-y-10 relative z-10">
        {/* Shield Icon */}
        <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-violet-600/20 border border-cyan-500/40 shadow-[0_0_35px_rgba(0,229,255,0.3)]">
          <Shield className="w-10 h-10 text-cyan-400" />
        </div>

        {/* Title & Tagline */}
        <div className="space-y-4">
          <h2 className="text-4xl sm:text-6xl font-extrabold text-white font-mono tracking-wider">
            NYAYATRACE AI
          </h2>

          <p className="text-xl sm:text-2xl text-slate-200 font-light tracking-wide max-w-2xl mx-auto">
            “Digital Evidence. Connected Intelligence. Human-Led Investigations.”
          </p>

          <p className="text-sm sm:text-base text-slate-400 font-light max-w-xl mx-auto leading-relaxed">
            Investigate faster, understand deeper, and keep every conclusion grounded in cryptographically
            verified evidence.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            onClick={() => {
              cyberAudio.playChirp(880, 0.08);
              navigate('/cases/CASE-2024-089/evidence');
            }}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-400 via-cyan-500 to-violet-600 text-slate-950 font-bold text-sm tracking-wide shadow-[0_0_30px_rgba(0,229,255,0.4)] hover:shadow-[0_0_45px_rgba(0,229,255,0.6)] transition-all flex items-center justify-center space-x-2 group cursor-pointer"
          >
            <span>Explore Khoj AI Platform</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={() => {
              cyberAudio.playChirp(700, 0.05);
              navigate('/cases/CASE-2024-089/graph');
            }}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-500/50 hover:bg-slate-850 text-slate-300 font-mono text-sm transition-all flex items-center justify-center space-x-2 cursor-pointer"
          >
            <GitBranch className="w-4 h-4 text-cyan-400" />
            <span>Launch Interactive Graph</span>
          </button>
        </div>

        {/* Footer Navigation Links */}
        <div className="pt-16 border-t border-slate-800/80 flex flex-wrap items-center justify-center gap-6 font-mono text-xs text-slate-400">
          <button onClick={() => scrollTo('hero')} className="hover:text-cyan-400 transition-colors cursor-pointer">
            Platform Origin
          </button>
          <span>•</span>
          <button onClick={() => scrollTo('collection')} className="hover:text-cyan-400 transition-colors cursor-pointer">
            Evidence Ingestion
          </button>
          <span>•</span>
          <button onClick={() => scrollTo('integrity')} className="hover:text-cyan-400 transition-colors cursor-pointer">
            SHA-256 Integrity
          </button>
          <span>•</span>
          <button onClick={() => scrollTo('signature-graph')} className="hover:text-cyan-400 transition-colors cursor-pointer">
            Incident Graph
          </button>
          <span>•</span>
          <button onClick={() => scrollTo('gemini-assistant')} className="hover:text-cyan-400 transition-colors cursor-pointer">
            Gemini Copilot
          </button>
          <span>•</span>
          <button onClick={() => scrollTo('timeline')} className="hover:text-cyan-400 transition-colors cursor-pointer">
            Timeline
          </button>
          <span>•</span>
          <button onClick={() => scrollTo('reports')} className="hover:text-cyan-400 transition-colors cursor-pointer">
            Forensic Reports
          </button>
        </div>

        {/* Copyright & Disclaimer */}
        <div className="text-[11px] font-mono text-slate-500 pt-6">
          <p>© 2026 Khoj AI. AI-Powered Digital Forensics & Explanatory Graph Framework.</p>
          <p className="mt-1">
            Built for Smart India Hackathon (SIH) • Indian Evidence Act Sec 65B Compliant
          </p>
        </div>
      </div>
    </section>
  );
};

export default FinalHeroSection;
