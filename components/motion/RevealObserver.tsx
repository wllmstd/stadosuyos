"use client";

import { useEffect } from "react";

/**
 * One observer for the whole page. Server components just mark elements with
 * data-r="chup | deal | rule | stamp | tag | type | write | settle | chpop"
 * (or give a .chars wrapper), and this adds .is-in when they scroll into view.
 * While the loader is up, elements wait and then play together when it leaves.
 */
export default function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement;
    if ((window as unknown as { __revealGuard?: number }).__revealGuard) {
      window.clearTimeout((window as unknown as { __revealGuard: number }).__revealGuard);
    }
    const seen = new WeakSet<Element>();
    const waiting = new Set<Element>();
    const SELECTOR = "[data-r], .chars";

    const play = (el: Element) => {
      el.classList.add("is-in");
      io.unobserve(el);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) {
            waiting.delete(e.target);
            continue;
          }
          if (root.classList.contains("loading")) waiting.add(e.target);
          else play(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
    );

    const watch = (node: ParentNode) => {
      node.querySelectorAll(SELECTOR).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        if (root.dataset.calm === "1") el.classList.add("is-in");
        else io.observe(el);
      });
    };

    watch(document);
    const mo = new MutationObserver((records) => {
      for (const r of records) {
        r.addedNodes.forEach((n) => {
          if (!(n instanceof Element)) return;
          if (n.matches(SELECTOR) && !seen.has(n)) {
            seen.add(n);
            io.observe(n);
          }
          watch(n);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    const onReady = () => {
      waiting.forEach(play);
      waiting.clear();
    };
    window.addEventListener("stad:ready", onReady);
    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("stad:ready", onReady);
    };
  }, []);
  return null;
}
