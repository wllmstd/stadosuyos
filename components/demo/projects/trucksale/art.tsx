export type TruckKind = "Semi" | "Box truck" | "Dump truck" | "Pickup" | "Flatbed";
export const KINDS: TruckKind[] = ["Semi", "Box truck", "Dump truck", "Flatbed", "Pickup"];

function Wheel({ x, y = 214, r = 28 }: { x: number; y?: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#14181d" /><circle r={r * 0.62} fill="#c9ced4" /><circle r={r * 0.62} fill="none" stroke="#8d949c" strokeWidth="3" />
      {[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * r * 0.36} cy={Math.sin((a * Math.PI) / 180) * r * 0.36} r="3" fill="#6d747c" />)}
      <circle r={r * 0.16} fill="#444b52" />
    </g>
  );
}

export function Truck({ kind = "Semi", color = "#e8262d", className }: { kind?: TruckKind; color?: string; className?: string }) {
  const dark = "#1a1f26";
  const glass = "#9fc4dc";
  return (
    <svg className={className} viewBox="0 0 640 280" role="img" aria-label={`${kind} illustration`}>
      <defs>
        <linearGradient id={`g${kind}${color}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".18" /></linearGradient>
      </defs>
      <ellipse cx="320" cy="248" rx="290" ry="12" fill="#00000026" />
      {kind === "Semi" && (<>
        <rect x="250" y="118" width="360" height="82" rx="4" fill="#e8ebee" /><rect x="250" y="118" width="360" height="12" fill="#cfd4d9" />{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => <rect key={i} x={262 + i * 29} y="132" width="3" height="64" fill="#d3d8dd" />)}
        <rect x="250" y="196" width="360" height="10" fill={dark} /><rect x="470" y="206" width="110" height="10" fill={dark} />
        <path d="M30 202 V108 Q30 92 46 90 L128 84 Q140 66 160 60 H232 Q244 60 246 72 L250 196 L246 204 H40 Z" fill={color} />
        <path d="M30 202 V108 Q30 92 46 90 L128 84 Q140 66 160 60 H232 Q244 60 246 72 L250 196 L246 204 H40 Z" fill={`url(#g${kind}${color})`} />
        <path d="M142 86 Q150 70 164 66 H210 V112 H138 Z" fill={glass} /><path d="M142 86 Q150 70 164 66 H190 L170 112 H138 Z" fill="#fff" opacity=".25" />
        <rect x="216" y="70" width="22" height="44" rx="3" fill={dark} opacity=".25" /><rect x="30" y="128" width="16" height="30" rx="3" fill="#ffe7a1" /><rect x="30" y="170" width="214" height="6" fill={dark} opacity=".2" />
        <rect x="90" y="30" width="6" height="64" fill="#aab1b8" /><rect x="84" y="24" width="18" height="10" rx="3" fill="#aab1b8" />
        <rect x="120" y="182" width="64" height="22" rx="6" fill="#aab1b8" /><Wheel x={96} /><Wheel x={296} /><Wheel x={356} /><Wheel x={520} /><Wheel x={578} />
      </>)}
      {kind === "Box truck" && (<>
        <rect x="150" y="48" width="460" height="148" rx="8" fill="#f2f4f6" /><rect x="150" y="48" width="460" height="148" rx="8" fill={`url(#g${kind}${color})`} /><rect x="150" y="150" width="460" height="14" fill={color} /><rect x="150" y="166" width="460" height="5" fill={color} opacity=".5" />
        <rect x="150" y="196" width="460" height="10" fill={dark} />
        <path d="M24 204 V112 Q24 98 38 94 L96 84 Q104 62 124 54 H148 V204 Z" fill={color} /><path d="M24 204 V112 Q24 98 38 94 L96 84 Q104 62 124 54 H148 V204 Z" fill={`url(#g${kind}${color})`} />
        <path d="M100 86 Q108 66 126 60 H142 V112 H98 Z" fill={glass} /><rect x="24" y="130" width="14" height="26" rx="3" fill="#ffe7a1" /><Wheel x={80} y={216} r={26} /><Wheel x={510} y={216} r={26} /><Wheel x={566} y={216} r={26} />
      </>)}
      {kind === "Dump truck" && (<>
        <path d="M200 72 L612 50 L630 170 H200 Z" fill="#e1a62c" /><path d="M200 72 L612 50 L630 170 H200 Z" fill={`url(#g${kind}${color})`} /><path d="M200 72 L612 50 L616 78 L204 100 Z" fill="#c78b14" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${250 + i * 76} 96 L${254 + i * 76} 170`} stroke="#b57a0c" strokeWidth="5" />)}
        <rect x="196" y="170" width="436" height="14" fill={dark} />
        <path d="M24 204 V112 Q24 98 38 94 L96 84 Q104 62 124 54 H190 V204 Z" fill={color} /><path d="M24 204 V112 Q24 98 38 94 L96 84 Q104 62 124 54 H190 V204 Z" fill={`url(#g${kind}${color})`} />
        <path d="M100 86 Q108 66 126 60 H176 V112 H98 Z" fill={glass} /><rect x="24" y="130" width="14" height="26" rx="3" fill="#ffe7a1" /><Wheel x={80} y={216} r={28} /><Wheel x={440} y={216} r={28} /><Wheel x={510} y={216} r={28} /><Wheel x={578} y={216} r={28} />
      </>)}
      {kind === "Flatbed" && (<>
        <rect x="190" y="150" width="430" height="20" fill="#7a5a3a" /><rect x="190" y="170" width="430" height="12" fill={dark} />{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <rect key={i} x={196 + i * 47} y="150" width="3" height="20" fill="#5b4128" />)}
        <rect x="260" y="98" width="130" height="52" fill="#9aa5ad" /><rect x="260" y="98" width="130" height="10" fill="#c3ccd2" /><rect x="410" y="110" width="150" height="40" fill="#b4701f" /><rect x="410" y="110" width="150" height="8" fill="#d8923a" />
        <path d="M24 204 V112 Q24 98 38 94 L96 84 Q104 62 124 54 H182 V204 Z" fill={color} /><path d="M24 204 V112 Q24 98 38 94 L96 84 Q104 62 124 54 H182 V204 Z" fill={`url(#g${kind}${color})`} />
        <path d="M100 86 Q108 66 126 60 H170 V112 H98 Z" fill={glass} /><rect x="24" y="130" width="14" height="26" rx="3" fill="#ffe7a1" /><Wheel x={80} y={216} r={28} /><Wheel x={500} y={216} r={28} /><Wheel x={562} y={216} r={28} />
      </>)}
      {kind === "Pickup" && (<>
        <path d="M70 200 V132 Q70 118 86 116 L150 108 Q182 64 236 62 H304 Q326 62 336 82 L350 118 H470 Q490 118 490 134 V200 Z" fill={color} /><path d="M70 200 V132 Q70 118 86 116 L150 108 Q182 64 236 62 H304 Q326 62 336 82 L350 118 H470 Q490 118 490 134 V200 Z" fill={`url(#g${kind}${color})`} />
        <path d="M168 108 Q192 74 238 70 H296 Q312 70 320 86 L330 108 Z" fill={glass} /><path d="M362 128 H476 V190 H362 Z" fill="#000" opacity=".16" /><rect x="70" y="140" width="14" height="22" rx="3" fill="#ffe7a1" /><rect x="212" y="124" width="26" height="6" rx="3" fill="#000" opacity=".25" />
        <rect x="70" y="190" width="420" height="10" fill={dark} /><Wheel x={160} y={204} r={32} /><Wheel x={400} y={204} r={32} />
      </>)}
    </svg>
  );
}

export function Road({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1200 260" preserveAspectRatio="none" aria-hidden="true">
      <rect width="1200" height="260" fill="#232930" /><rect width="1200" height="8" fill="#2f363e" />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={30 + i * 104} y="124" width="60" height="8" rx="4" fill="#f2b33d" />)}
    </svg>
  );
}
