import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../utils/scroll';
import {
  VISUALIZATION_LIMITS,
  clampPointerNorm,
  computeCanvasFrameDpr
} from '../utils/visualizations';

export type DynamicCanvasVariant =
  | 'editorial-wave'
  | 'throughput-pulse'
  | 'advisory-uplink'
  | 'inquiry-mesh';

export type CanvasAccentMode = 'idle' | 'active' | 'success';

interface SectionDynamicCanvasProps {
  variant: DynamicCanvasVariant;
  activeIndex?: number | null;
  accentMode?: CanvasAccentMode;
  intensity?: number;
  className?: string;
}

interface CanvasDrawState {
  variant: DynamicCanvasVariant;
  width: number;
  height: number;
  t: number;
  seeds: ParticleSeed[];
  pointer: { nx: number; ny: number };
  activeIndex: number | null;
  accentMode: CanvasAccentMode;
  intensity: number;
}

function drawCanvasVariant(ctx: CanvasRenderingContext2D, state: CanvasDrawState): void {
  ctx.clearRect(0, 0, state.width, state.height);
  if (state.variant === 'editorial-wave') {
    renderEditorialWave(ctx, state.width, state.height, state.t, state.pointer, state.activeIndex);
  } else if (state.variant === 'throughput-pulse') {
    renderThroughputPulse(ctx, state.width, state.height, state.t, state.pointer, state.activeIndex);
  } else if (state.variant === 'advisory-uplink') {
    renderAdvisoryUplink(ctx, state.width, state.height, state.t, state.seeds, state.activeIndex);
  } else {
    renderInquiryMesh(
      ctx,
      state.width,
      state.height,
      state.t,
      state.seeds,
      state.pointer,
      state.accentMode,
      state.intensity
    );
  }
}

interface ParticleSeed {
  xFrac: number;
  yFrac: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
}

function createDeterministicSeeds(count: number): ParticleSeed[] {
  const safeCount = Math.min(VISUALIZATION_LIMITS.MAX_PARTICLES, Math.max(8, count));
  const seeds: ParticleSeed[] = [];
  for (let i = 0; i < safeCount; i++) {
    const golden = (i * 0.61803398875) % 1;
    const yGolden = ((i * 0.38196601125 + 0.17) % 1);
    seeds.push({
      xFrac: golden,
      yFrac: yGolden,
      vx: ((i % 2 === 0 ? 1 : -1) * (0.04 + (i % 5) * 0.015)),
      vy: ((i % 3 === 0 ? 1 : -1) * (0.03 + (i % 4) * 0.012)),
      radius: 1.4 + (i % 3) * 0.8,
      phase: i * 0.72
    });
  }
  return seeds;
}

function renderEditorialWave(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  pointer: { nx: number; ny: number },
  activeIndex: number | null
): void {
  const cols = 6;
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.06)';
  ctx.lineWidth = 1;
  for (let c = 1; c < cols; c++) {
    const x = (w / cols) * c;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  const waveColors = [
    'rgba(245, 158, 11, 0.24)',
    'rgba(56, 189, 248, 0.2)',
    'rgba(16, 185, 129, 0.16)'
  ];

  const samples = VISUALIZATION_LIMITS.MAX_WAVE_SAMPLES;
  for (let wIdx = 0; wIdx < waveColors.length; wIdx++) {
    const isFocused = activeIndex !== null && activeIndex % waveColors.length === wIdx;
    ctx.beginPath();
    ctx.strokeStyle = waveColors[wIdx];
    ctx.lineWidth = isFocused ? 2.2 : 1.25;
    const baseY = h * (0.28 + wIdx * 0.24) + (pointer.ny - 0.5) * 18;
    const amp = (14 + wIdx * 5) * (isFocused ? 1.35 : 1);

    for (let s = 0; s <= samples; s++) {
      const frac = s / samples;
      const px = frac * w;
      const distFactor = Math.exp(-Math.pow((frac - pointer.nx) * 3.2, 2));
      const py =
        baseY +
        Math.sin(frac * Math.PI * (3 + wIdx) + t * (0.7 + wIdx * 0.22)) *
          (amp + distFactor * 14);
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
}

function renderThroughputPulse(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  pointer: { nx: number; ny: number },
  activeIndex: number | null
): void {
  const lanes = VISUALIZATION_LIMITS.MAX_PULSE_LANES;
  for (let i = 0; i < lanes; i++) {
    const y = ((i + 0.7) / (lanes + 0.4)) * h;
    const laneHighlighted = activeIndex !== null && activeIndex % lanes === i;

    ctx.strokeStyle = laneHighlighted
      ? 'rgba(16, 185, 129, 0.24)'
      : 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = laneHighlighted ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();

    const speed = 0.09 + (i % 3) * 0.035 + (laneHighlighted ? 0.06 : 0);
    const pulseX = (((t * speed + i * 0.19) % 1.2) - 0.1) * w;
    const trailW = 90 + (i % 2) * 40;
    const grad = ctx.createLinearGradient(pulseX - trailW, y, pulseX, y);
    grad.addColorStop(0, 'rgba(16, 185, 129, 0)');
    grad.addColorStop(
      1,
      i % 2 === 0 ? 'rgba(16, 185, 129, 0.48)' : 'rgba(56, 189, 248, 0.44)'
    );
    ctx.strokeStyle = grad;
    ctx.lineWidth = laneHighlighted ? 2.5 : 1.75;
    ctx.beginPath();
    ctx.moveTo(pulseX - trailW, y);
    ctx.lineTo(pulseX, y);
    ctx.stroke();

    ctx.fillStyle = i % 2 === 0 ? 'rgba(16, 185, 129, 0.85)' : 'rgba(56, 189, 248, 0.85)';
    ctx.beginPath();
    ctx.arc(pulseX, y, laneHighlighted ? 2.8 : 2, 0, Math.PI * 2);
    ctx.fill();
  }

  const probeX = pointer.nx * w;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(probeX, 0);
  ctx.lineTo(probeX, h);
  ctx.stroke();
}

function renderAdvisoryUplink(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  seeds: ParticleSeed[],
  activeIndex: number | null
): void {
  const streams = 4;
  for (let s = 0; s < streams; s++) {
    const x = w * (0.18 + s * 0.21);
    const isSelected = activeIndex === s;
    ctx.strokeStyle = isSelected
      ? 'rgba(56, 189, 248, 0.28)'
      : 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = isSelected ? 1.8 : 1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 28, h * 0.35, w * 0.5, h * 0.65, w * 0.5, h);
    ctx.stroke();

    const prog = (t * (0.18 + (isSelected ? 0.1 : 0)) + s * 0.25) % 1;
    const py = prog * h;
    const px = x + (w * 0.5 - x) * Math.pow(prog, 1.4);
    ctx.fillStyle = isSelected ? 'rgba(16, 185, 129, 0.9)' : 'rgba(56, 189, 248, 0.6)';
    ctx.beginPath();
    ctx.arc(px, py, isSelected ? 3.2 : 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  const maxP = Math.min(18, seeds.length);
  for (let i = 0; i < maxP; i++) {
    const p = seeds[i];
    const px = ((p.xFrac + t * p.vx * 0.25 + 10) % 1) * w;
    const py = ((p.yFrac + t * 0.04 + 10) % 1) * h;
    ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
    ctx.beginPath();
    ctx.arc(px, py, p.radius * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }
}

function renderInquiryMesh(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  seeds: ParticleSeed[],
  pointer: { nx: number; ny: number },
  accentMode: 'idle' | 'active' | 'success',
  intensity: number
): void {
  const rgb =
    accentMode === 'success'
      ? '16, 185, 129'
      : accentMode === 'active'
      ? '56, 189, 248'
      : '125, 211, 252';
  const count = Math.min(26, seeds.length);
  const pts: Array<{ x: number; y: number }> = [];

  for (let i = 0; i < count; i++) {
    const s = seeds[i];
    const speedBoost = 1 + Math.min(1, Math.max(0, intensity)) * 0.5;
    const px = ((s.xFrac + Math.sin(t * 0.35 * speedBoost + s.phase) * 0.04 + 1) % 1) * w;
    const py = ((s.yFrac + Math.cos(t * 0.3 * speedBoost + s.phase) * 0.05 + 1) % 1) * h;
    pts.push({ x: px, y: py });
  }

  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const dx = pts[i].x - pts[j].x;
      const dy = pts[i].y - pts[j].y;
      const dist = Math.hypot(dx, dy);
      if (dist < 155) {
        const alpha = (1 - dist / 155) * (accentMode === 'success' ? 0.24 : 0.14);
        ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[j].x, pts[j].y);
        ctx.stroke();
      }
    }

    const pDist = Math.hypot(pts[i].x - pointer.nx * w, pts[i].y - pointer.ny * h);
    const boost = pDist < 160 ? (1 - pDist / 160) * 0.45 : 0;
    ctx.fillStyle = `rgba(${rgb}, ${(0.25 + boost).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(pts[i].x, pts[i].y, 2 + boost * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function SectionDynamicCanvas({
  variant,
  activeIndex = null,
  accentMode = 'idle',
  intensity = 0,
  className = ''
}: SectionDynamicCanvasProps): React.ReactElement {
  const safeAccentMode: CanvasAccentMode = accentMode;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ nx: number; ny: number }>({ nx: 0.5, ny: 0.5 });
  const propsRef = useRef<{
    activeIndex: number | null;
    accentMode: CanvasAccentMode;
    intensity: number;
  }>({ activeIndex, accentMode: safeAccentMode, intensity });
  propsRef.current = { activeIndex, accentMode: safeAccentMode, intensity };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const ctx = container && canvas && typeof window !== 'undefined' ? canvas.getContext('2d') : null;
    if (!container || !canvas || !ctx) {
      return;
    }

    const seeds = createDeterministicSeeds(28);
    const reduced = prefersReducedMotion();
    let width = Math.max(1, container.clientWidth);
    let height = Math.max(1, container.clientHeight);
    let rafId: number | null = null;
    let resizeRafId: number | null = null;
    const startMs = performance.now();

    const syncCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      const dpr = computeCanvasFrameDpr(window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (nowMs: number) => {
      const t = reduced ? 1.25 : (nowMs - startMs) / 1000;
      const { activeIndex: idx, accentMode: mode, intensity: intens } = propsRef.current;
      drawCanvasVariant(ctx, {
        variant,
        width,
        height,
        t,
        seeds,
        pointer: pointerRef.current,
        activeIndex: idx,
        accentMode: mode,
        intensity: intens
      });
    };

    const tick = (nowMs: number) => {
      drawFrame(nowMs);
      if (!reduced) rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (evt: PointerEvent) => {
      const parentEl = container.parentElement;
      if (!parentEl) return;
      const rect = parentEl.getBoundingClientRect();
      if (evt.clientX < rect.left || evt.clientX > rect.right || evt.clientY < rect.top || evt.clientY > rect.bottom) {
        return;
      }
      pointerRef.current = clampPointerNorm(evt.clientX - rect.left, evt.clientY - rect.top, rect.width, rect.height);
      if (reduced) drawFrame(performance.now());
    };

    syncCanvasSize();
    drawFrame(startMs);
    if (!reduced) rafId = window.requestAnimationFrame(tick);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (resizeRafId !== null) window.cancelAnimationFrame(resizeRafId);
            resizeRafId = window.requestAnimationFrame(() => {
              syncCanvasSize();
              drawFrame(performance.now());
            });
          })
        : null;

    resizeObserver?.observe(container, { box: 'border-box' });
    const parentHost = container.parentElement;
    parentHost?.addEventListener('pointermove', handlePointerMove, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (resizeRafId !== null) window.cancelAnimationFrame(resizeRafId);
      resizeObserver?.disconnect();
      parentHost?.removeEventListener('pointermove', handlePointerMove);
    };
  }, [variant]);

  useEffect(() => {
    if (!prefersReducedMotion()) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const ctx = canvas && container ? canvas.getContext('2d') : null;
    if (!canvas || !container || !ctx) return;
    drawCanvasVariant(ctx, {
      variant,
      width: Math.max(1, container.clientWidth),
      height: Math.max(1, container.clientHeight),
      t: 1.25,
      seeds: createDeterministicSeeds(28),
      pointer: pointerRef.current,
      activeIndex,
      accentMode: safeAccentMode,
      intensity
    });
  }, [variant, activeIndex, safeAccentMode, intensity]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className}`}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};
