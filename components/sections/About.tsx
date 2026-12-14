import Image from "next/image";
import { siteMedia } from "@/lib/content";
import { availability, bio, site } from "@/lib/site";

// Left and right prints sit behind; the third print is the centre of the stack.
const PRINTS = [
  { key: "about-1", rot: -4, pos: "50% 50%", alt: "Stad in sunglasses and a patterned shirt, sitting under a beach umbrella" },
  { key: "about-2", rot: 4, pos: "50% 50%", alt: "Stad smiling in glasses and a cream track jacket, a close selfie indoors" },
  { key: "about-3", rot: -1, pos: "50% 50%", alt: "Stad on a rocky mountain ridge giving two thumbs up, green hills behind" },
] as const;

export default function About() {
  return (
    <section id="about" className="about tone-sand slant grain" aria-labelledby="about-title">
      <div className="wrap about__grid">
        <div className="prints" aria-label="Photos of Stad">
          {PRINTS.map((p, i) => {
            const m = siteMedia[p.key]!;
            return (
              <figure className="print" key={p.key} data-r="deal" style={{ ["--tilt" as string]: `${p.rot}deg`, ["--i" as string]: i, ["--k" as string]: i }}>
                <Image src={m.src} alt={p.alt} width={m.w} height={m.h} sizes="(max-width: 900px) 70vw, 340px" placeholder="blur" blurDataURL={m.blur} style={{ objectPosition: p.pos }} />
              </figure>
            );
          })}
        </div>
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
