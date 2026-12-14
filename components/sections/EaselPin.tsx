"use client";

import { useEffect, useRef, useState } from "react";
import BrushStroke from "@/components/paint/BrushStroke";
import { brushStroke, sampleQuads, type BrushShape } from "@/lib/brush";

/**
 * Pinned side-scrolling strip. On wide screens the section is taller than the
 * viewport and the track slides sideways as you scroll; a painted line draws
 * along the track with a brush following it. On small screens it is a plain stack.
 */
export default function EaselPin({ children, total }: { children: React.ReactNode; total: number }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const line = useRef<SVGPathElement>(null);
  const brush = useRef<SVGCircleElement>(null);
  const lenRef = useRef(0);
  const updateRef = useRef<() => void>(() => undefined);
  const lastDims = useRef({ w: 0, h: 0 });
  const [ledge, setLedge] = useState<{ shape: BrushShape; w: number; h: number } | null>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const sec = section.current;
    const tr = track.current;
    const sv = svg.current;
    const br = brush.current;
    if (!sec || !tr || !sv || !br) return;
    const mq = window.matchMedia("(min-width: 900px) and (min-height: 560px)");
    let max = 0;
    let raf = 0;
    let lastIdx = -1;

    const measure = () => {
      if (!mq.matches) {
        sec.style.height = "";
        tr.style.transform = "";
        sec.dataset.pinned = "0";
        return;
      }
      sec.dataset.pinned = "1";
      const vw = window.innerWidth;
      const w = tr.scrollWidth;
      max = Math.max(0, w - vw);
      sec.style.height = `${window.innerHeight + max}px`;
      const h = tr.clientHeight;
      sv.setAttribute("viewBox", `0 0 ${w} ${h}`);
      sv.setAttribute("width", String(w));
      sv.setAttribute("height", String(h));
      // a painted ledge under the cards: a loose hand-drawn wave across the whole track
      const n = Math.max(6, Math.round(w / 220));
      const base = h - 24;
      const segs: { c: { x: number; y: number }; to: { x: number; y: number } }[] = [];
      for (let i = 1; i <= n; i++) {
        const x = (i / n) * w;
        segs.push({
          c: { x: x - w / n / 2, y: base + 15 * Math.cos(i * 2.3) },
          to: { x, y: base + 7 * Math.sin(i * 1.9) },
        });
      }
      const pts = sampleQuads({ x: 0, y: base }, segs, 16);
      if (lastDims.current.w !== w || lastDims.current.h !== h) {
        lastDims.current = { w, h };
        setLedge({ shape: brushStroke(pts, { width: 15, seed: 5, bristles: 18, tail: 3 }), w, h });
      } else {
        update();
      }
    };

    const update = () => {
      raf = 0;
      if (sec.dataset.pinned !== "1") return;
      const r = sec.getBoundingClientRect();
      const span = Math.max(1, r.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / span));
      tr.style.transform = `translate3d(${(-p * max).toFixed(1)}px,0,0)`;
      // the brush rides just ahead of the visible edge, so the line is always being laid down in front of you
      const vw = window.innerWidth;
      const q = Math.min(1, (p * max + vw * 0.86) / (max + vw));
      const ln = line.current;
      const len = lenRef.current;
      if (ln && len) {
        ln.style.strokeDashoffset = String(len * (1 - q));
        const pt = ln.getPointAtLength(len * q);
        br.setAttribute("cx", pt.x.toFixed(1));
        br.setAttribute("cy", pt.y.toFixed(1));
        br.style.opacity = q < 0.995 ? "1" : "0";
      }
      const idx = Math.min(total, Math.max(1, Math.round(p * (total - 1)) + 1));
      if (idx !== lastIdx && counter.current) {
        lastIdx = idx;
        counter.current.textContent = String(idx).padStart(2, "0");
        counter.current.style.animation = "none";
        void counter.current.offsetWidth;
        counter.current.style.animation = "";
      }
    };
    updateRef.current = update;
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => measure();

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    mq.addEventListener("change", measure);
    const ro = new ResizeObserver(measure);
    ro.observe(tr);
    document.fonts?.ready.then(measure).catch(() => undefined);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      mq.removeEventListener("change", measure);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [total]);

  // once the new stroke is in the DOM, measure it and lay it down to the current scroll position
  useEffect(() => {
    const ln = line.current;
    if (!ln || !ledge) return;
    const len = ln.getTotalLength();
    lenRef.current = len;
    ln.style.strokeDasharray = `${len} ${len + 10}`;
    updateRef.current();
  }, [ledge]);

  return (
    <section className="easel tone-blue grain grain--dark on-dark" id="easel" ref={section} data-pinned="0" aria-labelledby="easel-title">
      <div className="easel__pin">
        <div className="easel__head wrap">
          <div>
            <p className="label" data-r="tag">On the easel</p>
            <h2 className="display easel__title" id="easel-title" data-r="chup">
              Fresh off <span className="swipe" style={{ ["--swipe" as string]: "var(--ink)" }}>the board</span>
            </h2>
          </div>
          <p className="easel__count display" aria-hidden="true">
            <span ref={counter}>01</span>
            <small>/ {String(total).padStart(2, "0")}</small>
          </p>
        </div>
        <div className="easel__stage">
          <div className="easel__track" ref={track}>
            <svg className="easel__line" ref={svg} aria-hidden="true">
              {ledge && <BrushStroke id="ledge-mask" shape={ledge.shape} color="var(--sand)" maskRef={line} extent={[-60, -60, ledge.w + 200, ledge.h + 120]} />}
              <circle ref={brush} r="17" fill="var(--ink)" stroke="var(--sand)" strokeWidth="5" style={{ opacity: 0 }} />
            </svg>
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
