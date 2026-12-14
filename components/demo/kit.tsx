"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");

/** Ticks every `ms`; starts null so server and first client render agree. */
export function useNow(ms = 1000) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

export function fmtTime(d: Date, tz: string, opts: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit", hour12: false }) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: tz, ...opts }).format(d);
}

/** One toast at a time, auto-dismissed. */
export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  const push = useCallback((m: string) => {
    setMsg(m);
    if (t.current) clearTimeout(t.current);
    t.current = setTimeout(() => setMsg(null), 2400);
  }, []);
  useEffect(() => () => { if (t.current) clearTimeout(t.current); }, []);
  const node: ReactNode = msg ? <div className="d-toast" role="status">{msg}</div> : null;
  return [node, push] as const;
}

export function Avatar({ name, color = "#5B8CFF", size = 32, ring }: { name: string; color?: string; size?: number; ring?: string }) {
  const ini = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span className="d-av" style={{ width: size, height: size, background: color, fontSize: size * 0.38, boxShadow: ring ? `0 0 0 2px ${ring}` : undefined }} aria-hidden="true">
      {ini}
    </span>
  );
}

export function Ring({ value, size = 64, stroke = 7, color = "currentColor", track = "rgba(127,127,127,.18)", children }: { value: number; size?: number; stroke?: number; color?: string; track?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span className="d-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${(c * value) / 100} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: "stroke-dasharray .6s cubic-bezier(.2,.8,.2,1)" }} />
      </svg>
      {children && <span className="d-ring__in">{children}</span>}
    </span>
  );
}

export function Spark({ data, w = 120, h = 36, color = "currentColor", fill = true }: { data: number[]; w?: number; h?: number; color?: string; fill?: boolean }) {
  const max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - 3 - ((v - min) / (max - min || 1)) * (h - 6)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ overflow: "visible" }}>
      {fill && <path d={`${line} L${w} ${h} L0 ${h} Z`} fill={color} opacity=".14" />}
      <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A modal / bottom sheet inside the demo viewport (not the page). */
export function Sheet({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="d-sheet" role="dialog" aria-modal="true" aria-label={title}>
      <button className="d-sheet__scrim" aria-label="Close" onClick={onClose} />
      <div className={cx("d-sheet__panel", wide && "d-sheet__panel--wide")}>
        <div className="d-sheet__head">
          <h3>{title}</h3>
          <button className="d-sheet__x" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="d-sheet__body">{children}</div>
      </div>
    </div>
  );
}

/** Deterministic pseudo-random for stable illustrations. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
