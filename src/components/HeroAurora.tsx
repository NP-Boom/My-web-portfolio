import React, { useEffect, useRef } from 'react';
import {
  AuroraSamplePoint,
  DEFAULT_AURORA_WAVES,
  sampleAuroraWave,
} from '../utils/heroAurora';

/** Traces a smooth continuous quadratic curve through sample points */
function traceSmoothLine(
  ctx: CanvasRenderingContext2D,
  points: AuroraSamplePoint[],
  pickY: (p: AuroraSamplePoint) => number
): void {
  if (points.length < 2) return;
  ctx.moveTo(points[0].x, pickY(points[0]));
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) * 0.5;
    const midY = (pickY(points[i]) + pickY(points[i + 1])) * 0.5;
    ctx.quadraticCurveTo(points[i].x, pickY(points[i]), midX, midY);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last.x, pickY(last));
}

/** Traces a closed smooth ribbon polygon between upperY(p) and lowerY(p) with zero seam overlaps */
function traceClosedRibbon(
  ctx: CanvasRenderingContext2D,
  points: AuroraSamplePoint[],
  upperY: (p: AuroraSamplePoint) => number,
  lowerY: (p: AuroraSamplePoint) => number
): void {
  if (points.length < 2) return;
  ctx.beginPath();
  traceSmoothLine(ctx, points, upperY);
  const last = points[points.length - 1];
  ctx.lineTo(last.x, lowerY(last));
  for (let i = points.length - 2; i >= 1; i--) {
    const midX = (points[i].x + points[i - 1].x) * 0.5;
    const midY = (lowerY(points[i]) + lowerY(points[i - 1])) * 0.5;
    ctx.quadraticCurveTo(points[i].x, lowerY(points[i]), midX, midY);
  }
  ctx.lineTo(points[0].x, lowerY(points[0]));
  ctx.closePath();
}

/**
 * Subtle animated Aurora light-wave curtains layered across the twilight sky
 * behind the Hero headline and frameless portrait cutout.
 * Uses seamless continuous quadratic ribbons (zero vertical slicing seams)
 * rendered at half resolution for silky natural feathering and smooth 60fps performance.
 */
export const HeroAurora: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let rafId: number | null = null;
    let isVisible = true;
    let lastTime = performance.now();
    let elapsedSeconds = 0;

    const drawRibbonLayer = (
      points: AuroraSamplePoint[],
      colorGrad: CanvasGradient,
      spreadUpFactor: number,
      spreadDownFactor: number,
      alpha: number
    ) => {
      traceClosedRibbon(
        ctx,
        points,
        (p) => p.y - (p.y - p.topY) * spreadUpFactor,
        (p) => p.y + (p.bottomY - p.y) * spreadDownFactor
      );
      ctx.globalAlpha = alpha;
      ctx.fillStyle = colorGrad;
      ctx.fill();
    };

    const drawCurtains = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      for (let wIdx = 0; wIdx < DEFAULT_AURORA_WAVES.length; wIdx++) {
        const wave = DEFAULT_AURORA_WAVES[wIdx];
        const segments = width < 360 ? 32 : 56;
        const points = sampleAuroraWave(wave, width, height, timeSec, segments);
        if (points.length < 2) continue;

        const [sr, sg, sb] = wave.colors.start;
        const [mr, mg, mb] = wave.colors.mid;
        const [er, eg, eb] = wave.colors.end;

        // Smooth horizontal gradient fading gently at both left & right edges
        const horizGrad = ctx.createLinearGradient(0, 0, width, 0);
        horizGrad.addColorStop(0, `rgba(${sr}, ${sg}, ${sb}, 0)`);
        horizGrad.addColorStop(0.14, `rgba(${sr}, ${sg}, ${sb}, 0.55)`);
        horizGrad.addColorStop(0.36, `rgba(${sr}, ${sg}, ${sb}, 0.92)`);
        horizGrad.addColorStop(0.54, `rgba(${mr}, ${mg}, ${mb}, 1)`);
        horizGrad.addColorStop(0.76, `rgba(${er}, ${eg}, ${eb}, 0.85)`);
        horizGrad.addColorStop(0.9, `rgba(${er}, ${eg}, ${eb}, 0.4)`);
        horizGrad.addColorStop(1, `rgba(${er}, ${eg}, ${eb}, 0)`);

        const breath = 0.88 + 0.12 * Math.sin(timeSec * 0.38 + wave.phase);
        const baseOp = wave.opacity * breath;

        // Concentric seamless ribbon fills mimic true feathered volumetric Aurora curtains
        drawRibbonLayer(points, horizGrad, 1.25, 1.15, baseOp * 0.16);
        drawRibbonLayer(points, horizGrad, 0.9, 0.72, baseOp * 0.22);
        drawRibbonLayer(points, horizGrad, 0.58, 0.42, baseOp * 0.26);
        drawRibbonLayer(points, horizGrad, 0.32, 0.2, baseOp * 0.24);
        drawRibbonLayer(points, horizGrad, 0.14, 0.08, baseOp * 0.2);

        // Soft glowing wave crest tracing the spine continuously
        const glowBands: Array<{ scale: number; alpha: number }> = [
          { scale: 0.11, alpha: baseOp * 0.14 },
          { scale: 0.055, alpha: baseOp * 0.22 },
          { scale: 0.022, alpha: baseOp * 0.3 },
        ];
        for (const band of glowBands) {
          ctx.beginPath();
          traceSmoothLine(ctx, points, (p) => p.y);
          ctx.strokeStyle = horizGrad;
          ctx.lineWidth = Math.max(3, height * band.scale);
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.globalAlpha = band.alpha;
          ctx.stroke();
        }
      }

      ctx.restore();
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      // Half-resolution backing buffer provides natural bilinear silkiness and effortless 60fps
      const renderScale = 0.5;
      width = Math.max(260, Math.round(rect.width * renderScale));
      height = Math.max(130, Math.round(rect.height * renderScale));

      canvas.width = width;
      canvas.height = height;

      drawCurtains(elapsedSeconds);
    };

    const tick = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = null;
        return;
      }

      const dtMs = now - lastTime;
      lastTime = now;
      elapsedSeconds += Math.min(dtMs, 50) / 1000;

      drawCurtains(elapsedSeconds);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (prefersReducedMotion || rafId !== null || !isVisible || document.hidden) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    resize();
    startLoop();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => resize()) : null;
    resizeObserver?.observe(canvas);

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries.some((entry) => entry.isIntersecting);
              if (isVisible) startLoop();
              else stopLoop();
            },
            { threshold: 0.01 }
          )
        : null;
    intersectionObserver?.observe(canvas);

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <div
      data-testid="hero-aurora-layer"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        maskImage:
          'linear-gradient(to bottom, rgba(0,0,0,0.88) 0%, rgba(0,0,0,1) 44%, rgba(0,0,0,0.42) 74%, rgba(0,0,0,0) 97%)',
        WebkitMaskImage:
          'linear-gradient(to bottom, rgba(0,0,0,0.88) 0%, rgba(0,0,0,1) 44%, rgba(0,0,0,0.42) 74%, rgba(0,0,0,0) 97%)',
      }}
    >
      {/* Ambient volumetric CSS aurora washes (pure transform/opacity GPU layers) */}
      <div className="hero-aurora-band hero-aurora-band-a absolute -top-[22%] -left-[12%] w-[78%] h-[72%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.2)_0%,rgba(37,99,235,0.12)_42%,rgba(37,99,235,0)_74%)] mix-blend-screen" />
      <div className="hero-aurora-band hero-aurora-band-b absolute -top-[14%] left-[22%] w-[76%] h-[66%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.18)_0%,rgba(45,212,191,0.14)_38%,rgba(251,191,36,0.06)_58%,rgba(15,23,42,0)_76%)] mix-blend-screen" />

      {/* Seamless continuous Aurora light-wave ribbons */}
      <canvas
        ref={canvasRef}
        data-testid="hero-aurora-canvas"
        className="absolute inset-0 w-full h-full opacity-95 mix-blend-screen transform-gpu"
      />
    </div>
  );
};
