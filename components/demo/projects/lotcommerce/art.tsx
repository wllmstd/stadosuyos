import { rng } from "../../kit";

export type Kind = "acreage" | "farm" | "home" | "river" | "wood" | "commercial";
const SKY: Record<string, [string, string, string]> = {
  dawn: ["#f7c59f", "#f4e3c1", "#e9a27a"], day: ["#8fc3e8", "#dcecf2", "#f3e9c6"], dusk: ["#2b4a7a", "#e69a6a", "#f4c27a"], mist: ["#b9d0d6", "#e8eee9", "#f1efe0"],
};

function hills(r: () => number, y0: number, amp: number, w = 600) {
  const pts = Array.from({ length: 7 }, (_, i) => [(i / 6) * w, y0 + (r() - 0.5) * amp] as const);
  let d = `M0 400 L0 ${pts[0]![1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y1] = pts[i - 1]!, [x1, y2] = pts[i]!;
    d += ` C${x0 + (x1 - x0) / 2} ${y1}, ${x0 + (x1 - x0) / 2} ${y2}, ${x1} ${y2}`;
  }
  return d + " L600 400 Z";
}

export function Land({ seed = 1, kind = "acreage", sky = "day", className }: { seed?: number; kind?: Kind; sky?: keyof typeof SKY; className?: string }) {
  const r = rng(seed * 977 + kind.length);
  const [a, b, glow] = SKY[sky]!;
  const id = `l${seed}${kind}${sky}`;
  const green = kind === "farm" ? ["#b8c46a", "#98ae4f", "#6f9138"] : kind === "wood" ? ["#7f9c6b", "#4f7a55", "#2f5b45"] : ["#a9c47a", "#7ba55c", "#4f8a4b"];
  const trees = Array.from({ length: kind === "wood" ? 26 : 7 }, () => ({ x: 20 + r() * 560, y: 250 + r() * 100, s: 0.7 + r() * 0.9 }));
  return (
    <svg className={className} viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${kind} property illustration`}>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset=".65" stopColor={b} /></linearGradient>
        <radialGradient id={`${id}g`} cx=".7" cy=".55" r=".6"><stop offset="0" stopColor={glow} stopOpacity=".9" /><stop offset="1" stopColor={glow} stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}r`} x1="0" x2="1"><stop offset="0" stopColor="#7fb3c9" /><stop offset="1" stopColor="#bcdce6" /></linearGradient>
      </defs>
      <rect width="600" height="400" fill={`url(#${id}s)`} />
      <rect width="600" height="400" fill={`url(#${id}g)`} />
      <circle cx={380 + r() * 120} cy={110 + r() * 40} r="34" fill={sky === "dusk" ? "#fbe3b0" : "#fff6d6"} opacity=".92" />
      <path d={hills(r, 215, 40)} fill="#8fa8a0" opacity=".55" />
      <path d={hills(r, 250, 50)} fill={green[0]} />
      {kind === "farm" && Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${300 + (i - 5) * 6} 262 L${300 + (i - 5) * 70} 400`} stroke="#7b8f3a" strokeWidth={2 + i * 0.05} opacity=".55" />)}
      {kind === "river" && <path d="M-20 360 C120 300 200 345 300 305 S500 270 640 300 L640 400 L-20 400 Z" fill={`url(#${id}r)`} opacity=".95" />}
      <path d={hills(r, 300, 40)} fill={green[1]} opacity={kind === "river" ? 0.0 : 1} />
      <path d={hills(r, 345, 30)} fill={green[2]} opacity={kind === "river" ? 0.85 : 1} />
      {trees.map((t, i) => (
        <g key={i} transform={`translate(${t.x} ${t.y}) scale(${t.s})`}><rect x="-2" y="0" width="4" height="22" fill="#4a3b2c" /><ellipse cx="0" cy="-6" rx="17" ry="20" fill={i % 3 ? "#3f7048" : "#4f8456"} /><ellipse cx="-6" cy="-12" rx="9" ry="10" fill="#6aa268" opacity=".7" /></g>
      ))}
      {kind === "home" && (
        <g transform="translate(310 262)"><rect width="110" height="64" fill="#f4eee0" /><path d="M-10 4 L55 -34 L120 4 Z" fill="#8c4b36" /><rect x="14" y="22" width="22" height="42" fill="#41576b" /><rect x="52" y="20" width="18" height="18" fill="#ffd98a" /><rect x="80" y="20" width="18" height="18" fill="#ffd98a" /><rect x="92" y="-24" width="12" height="30" fill="#a5a094" /></g>
      )}
      {kind === "farm" && (
        <g transform="translate(120 272)"><rect width="84" height="52" fill="#a1432f" /><path d="M-6 2 L42 -30 L90 2 Z" fill="#7b3223" /><rect x="30" y="20" width="24" height="32" fill="#f4eee0" /><path d="M30 20 L54 52 M54 20 L30 52" stroke="#a1432f" strokeWidth="2" /></g>
      )}
      {kind === "commercial" && (
        <g transform="translate(250 240)"><rect width="150" height="96" fill="#dfe3e6" /><rect y="0" width="150" height="14" fill="#33506b" />{Array.from({ length: 6 }, (_, i) => <rect key={i} x={12 + i * 22} y="34" width="14" height="40" fill="#52748f" />)}<rect x="62" y="60" width="26" height="36" fill="#33506b" /></g>
      )}
      <rect width="600" height="400" fill="none" />
    </svg>
  );
}

export function Parcel({ seed = 2 }: { seed?: number }) {
  const r = rng(seed);
  const pts = Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2; const rad = 100 + r() * 38; return [210 + Math.cos(a) * rad * 1.45, 150 + Math.sin(a) * rad * 0.9] as const; });
  return (
    <svg viewBox="0 0 420 300" role="img" aria-label="Parcel boundary diagram">
      <rect width="420" height="300" fill="#eef1e6" />
      {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M0 ${20 + i * 20} Q210 ${(i % 2 ? 0 : 14) + 20 + i * 20} 420 ${20 + i * 20}`} stroke="#cfd8bd" strokeWidth="1" fill="none" />)}
      <path d="M-10 250 C90 200 150 270 240 220 S380 170 430 190 L430 320 L-10 320 Z" fill="#bcdce6" opacity=".8" />
      <path d={`M${pts.map((p) => p.join(" ")).join(" L")} Z`} fill="rgba(245,163,50,.22)" stroke="#d98a12" strokeWidth="3" strokeDasharray="9 6" />
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="5" fill="#fff" stroke="#d98a12" strokeWidth="2.5" />)}
      <circle cx="210" cy="150" r="7" fill="#0a2540" /><text x="224" y="146" fontSize="12" fontWeight="700" fill="#0a2540">Homesite</text>
      <text x="300" y="262" fontSize="11" fill="#2d6a86" fontStyle="italic">Suwannee River frontage</text>
      <g transform="translate(36 40)"><circle r="18" fill="#fff" opacity=".9" /><path d="M0 -12 L5 4 L0 1 L-5 4 Z" fill="#0a2540" /><text y="-20" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0a2540">N</text></g>
    </svg>
  );
}
