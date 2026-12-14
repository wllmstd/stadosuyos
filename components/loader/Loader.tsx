"use client";

import { useEffect, useRef } from "react";

const WELLS = ["#2274A5", "#E7DFC6", "#E9F1F7", "#131B23", "#816C61"];

/**
 * Shown once per session. The markup is static and hidden by default; the inline
 * script in <head> adds html.loading when it should play, so no-JS visitors never see it.
 */
export default function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const el = root.current;
    if (!el || !html.classList.contains("loading")) return;

    const MIN = 950;
    const t0 = performance.now();
    let loaded = false;
    let doneAt = 0;
    let finished = false;
    let raf = 0;

    const ready = Promise.all([
      (document.fonts?.ready ?? Promise.resolve()).catch(() => undefined),
      document.readyState === "complete" ? Promise.resolve() : new Promise<void>((r) => window.addEventListener("load", () => r(), { once: true })),
    ]).then(() => {
      loaded = true;
    });
    void ready;

    const wells = el.querySelectorAll<HTMLElement>(".loader__well");
    let shown = 0;
    const paintWells = (n: number) => {
      if (n === shown) return;
      shown = n;
      wells.forEach((w, i) => w.classList.toggle("on", i < n));
    };

    const finish = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      if (num.current) num.current.textContent = "100";
      paintWells(WELLS.length);
      el.classList.add("is-done");
      window.setTimeout(() => {
        el.classList.add("is-leaving");
        window.setTimeout(() => {
          html.classList.remove("loading");
          try {
            sessionStorage.setItem("stad:seen", "1");
          } catch {}
          window.dispatchEvent(new Event("stad:ready"));
          el.hidden = true;
        }, 460);
      }, 380);
    };

    const step = (now: number) => {
      const t = now - t0;
      let p = Math.min(0.9, (t / MIN) * 0.9);
      if (loaded && t >= MIN) {
        if (!doneAt) doneAt = now;
        p = 0.9 + Math.min(0.1, ((now - doneAt) / 220) * 0.1);
      }
      const pct = Math.floor(p * 100);
      if (num.current) num.current.textContent = String(pct).padStart(3, "0").replace(/^0+(?=\d)/, "");
      paintWells(Math.floor(p * WELLS.length));
      if (p >= 1) finish();
      else raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    const guard = window.setTimeout(finish, 6000);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(guard);
    };
  }, []);

  return (
    <div className="loader" ref={root} role="status" aria-live="polite" aria-label="Loading" data-filled="0">
      <div className="loader__card">
        <p className="label loader__title">Mixing paint</p>
        <div className="loader__grid" aria-hidden="true">
          {WELLS.map((c, i) => (
            <span className="loader__well" key={c} style={{ ["--c" as string]: c, ["--i" as string]: i }} data-i={i} />
          ))}
        </div>
        <p className="loader__count display" aria-hidden="true">
          <span ref={num}>0</span>
          <small>%</small>
        </p>
        <p className="loader__stamp label" aria-hidden="true">Ready</p>
      </div>
    </div>
  );
}
