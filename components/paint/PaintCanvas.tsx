"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PaintEngine, type BrushId, type Stroke } from "./engine";

const STORE = "stad:paint:v1";

const COLORS = [
  { name: "Cerulean", hex: "#2274A5" },
  { name: "Ink black", hex: "#131B23" },
  { name: "Taupe", hex: "#816C61" },
  { name: "Vermilion", hex: "#D8452B" },
  { name: "Ochre", hex: "#E5A823" },
  { name: "Sap green", hex: "#4C7C45" },
  { name: "Rose madder", hex: "#C65B8E" },
  { name: "Gouache white", hex: "#F6F7F9" },
] as const;

const BRUSHES: { id: BrushId; name: string; icon: React.ReactNode }[] = [
  {
    id: "round",
    name: "Round brush",
    icon: <path d="M5 19c2-1 3-3 3-5 3-1 6-4 11-12-5 3-9 5-12 8-2 0-4 1-5 4 0 2 1 4 3 5z" />,
  },
  { id: "flat", name: "Flat brush", icon: <path d="M4 20l3-5 9-11 4 3-9 11-5 3-2-1zM16 4l4 3" /> },
  {
    id: "spray",
    name: "Spatter",
    icon: (
      <>
        <circle cx="6" cy="8" r="1.4" />
        <circle cx="12" cy="5" r="1.1" />
        <circle cx="18" cy="9" r="1.6" />
        <circle cx="9" cy="14" r="1.8" />
        <circle cx="16" cy="16" r="1.2" />
        <circle cx="12" cy="20" r="1" />
      </>
    ),
  },
  { id: "wash", name: "Watercolour wash", icon: <path d="M12 3c4 5 7 8 7 12a7 7 0 01-14 0c0-4 3-7 7-12z" /> },
];

const SIZES = [
  { label: "Small", px: 8 },
  { label: "Medium", px: 18 },
  { label: "Large", px: 36 },
];

export default function PaintCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const keyRingRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<PaintEngine | null>(null);
  const paperRef = useRef<HTMLImageElement | null>(null);
  const stash = useRef<Stroke[] | null>(null);
  const saveTimer = useRef<number | undefined>(undefined);
  const msgTimer = useRef<number | undefined>(undefined);

  const [color, setColor] = useState(0);
  const [brush, setBrush] = useState<BrushId>("round");
  const [size, setSize] = useState(1);
  const [count, setCount] = useState(0);
  const [msg, setMsg] = useState<{ t: string; k: number } | null>(null);
  const [coarse, setCoarse] = useState(false);
  const [paintOn, setPaintOn] = useState(true);
  const [restored, setRestored] = useState(false);

  const live = useRef({ color, brush, size, paintOn });
  live.current = { color, brush, size, paintOn };

  const say = useCallback((t: string) => {
    setMsg({ t, k: Date.now() });
    window.clearTimeout(msgTimer.current);
    msgTimer.current = window.setTimeout(() => setMsg(null), 2600);
  }, []);

  const persist = useCallback(() => {
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      const e = engineRef.current;
      if (!e) return;
      try {
        if (e.strokes.length) localStorage.setItem(STORE, e.serialize());
        else localStorage.removeItem(STORE);
      } catch {}
    }, 350);
  }, []);

  /* ---------- mount: engine, resize, restore ---------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    const host = wrapRef.current?.parentElement;
    if (!canvas || !host) return;
    const engine = new PaintEngine(canvas);
    engineRef.current = engine;

    const fit = () => {
      const r = host.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && (Math.round(r.width) !== engine.w || Math.round(r.height) !== engine.h)) engine.resize(Math.round(r.width), Math.round(r.height));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(host);

    const mq = window.matchMedia("(pointer: coarse)");
    const sync = () => {
      setCoarse(mq.matches);
      setPaintOn(!mq.matches);
    };
    sync();
    mq.addEventListener("change", sync);

    try {
      const saved = localStorage.getItem(STORE);
      if (saved) {
        const n = engine.load(saved);
        if (n) {
          setCount(n);
          setRestored(true);
          say("Your last painting is back");
        }
      }
    } catch {}

    return () => {
      ro.disconnect();
      mq.removeEventListener("change", sync);
      window.clearTimeout(saveTimer.current);
      window.clearTimeout(msgTimer.current);
      engineRef.current = null;
    };
  }, [say]);

  /* ---------- pointer painting ---------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    const ring = cursorRef.current;
    if (!canvas || !ring) return;
    let id = -1;
    let lt = 0;
    let lx = 0;
    let ly = 0;
    let p = 0.8;

    const pos = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const pressure = (e: PointerEvent, x: number, y: number) => {
      if (e.pointerType === "pen" && e.pressure > 0) return 0.35 + 0.65 * e.pressure;
      const dt = Math.max(1, e.timeStamp - lt);
      const speed = Math.hypot(x - lx, y - ly) / dt;
      const target = Math.max(0.42, Math.min(1, 1.1 - speed * 0.45));
      p += (target - p) * 0.35;
      return p;
    };
    const moveRing = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const { x, y } = pos(e);
      const px = SIZES[live.current.size]!.px * (live.current.brush === "spray" ? 1.9 : live.current.brush === "wash" ? 1.7 : 1);
      ring.style.width = ring.style.height = `${Math.max(10, px)}px`;
      ring.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      ring.dataset.on = "1";
    };

    const down = (e: PointerEvent) => {
      const eng = engineRef.current;
      if (!eng) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (e.pointerType === "touch" && !live.current.paintOn) return;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      id = e.pointerId;
      const { x, y } = pos(e);
      lt = e.timeStamp;
      lx = x;
      ly = y;
      p = 0.8;
      stash.current = null;
      const s = live.current;
      eng.begin(x, y, e.pointerType === "pen" && e.pressure > 0 ? 0.35 + 0.65 * e.pressure : p, s.brush, COLORS[s.color]!.hex, SIZES[s.size]!.px);
      moveRing(e);
      ring.dataset.down = "1";
    };
    const move = (e: PointerEvent) => {
      moveRing(e);
      const eng = engineRef.current;
      if (!eng || e.pointerId !== id || !eng.drawing) return;
      const list = e.getCoalescedEvents?.() ?? [];
      const evs = list.length ? list : [e];
      for (const ev of evs) {
        const { x, y } = pos(ev);
        const pr = pressure(ev, x, y);
        eng.extend(x, y, pr);
        lt = ev.timeStamp;
        lx = x;
        ly = y;
      }
    };
    const up = (e: PointerEvent) => {
      const eng = engineRef.current;
      if (!eng || e.pointerId !== id) return;
      id = -1;
      ring.dataset.down = "0";
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      if (eng.end()) {
        setCount(eng.strokes.length);
        setRestored(false);
        persist();
      }
    };
    const leave = () => {
      if (id === -1) ring.dataset.on = "0";
    };

    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("pointerleave", leave);
    return () => {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, [persist]);

  /* ---------- actions ---------- */
  const undo = useCallback(() => {
    const e = engineRef.current;
    if (!e) return;
    if (e.strokes.length === 0 && stash.current) {
      e.strokes = stash.current;
      stash.current = null;
      e.redraw();
      say("Painting brought back");
    } else if (e.undo()) say("Undone");
    setCount(e.strokes.length);
    persist();
  }, [persist, say]);

  const clear = useCallback(() => {
    const e = engineRef.current;
    if (!e || e.strokes.length === 0) return;
    stash.current = e.strokes.slice();
    e.clear();
    setCount(0);
    setRestored(false);
    say("Fresh page. Undo brings it back");
    persist();
  }, [persist, say]);

  const save = useCallback(async () => {
    const e = engineRef.current;
    if (!e) return;
    try {
      if (!paperRef.current) {
        const img = new Image();
        img.src = "/media/site/paper.webp";
        await img.decode();
        paperRef.current = img;
      }
    } catch {
      paperRef.current = null;
    }
    const blob = await e.toBlob(paperRef.current, "#e7dfc6", "#131b23");
    if (!blob) return say("Couldn't save that one");
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const d = new Date();
    a.href = url;
    a.download = `stad-paint-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}-${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    say("Saved as a PNG");
  }, [say]);

  /* ---------- keyboard painting ---------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    const ringEl = keyRingRef.current;
    if (!canvas || !ringEl) return;
    const kp = { x: 0, y: 0, init: false, down: false };
    const place = () => {
      ringEl.style.transform = `translate3d(${kp.x}px, ${kp.y}px, 0) translate(-50%, -50%)`;
      ringEl.dataset.on = "1";
      ringEl.style.width = ringEl.style.height = `${Math.max(14, SIZES[live.current.size]!.px)}px`;
    };
    const start = () => {
      if (kp.init) return;
      kp.x = engineRef.current ? engineRef.current.w / 2 : 200;
      kp.y = engineRef.current ? engineRef.current.h / 2 : 200;
      kp.init = true;
    };
    const endStroke = () => {
      const eng = engineRef.current;
      if (!eng || !kp.down) return;
      kp.down = false;
      if (eng.end()) {
        setCount(eng.strokes.length);
        setRestored(false);
        persist();
      }
    };
    const keydown = (e: KeyboardEvent) => {
      const eng = engineRef.current;
      if (!eng || e.altKey) return;
      const k = e.key;
      if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === "z") {
        e.preventDefault();
        return undo();
      }
      if (e.ctrlKey || e.metaKey) return;
      const step = e.shiftKey ? 40 : 12;
      const arrows: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (arrows[k]) {
        e.preventDefault();
        start();
        const [dx, dy] = arrows[k]!;
        kp.x = Math.max(0, Math.min(eng.w, kp.x + dx));
        kp.y = Math.max(0, Math.min(eng.h, kp.y + dy));
        place();
        if (kp.down) eng.extend(kp.x, kp.y, 0.85);
        return;
      }
      if (k === " " || k === "Enter") {
        e.preventDefault();
        if (e.repeat || kp.down) return;
        start();
        place();
        stash.current = null;
        const s = live.current;
        kp.down = true;
        eng.begin(kp.x, kp.y, 0.85, s.brush, COLORS[s.color]!.hex, SIZES[s.size]!.px);
        return;
      }
      const lower = k.toLowerCase();
      if (lower === "c") clear();
      else if (lower === "u") undo();
      else if (lower === "b") {
        const next = BRUSHES[(BRUSHES.findIndex((b) => b.id === live.current.brush) + 1) % BRUSHES.length]!;
        setBrush(next.id);
        say(next.name);
      } else if (k === "[") setSize((v) => Math.max(0, v - 1));
      else if (k === "]") setSize((v) => Math.min(SIZES.length - 1, v + 1));
      else if (/^[1-8]$/.test(k)) {
        setColor(Number(k) - 1);
        say(COLORS[Number(k) - 1]!.name);
      }
    };
    const keyup = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") endStroke();
    };
    const blur = () => {
      endStroke();
      ringEl.dataset.on = "0";
    };
    canvas.addEventListener("keydown", keydown);
    canvas.addEventListener("keyup", keyup);
    canvas.addEventListener("blur", blur);
    return () => {
      canvas.removeEventListener("keydown", keydown);
      canvas.removeEventListener("keyup", keyup);
      canvas.removeEventListener("blur", blur);
    };
  }, [clear, persist, say, undo]);

  const c = COLORS[color]!;

  return (
    <div className="paint" ref={wrapRef} style={{ ["--brush" as string]: c.hex }}>
      <canvas
        ref={canvasRef}
        className="paint__canvas"
        data-paint={paintOn ? "on" : "off"}
        tabIndex={0}
        role="application"
        aria-roledescription="paint canvas"
        aria-label="Paint canvas. Arrow keys move the brush, hold Space to paint, C clears, U undoes, B changes brush, 1 to 8 pick a colour."
      />
      <div className="paint__cursor" ref={cursorRef} aria-hidden="true" data-on="0" />
      <div className="paint__cursor paint__cursor--key" ref={keyRingRef} aria-hidden="true" data-on="0" />

      {count === 0 && (
        <p className="paint__hint label" data-r="tag" style={{ ["--d" as string]: "800ms" }}>
          {coarse ? "Tap Paint, then draw" : "Pick a colour. Paint anywhere."}
        </p>
      )}

      <div className="tray" role="toolbar" aria-label="Paint tools" data-r="deal" style={{ ["--d" as string]: "450ms", ["--away" as string]: "40px" }}>
        <div className="tray__group" role="group" aria-label="Colour">
          {COLORS.map((col, i) => (
            <button
              key={col.hex}
              type="button"
              className="well"
              style={{ ["--c" as string]: col.hex }}
              aria-label={`${col.name}`}
              aria-pressed={i === color}
              title={`${col.name} (${i + 1})`}
              onClick={() => setColor(i)}
            />
          ))}
        </div>
        <span className="tray__rule" aria-hidden="true" />
        <div className="tray__group" role="group" aria-label="Brush">
          {BRUSHES.map((b) => (
            <button
              key={b.id}
              type="button"
              className="tool"
              aria-label={b.name}
              aria-pressed={brush === b.id}
              title={`${b.name} (B)`}
              onClick={() => {
                setBrush(b.id);
                say(b.name);
              }}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" stroke="currentColor" strokeWidth="0.6" strokeLinejoin="round" aria-hidden="true">
                {b.icon}
              </svg>
            </button>
          ))}
        </div>
        <span className="tray__rule" aria-hidden="true" />
        <div className="tray__group" role="group" aria-label="Brush size">
          {SIZES.map((s, i) => (
            <button key={s.label} type="button" className="tool tool--size" aria-label={`${s.label} size`} aria-pressed={size === i} title={`${s.label} ([ ])`} onClick={() => setSize(i)}>
              <span style={{ width: 5 + i * 5, height: 5 + i * 5 }} />
            </button>
          ))}
        </div>
        <span className="tray__rule" aria-hidden="true" />
        <div className="tray__group" role="group" aria-label="Actions">
          {coarse && (
            <button type="button" className="tool tool--text" aria-pressed={paintOn} onClick={() => setPaintOn((v) => !v)}>
              Paint
            </button>
          )}
          <button type="button" className="tool tool--text" onClick={undo} title="Undo (U)">
            Undo
          </button>
          <button type="button" className="tool tool--text" onClick={clear} title="Clear (C)">
            Clear
          </button>
          <button type="button" className="tool tool--text" onClick={save} title="Save as PNG">
            Save
          </button>
        </div>
        <span className="tray__count note" aria-hidden="true" key={count}>
          {count} {count === 1 ? "stroke" : "strokes"}
        </span>
      </div>

      <p className="paint__toast label" role="status" aria-live="polite">
        {msg && <span key={msg.k}>{msg.t}</span>}
      </p>
      {restored && <span className="sr-only">Restored from your last visit</span>}
    </div>
  );
}
