"use client";

import Image from "next/image";
import { useState } from "react";

export type PrintSlot = "left" | "center" | "right";
export type PrintItem = { src: string; w: number; h: number; blur?: string; alt: string; slot: PrintSlot };

/**
 * A little stack of photo prints. Tap (or press) a print on either side and it
 * slides to the middle while the one in the middle takes its place. On a mouse
 * each print also tilts toward the pointer and catches a glare.
 */
export default function AboutPrints({ items }: { items: PrintItem[] }) {
  const [slots, setSlots] = useState<PrintSlot[]>(() => items.map((p) => p.slot));
  const [lifted, setLifted] = useState<number | null>(null);
  const [bumped, setBumped] = useState<number | null>(null);

  const pick = (i: number) => {
    if (slots[i] === "center") {
      setBumped(i);
      return;
    }
    const mid = slots.indexOf("center");
    setSlots((s) => {
      const n = [...s];
      if (mid >= 0) n[mid] = s[i]!;
      n[i] = "center";
      return n;
    });
    setLifted(i);
  };

  const track = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / Math.max(1, r.width);
    const y = (e.clientY - r.top) / Math.max(1, r.height);
    el.style.setProperty("--rx", `${((0.5 - y) * 13).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((x - 0.5) * 15).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
  };

  const rest = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    for (const k of ["--rx", "--ry", "--gx", "--gy"]) el.style.removeProperty(k);
  };

  return (
    <div className="prints-wrap">
      <div className="prints" role="group" aria-label="Photos of Stad" data-r="prints">
        {items.map((p, i) => (
          <div className="print-slot" data-slot={slots[i]} key={p.src} style={{ ["--k" as string]: i }}>
            <button
              type="button"
              className={`print${lifted === i ? " is-lift" : ""}${bumped === i ? " is-bump" : ""}`}
              onClick={() => pick(i)}
              onPointerMove={track}
              onPointerLeave={rest}
              onAnimationEnd={(e) => {
                if (e.animationName === "print-lift") setLifted((v) => (v === i ? null : v));
                if (e.animationName === "print-bump") setBumped((v) => (v === i ? null : v));
              }}
              aria-label={slots[i] === "center" ? p.alt : `Bring to the front: ${p.alt}`}
            >
              <Image
                src={p.src}
                alt=""
                width={p.w}
                height={p.h}
                sizes="(max-width: 900px) 52vw, 270px"
                placeholder={p.blur ? "blur" : "empty"}
                blurDataURL={p.blur}
                draggable={false}
              />
            </button>
          </div>
        ))}
      </div>
      <p className="label prints__hint" aria-hidden="true">
        <span>↻</span> Tap a photo to bring it forward
      </p>
    </div>
  );
}
