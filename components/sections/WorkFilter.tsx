"use client";

import { useRef, useState } from "react";
import { niches } from "@/lib/site";

/** Filters tiles purely with a data attribute, so the grid itself stays server-rendered. */
export default function WorkFilter({ counts, children }: { counts: Record<string, number>; children: React.ReactNode }) {
  const [active, setActive] = useState<string>("all");
  const grid = useRef<HTMLUListElement>(null);

  const pick = (key: string) => {
    setActive(key);
    const g = grid.current;
    if (!g) return;
    g.dataset.filter = key;
    let n = 0;
    g.querySelectorAll<HTMLElement>(".tile").forEach((t) => {
      const show = key === "all" || (t.dataset.niches ?? "").split(" ").includes(key);
      if (!show) return;
      t.classList.remove("is-in");
      t.style.setProperty("--i", String(n++ % 6));
      void t.offsetWidth;
      t.classList.add("is-in");
    });
  };

  return (
    <>
      <div className="filters" role="group" aria-label="Filter work by discipline">
        {niches.map((n) => (
          <button key={n.key} type="button" className="chip label" aria-pressed={active === n.key} onClick={() => pick(n.key)}>
            <span>{n.label}</span>
            <sup aria-hidden="true">{counts[n.key] ?? 0}</sup>
          </button>
        ))}
      </div>
      <ul className="grid" ref={grid} data-filter="all" aria-live="polite">
        {children}
      </ul>
    </>
  );
}
