import Chars from "@/components/motion/Chars";
import PaintStage from "@/components/paint/PaintStage";
import { niches } from "@/lib/site";

export default function Hero() {
  return (
    <section id="top" className="hero" aria-label="Introduction">
      <div className="hero__paper" aria-hidden="true" />

      <div className="hero__copy">
        <p className="label hero__eyebrow" data-r="tag" style={{ ["--d" as string]: "100ms" }}>
          Portfolio · Iloilo City, PH
        </p>
        <h1 className="display hero__name">
          <span className="hero__line">
            <Chars text="Stad" delay={160} />
          </span>
          <span className="hero__line hero__line--blue">
            <Chars text="Osuyos" delay={300} />
          </span>
        </h1>
        <svg className="hero__swoosh" viewBox="0 0 800 64" preserveAspectRatio="none" aria-hidden="true" data-r="write" style={{ ["--d" as string]: "450ms" }}>
          <defs>
            <filter id="dry" x="-5%" y="-40%" width="110%" height="180%">
              <feTurbulence type="fractalNoise" baseFrequency="0.035 0.6" numOctaves="2" seed="4" result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="9" />
            </filter>
          </defs>
          <g filter="url(#dry)" fill="none" strokeLinecap="round">
            <path d="M8 40 C 96 8, 190 54, 310 30 S 530 8, 650 32 S 744 40, 792 20" pathLength={1} strokeDasharray="1" strokeDashoffset="0" stroke="var(--cerulean)" strokeWidth="16" />
            <path d="M40 50 C 160 36, 300 58, 440 44 S 640 40, 720 50" pathLength={1} strokeDasharray="1" strokeDashoffset="0" stroke="var(--taupe)" strokeWidth="5" opacity=".7" />
          </g>
        </svg>
        <p className="hero__sub" data-r="chpop" style={{ ["--d" as string]: "500ms" }}>
          I design and build interfaces, websites and apps.
        </p>
        <ul className="hero__tags" aria-label="What I do">
          {niches
            .filter((n) => n.key !== "all")
            .map((n, i) => (
              <li key={n.key} className="tag" data-r="stamp" style={{ ["--i" as string]: i, ["--d" as string]: "600ms" }}>
                {n.label}
              </li>
            ))}
          <li className="tag tag--line" data-r="stamp" style={{ ["--i" as string]: 4, ["--d" as string]: "600ms" }}>
            Graphics
          </li>
        </ul>
      </div>

      <a href="#work" className="hero__cue label" data-r="settle" style={{ ["--d" as string]: "900ms" }}>
        <span>Work</span>
        <i aria-hidden="true">↓</i>
      </a>

      <PaintStage />
    </section>
  );
}
