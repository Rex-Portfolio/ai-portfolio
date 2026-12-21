"use client";

import { useEffect, useRef } from "react";
import { health as systemHealth, subscribe } from "@/lib/system";

const CELL = 64;
const FRAME = 1000 / 30;
const LIME = "192,214,114";
const RED = "255,91,74";
const DIRS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
] as const;

// `rank` decides which pulses turn healthy first as `health` rises.
type Pulse = { x: number; y: number; dir: number; t: number; rank: number; speed: number; trail: number[] };

/**
 * Page background: signals travelling a grid. Most start red and slow; every
 * part of the site a visitor fixes turns more of them lime. Capped at 30fps, paused in hidden tabs,
 * and a still grid for people who prefer reduced motion.
 */
export default function SignalGrid() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let pulses: Pulse[] = [];
    let health = 0.3;
    let target = 0.3;
    let pointer: { x: number; y: number } | null = null;
    let wave: { x: number; y: number; r: number } | null = null;
    let topRow = 0;
    let last = 0;
    let raf = 0;

    const spawn = (i: number, n: number): Pulse => ({
      x: Math.floor(Math.random() * cols),
      y: Math.floor(Math.random() * rows),
      dir: Math.floor(Math.random() * 4),
      t: Math.random(),
      rank: (i + 0.5) / n,
      speed: 0.8 + Math.random() * 0.8,
      trail: [],
    });

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const newWidth = window.innerWidth;
      const reset = newWidth !== w;
      w = newWidth;
      // The canvas is a little taller than the largest viewport, so it also fills the area
      // behind Safari's floating toolbar and never resizes while scrolling.
      h = canvas!.clientHeight;
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / CELL) + 1;
      rows = Math.ceil(h / CELL) + 2;
      if (reset) {
        const n = Math.max(8, Math.min(30, Math.round((w * h) / 36000)));
        pulses = Array.from({ length: n }, (_, i) => spawn(i, n));
      }
      draw(0);
    }

    function draw(dt: number) {
      const c = ctx!;
      c.clearRect(0, 0, w, h);
      // The grid drifts slower than the page, which gives it depth.
      const drift = Math.max(0, window.scrollY) * 0.25;
      const oy = -(drift % CELL);
      // Crossing a whole row: move the signals with it so they don't jump.
      const row = Math.floor(drift / CELL);
      if (row !== topRow) {
        const shift = row - topRow;
        topRow = row;
        for (const p of pulses) {
          p.y -= shift;
          for (let k = 1; k < p.trail.length; k += 2) p.trail[k] -= shift * CELL;
        }
      }

      c.lineWidth = 1;
      c.strokeStyle = "rgba(236,239,230,0.05)";
      c.beginPath();
      for (let i = 0; i <= cols; i++) {
        c.moveTo(i * CELL + 0.5, 0);
        c.lineTo(i * CELL + 0.5, h);
      }
      for (let j = 0; j <= rows; j++) {
        const y = Math.round(j * CELL + oy) + 0.5;
        c.moveTo(0, y);
        c.lineTo(w, y);
      }
      c.stroke();

      if (wave) {
        wave.r += dt * 900;
        if (wave.r > Math.hypot(w, h) + 200) wave = null;
      }

      // Junctions light up around the pointer and as a wave passes.
      if (pointer || wave) {
        for (let i = 0; i <= cols; i++) {
          for (let j = 0; j <= rows; j++) {
            const x = i * CELL;
            const y = j * CELL + oy;
            let a = pointer ? Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / 190) * 0.55 : 0;
            if (wave) a = Math.max(a, 1 - Math.abs(Math.hypot(x - wave.x, y - wave.y) - wave.r) / 130);
            if (a > 0.02) {
              c.fillStyle = `rgba(${LIME},${a})`;
              const s = 2 + a * 2.5;
              c.fillRect(x - s / 2 + 0.5, y - s / 2 + 0.5, s, s);
            }
          }
        }
      }

      if (!dt) return;
      health += (target - health) * Math.min(1, dt * 2.5);

      for (const p of pulses) {
        const good = p.rank < health;
        // Red signals crawl and stall; healthy ones flow.
        p.t += dt * p.speed * (good ? 2.4 : 0.55);
        const [dx, dy] = DIRS[p.dir];
        const x = (p.x + dx * Math.min(p.t, 1)) * CELL;
        const y = (p.y + dy * Math.min(p.t, 1)) * CELL;
        p.trail.push(x, y);
        if (p.trail.length > 36) p.trail.splice(0, p.trail.length - 36);

        const rgb = good ? LIME : RED;
        // Signals stay quiet behind text: the left column in the hero, the full
        // column further down, and everywhere on phones.
        const hero = window.scrollY < h * 0.6 && w >= 1024;
        const left = Math.max(0, w / 2 - 600);
        const inText = x > left && x < (hero ? w * 0.52 : w - left);
        const alpha = inText ? 0.3 : 0.9;
        const n = p.trail.length;
        c.lineWidth = 1.5;
        for (let k = 0; k < n - 2; k += 2) {
          c.strokeStyle = `rgba(${rgb},${(k / n) * 0.5 * alpha})`;
          c.beginPath();
          c.moveTo(p.trail[k] + 0.5, p.trail[k + 1] + oy + 0.5);
          c.lineTo(p.trail[k + 2] + 0.5, p.trail[k + 3] + oy + 0.5);
          c.stroke();
        }
        c.fillStyle = `rgba(${rgb},${0.95 * alpha})`;
        c.fillRect(x - 1.5 + 0.5, y + oy - 1.5 + 0.5, 3, 3);

        if (p.t >= 1) {
          p.x += dx;
          p.y += dy;
          p.t = 0;
          if (Math.random() < 0.4) p.dir = (p.dir + (Math.random() < 0.5 ? 1 : 3)) % 4;
          if (p.x < -1 || p.y < -1 || p.x > cols || p.y > rows) {
            p.x = Math.floor(Math.random() * cols);
            p.y = Math.floor(Math.random() * rows);
            p.trail = [];
          }
        }
      }
    }

    function loop(now: number) {
      raf = requestAnimationFrame(loop);
      const elapsed = now - last;
      if (elapsed < FRAME - 2) return;
      last = now;
      draw(Math.min(elapsed, 100) / 1000);
    }

    function start() {
      cancelAnimationFrame(raf);
      if (reduced.matches || document.hidden) {
        draw(0);
        return;
      }
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") pointer = { x: e.clientX, y: e.clientY };
    };
    // On touch screens a wave starts from the last tap.
    let tap: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => {
      tap = { x: e.clientX, y: e.clientY };
    };
    const onLeave = () => {
      pointer = null;
    };
    const onHealth = () => {
      target = 0.3 + 0.7 * systemHealth();
    };
    const onWave = () => {
      if (!reduced.matches) wave = { x: tap?.x ?? w / 2, y: tap?.y ?? h / 2, r: 0 };
    };

    resize();
    start();
    // Opening wave: the system wakes up.
    if (!reduced.matches) wave = { x: w * 0.75, y: h * 0.45, r: 0 };
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", start);
    reduced.addEventListener("change", start);
    window.addEventListener("system-wave", onWave);
    const unsubscribe = subscribe(onHealth);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", start);
      reduced.removeEventListener("change", start);
      window.removeEventListener("system-wave", onWave);
      unsubscribe();
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[calc(100lvh+8rem)] w-full" />;
}
