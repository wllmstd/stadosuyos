/**
 * A small, dependency-free paint engine.
 * - Strokes are kept as lists of normalised points, so undo, resize and restore are just replays.
 * - Brushes are "stamp" functions walked along a quadratic-smoothed path.
 * - A seeded RNG makes every replay look exactly like the live stroke.
 */

export type BrushId = "round" | "flat" | "spray" | "wash";

export interface Stroke {
  brush: BrushId;
  color: string;
  size: number;
  seed: number;
  /** flat list: x, y (0..1 of canvas), pressure (0..1), repeated */
  pts: number[];
}

interface Pt {
  x: number;
  y: number;
  p: number;
}

interface Bristle {
  u: number;
  r: number;
  a: number;
  color: string;
}

interface Run {
  prev: ({ x: number; y: number } | null)[];
  stroke: Stroke;
  rng: () => number;
  last: Pt | null;
  mid: Pt | null;
  carry: number;
  bristles: Bristle[];
  /** smoothed travel direction, so streaks can sit across the stroke */
  dir: { x: number; y: number };
  /** distance walked so far */
  dist: number;
  /** where the previous stamp landed, and the brush radius there */
  sp: { x: number; y: number; r: number } | null;
}

const mulberry32 = (a: number) => () => {
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const hexToRgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const shade = (hex: string, k: number) => {
  const [r, g, b] = hexToRgb(hex);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k))));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
};

const SPACING: Record<BrushId, (s: number) => number> = {
  round: (s) => Math.max(1, s * 0.1),
  flat: (s) => Math.max(1.2, s * 0.16),
  spray: (s) => Math.max(2, s * 0.3),
  wash: (s) => Math.max(2, s * 0.15),
};
const FLAT_ANGLE = -0.62;
/** fixed fine streaks inside a round stroke: position across the brush, tone, strength, phase */
const STREAKS = [
  { u: -0.66, k: -0.1, w: 0.09, ph: 0.4 },
  { u: -0.3, k: 0.09, w: 0.14, ph: 2.1 },
  { u: 0.12, k: -0.13, w: 0.08, ph: 3.7 },
  { u: 0.5, k: 0.08, w: 0.12, ph: 5.2 },
  { u: 0.74, k: -0.09, w: 0.07, ph: 1.3 },
];

export class PaintEngine {
  readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private dpr = 1;
  w = 0;
  h = 0;
  strokes: Stroke[] = [];
  private run: Run | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2D canvas is not available");
    this.ctx = ctx;
  }

  get drawing() {
    return this.run !== null;
  }

  resize(w: number, h: number) {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = w;
    this.h = h;
    this.canvas.width = Math.max(1, Math.round(w * this.dpr));
    this.canvas.height = Math.max(1, Math.round(h * this.dpr));
    this.redraw();
  }

  private reset() {
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.clearRect(0, 0, this.w, this.h);
  }

  redraw() {
    this.reset();
    for (const s of this.strokes) {
      const run = this.newRun(s);
      const { pts } = s;
      for (let i = 0; i < pts.length; i += 3) this.feed(run, (pts[i] as number) * this.w, (pts[i + 1] as number) * this.h, pts[i + 2] as number);
      this.finish(run);
    }
  }

  private newRun(stroke: Stroke): Run {
    const rng = mulberry32(stroke.seed);
    const bristles: Bristle[] = [];
    if (stroke.brush === "flat") {
      const n = Math.max(8, Math.round(stroke.size * 1.05));
      const gap = stroke.size / (n - 1);
      for (let i = 0; i < n; i++) {
        bristles.push({
          u: (i / (n - 1)) * 2 - 1 + (rng() - 0.5) * 0.02,
          r: Math.max(0.45, gap * (0.54 + rng() * 0.1)),
          a: 0.6 + rng() * 0.4,
          color: shade(stroke.color, (rng() - 0.5) * 0.36),
        });
      }
    }
    return { stroke, rng, last: null, mid: null, carry: 0, bristles, prev: bristles.map(() => null), dir: { x: 1, y: 0 }, dist: 0, sp: null };
  }

  /* ---------- live drawing ---------- */

  begin(x: number, y: number, p: number, brush: BrushId, color: string, size: number) {
    const stroke: Stroke = { brush, color, size, seed: (Math.random() * 2 ** 31) | 0, pts: [] };
    this.run = this.newRun(stroke);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.add(x, y, p);
  }

  extend(x: number, y: number, p: number) {
    if (!this.run) return;
    const l = this.run.last;
    if (l && Math.hypot(x - l.x, y - l.y) < 1.2) return;
    this.add(x, y, p);
  }

  private add(x: number, y: number, p: number) {
    const run = this.run as Run;
    run.stroke.pts.push(+(x / this.w).toFixed(4), +(y / this.h).toFixed(4), +p.toFixed(2));
    this.feed(run, x, y, p);
  }

  end(): Stroke | null {
    const run = this.run;
    if (!run) return null;
    this.finish(run);
    this.run = null;
    this.strokes.push(run.stroke);
    return run.stroke;
  }

  undo() {
    if (this.run) return false;
    const gone = this.strokes.pop();
    if (gone) this.redraw();
    return !!gone;
  }

  clear() {
    this.strokes = [];
    this.run = null;
    this.reset();
  }

  /* ---------- path walking ---------- */

  private feed(run: Run, x: number, y: number, p: number) {
    const pt: Pt = { x, y, p };
    if (!run.last) {
      run.last = pt;
      run.mid = pt;
      this.stamp(run, x, y, p, 0, 0);
      return;
    }
    const m: Pt = { x: (run.last.x + x) / 2, y: (run.last.y + y) / 2, p: (run.last.p + p) / 2 };
    this.quad(run, run.mid as Pt, run.last, m);
    run.mid = m;
    run.last = pt;
  }

  private finish(run: Run) {
    if (run.mid && run.last) this.quad(run, run.mid, run.last, run.last);
    if (run.stroke.brush === "round" && run.sp) {
      const { ctx } = this;
      ctx.fillStyle = run.stroke.color;
      ctx.beginPath();
      ctx.arc(run.sp.x, run.sp.y, run.sp.r, 0, 6.2832);
      ctx.fill();
    }
  }

  private quad(run: Run, a: Pt, c: Pt, b: Pt) {
    const len = Math.hypot(c.x - a.x, c.y - a.y) + Math.hypot(b.x - c.x, b.y - c.y);
    if (len < 0.01) return;
    const spacing = SPACING[run.stroke.brush](run.stroke.size);
    const n = Math.max(1, Math.ceil(len / Math.min(2, spacing)));
    let px = a.x;
    let py = a.y;
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const u = 1 - t;
      const x = u * u * a.x + 2 * u * t * c.x + t * t * b.x;
      const y = u * u * a.y + 2 * u * t * c.y + t * t * b.y;
      const p = u * u * a.p + 2 * u * t * c.p + t * t * b.p;
      run.carry += Math.hypot(x - px, y - py);
      const dx = x - px;
      const dy = y - py;
      px = x;
      py = y;
      if (run.carry >= spacing) {
        run.carry -= spacing;
        this.stamp(run, x, y, p, dx, dy);
      }
    }
  }

  /* ---------- brushes ---------- */

  private stamp(run: Run, x: number, y: number, p: number, dx: number, dy: number) {
    const { ctx } = this;
    const { stroke, rng } = run;
    const { size, color } = stroke;
    const dl = Math.hypot(dx, dy);
    if (dl > 0.05) {
      const k = 0.35;
      const nx = run.dir.x * (1 - k) + (dx / dl) * k;
      const ny = run.dir.y * (1 - k) + (dy / dl) * k;
      const nl = Math.hypot(nx, ny) || 1;
      run.dir = { x: nx / nl, y: ny / nl };
      run.dist += dl;
    }
    switch (stroke.brush) {
      case "round": {
        const r = Math.max(0.6, (size / 2) * (0.5 + 0.5 * p));
        const pv = run.sp;
        run.sp = { x, y, r };
        if (!pv) {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, 6.2832);
          ctx.fill();
          break;
        }
        const sx = x - pv.x;
        const sy = y - pv.y;
        const sl = Math.hypot(sx, sy);
        if (sl < 0.01) break;
        const ux = sx / sl;
        const uy = sy / sl;
        // body: butt-capped, overlapping the last segment slightly so no seams show
        ctx.lineCap = "butt";
        ctx.strokeStyle = color;
        ctx.lineWidth = r * 2;
        ctx.beginPath();
        ctx.moveTo(pv.x - ux * 0.6, pv.y - uy * 0.6);
        ctx.lineTo(x, y);
        ctx.stroke();
        // a few fine streaks in slightly lighter and darker tones, so it reads as paint and not marker
        if (r > 2.5) {
          const nx = -uy;
          const ny = ux;
          const meander = (d: number, st: { u: number; ph: number }) => st.u + Math.sin(d * 0.021 + st.ph) * 0.15 + Math.sin(d * 0.058 + st.ph * 2) * 0.07;
          for (let i = 0; i < STREAKS.length; i++) {
            const st = STREAKS[i] as { u: number; k: number; w: number; ph: number };
            const o0 = meander(run.dist - sl, st) * pv.r;
            const o1 = meander(run.dist, st) * r;
            ctx.lineWidth = Math.max(0.45, r * st.w);
            ctx.strokeStyle = shade(color, st.k);
            ctx.beginPath();
            ctx.moveTo(pv.x + nx * o0 - ux * 1.1, pv.y + ny * o0 - uy * 1.1);
            ctx.lineTo(x + nx * o1, y + ny * o1);
            ctx.stroke();
          }
        }
        break;
      }
      case "flat": {
        // each bristle drags a line behind it, so the stroke reads as streaks rather than dots
        const ca = Math.cos(FLAT_ANGLE);
        const sa = Math.sin(FLAT_ANGLE);
        const reach = (size / 2) * (0.6 + 0.4 * p);
        ctx.lineCap = "round";
        run.bristles.forEach((b, i) => {
          const bx = x + ca * b.u * reach;
          const by = y + sa * b.u * reach;
          const last = run.prev[i] ?? null;
          // a few bristles run dry when the brush moves fast and light
          if (rng() < 0.012 * (1.3 - p)) {
            run.prev[i] = null;
            return;
          }
          // opaque, so overlapping joins don't compound into a woven pattern
          ctx.strokeStyle = b.color;
          ctx.fillStyle = b.color;
          if (last && Math.hypot(bx - last.x, by - last.y) < size * 1.4) {
            ctx.lineWidth = b.r * 2;
            ctx.beginPath();
            ctx.moveTo(last.x, last.y);
            ctx.lineTo(bx, by);
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(bx, by, b.r, 0, 6.2832);
            ctx.fill();
          }
          run.prev[i] = { x: bx, y: by };
        });
        break;
      }
      case "spray": {
        const R = size * 0.95;
        const n = Math.max(4, Math.round(size * 0.55));
        ctx.fillStyle = color;
        for (let i = 0; i < n; i++) {
          const a = rng() * 6.2832;
          const d = R * Math.sqrt(rng());
          ctx.globalAlpha = 0.45 + rng() * 0.5;
          ctx.beginPath();
          ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.5 + rng() * Math.max(0.8, size * 0.045), 0, 6.2832);
          ctx.fill();
        }
        if (rng() < 0.06) {
          const a = rng() * 6.2832;
          const d = R * (1.1 + rng() * 1.1);
          ctx.globalAlpha = 0.85;
          ctx.beginPath();
          ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, size * (0.06 + rng() * 0.07), 0, 6.2832);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        break;
      }
      case "wash": {
        const r = size * 0.85 * (0.7 + 0.3 * p);
        ctx.fillStyle = color;
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.06;
        ctx.beginPath();
        ctx.arc(x + (rng() - 0.5) * 2, y + (rng() - 0.5) * 2, r, 0, 6.2832);
        ctx.fill();
        ctx.globalAlpha = 0.035;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.globalAlpha = 1;
        break;
      }
    }
  }

  /* ---------- persistence ---------- */

  serialize(maxChars = 600_000): string {
    let list = this.strokes;
    let out = JSON.stringify({ v: 1, s: list.map((s) => [s.brush, s.color, s.size, s.seed, s.pts]) });
    while (out.length > maxChars && list.length > 1) {
      list = list.slice(Math.ceil(list.length * 0.2));
      out = JSON.stringify({ v: 1, s: list.map((s) => [s.brush, s.color, s.size, s.seed, s.pts]) });
    }
    return out;
  }

  load(json: string): number {
    try {
      const d = JSON.parse(json) as { v: number; s: [BrushId, string, number, number, number[]][] };
      if (d.v !== 1 || !Array.isArray(d.s)) return 0;
      const ok = d.s.filter(
        (s) =>
          ["round", "flat", "spray", "wash"].includes(s[0]) && /^#[0-9a-f]{6}$/i.test(s[1]) && Number.isFinite(s[2]) && Number.isFinite(s[3]) && Array.isArray(s[4]) && s[4].length % 3 === 0,
      );
      this.strokes = ok.map(([brush, color, size, seed, pts]) => ({ brush, color, size, seed, pts }));
      this.redraw();
      return this.strokes.length;
    } catch {
      return 0;
    }
  }

  /** Paper + paint as one image */
  async toBlob(paper: HTMLImageElement | null, sand: string, ink: string): Promise<Blob | null> {
    const out = document.createElement("canvas");
    out.width = this.canvas.width;
    out.height = this.canvas.height;
    const c = out.getContext("2d");
    if (!c) return null;
    c.fillStyle = sand;
    c.fillRect(0, 0, out.width, out.height);
    if (paper && paper.naturalWidth) {
      const k = Math.max(out.width / paper.naturalWidth, out.height / paper.naturalHeight);
      const w = paper.naturalWidth * k;
      const h = paper.naturalHeight * k;
      c.globalAlpha = 0.9;
      c.globalCompositeOperation = "multiply";
      c.drawImage(paper, (out.width - w) / 2, (out.height - h) / 2, w, h);
      c.globalAlpha = 1;
    }
    c.globalCompositeOperation = "multiply";
    c.drawImage(this.canvas, 0, 0);
    c.globalCompositeOperation = "source-over";
    c.fillStyle = ink;
    c.globalAlpha = 0.6;
    c.font = `500 ${Math.round(11 * this.dpr)}px "DM Mono", monospace`;
    c.textAlign = "right";
    c.fillText("PAINTED AT STADOSUYOS · PAINT CANVAS", out.width - 16 * this.dpr, out.height - 16 * this.dpr);
    return new Promise((res) => out.toBlob(res, "image/png"));
  }
}
