"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// The canvas is its own chunk and only loads once the page is idle, so the name
// and content paint first.
const PaintCanvas = dynamic(() => import("./PaintCanvas"), { ssr: false });

export default function PaintStage() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const go = () => setReady(true);
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback && w.cancelIdleCallback) {
      const id = w.requestIdleCallback(go, { timeout: 1200 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(go, 200);
    return () => window.clearTimeout(t);
  }, []);
  return ready ? <PaintCanvas /> : null;
}
