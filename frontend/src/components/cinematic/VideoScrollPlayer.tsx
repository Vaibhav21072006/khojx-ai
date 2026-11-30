import React, { useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { cyberAudio } from '../../utils/cyberAudio';

gsap.registerPlugin(ScrollTrigger);

// 60 high-definition frames sampled across the attached KhojX video
const TOTAL_FRAMES = 60;

interface VideoScrollPlayerProps {
  onVideoEnd?: () => void;
  onEnterPlatform?: () => void;
  trackHeight?: string;
}

export const VideoScrollPlayer: React.FC<VideoScrollPlayerProps> = ({
  onVideoEnd,
  onEnterPlatform,
  trackHeight = '400vh',
}) => {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);

  // High-performance animation references (Zero React state re-renders)
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const targetFrameRef = useRef<number>(1);
  const lastDrawnFrameRef = useRef<number>(-1);
  const rafIdRef = useRef<number | null>(null);

  // 1. High-Performance Canvas Draw Routine (Optimized to <0.05ms)
  const renderFrame = useCallback((frameNumber: number) => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    const imgIndex = Math.min(TOTAL_FRAMES - 1, Math.max(0, frameNumber - 1));
    const img = imagesRef.current[imgIndex];

    if (img && img.complete && img.naturalWidth > 0) {
      const cw = canvas.width;
      const ch = canvas.height;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      // Full-bleed cover math (Zero letterbox gaps)
      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) * 0.5;
      const dy = (ch - dh) * 0.5;

      ctx.drawImage(img, dx, dy, dw, dh);
      lastDrawnFrameRef.current = frameNumber;
    }
  }, []);

  // 2. Preload & Pre-decode all 60 WebP frames into GPU memory
  useEffect(() => {
    let isMounted = true;
    const images: HTMLImageElement[] = new Array(TOTAL_FRAMES);

    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      const frameNum = String(i).padStart(4, '0');
      img.src = `/khojx_frames/frame_${frameNum}.webp`;

      // Draw initial frame as soon as frame 1 arrives
      img.onload = () => {
        if (!isMounted) return;
        if (i === 1 && lastDrawnFrameRef.current === -1) {
          renderFrame(1);
        }
      };

      // Asynchronously pre-decode image into GPU cache to prevent decode stalls during scrub
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {
          // Fallback if browser doesn't decode ahead
        });
      }

      images[i - 1] = img;
    }

    imagesRef.current = images;

    return () => {
      isMounted = false;
    };
  }, [renderFrame]);

  // 3. Ultra-Smooth Native V-Sync requestAnimationFrame Render Loop
  useEffect(() => {
    const tick = () => {
      if (targetFrameRef.current !== lastDrawnFrameRef.current) {
        renderFrame(targetFrameRef.current);
      }
      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [renderFrame]);

  // 4. Responsive Canvas Resize with capped pixel density (Prevents 4K GPU lag)
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      // Cap DPR at 1.25x: matches the 1080p source frame resolution perfectly
      // Eliminates massive 4K fill-rate bottlenecks on Retina/high-DPI screens
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      const w = Math.round(window.innerWidth * dpr);
      const h = Math.round(window.innerHeight * dpr);

      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;

        // Cache 2D context once with optimized performance flags
        ctxRef.current = canvas.getContext('2d', {
          alpha: false,
          desynchronized: true, // Low latency pipeline
        });

        if (ctxRef.current) {
          ctxRef.current.imageSmoothingEnabled = true;
          ctxRef.current.imageSmoothingQuality = 'medium';
        }
      }

      const target = lastDrawnFrameRef.current > 0 ? lastDrawnFrameRef.current : 1;
      renderFrame(target);
    };

    handleResize();
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, [renderFrame]);

  // 5. GSAP ScrollTrigger with Instantaneous Scrub (No React State lag)
  useEffect(() => {
    if (!containerRef.current || !pinRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        pin: pinRef.current,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: 0.05, // Ultra-tight 50ms scrub: zero dragging delay or perceptible lag
        onUpdate: (self) => {
          const progress = self.progress; // 0.0 to 1.0

          // Calculate target frame (1 to 60) without React state re-renders
          const frame = Math.min(
            TOTAL_FRAMES,
            Math.max(1, Math.round(progress * (TOTAL_FRAMES - 1)) + 1)
          );
          targetFrameRef.current = frame;

          // Directly update scroll cue opacity via DOM ref for 120fps performance
          if (scrollCueRef.current) {
            if (progress > 0.05) {
              scrollCueRef.current.style.opacity = '0';
              scrollCueRef.current.style.pointerEvents = 'none';
            } else {
              scrollCueRef.current.style.opacity = '0.85';
            }
          }

          if (progress >= 0.995 && onVideoEnd) {
            onVideoEnd();
          }
        },
      });
    }, containerRef);

    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
    };
  }, [trackHeight, onVideoEnd]);

  // 6. Smooth keyboard navigation (Arrow keys / PageUp / PageDown)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!containerRef.current) return;
      const top = window.scrollY;
      const cTop = containerRef.current.offsetTop;
      const cBottom = cTop + containerRef.current.offsetHeight - window.innerHeight;

      if (top >= cTop && top <= cBottom + 100) {
        if (e.key === 'ArrowDown' || e.key === 'PageDown') {
          e.preventDefault();
          const step = (containerRef.current.offsetHeight - window.innerHeight) * 0.05;
          window.scrollBy({ top: step, behavior: 'smooth' });
        } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
          e.preventDefault();
          const step = (containerRef.current.offsetHeight - window.innerHeight) * 0.05;
          window.scrollBy({ top: -step, behavior: 'smooth' });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleEnterSOC = () => {
    cyberAudio.playChirp(880, 0.08);
    if (onEnterPlatform) {
      onEnterPlatform();
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full bg-[#050505]"
      style={{ height: trackHeight }}
    >
      {/* ─────────────────────────────────────────────────────────────
          PINNED FULL-SCREEN 120 FPS STAGE (100vw × 100vh)
          - No CSS sticky conflicts with GSAP
          - Capped canvas DPR for 120fps rendering without GPU stalls
          - Decoupled rAF render loop
          - Zero React state re-rendering during scroll
      ─────────────────────────────────────────────────────────────── */}
      <div
        ref={pinRef}
        className="relative w-full h-screen overflow-hidden bg-[#050505] select-none z-10"
      >
        {/* Minimal Top-Left Brand Logo & Name */}
        <div className="absolute top-5 left-5 sm:top-7 sm:left-8 z-30 flex items-center space-x-3 pointer-events-auto select-none">
          <img
            src="/khoj_icon.png"
            alt="KhojX AI Logo"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl shadow-[0_0_20px_rgba(255,48,58,0.55)] border border-red-500/50 object-cover"
          />
          <div className="flex flex-col">
            <span className="font-sans font-extrabold tracking-wide text-base sm:text-lg text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
              Khoj<span className="text-red-500">X AI</span>
            </span>
            <span className="font-mono text-[9px] sm:text-[10px] text-red-400 font-semibold tracking-wide">
              Every Trace. Every Clue. One Investigation.
            </span>
          </div>
        </div>

        {/* Minimal Top-Right Action Pill (Direct Jump to Platform) */}
        <div className="absolute top-5 right-5 sm:top-7 sm:right-8 z-30 flex items-center space-x-3 pointer-events-auto">
          <button
            onClick={handleEnterSOC}
            className="px-4 py-2 rounded-xl bg-black/60 hover:bg-black/90 border border-red-950/80 hover:border-red-600/60 text-white font-mono text-xs font-semibold tracking-wide backdrop-blur-md shadow-[0_0_15px_rgba(255,30,45,0.3)] transition-all cursor-pointer flex items-center space-x-2"
          >
            <span>Enter SOC Platform</span>
            <ArrowRight className="w-3.5 h-3.5 text-red-500" />
          </button>
        </div>

        {/* Subtle Bottom Scroll Cue (Fades out smoothly via direct DOM style) */}
        <div
          ref={scrollCueRef}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 transition-opacity duration-300 pointer-events-none select-none opacity-85"
        >
          <div className="flex flex-col items-center space-y-1.5 text-slate-400 font-mono text-[11px] bg-black/60 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/[0.08]">
            <span className="tracking-wider text-slate-300">Scroll down to scrub animation</span>
            <ChevronDown className="w-3.5 h-3.5 text-red-500 animate-bounce" />
          </div>
        </div>

        {/* Hardware-Accelerated 120 FPS Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none z-10"
        />

        {/* Instant Poster Image: displays Frame 1 immediately with 0ms latency */}
        <img
          src="/khojx_frames/frame_0001.webp"
          alt="KhojX AI Visual"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none z-0"
        />
      </div>
    </div>
  );
};

export default VideoScrollPlayer;
