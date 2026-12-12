'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@eduotaga/ui/web';
import { useChristmasTheme } from './christmas-theme';

const COLS = 48;          // columns the drift is made of
const MAX = 11;           // tallest drift, px
const CANVAS_H = 40;      // drift plus room for brushed-off flakes to fly
const HIT_H = 16;         // drag area above the card (fits inside grid gaps)
const FULL_SECONDS = 90;  // time for an untouched drift to fill up
const START = 0.5;       // drifts start a little filled so people notice them

type Flake = { x: number; y: number; vx: number; vy: number; r: number; life: number };

/**
 * During the Christmas window, snow slowly piles up on the top edge of the wrapped card;
 * dragging across the drift brushes it off. Outside the window it renders the children unchanged.
 */
export function SnowPile({ children, className, inset = 8, insetRight, sink = 3 }: { children: ReactNode; className?: string; inset?: number; /** right gap when it differs from `inset`: px, or any CSS length such as a custom property */ insetRight?: number | string; /** px the drift sits down into the box's top edge */ sink?: number }) {
  const festive = useChristmasTheme();
  if (!festive) return <>{children}</>;
  return <div className={cn('relative', className)}>
    {children}
    <SnowPileLayer left={inset} right={insetRight ?? inset} sink={sink} />
  </div>;
}

function SnowPileLayer({ left, right, sink }: { left: number; right: number | string; sink: number }) {
  const rightCss = typeof right === 'number' ? `${right}px` : right;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const hit = hitRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !hit || !ctx) return;

    // Each drift gets its own lumpy outline: a fixed bumpy profile under the overall mound shape.
    const lumps = Array.from({ length: COLS }, () => Math.random());
    const bumps = lumps.map((_, i) => (lumps[Math.max(0, i - 1)] + lumps[i] * 2 + lumps[Math.min(COLS - 1, i + 1)]) / 4);
    const capOf = (i: number) => MAX * Math.pow(Math.sin(Math.PI * (i + .5) / COLS), .45) * (.55 + .45 * bumps[i]);
    const h = Float32Array.from({ length: COLS }, (_, i) => capOf(i) * START * (.6 + Math.random() * .8));
    let flakes: Flake[] = [];
    let width = 0, dpr = 1, raf = 0, brushing = false, lastX = 0;

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, CANVAS_H);
      const step = width / (COLS - 1);
      const y = (i: number) => CANVAS_H - h[i];
      const contour = () => {
        for (let i = 1; i < COLS; i++) {
          const mx = (i - .5) * step, my = (y(i - 1) + y(i)) / 2;
          ctx.quadraticCurveTo((i - 1) * step, y(i - 1), mx, my);
        }
        ctx.lineTo(width, y(COLS - 1));
      };
      ctx.beginPath();
      ctx.moveTo(0, CANVAS_H);
      ctx.lineTo(0, y(0));
      contour();
      ctx.lineTo(width, CANVAS_H);
      ctx.closePath();
      const shade = ctx.createLinearGradient(0, CANVAS_H - MAX, 0, CANVAS_H);
      shade.addColorStop(0, '#ffffff');
      shade.addColorStop(.55, '#eef4fa');
      shade.addColorStop(1, '#c9d9ea');
      ctx.save();
      ctx.shadowColor = 'rgba(40, 70, 110, .18)';
      ctx.shadowBlur = 3;
      ctx.shadowOffsetY = -1;
      ctx.fillStyle = shade;
      ctx.fill();
      ctx.restore();
      // Outline only the top of the drift, so it reads on light backgrounds.
      ctx.beginPath();
      ctx.moveTo(0, y(0));
      contour();
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = '#8fa7c0';
      ctx.stroke();
      for (const f of flakes) {
        ctx.globalAlpha = Math.max(0, f.life);
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#b9c9d8';
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // Only catch the pointer where there is snow to brush.
      const total = h.reduce((a, b) => a + b, 0);
      hit.style.pointerEvents = total > COLS * .6 ? 'auto' : 'none';
    };

    const animate = () => {
      flakes = flakes.filter((f) => f.life > 0);
      for (const f of flakes) { f.x += f.vx; f.y += f.vy; f.vy += .14; f.vx *= .98; f.life -= .028; }
      draw();
      raf = flakes.length ? requestAnimationFrame(animate) : 0;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      width = rect.width;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(CANVAS_H * dpr);
      draw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const rate = MAX / (FULL_SECONDS * 2); // per half-second tick
    const grow = window.setInterval(() => {
      if (document.hidden || brushing) return;
      let changed = false;
      for (let i = 0; i < COLS; i++) {
        const cap = capOf(i);
        if (h[i] >= cap) continue;
        h[i] = Math.min(cap, h[i] + rate * (cap / MAX) * (.3 + Math.random() * 1.4));
        changed = true;
      }
      if (changed) {
        for (let i = 1; i < COLS - 1; i++) h[i] = Math.min(capOf(i), h[i] * .9 + (h[i - 1] + h[i + 1]) * .05);
        if (!raf) draw();
      }
    }, 500);

    const brush = (clientX: number) => {
      const rect = canvas.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width * (COLS - 1);
      const dir = Math.sign(clientX - lastX) || (Math.random() < .5 ? -1 : 1);
      lastX = clientX;
      const radius = 3.5, step = width / (COLS - 1);
      for (let i = Math.max(0, Math.floor(x - radius)); i <= Math.min(COLS - 1, Math.ceil(x + radius)); i++) {
        const d = Math.abs(i - x);
        if (d >= radius) continue;
        const before = h[i];
        h[i] *= .25 + .75 * (d / radius) * (d / radius);
        const removed = before - h[i];
        if (removed > .8 && flakes.length < 90) {
          for (let k = 0; k < Math.min(3, Math.ceil(removed / 2)); k++) {
            flakes.push({ x: i * step, y: CANVAS_H - before, vx: dir * (.8 + Math.random() * 2.2), vy: -1.2 - Math.random() * 2.2, r: 1 + Math.random() * 1.6, life: 1 });
          }
        }
      }
      if (!raf) raf = requestAnimationFrame(animate);
    };

    const down = (e: PointerEvent) => { brushing = true; lastX = e.clientX; hit.setPointerCapture(e.pointerId); hit.style.cursor = 'grabbing'; brush(e.clientX); };
    const move = (e: PointerEvent) => { if (brushing) brush(e.clientX); };
    const up = () => { brushing = false; hit.style.cursor = 'grab'; };
    hit.addEventListener('pointerdown', down);
    hit.addEventListener('pointermove', move);
    hit.addEventListener('pointerup', up);
    hit.addEventListener('pointercancel', up);
    // The drift can sit inside a link (small subject tiles): brushing must not open it.
    const swallow = (e: MouseEvent) => { e.preventDefault(); e.stopPropagation(); };
    hit.addEventListener('click', swallow);

    return () => {
      ro.disconnect();
      window.clearInterval(grow);
      if (raf) cancelAnimationFrame(raf);
      hit.removeEventListener('pointerdown', down);
      hit.removeEventListener('pointermove', move);
      hit.removeEventListener('pointerup', up);
      hit.removeEventListener('pointercancel', up);
      hit.removeEventListener('click', swallow);
    };
  }, []);

  return <>
    <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute bottom-full z-20" style={{ left, right: rightCss, width: `calc(100% - ${left}px - ${rightCss})`, height: CANVAS_H, transform: `translateY(${sink}px)` }} />
    <div ref={hitRef} aria-hidden="true" title="Drag to brush off the snow" className="absolute bottom-full z-20 touch-none" style={{ left, right: rightCss, height: HIT_H, cursor: 'grab', pointerEvents: 'none', transform: `translateY(${sink}px)` }} />
  </>;
}
