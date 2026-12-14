import Image from "next/image";
import { siteMedia } from "@/lib/content";
import { bio, education, site } from "@/lib/site";

const PRINTS = [
  { key: "about-1", rot: -3.5, pos: "50% 78%", alt: "Stad standing in a park by a white lighthouse" },
  { key: "about-2", rot: 3, pos: "50% 40%", alt: "Stad in sunglasses, a selfie under a tall tree" },
  { key: "about-3", rot: -1.5, pos: "50% 70%", alt: "Stad sitting on a large rock under trees" },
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
            <div data-r="chpop" style={{ ["--i" as string]: 1 }}><dt className="label">Working across</dt><dd>UI/UX, web design, web development, graphics</dd></div>
            <div data-r="chpop" style={{ ["--i" as string]: 2 }}><dt className="label">Say hello</dt><dd><a href={`mailto:${site.email}`} className="ulink">{site.email}</a></dd></div>
          </dl>
          <a href="#contact" className="btn" data-r="stamp">Say hello <span aria-hidden="true">→</span></a>
        </div>
      </div>

      <div className="wrap log">
        <p className="label" data-r="tag">Studio log</p>
        <ol className="log__list">
          {education.map((e, i) => (
            <li key={e.n} className="log__item" data-r="chpop" style={{ ["--i" as string]: i }}>
              <span className="log__rule" data-r="rule" style={{ ["--i" as string]: i }} />
              <p className="log__n display" aria-hidden="true">{e.n}</p>
              <div>
                <p className="label">{e.level}</p>
                <h3 className="log__school">{e.school}</h3>
                {"detail" in e && <p className="log__detail">{e.detail}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
