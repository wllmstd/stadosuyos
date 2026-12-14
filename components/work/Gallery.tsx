import Image from "next/image";
import type { MediaImage, Project } from "@/lib/content";

type Group = { kind: "phone" | "wide" | "tall"; items: MediaImage[] };

function group(images: MediaImage[]): Group[] {
  const out: Group[] = [];
  for (const im of images) {
    // wide and tall screens share a lane, phones get their own
    const lane = im.kind === "phone" ? "phone" : im.kind;
    const last = out[out.length - 1];
    if (last && (last.kind === lane || (last.kind !== "phone" && lane !== "phone" && last.kind === "wide" && lane === "wide"))) last.items.push(im);
    else out.push({ kind: lane, items: [im] });
  }
  return out;
}

export default function Gallery({ project }: { project: Project }) {
  const groups = group(project.images);
  const mixed = new Set(project.images.map((i) => (i.kind === "phone" ? "phone" : "web"))).size > 1;
  let n = 0;
  return (
    <section className="gallery" aria-labelledby="screens-title">
      <div className="wrap">
        <p className="label" data-r="tag">The screens</p>
        <h2 className="display headline" id="screens-title" data-r="chup">
          {project.images.length} {project.images.length === 1 ? "screen" : "screens"}
        </h2>
        {groups.map((g, gi) => (
          <div className={`gal gal--${g.kind}`} key={gi}>
            {mixed && g.kind !== "tall" && (gi === 0 || groups[gi - 1]!.kind === "tall" || (groups[gi - 1]!.kind === "phone") !== (g.kind === "phone")) && (
              <p className="label gal__label" data-r="tag">{g.kind === "phone" ? "Mobile" : "Web"}</p>
            )}
            <div className="gal__grid">
              {g.items.map((im) => {
                const i = n++;
                if (g.kind === "tall") {
                  return (
                    <figure className="shot shot--tall" key={im.src} data-r="deal" style={{ ["--i" as string]: i % 2 }}>
                      <div className="shot__scroll" tabIndex={0} role="region" aria-label={`${project.title}: ${im.label}. Scrollable full-length page.`}>
                        <Image src={im.src} alt={`${project.title}: ${im.label}`} width={im.w} height={im.h} sizes="(max-width: 900px) 92vw, 620px" placeholder={im.blur ? "blur" : "empty"} blurDataURL={im.blur} />
                      </div>
                      <figcaption className="label">{im.label} <span>Scroll the page ↕</span></figcaption>
                    </figure>
                  );
                }
                return (
                  <figure className={`shot shot--${g.kind}`} key={im.src} data-r="deal" style={{ ["--i" as string]: i % 3 }}>
                    <div className="shot__frame">
                      <Image src={im.src} alt={`${project.title}: ${im.label}`} width={im.w} height={im.h} sizes={g.kind === "phone" ? "(max-width: 700px) 45vw, 240px" : "(max-width: 900px) 92vw, 620px"} placeholder={im.blur ? "blur" : "empty"} blurDataURL={im.blur} />
                    </div>
                    <figcaption className="label">{im.label}</figcaption>
                  </figure>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
