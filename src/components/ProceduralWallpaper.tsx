import { useEffect, useRef } from 'react';
import type { ProceduralWallpaperPreset } from '../data/launcherConfig';

interface ProceduralWallpaperProps {
  wallpaperId: ProceduralWallpaperPreset['id'];
  primaryHex: string;
  secondaryHex: string;
  animate?: boolean;
  className?: string;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 34;
  const g = parseInt(clean.slice(2, 4), 16) || 211;
  const b = parseInt(clean.slice(4, 6), 16) || 238;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Deterministic pseudo-random helper so wallpapers never flicker between redraws
function seeded(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function drawWallpaper(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  id: ProceduralWallpaperPreset['id'],
  primary: string,
  secondary: string,
  t: number,
) {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);

  switch (id) {
    case 'starfield': {
      const haze = ctx.createRadialGradient(w * 0.32, h * 0.28, 0, w * 0.32, h * 0.28, w * 0.9);
      haze.addColorStop(0, hexToRgba(secondary, 0.2));
      haze.addColorStop(0.55, hexToRgba(primary, 0.06));
      haze.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, w, h);

      const starCount = w < 120 ? 34 : 96;
      for (let i = 0; i < starCount; i++) {
        const x = seeded(i * 3.1) * w;
        const y = seeded(i * 7.3) * h;
        const r = 0.6 + seeded(i * 11.7) * (w < 120 ? 1.0 : 1.7);
        const pulse = 0.45 + 0.55 * Math.sin(t * 1.4 + i * 2.1);
        const tint =
          i % 7 === 0 ? hexToRgba(primary, 0.85 * pulse) : i % 11 === 0 ? hexToRgba(secondary, 0.85 * pulse) : `rgba(242,242,247,${0.75 * pulse})`;
        ctx.fillStyle = tint;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'aurora': {
      const ribbons = [
        { yBase: h * 0.26, amp: h * 0.06, color: secondary, alpha: 0.42, phase: 0, width: h * 0.24 },
        { yBase: h * 0.38, amp: h * 0.055, color: primary, alpha: 0.34, phase: 2.1, width: h * 0.2 },
        { yBase: h * 0.52, amp: h * 0.04, color: secondary, alpha: 0.16, phase: 4.0, width: h * 0.18 },
      ];
      for (const rib of ribbons) {
        const grad = ctx.createLinearGradient(0, rib.yBase - rib.width, 0, rib.yBase + rib.width);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(0.5, hexToRgba(rib.color, rib.alpha));
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, rib.yBase - rib.width * 0.5);
        for (let x = 0; x <= w; x += Math.max(8, w / 28)) {
          const y =
            rib.yBase +
            Math.sin((x / w) * Math.PI * 2.2 + t * 0.65 + rib.phase) * rib.amp -
            rib.width * 0.45;
          ctx.lineTo(x, y);
        }
        for (let x = w; x >= 0; x -= Math.max(8, w / 28)) {
          const y =
            rib.yBase +
            Math.sin((x / w) * Math.PI * 1.9 + t * 0.5 + rib.phase + 0.8) * rib.amp +
            rib.width * 0.55;
          ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'neon_waves': {
      const waveCount = w < 120 ? 4 : 7;
      for (let i = 0; i < waveCount; i++) {
        const frac = i / waveCount;
        const baseY = h * (0.38 + frac * 0.5);
        const color = i % 2 === 0 ? primary : secondary;
        ctx.strokeStyle = hexToRgba(color, 0.22 + frac * 0.45);
        ctx.lineWidth = w < 120 ? 1.1 : 1.7;
        ctx.beginPath();
        for (let x = 0; x <= w; x += Math.max(4, w / 60)) {
          const y =
            baseY +
            Math.sin((x / w) * Math.PI * (2.1 + i * 0.25) + t * 0.8 + i * 0.9) *
              (h * (0.025 + frac * 0.025));
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        const fillGrad = ctx.createLinearGradient(0, baseY, 0, h);
        fillGrad.addColorStop(0, hexToRgba(color, 0.07));
        fillGrad.addColorStop(0.55, 'rgba(0,0,0,0)');
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fillStyle = fillGrad;
        ctx.fill();
      }
      break;
    }

    case 'cyber_grid': {
      const horizonY = h * 0.52;
      const glow = ctx.createRadialGradient(w * 0.5, horizonY, 0, w * 0.5, horizonY, w * 0.85);
      glow.addColorStop(0, hexToRgba(secondary, 0.34));
      glow.addColorStop(0.45, hexToRgba(primary, 0.12));
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = hexToRgba(primary, 0.35);
      ctx.lineWidth = w < 120 ? 0.6 : 1;

      const rays = w < 120 ? 7 : 12;
      for (let i = -rays; i <= rays; i++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.5, horizonY);
        ctx.lineTo(w * 0.5 + i * (w * 0.22), h);
        ctx.stroke();
      }

      const rows = w < 120 ? 7 : 14;
      const drift = (t * 0.18) % 1;
      for (let i = 0; i < rows; i++) {
        const p = (i + drift) / rows;
        const y = horizonY + Math.pow(p, 2.2) * (h - horizonY);
        ctx.strokeStyle = hexToRgba(i % 2 === 0 ? secondary : primary, 0.12 + p * 0.45);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      break;
    }

    case 'prism_rings': {
      const cx = w * 0.5;
      const cy = h * 0.43;
      const count = w < 120 ? 4 : 7;
      for (let i = 1; i <= count; i++) {
        const radius = (w * 0.11 * i) + Math.sin(t * 0.6 + i) * 3;
        const color = i % 2 === 0 ? primary : secondary;
        ctx.strokeStyle = hexToRgba(color, Math.max(0.1, 0.52 - i * 0.06));
        ctx.lineWidth = w < 120 ? 1.2 : 2;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.48);
      core.addColorStop(0, hexToRgba(secondary, 0.24));
      core.addColorStop(0.55, hexToRgba(primary, 0.08));
      core.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = core;
      ctx.fillRect(0, 0, w, h);
      break;
    }

    case 'nebula_mist': {
      const blobs = [
        { x: 0.26 + Math.sin(t * 0.35) * 0.04, y: 0.25, r: 0.72, color: secondary, a: 0.38 },
        { x: 0.78 + Math.cos(t * 0.28) * 0.04, y: 0.62, r: 0.68, color: primary, a: 0.3 },
        { x: 0.45, y: 0.85, r: 0.55, color: secondary, a: 0.2 },
      ];
      for (const b of blobs) {
        const g = ctx.createRadialGradient(w * b.x, h * b.y, 0, w * b.x, h * b.y, Math.max(w, h) * b.r * 0.6);
        g.addColorStop(0, hexToRgba(b.color, b.a));
        g.addColorStop(0.55, hexToRgba(b.color, b.a * 0.28));
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      break;
    }

    case 'rain_streaks': {
      const streaks = w < 120 ? 12 : 34;
      for (let i = 0; i < streaks; i++) {
        const baseX = seeded(i * 5.2) * (w * 1.3) - w * 0.15;
        const speed = 22 + seeded(i * 9.4) * 38;
        const len = (w < 120 ? 20 : 64) + seeded(i * 4.1) * 48;
        const y = ((seeded(i * 2.7) * h * 1.5 + t * speed) % (h + len * 2)) - len;
        const color = i % 2 === 0 ? primary : secondary;
        const grad = ctx.createLinearGradient(baseX, y, baseX - len * 0.25, y + len);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(0.65, hexToRgba(color, 0.42));
        grad.addColorStop(1, hexToRgba('#ffffff', 0.55));
        ctx.strokeStyle = grad;
        ctx.lineWidth = w < 120 ? 0.9 : 1.4;
        ctx.beginPath();
        ctx.moveTo(baseX, y);
        ctx.lineTo(baseX - len * 0.25, y + len);
        ctx.stroke();
      }
      break;
    }

    case 'hex_matrix': {
      const r = w < 120 ? 11 : 26;
      const dx = r * 1.5;
      const dy = r * Math.sqrt(3);
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.35, 0, w * 0.5, h * 0.35, w * 0.9);
      glow.addColorStop(0, hexToRgba(primary, 0.2));
      glow.addColorStop(0.6, hexToRgba(secondary, 0.12));
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      ctx.lineWidth = w < 120 ? 0.6 : 1;
      for (let col = -1; col * dx < w + r * 2; col++) {
        for (let row = -1; row * dy < h + r * 2; row++) {
          const cx = col * dx;
          const cy = row * dy + (col % 2 === 0 ? 0 : dy * 0.5);
          const dist = Math.hypot(cx - w * 0.5, cy - h * 0.35) / Math.max(w, h);
          const alpha = Math.max(0.03, (1 - dist * 1.4) * 0.34);
          const wave = 0.7 + 0.3 * Math.sin(t * 1.2 - dist * 6);
          ctx.strokeStyle = hexToRgba((row + col) % 2 === 0 ? secondary : primary, alpha * wave);
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const ang = (Math.PI / 3) * k;
            const px = cx + r * 0.9 * Math.cos(ang);
            const py = cy + r * 0.9 * Math.sin(ang);
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }
      break;
    }
  }
}

export function ProceduralWallpaper({
  wallpaperId,
  primaryHex,
  secondaryHex,
  animate = true,
  className = '',
}: ProceduralWallpaperProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const shouldAnimate = animate && !prefersReduced;

    let rafId = 0;
    let start = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawWallpaper(ctx, rect.width, rect.height, wallpaperId, primaryHex, secondaryHex, 0.8);
    };

    resize();

    if (shouldAnimate) {
      let lastDraw = 0;
      const tick = (now: number) => {
        // Cap at ~24fps for low battery usage and smooth calm ambient motion
        if (now - lastDraw >= 42) {
          lastDraw = now;
          const rect = canvas.getBoundingClientRect();
          const t = (now - start) / 1000;
          drawWallpaper(ctx, rect.width, rect.height, wallpaperId, primaryHex, secondaryHex, t);
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [wallpaperId, primaryHex, secondaryHex, animate]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none h-full w-full ${className}`}
      aria-hidden="true"
    />
  );
}
