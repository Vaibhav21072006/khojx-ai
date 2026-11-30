import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  Volume2,
  VolumeX,
  Compass,
  ArrowRight,
  Activity,
  Layers,
  Terminal,
} from 'lucide-react';
import { cyberAudio } from '../../utils/cyberAudio';

interface CinematicNavProps {
  activeSection: string;
  scrollProgress: number;
}

export const CinematicNav: React.FC<CinematicNavProps> = ({
  activeSection,
  scrollProgress,
}) => {
  const navigate = useNavigate();
  const [isMuted, setIsMuted] = useState(true);
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setHasScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleAudioToggle = () => {
    const muted = cyberAudio.toggleMute();
    setIsMuted(muted);
  };

  const scrollToSection = (id: string) => {
    cyberAudio.playChirp(700, 0.04);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navChapters = [
    { id: 'hero', label: 'Origin' },
    { id: 'collection', label: 'Evidence Ingest' },
    { id: 'integrity', label: 'SHA-256 Chamber' },
    { id: 'ai-engine', label: 'Neural Engine' },
    { id: 'signature-graph', label: 'Incident Graph' },
    { id: 'gemini-assistant', label: 'Gemini Copilot' },
    { id: 'timeline', label: 'Reconstruction' },
    { id: 'reports', label: 'Forensic Dossier' },
  ];

  return (
    <>
      {/* Top Scroll Indicator */}
      <div className="fixed top-0 left-0 right-0 z-50 h-[2.5px] bg-slate-900/60">
        <div
          className="h-full bg-gradient-to-r from-cyan-500 via-violet-500 to-emerald-400 shadow-[0_0_12px_rgba(0,229,255,0.8)] transition-all duration-100 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, scrollProgress * 100))}%` }}
        />
      </div>

      {/* Main Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          hasScrolled
            ? 'bg-[#070A12]/85 backdrop-blur-md border-b border-slate-800/80 py-3 shadow-[0_4px_30px_rgba(0,0,0,0.7)]'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Logo & Platform Tag */}
          <div
            onClick={() => scrollToSection('hero')}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500/20 to-violet-600/20 border border-cyan-500/40 group-hover:border-cyan-400 group-hover:shadow-[0_0_18px_rgba(0,229,255,0.4)] transition-all duration-300">
              <Shield className="w-5 h-5 text-cyan-400 group-hover:scale-105 transition-transform" />
              <div className="absolute inset-0 rounded-xl bg-cyan-400/10 blur-sm opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-mono font-bold tracking-wider text-base text-slate-100 group-hover:text-cyan-300 transition-colors">
                  NYAYATRACE
                </span>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-cyan-950/80 text-cyan-400 border border-cyan-500/30">
                  AI
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono tracking-tight hidden sm:block">
                Digital Forensics Framework
              </p>
            </div>
          </div>

          {/* Center Navigation Chapters (Desktop) */}
          <nav className="hidden lg:flex items-center space-x-1 px-3 py-1.5 rounded-full bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
            {navChapters.map((ch) => {
              const isActive = activeSection === ch.id;
              return (
                <button
                  key={ch.id}
                  onClick={() => scrollToSection(ch.id)}
                  className={`px-3 py-1 rounded-full text-xs font-mono transition-all duration-200 ${
                    isActive
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-[0_0_10px_rgba(0,229,255,0.2)]'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  {ch.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center space-x-3">
            {/* Ambient Audio Synthesizer */}
            <button
              onClick={handleAudioToggle}
              title={isMuted ? 'Enable Ambient Forensic Soundscape' : 'Mute Soundscape'}
              className={`p-2 rounded-xl border text-xs flex items-center space-x-1.5 transition-all ${
                !isMuted
                  ? 'bg-cyan-950/70 border-cyan-500/50 text-cyan-400 shadow-[0_0_12px_rgba(0,229,255,0.3)]'
                  : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {!isMuted ? (
                <>
                  <Volume2 className="w-4 h-4 text-cyan-400 animate-pulse" />
                  <span className="hidden sm:inline font-mono text-[11px]">AUDIO ON</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4" />
                  <span className="hidden sm:inline font-mono text-[11px]">AUDIO OFF</span>
                </>
              )}
            </button>

            {/* Platform Direct Access Button */}
            <button
              onClick={() => {
                cyberAudio.playChirp(800, 0.08);
                navigate('/cases/CASE-2024-089/evidence');
              }}
              className="relative group overflow-hidden px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-slate-950 font-semibold text-xs tracking-wide shadow-[0_0_20px_rgba(0,229,255,0.35)] hover:shadow-[0_0_25px_rgba(0,229,255,0.55)] transition-all flex items-center space-x-2"
            >
              <span className="relative z-10 font-mono flex items-center space-x-1.5 text-slate-900">
                <span>ENTER PLATFORM</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            </button>
          </div>
        </div>
      </header>
    </>
  );
};

export default CinematicNav;
