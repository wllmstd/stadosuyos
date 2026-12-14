import Chars from "@/components/motion/Chars";
import PaintStage from "@/components/paint/PaintStage";
import BrushStroke from "@/components/paint/BrushStroke";
import { brushStroke, sampleCubics, type Pt } from "@/lib/brush";
import { availability, niches } from "@/lib/site";

const P = (x: number, y: number): Pt => ({ x, y });

// a loose wave with a flick at the end, and a thinner dry-brush line under it
const SWOOSH = brushStroke(
  sampleCubics([
    [P(10, 38), P(120, 12), P(215, 54), P(335, 34)],
    [P(335, 34), P(455, 14), P(545, 10), P(645, 29)],
    [P(645, 29), P(705, 41), P(752, 37), P(790, 17)],
  ]),
  { width: 17, seed: 7, bristles: 17 },
);
const SWOOSH_UNDER = brushStroke(
  sampleCubics([
    [P(48, 54), P(170, 42), P(300, 60), P(440, 48)],
    [P(440, 48), P(560, 38), P(650, 44), P(722, 53)],
  ]),
  { width: 5, seed: 21, bristles: 5, tail: 4 },
);

export default function Hero() {
  return (
    <section id="top" className="hero" aria-label="Introduction">
      <div className="hero__paper" aria-hidden="true" />

      <div className="hero__copy">
        <p className="label hero__eyebrow" data-r="tag" style={{ ["--d" as string]: "100ms" }}>
          Freelance designer and developer · Iloilo City, PH
        </p>
        <h1 className="display hero__name">
          <span className="hero__line">
            <Chars text="Stad" delay={160} />
          </span>
          <span className="hero__line hero__line--blue">
            <Chars text="Osuyos" delay={300} />
          </span>
        </h1>
        <svg className="hero__swoosh" viewBox="0 0 800 64" aria-hidden="true" data-r="write" style={{ ["--d" as string]: "450ms" }}>
          <BrushStroke id="sw-main" shape={SWOOSH} color="var(--cerulean)" extent={[-40, -30, 900, 130]} normalized />
          <BrushStroke id="sw-under" shape={SWOOSH_UNDER} color="var(--taupe)" extent={[-40, -30, 900, 130]} opacity={0.75} normalized />
        </svg>
        <p className="hero__sub" data-r="chpop" style={{ ["--d" as string]: "500ms" }}>
          I design and build fast, clear websites and apps for small businesses and startups.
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

      <a href="#contact" className="hero__avail" data-r="settle" style={{ ["--d" as string]: "800ms" }}>
        <i aria-hidden="true" />
        <span>{availability.status}</span>
      </a>

      <a href="#work" className="hero__cue label" data-r="settle" style={{ ["--d" as string]: "900ms" }}>
        <span>Work</span>
        <i aria-hidden="true">↓</i>
      </a>

      <PaintStage />
    </section>
  );
}
