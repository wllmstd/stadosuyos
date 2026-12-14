import { disciplines, workflow } from "@/lib/site";

const TOOLS = [
  { label: "Design", items: ["Figma", "Prototyping", "Wireframing", "Visual design"] },
  { label: "Front end", items: ["TypeScript", "Next.js", "HTML", "CSS", "Bootstrap", "JavaScript"] },
  { label: "Back end", items: ["Node.js", "PHP", "Python", "Dart and Flutter"] },
];

export default function Palette() {
  return (
    <section id="palette" className="palette tone-ink slant grain grain--dark on-dark" aria-labelledby="palette-title">
      <div className="wrap">
        <p className="label" data-r="tag">Services</p>
        <h2 className="display headline" id="palette-title" data-r="chup">
          Design and build, <span className="swipe" style={{ ["--swipe" as string]: "var(--cerulean)" }}>end to end</span>
        </h2>
        <ul className="wells">
          {disciplines.map((d, i) => (
            <li className="wellcard" key={d.key} data-r="deal" style={{ ["--i" as string]: i, ["--sw" as string]: d.swatch }}>
              <span className="wellcard__dot" aria-hidden="true" />
              <h3 className="display wellcard__name">{d.name}</h3>
              <p className="wellcard__line">{d.line}</p>
              <ul className="wellcard__tools">
                {d.tools.map((t) => (
                  <li key={t} className="label">
                    {t}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <p className="label proc__label" data-r="tag">How we'll work together</p>
        <ol className="proc">
          {workflow.map((p, i) => (
            <li key={p.n} className="proc__step" data-r="chpop" style={{ ["--i" as string]: i }}>
              <span className="proc__rule" data-r="rule" style={{ ["--i" as string]: i }} />
              <span className="proc__n display" aria-hidden="true">{p.n}</span>
              <h3 className="proc__t">{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ol>
        <dl className="toolrows">
          {TOOLS.map((t, i) => (
            <div key={t.label} className="toolrow" data-r="chpop" style={{ ["--i" as string]: i }}>
              <span className="toolrow__rule" data-r="rule" style={{ ["--i" as string]: i }} />
              <dt className="label">{t.label}</dt>
              <dd>{t.items.join(" · ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
