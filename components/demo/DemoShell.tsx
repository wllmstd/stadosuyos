"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { BrowserFrame, PHONE, PhoneFrame, WEB } from "./frames";
import { demos } from "./registry";
import type { Mode } from "./types";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

export default function DemoShell({ slug, title }: { slug: string; title: string }) {
  const entry = demos[slug];
  const status = entry?.status ?? "dark";
  const box = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("web");
  const [run, setRun] = useState(0);
  const [scale, setScale] = useState(0.8);
  const [full, setFull] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(max-width: 760px)").matches) setMode("mobile");
  }, []);

  const fit = useCallback(() => {
    const el = stage.current;
    if (!el) return;
    const cs = getComputedStyle(el);
    const availW = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const isFull = document.fullscreenElement === box.current;
    const availH = isFull ? el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) : Math.min(window.innerHeight * 0.84, 900);
    const lw = mode === "web" ? WEB.w : PHONE.w + PHONE.bezel * 2;
    const lh = mode === "web" ? WEB.h + WEB.chrome : PHONE.h + PHONE.bezel * 2;
    const s = Math.min(isFull ? 1.6 : 1, availW / lw, mode === "mobile" || isFull ? availH / lh : Infinity);
    setScale(Math.max(0.2, s));
  }, [mode]);

  useIso(() => {
    fit();
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener("resize", fit);
    const fs = () => { setFull(document.fullscreenElement === box.current); fit(); };
    document.addEventListener("fullscreenchange", fs);
    return () => { ro.disconnect(); window.removeEventListener("resize", fit); document.removeEventListener("fullscreenchange", fs); };
  }, [fit]);

  if (!entry) return null;
  const { Demo, url } = entry;
  const lw = mode === "web" ? WEB.w : PHONE.w + PHONE.bezel * 2;
  const lh = mode === "web" ? WEB.h + WEB.chrome : PHONE.h + PHONE.bezel * 2;

  const toggleFull = () => {
    const el = box.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.().catch(() => {});
  };

  return (
    <div className="demo" ref={box} data-full={full ? "1" : "0"} role="region" aria-label={`${title}: interactive prototype`}>
      <div className="demo__bar">
        <div className="demo__seg" role="group" aria-label="Device">
          <button type="button" className={mode === "web" ? "is-on" : ""} aria-pressed={mode === "web"} onClick={() => setMode("web")}>
            <svg width="16" height="14" viewBox="0 0 16 14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="1" y="1.5" width="14" height="9" rx="1.6" /><path d="M5 13h6" strokeLinecap="round" /></svg>
            Web
          </button>
          <button type="button" className={mode === "mobile" ? "is-on" : ""} aria-pressed={mode === "mobile"} onClick={() => setMode("mobile")}>
            <svg width="10" height="15" viewBox="0 0 10 15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="1" y="1" width="8" height="13" rx="2" /><path d="M4 11.5h2" strokeLinecap="round" /></svg>
            Mobile
          </button>
        </div>
        <p className="demo__hint"><span className="demo__live" aria-hidden="true" />Interactive prototype · sample data · click around</p>
        <div className="demo__acts">
          <button type="button" onClick={() => setRun((n) => n + 1)}>Reset</button>
          <button type="button" onClick={toggleFull}>{full ? "Exit full screen" : "Full screen"}</button>
        </div>
      </div>
      <div className="demo__stage" ref={stage}>
        <div className="demo__fit" style={{ width: lw * scale, height: lh * scale }}>
          <div className="demo__scale" style={{ width: lw, height: lh, transform: `scale(${scale})` }}>
            {mode === "web" ? (
              <BrowserFrame url={url}><Demo key={`w${run}`} mode="web" /></BrowserFrame>
            ) : (
              <PhoneFrame status={status}><Demo key={`m${run}`} mode="mobile" /></PhoneFrame>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
