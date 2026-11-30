import React, { useEffect, useRef } from 'react';

interface CinematicCanvasProps {
  scrollProgress: number; // 0.0 to 1.0
  activeScene: number;    // 1 to 9
  localT: number;         // 0.0 to 1.0 within the active scene
}

export const CinematicCanvas: React.FC<CinematicCanvasProps> = ({
  scrollProgress,
  activeScene,
  localT,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Particle waterfall for Scene 1 & 3 & 7
    const rainParticles: Array<{
      x: number;
      y: number;
      speed: number;
      length: number;
      alpha: number;
      panel: number; // 0: left, 1: center, 2: right
    }> = [];

    for (let i = 0; i < 180; i++) {
      rainParticles.push({
        x: Math.random(),
        y: Math.random() * height,
        speed: Math.random() * 4 + 2.5,
        length: Math.random() * 24 + 10,
        alpha: Math.random() * 0.7 + 0.2,
        panel: Math.floor(Math.random() * 3),
      });
    }

    // Timeline nodes for Scene 5
    const timelineBeacons: Array<{
      xRatio: number;
      yRatio: number;
      pulse: number;
      label: string;
      time: string;
    }> = [
      { xRatio: 0.22, yRatio: 0.68, pulse: 0, label: 'AUTH BRUTE-FORCE', time: '02:14:10' },
      { xRatio: 0.50, yRatio: 0.48, pulse: 1.2, label: 'SUDO ROOT ESCALATION', time: '02:15:44' },
      { xRatio: 0.78, yRatio: 0.28, pulse: 2.4, label: 'DATABASE EXFILTRATION', time: '02:25:01' },
    ];

    let tick = 0;

    const render = () => {
      tick++;
      ctx.clearRect(0, 0, width, height);

      // ── SCENE 1: Digital Evidence Collection (Waterfall Rain) ─────────
      if (activeScene === 1 || (activeScene === 2 && localT < 0.25)) {
        const sceneAlpha = activeScene === 1 ? 1 : 1 - localT * 4;
        const panelXs = [width * 0.24, width * 0.50, width * 0.76];
        const panelWidth = width * 0.20;

        ctx.lineWidth = 1.2;
        for (const p of rainParticles) {
          p.y += p.speed;
          if (p.y > height * 0.95) {
            p.y = height * 0.38 + Math.random() * 20;
          }

          const baseX = panelXs[p.panel] + (p.x - 0.5) * panelWidth;
          ctx.strokeStyle = `rgba(255, 30, 45, ${p.alpha * sceneAlpha})`;
          ctx.beginPath();
          ctx.moveTo(baseX, p.y);
          ctx.lineTo(baseX, p.y + p.length);
          ctx.stroke();

          // Sparkle head
          ctx.fillStyle = `rgba(255, 100, 100, ${p.alpha * 0.9 * sceneAlpha})`;
          ctx.fillRect(baseX - 1, p.y + p.length, 2, 2);
        }
      }

      // ── SCENE 2: Concentric Rotating Engine Rings ─────────────────────
      if (activeScene === 2 || (activeScene === 3 && localT < 0.3) || (activeScene === 1 && localT > 0.75)) {
        const sceneAlpha = activeScene === 2 ? 1 : 0.8;
        const centerX = width * 0.5;
        const centerY = height * 0.55;
        const baseRadius = Math.min(width, height) * 0.22;

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.scale(1, 0.42); // 3D perspective tilt

        for (let r = 1; r <= 4; r++) {
          const radius = baseRadius * (0.5 + r * 0.32);
          const rotSpeed = tick * (0.012 / r) * (r % 2 === 0 ? 1 : -1);

          ctx.beginPath();
          ctx.arc(0, 0, radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 30, 45, ${0.25 * sceneAlpha})`;
          ctx.lineWidth = 2;
          ctx.stroke();

          // Glowing dashed active arcs
          ctx.beginPath();
          ctx.arc(0, 0, radius, rotSpeed, rotSpeed + Math.PI * 0.75);
          ctx.strokeStyle = `rgba(255, 45, 60, ${0.85 * sceneAlpha})`;
          ctx.lineWidth = 3.5;
          ctx.shadowColor = '#FF1E2D';
          ctx.shadowBlur = 15;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }

        ctx.restore();

        // Vertical central energy beam
        const beamAlpha = 0.65 + Math.sin(tick * 0.1) * 0.2;
        const grad = ctx.createLinearGradient(centerX - 40, 0, centerX + 40, 0);
        grad.addColorStop(0, 'rgba(255, 30, 45, 0)');
        grad.addColorStop(0.5, `rgba(255, 50, 70, ${beamAlpha * sceneAlpha})`);
        grad.addColorStop(1, 'rgba(255, 30, 45, 0)');

        ctx.fillStyle = grad;
        ctx.fillRect(centerX - 35, 0, 70, height * 0.55);
      }

      // ── SCENE 3: Evidence Convergence Cables ──────────────────────────
      if (activeScene === 3 || (activeScene === 4 && localT < 0.2)) {
        const sceneAlpha = activeScene === 3 ? 1 : 1 - localT * 5;
        const panelSources = [
          { x: width * 0.24, y: height * 0.30 },
          { x: width * 0.50, y: height * 0.28 },
          { x: width * 0.76, y: height * 0.30 },
        ];
        const engineTarget = { x: width * 0.5, y: height * 0.68 };

        panelSources.forEach((src, idx) => {
          ctx.beginPath();
          ctx.moveTo(src.x, src.y);
          ctx.bezierCurveTo(
            src.x,
            height * 0.52,
            engineTarget.x,
            height * 0.55,
            engineTarget.x,
            engineTarget.y
          );
          ctx.strokeStyle = `rgba(255, 30, 45, ${0.45 * sceneAlpha})`;
          ctx.lineWidth = 3;
          ctx.shadowColor = '#FF1E2D';
          ctx.shadowBlur = 12;
          ctx.stroke();
          ctx.shadowBlur = 0;

          // Flowing data packets along curve
          for (let p = 0; p < 4; p++) {
            const t = ((tick * 0.015 + idx * 0.33 + p * 0.25) % 1);
            // Cubic Bezier evaluation
            const cp1x = src.x;
            const cp1y = height * 0.52;
            const cp2x = engineTarget.x;
            const cp2y = height * 0.55;

            const u = 1 - t;
            const px = u * u * u * src.x + 3 * u * u * t * cp1x + 3 * u * t * t * cp2x + t * t * t * engineTarget.x;
            const py = u * u * u * src.y + 3 * u * u * t * cp1y + 3 * u * t * t * cp2y + t * t * t * engineTarget.y;

            ctx.fillStyle = `rgba(255, 200, 200, ${0.9 * sceneAlpha})`;
            ctx.beginPath();
            ctx.arc(px, py, 4, 0, Math.PI * 2);
            ctx.shadowColor = '#FF1E2D';
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        });
      }

      // ── SCENE 4: Forensic Server Racks LED Pulse ──────────────────────
      if (activeScene === 4) {
        // Floor mirror mesh
        ctx.strokeStyle = 'rgba(255, 30, 45, 0.07)';
        ctx.lineWidth = 1;
        const horizon = height * 0.58;
        for (let x = 0; x <= width; x += width * 0.08) {
          ctx.beginPath();
          ctx.moveTo(width * 0.5, horizon);
          ctx.lineTo(x, height);
          ctx.stroke();
        }

        // Blinking rack LEDs
        for (let i = 0; i < 40; i++) {
          const rx = (i % 2 === 0 ? width * 0.12 : width * 0.88) + (Math.sin(i * 99) * width * 0.04);
          const ry = height * 0.35 + (i * 8) % (height * 0.35);
          const blink = Math.sin(tick * 0.2 + i * 1.5) > 0.2;
          ctx.fillStyle = blink ? 'rgba(255, 30, 45, 0.85)' : 'rgba(120, 10, 20, 0.3)';
          ctx.fillRect(rx, ry, 3.5, 2);
        }
      }

      // ── SCENE 5: Blazing Crimson Incident Timeline Beam ───────────────
      if (activeScene === 5) {
        const startX = width * 0.12;
        const startY = height * 0.78;
        const endX = width * 0.88;
        const endY = height * 0.22;

        // Central Timeline Laser
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.strokeStyle = 'rgba(255, 30, 45, 0.9)';
        ctx.lineWidth = 3.5;
        ctx.shadowColor = '#FF1E2D';
        ctx.shadowBlur = 24;
        ctx.stroke();

        // Inner hot white core
        ctx.strokeStyle = 'rgba(255, 220, 220, 0.85)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Glowing Event Beacons
        timelineBeacons.forEach((b, idx) => {
          const bx = width * b.xRatio;
          const by = height * b.yRatio;
          const pulse = (Math.sin(tick * 0.08 + b.pulse) + 1) * 0.5;

          // Expanding shock ring
          ctx.beginPath();
          ctx.arc(bx, by, 10 + pulse * 18, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 30, 45, ${0.7 - pulse * 0.5})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Central solid node
          ctx.beginPath();
          ctx.arc(bx, by, 6, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.shadowColor = '#FF1E2D';
          ctx.shadowBlur = 18;
          ctx.fill();
          ctx.shadowBlur = 0;

          // Vertical flare sparks
          for (let s = 0; s < 6; s++) {
            const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.8;
            const dist = 14 + Math.random() * 30 * pulse;
            ctx.fillStyle = 'rgba(255, 120, 120, 0.8)';
            ctx.fillRect(bx + Math.cos(angle) * dist, by + Math.sin(angle) * dist, 1.5, 1.5);
          }
        });
      }

      // ── SCENE 6: Suspicious IP Targeting HUD Reticle ───────────────────
      if (activeScene === 6) {
        const cx = width * 0.5;
        const cy = height * 0.5;
        const radarAngle = (tick * 0.035) % (Math.PI * 2);

        // Circular radar sweep in background
        ctx.save();
        ctx.translate(cx, cy);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, Math.min(width, height) * 0.34, radarAngle, radarAngle + 0.5);
        ctx.closePath();
        ctx.fillStyle = 'rgba(255, 30, 45, 0.06)';
        ctx.fill();

        // Tactical Corner Brackets around center alert
        const bw = Math.min(width * 0.38, 320);
        const bh = Math.min(height * 0.22, 140);
        const blen = 24;

        ctx.strokeStyle = 'rgba(255, 40, 55, 0.9)';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#FF1E2D';
        ctx.shadowBlur = 12;

        // Top-left
        ctx.beginPath();
        ctx.moveTo(-bw, -bh + blen);
        ctx.lineTo(-bw, -bh);
        ctx.lineTo(-bw + blen, -bh);
        ctx.stroke();

        // Top-right
        ctx.beginPath();
        ctx.moveTo(bw - blen, -bh);
        ctx.lineTo(bw, -bh);
        ctx.lineTo(bw, -bh + blen);
        ctx.stroke();

        // Bottom-left
        ctx.beginPath();
        ctx.moveTo(-bw, bh - blen);
        ctx.lineTo(-bw, bh);
        ctx.lineTo(-bw + blen, bh);
        ctx.stroke();

        // Bottom-right
        ctx.beginPath();
        ctx.moveTo(bw - blen, bh);
        ctx.lineTo(bw, bh);
        ctx.lineTo(bw, bh - blen);
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.restore();
      }

      // ── SCENE 8: Intelligence Surge Expanding Shockwaves ──────────────
      if (activeScene === 8) {
        const cx = width * 0.5;
        const cy = height * 0.52;

        // Expanding concentric energy shockwaves
        for (let wave = 0; wave < 5; wave++) {
          const wavePhase = ((tick * 0.015 + wave * 0.2) % 1);
          const currentRadius = wavePhase * Math.max(width, height) * 0.65;
          const waveAlpha = (1 - wavePhase) * 0.8;

          ctx.beginPath();
          ctx.arc(cx, cy, currentRadius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 30, 45, ${waveAlpha})`;
          ctx.lineWidth = 4 * (1 - wavePhase) + 1;
          ctx.shadowColor = '#FF1E2D';
          ctx.shadowBlur = 20;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }

        // Horizontal sinusoidal lightning bolt
        ctx.beginPath();
        ctx.moveTo(0, cy);
        for (let x = 0; x <= width; x += 15) {
          const lightningY =
            cy +
            Math.sin(x * 0.02 + tick * 0.2) * 25 * Math.sin(tick * 0.05) +
            (Math.random() - 0.5) * 12;
          ctx.lineTo(x, lightningY);
        }
        ctx.strokeStyle = 'rgba(255, 200, 200, 0.7)';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#FF1E2D';
        ctx.shadowBlur = 25;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
    };
  }, [activeScene, localT]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
    />
  );
};

export default CinematicCanvas;
