import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  Volume2,
  VolumeX,
  ArrowRight,
  Radio,
  Sliders,
  ChevronDown,
} from 'lucide-react';
import { cyberAudio } from '../../utils/cyberAudio';

interface CinematicRedHUDProps {
  scrollProgress: number; // 0.0 to 1.0
  activeScene: number;    // 1 to 9
  onJumpToScene: (sceneNum: number) => void;
  onScrub: (newProgress: number) => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const CinematicRedHUD: React.FC<CinematicRedHUDProps> = ({
  scrollProgress,
  activeScene,
  onJumpToScene,
  onScrub,
  isMuted,
  onToggleMute,
}) => {
  const navigate = useNavigate();

  const sceneTitles = [
    'DIGITAL EVIDENCE COLLECTION',
    'AI ANALYSIS ENGINE ACTIVATION',
    'EVIDENCE CONVERGENCE PIPELINE',
    'FORENSIC INFRASTRUCTURE MESH',
    'INCIDENT TIMELINE RECONSTRUCTION',
    'SUSPICIOUS ACTIVITY DETECTION',
    'UNIFIED FORENSIC INTELLIGENCE',
    'AI INTELLIGENCE SURGE',
    'FINAL ECOSYSTEM REVEAL',
  ];

  const currentTitle = sceneTitles[activeScene - 1] || sceneTitles[0];
  const percentInt = Math.min(100, Math.max(0, Math.round(scrollProgress * 100)));

  return (
    <>
      {/* Top Fixed Telemetry Header */}
      <header className="fixed top-0 left-0 right-0 z-40 px-4 sm:px-8 py-3.5 bg-gradient-to-b from-black via-black/80 to-transparent flex items-center justify-between border-b border-red-950/40 backdrop-blur-sm pointer-events-auto">
        {/* Logo & Status */}
        <div className="flex items-center space-x-3.5">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-black border border-red-600/60 shadow-[0_0_15px_rgba(255,30,45,0.4)]">
            <ShieldAlert className="w-4 h-4 text-red-500 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono font-bold tracking-wider text-sm sm:text-base text-white">
                NYAYATRACE AI
              </span>
              <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-red-950 text-red-400 border border-red-600/40">
                FORENSIC ENGINE
              </span>
            </div>
            <div className="font-mono text-[10px] text-red-400 tracking-tight flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
              <span>
                SCENE {String(activeScene).padStart(2, '0')}/09 • {currentTitle}
              </span>
            </div>
          </div>
        </div>

        {/* Center Progress Dial (Desktop) */}
        <div className="hidden md:flex items-center space-x-3 font-mono text-xs text-red-400/80 bg-black/90 px-3.5 py-1.5 rounded-full border border-red-950">
          <Radio className="w-3.5 h-3.5 text-red-500 animate-pulse" />
          <span>RECONSTRUCTION PROGRESS:</span>
          <span className="text-white font-bold">{percentInt}%</span>
        </div>

        {/* Right Actions */}
        <div className="flex items-center space-x-2.5">
          {/* Audio Synthesizer Toggle */}
          <button
            onClick={onToggleMute}
            className={`p-2 rounded-lg border font-mono text-xs flex items-center space-x-1.5 transition-all cursor-pointer ${
              !isMuted
                ? 'bg-red-950/80 border-red-600 text-red-400 shadow-[0_0_15px_rgba(255,30,45,0.4)]'
                : 'bg-black/80 border-red-950 text-slate-500 hover:text-red-400'
            }`}
            title={isMuted ? 'Turn Sound On' : 'Mute Sound'}
          >
            {!isMuted ? (
              <>
                <Volume2 className="w-4 h-4 text-red-500 animate-pulse" />
                <span className="hidden sm:inline text-[10px]">SOUND ON</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4" />
                <span className="hidden sm:inline text-[10px]">SOUND OFF</span>
              </>
            )}
          </button>

          {/* Enter Platform Button */}
          <button
            onClick={() => {
              cyberAudio.playChirp(600, 0.08);
              navigate('/dashboard');
            }}
            className="px-3.5 sm:px-4 py-2 rounded-lg bg-gradient-to-r from-red-600 via-red-500 to-red-700 text-white font-mono font-bold text-xs tracking-wider shadow-[0_0_20px_rgba(255,30,45,0.5)] hover:shadow-[0_0_30px_rgba(255,30,45,0.8)] transition-all flex items-center space-x-1.5 cursor-pointer"
          >
            <span>LAUNCH SOC</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Top Crimson Progress Line */}
      <div className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-black">
        <div
          className="h-full bg-gradient-to-r from-red-700 via-red-500 to-[#FF1E2D] shadow-[0_0_15px_#FF1E2D] transition-all duration-75"
          style={{ width: `${percentInt}%` }}
        />
      </div>

      {/* Right Vertical Chapter Scrubber Dots */}
      <aside className="fixed right-4 sm:right-6 top-1/2 -translate-y-1/2 z-40 hidden sm:flex flex-col space-y-3 pointer-events-auto">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
          const isCurrent = activeScene === num;
          return (
            <button
              key={num}
              onClick={() => onJumpToScene(num)}
              className="group flex items-center justify-end space-x-2 focus:outline-none cursor-pointer"
              title={`Jump to Scene ${num}: ${sceneTitles[num - 1]}`}
            >
              <span
                className={`font-mono text-[10px] tracking-widest px-2 py-0.5 rounded bg-black/90 border border-red-950 transition-all opacity-0 group-hover:opacity-100 ${
                  isCurrent ? 'text-red-400 border-red-600' : 'text-slate-500'
                }`}
              >
                SCENE 0{num}
              </span>
              <div
                className={`w-2.5 h-2.5 rounded-full border transition-all duration-300 ${
                  isCurrent
                    ? 'bg-red-500 border-red-300 scale-125 shadow-[0_0_12px_#FF1E2D]'
                    : 'bg-black border-red-900 group-hover:border-red-500'
                }`}
              />
            </button>
          );
        })}
      </aside>

      {/* Bottom Sticky Telemetry & Manual Scrubber Bar */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 px-4 sm:px-8 py-3 bg-gradient-to-t from-black via-black/85 to-transparent border-t border-red-950/40 backdrop-blur-sm pointer-events-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-red-400/80">
        {/* Left forensic indices */}
        <div className="flex items-center space-x-4 text-[10px] sm:text-[11px] overflow-x-auto w-full sm:w-auto">
          <span className="flex items-center space-x-1.5 text-slate-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>SHA-256 SEAL VERIFIED</span>
          </span>
          <span className="text-red-900">•</span>
          <span className="text-red-400">ISOLATION FOREST ANOMALY: 0.79</span>
          <span className="text-red-900 hidden sm:inline">•</span>
          <span className="text-slate-400 hidden sm:inline">GEMINI 3.8 FLASH ACTIVE</span>
        </div>

        {/* Center manual slider scrubber */}
        <div className="flex items-center space-x-3 w-full sm:w-64">
          <Sliders className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
          <input
            type="range"
            min="0"
            max="1"
            step="0.001"
            value={scrollProgress}
            onChange={(e) => onScrub(parseFloat(e.target.value))}
            className="w-full accent-red-500 bg-red-950/40 rounded-lg cursor-pointer h-1.5"
            aria-label="Scroll scrubber"
          />
          <span className="text-[10px] text-white font-bold w-9 text-right">{percentInt}%</span>
        </div>
      </footer>
    </>
  );
};

export default CinematicRedHUD;
