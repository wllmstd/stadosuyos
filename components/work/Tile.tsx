import Link from "next/link";
import type { Project } from "@/lib/content";
import Cover from "./Cover";

export function metaLine(p: Project) {
  return [p.kind, p.year ?? p.status].filter(Boolean).join(" · ");
}

export default function Tile({ project, index }: { project: Project; index: number }) {
  return (
    <li className="tile" data-niches={project.niches.join(" ")} data-r="deal" style={{ ["--i" as string]: index % 3, ["--accent" as string]: project.accent }}>
      <Link href={`/work/${project.slug}`} className="tile__link">
        <Cover project={project} sizes="(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 30vw" />
        <div className="tile__body">
          <p className="tile__num display" aria-hidden="true">
            {String(project.order).padStart(2, "0")}
          </p>
          <div>
            <h3 className="tile__title">{project.title}</h3>
            <p className="label tile__meta">{metaLine(project)}</p>
            <p className="tile__tag">{project.tagline}</p>
          </div>
          <span className="tile__go label" aria-hidden="true">
            Open <i>→</i>
          </span>
        </div>
      </Link>
    </li>
  );
}
