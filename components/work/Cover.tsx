import Image from "next/image";
import type { Project } from "@/lib/content";

/** A project's thumbnail: three dealt phones for mobile work, a framed screen for the rest. */
export default function Cover({ project, sizes, priority = false }: { project: Project; sizes: string; priority?: boolean }) {
  if (project.demoCover) {
    const c = project.demoCover;
    return (
      <div className="cover cover--demo" style={{ ["--accent" as string]: project.accent }}>
        <Image src={c.src} alt={`${project.title} on desktop and phone`} fill sizes={sizes} placeholder={c.blur ? "blur" : "empty"} blurDataURL={c.blur} priority={priority} className="cover__img cover__img--demo" />
      </div>
    );
  }
  const imgs = project.coverImages.map((i) => project.images[i]).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const style = { ["--accent" as string]: project.accent };
  if (project.cover === "phones") {
    return (
      <div className="cover cover--phones" style={style}>
        {imgs.slice(0, 3).map((im, i) => (
          <div className="phone" key={im.src} style={{ ["--k" as string]: i }}>
            <Image src={im.src} alt={i === 0 ? `${project.title} app screens` : ""} width={im.w} height={im.h} sizes="(max-width: 700px) 30vw, 180px" placeholder={im.blur ? "blur" : "empty"} blurDataURL={im.blur} priority={priority && i === 0} />
          </div>
        ))}
      </div>
    );
  }
  const im = imgs[0] ?? project.images[0]!;
  return (
    <div className="cover cover--wide" style={style}>
      <div className="cover__frame">
        <i aria-hidden="true" />
        <i aria-hidden="true" />
        <i aria-hidden="true" />
      </div>
      <Image src={im.src} alt={`${project.title}: ${im.label}`} fill sizes={sizes} placeholder={im.blur ? "blur" : "empty"} blurDataURL={im.blur} priority={priority} className="cover__img" />
    </div>
  );
}
