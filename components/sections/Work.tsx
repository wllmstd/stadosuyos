import { getProjects } from "@/lib/content";
import Tile from "@/components/work/Tile";
import WorkFilter from "./WorkFilter";

export default function Work() {
  const projects = getProjects();
  const counts: Record<string, number> = { all: projects.length };
  for (const p of projects) for (const n of p.niches) counts[n] = (counts[n] ?? 0) + 1;
  return (
    <section id="work" className="work tone-sand slant grain" aria-labelledby="work-title">
      <div className="wrap">
        <p className="label" data-r="tag">The wall</p>
        <h2 className="display headline" id="work-title" data-r="chup">
          All the <span className="swipe">pieces</span>
        </h2>
        <p className="lede" data-r="chpop" style={{ ["--d" as string]: "120ms" }}>
          {projects.length} projects across UI/UX, web design and web development. Every one opens into a case study.
        </p>
        <WorkFilter counts={counts}>
          {projects.map((p, i) => (
            <Tile key={p.slug} project={p} index={i} />
          ))}
        </WorkFilter>
      </div>
    </section>
  );
}
