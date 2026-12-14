"use client";

import { useEffect, useState } from "react";

export default function CalmToggle({ className = "" }: { className?: string }) {
  const [calm, setCalm] = useState(false);
  useEffect(() => setCalm(document.documentElement.dataset.calm === "1"), []);
  const flip = () => {
    const next = !calm;
    setCalm(next);
    document.documentElement.dataset.calm = next ? "1" : "0";
    try {
      localStorage.setItem("stad:calm", next ? "1" : "0");
    } catch {}
    window.dispatchEvent(new CustomEvent("stad:calm", { detail: next }));
    if (next) document.querySelectorAll("[data-r], .chars").forEach((el) => el.classList.add("is-in"));
  };
  return (
    <button type="button" className={`calm ${className}`} aria-pressed={calm} onClick={flip} title="Calm mode turns the motion down">
      <span className="calm__dot" aria-hidden="true" />
      <span>Calm</span>
    </button>
  );
}
