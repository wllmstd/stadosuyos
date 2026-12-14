/**
 * Vector brush strokes for decorative marks (hero swoosh, easel ledge).
 *
 * A stroke is a smooth filled ribbon with a rounded nose, a lifting tail and a
 * gently wobbling width, plus a set of thin bristle lines laid along it: some
 * tint the body darker or lighter, some poke past the edges as stray hairs and
 * some carry on past the end where the brush ran dry. Everything is plain SVG
 * paths, so edges stay anti-aliased and sharp at any size or pixel density
 * (no displacement filters, which is what made the old marks look ragged).
 *
 * Pure and seeded: the same input always gives the same stroke, on the server
 * and in the browser.
 */

export interface Pt {
  x: number;
  y: number;
}

export interface Bristle {
  d: string;
  w: number;
  o: number;
  /** 0 = paint colour, 1 = darker, 2 = lighter */
  tone: 0 | 1 | 2;
}

export interface BrushShape {
  body: string;
  bristles: Bristle[];
  /** Centre line, extended past the end by the tail. Used as the reveal mask. */
  centre: string;
  /** Length of the centre line in user units (approximate). */
  length: number;
}

export interface BrushOptions {
  /** Brush width in user units. */
  width: number;
  seed?: number;
  /** Number of bristle lines. Defaults from the width. */
  bristles?: number;
  /** How far past the end dry bristles may run, in widths. */
  tail?: number;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeNoise(seed: number) {
  const r = mulberry32(seed * 7919 + 13);
  const table = new Float32Array(256);
  for (let i = 0; i < 256; i++) table[i] = r() * 2 - 1;
  return (x: number) => {
    const i = Math.floor(x);
    const f = x - i;
    const a = table[i & 255] as number;
    const b = table[(i + 1) & 255] as number;
    const t = f * f * (3 - 2 * f);
    return a + (b - a) * t;
  };
}

const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
const n1 = (v: number) => Math.round(v * 10) / 10;

/** Sample a chain of cubic Béziers (each [p0, c1, c2, p1], chained end to start) into points. */
export function sampleCubics(segs: [Pt, Pt, Pt, Pt][], perSeg = 28): Pt[] {
  const out: Pt[] = [];
  segs.forEach(([p0, c1, c2, p1], si) => {
    for (let i = si === 0 ? 0 : 1; i <= perSeg; i++) {
      const t = i / perSeg;
      const u = 1 - t;
      out.push({
        x: u * u * u * p0.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p1.x,
        y: u * u * u * p0.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p1.y,
      });
    }
  });
  return out;
}

/** Sample a chain of quadratic Béziers ([from, control, to]) into points. */
export function sampleQuads(start: Pt, segs: { c: Pt; to: Pt }[], perSeg = 14): Pt[] {
  const out: Pt[] = [start];
  let p0 = start;
  for (const { c, to } of segs) {
    for (let i = 1; i <= perSeg; i++) {
      const t = i / perSeg;
      const u = 1 - t;
      out.push({ x: u * u * p0.x + 2 * u * t * c.x + t * t * to.x, y: u * u * p0.y + 2 * u * t * c.y + t * t * to.y });
    }
    p0 = to;
  }
  return out;
}

function resample(points: Pt[], step: number): { pts: Pt[]; total: number } {
  const cum: number[] = [0];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1] as Pt;
    const b = points[i] as Pt;
    cum.push((cum[i - 1] as number) + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const total = cum[cum.length - 1] as number;
  const n = Math.max(2, Math.round(total / step));
  const out: Pt[] = [];
  let j = 1;
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * total;
    while (j < cum.length - 1 && (cum[j] as number) < s) j++;
    const a = points[j - 1] as Pt;
    const b = points[j] as Pt;
    const span = (cum[j] as number) - (cum[j - 1] as number) || 1;
    const t = (s - (cum[j - 1] as number)) / span;
    out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  }
  return { pts: out, total };
}

/** Smooth open path through points using quadratic mid-point joins. */
function smoothPath(pts: Pt[], move = true): string {
  if (pts.length < 2) return "";
  const p = pts;
  let d = move ? `M${n1(p[0]!.x)} ${n1(p[0]!.y)}` : `L${n1(p[0]!.x)} ${n1(p[0]!.y)}`;
  if (p.length === 2) return d + `L${n1(p[1]!.x)} ${n1(p[1]!.y)}`;
  for (let i = 1; i < p.length - 1; i++) {
    const m = { x: (p[i]!.x + p[i + 1]!.x) / 2, y: (p[i]!.y + p[i + 1]!.y) / 2 };
    d += `Q${n1(p[i]!.x)} ${n1(p[i]!.y)} ${n1(m.x)} ${n1(m.y)}`;
  }
  const last = p[p.length - 1] as Pt;
  return d + `L${n1(last.x)} ${n1(last.y)}`;
}

export function brushStroke(centre: Pt[], opts: BrushOptions): BrushShape {
  const base = opts.width;
  const seed = opts.seed ?? 1;
  const rnd = mulberry32(seed);
  const noise = makeNoise(seed);
  const step = Math.min(7, Math.max(2.5, base * 0.45));

  const { pts: line, total: bodyLen } = resample(centre, step);
  const nBody = line.length;

  // run the centre line on past the end so dry bristles have somewhere to go
  const tailLen = base * (opts.tail ?? 2.6);
  {
    const a = line[Math.max(0, nBody - 4)] as Pt;
    const b = line[nBody - 1] as Pt;
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const dx = (b.x - a.x) / len;
    const dy = (b.y - a.y) / len;
    const extra = Math.max(1, Math.round(tailLen / step));
    for (let i = 1; i <= extra; i++) line.push({ x: b.x + dx * step * i, y: b.y + dy * step * i });
  }
  const n = line.length;

  // tangents and normals (smoothed over a few samples)
  const nx: number[] = [];
  const ny: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = line[Math.max(0, i - 2)] as Pt;
    const b = line[Math.min(n - 1, i + 2)] as Pt;
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    nx.push(-(b.y - a.y) / len);
    ny.push((b.x - a.x) / len);
  }

  // width along the stroke: round nose, soft wobble, lift-off at the end
  const capR = base * 0.5;
  const endCap = base * 0.16;
  const lift = Math.min(bodyLen * 0.3, base * 8);
  const width = (i: number) => {
    const s = Math.min(i * step, bodyLen);
    let w = base * (1 + 0.075 * noise(s / 78 + 11));
    if (s < capR) w *= Math.sqrt(Math.max(0.02, 1 - ((capR - s) / capR) ** 2));
    w *= 1 - 0.7 * smooth((s - (bodyLen - lift)) / lift);
    const e = bodyLen - s;
    if (e < endCap) w *= Math.sqrt(Math.max(0.05, 1 - ((endCap - e) / endCap) ** 2));
    return Math.max(base * 0.05, w);
  };
  const edgeNoise = (i: number, side: number) => base * 0.045 * noise((i * step) / 22 + side * 41.7 + 3);

  // body ribbon
  const L: Pt[] = [];
  const R: Pt[] = [];
  for (let i = 0; i < nBody; i++) {
    const w = width(i) / 2;
    const p = line[i] as Pt;
    L.push({ x: p.x + (nx[i] as number) * (w + edgeNoise(i, 0)), y: p.y + (ny[i] as number) * (w + edgeNoise(i, 0)) });
    R.push({ x: p.x - (nx[i] as number) * (w + edgeNoise(i, 1)), y: p.y - (ny[i] as number) * (w + edgeNoise(i, 1)) });
  }
  const right = R.slice().reverse();
  const body = smoothPath(L) + smoothPath(right, false) + "Z";

  // bristles
  const count = opts.bristles ?? Math.max(5, Math.round(base * 0.9));
  const bristles: Bristle[] = [];
  const widthAt = (i: number) => (i < nBody ? width(i) : width(nBody - 1) * Math.max(0.1, 1 - ((i - nBody) * step) / tailLen));
  for (let k = 0; k < count; k++) {
    const edge = k % 3 === 0; // a third of them are hairs that stray past the edge
    const side = k % 2 === 0 ? 1 : -1;
    const c = edge ? side * (0.47 + rnd() * 0.12) : -0.4 + 0.8 * ((k + rnd() * 0.7) / count);
    const startI = Math.floor(rnd() * Math.min(nBody * 0.05, 14));
    const reach = rnd() < 0.62 ? nBody + Math.floor(rnd() ** 1.4 * (n - nBody)) : nBody - Math.floor(rnd() * nBody * 0.08);
    const endI = Math.min(n - 1, Math.max(startI + 6, reach));
    // dry gaps
    const cuts: [number, number][] = [];
    let from = startI;
    const gaps = rnd() < 0.6 ? 1 + Math.floor(rnd() * 2) : 0;
    for (let g = 0; g < gaps; g++) {
      const at = from + Math.floor((endI - from) * (0.25 + rnd() * 0.5));
      const gl = Math.max(3, Math.floor((endI - startI) * (0.04 + rnd() * 0.12)));
      cuts.push([from, at]);
      from = Math.min(endI, at + gl);
    }
    cuts.push([from, endI]);

    const tone: 0 | 1 | 2 = edge ? 0 : rnd() < 0.55 ? 1 : rnd() < 0.5 ? 2 : 0;
    const bw = Math.min(2.4, Math.max(0.6, base * (0.04 + rnd() * 0.07)));
    const o = edge ? 0.4 + rnd() * 0.35 : tone === 0 ? 0.6 : 0.16 + rnd() * 0.16;
    const wob = base * 0.04;
    let d = "";
    for (const [a, b] of cuts) {
      if (b - a < 3) continue;
      const seg: Pt[] = [];
      for (let i = a; i <= b; i++) {
        const p = line[i] as Pt;
        const off = c * widthAt(i) + wob * noise((i * step) / 34 + k * 5.3);
        seg.push({ x: p.x + (nx[i] as number) * off, y: p.y + (ny[i] as number) * off });
      }
      d += smoothPath(seg);
    }
    if (d) bristles.push({ d, w: n1(bw), o: Math.round(o * 100) / 100, tone });
  }

  const centreD = smoothPath(line);
  return { body, bristles, centre: centreD, length: bodyLen + tailLen };
}
