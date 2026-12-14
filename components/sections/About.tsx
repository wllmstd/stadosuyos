import AboutPrints from "./AboutPrints";
import { siteMedia } from "@/lib/content";
import { availability, bio, site } from "@/lib/site";

// The third print starts in the middle; tapping a side print swaps it with the middle one.
const PRINTS = [
  { key: "about-1", slot: "left", alt: "Stad in sunglasses and a patterned shirt, sitting under a beach umbrella" },
  { key: "about-2", slot: "right", alt: "Stad in tinted glasses and a plaid shirt, sitting on a rock under a tree" },
  { key: "about-3", slot: "center", alt: "Stad on a rocky mountain ridge giving two thumbs up, green hills behind" },
] as const;

export default function About() {
  return (
    <section id="about" className="about tone-sand slant grain" aria-labelledby="about-title">
      <div className="wrap about__grid">
        <AboutPrints
          items={PRINTS.map((p) => {
            const m = siteMedia[p.key]!;
            return { src: m.src, w: m.w, h: m.h, blur: m.blur, alt: p.alt, slot: p.slot };
          })}
        />
        <div className="about__text">
          <p className="label" data-r="tag">About</p>
          <h2 className="display headline" id="about-title" data-r="chup">
            Hi, I'm <span className="swipe">Stad</span>.
          </h2>
          {bio.map((b, i) => (
            <p key={i} className="lede" data-r="chpop" style={{ ["--i" as string]: i, ["--d" as string]: "120ms" }}>
              {b}
            </p>
          ))}
          <dl className="facts">
            <div data-r="chpop"><dt className="label">Based in</dt><dd>{site.location}</dd></div>
            <div data-r="chpop" style={{ ["--i" as string]: 1 }}><dt className="label">Services</dt><dd>UI/UX design, web design, web development, branding</dd></div>
            <div data-r="chpop" style={{ ["--i" as string]: 2 }}><dt className="label">Availability</dt><dd>{availability.status}. {availability.note}.</dd></div>
          </dl>
          <a href="#contact" className="btn" data-r="stamp">Start a project <span aria-hidden="true">→</span></a>
        </div>
      </div>

    </section>
  );
}
