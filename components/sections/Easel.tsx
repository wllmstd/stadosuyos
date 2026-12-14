import Link from "next/link";
import { getProjects } from "@/lib/content";
import Cover from "@/components/work/Cover";
import { metaLine } from "@/components/work/Tile";
import EaselPin from "./EaselPin";

const TILTS = [-1.4, 1.1, -0.8, 1.5, -1.1, 0.9];

export default function Easel() {
  const all = getProjects();
  const picks = all.filter((p) => p.strip);
  return (
    <EaselPin total={picks.length}>
      {picks.map((p, i) => (
        <article
          className="card"
          key={p.slug}
          data-r="deal"
          style={{ ["--tilt" as string]: `${TILTS[i % TILTS.length]}deg`, ["--accent" as string]: p.accent, ["--away" as string]: "70px" }}
        >
          <p className="card__num display" aria-hidden="true">
            {String(i + 1).padStart(2, "0")}
          </p>
          <Link href={`/work/${p.slug}`} className="card__cover" tabIndex={-1} aria-hidden="true">
            <Cover project={p} sizes="(min-width: 900px) 620px, 92vw" priority={i === 0} />
          </Link>
          <div className="card__body">
            <p className="label card__meta">
              {metaLine(p)}
              {p.featured && <span className="tag card__flag">Featured</span>}
            </p>
            <h3 className="display card__title">{p.title}</h3>
            <p className="card__tag">{p.tagline}</p>
            <Link href={`/work/${p.slug}`} className="btn card__btn">
              Open case <span aria-hidden="true">→</span>
            </Link>
          </div>
        </article>
      ))}
      <a href="#work" className="card card--end" data-r="deal" style={{ ["--tilt" as string]: "0.8deg", ["--away" as string]: "70px" }}>
        <span className="display card__title">All {all.length} pieces</span>
        <span className="label">Keep scrolling <i aria-hidden="true">↓</i></span>
      </a>
    </EaselPin>
  );
}
