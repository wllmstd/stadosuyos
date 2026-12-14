import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Chars from "@/components/motion/Chars";
import Cover from "@/components/work/Cover";
import DemoShell from "@/components/demo/DemoShell";
import Gallery from "@/components/work/Gallery";
import { hasDemo } from "@/lib/demos";
import { getNeighbours, getProject, getProjects } from "@/lib/content";
import { niches, site } from "@/lib/site";

export function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  const description = `${p.tagline} ${p.overview[0] ?? ""}`.trim().slice(0, 200);
  const cover = p.demoCover ?? p.images[p.coverImages[0] ?? 0];
  return {
    title: p.title,
    description,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { title: `${p.title} · ${site.name}`, description, type: "article", url: `/work/${p.slug}`, images: cover ? [{ url: cover.src, width: cover.w, height: Math.min(cover.h, 1200) }] : undefined },
    twitter: { card: "summary_large_image", title: `${p.title} · ${site.name}`, description },
  };
}

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const all = getProjects();
  const { next } = getNeighbours(p.slug);
  const niche = p.niches.map((k) => niches.find((n) => n.key === k)?.label ?? k).join(", ");
  const meta: [string, string | undefined][] = [
    ["Year", p.year ? String(p.year) : undefined],
    ["Role", p.role],
    ["Team", p.team],
    ["Status", p.status],
    ["Discipline", niche],
    ["Built with", p.stack.join(", ")],
  ];

  return (
    <article className="case">
      <div className="case__intro tone-sand grain">
      <header className="case__hero">
        <div className="wrap case__top">
          <div className="case__titles">
            <Link href="/#work" className="label case__back" data-r="tag">← All work</Link>
            <p className="label" data-r="tag" style={{ ["--d" as string]: "60ms" }}>
              {String(p.order).padStart(2, "0")} / {String(all.length).padStart(2, "0")} · {p.kind}
            </p>
            <h1 className="display case__title">
              <Chars text={p.title} delay={80} />
            </h1>
            <p className="case__tagline" data-r="chpop" style={{ ["--d" as string]: "320ms" }}>{p.tagline}</p>
            <div className="case__links" data-r="chpop" style={{ ["--d" as string]: "420ms" }}>
              {p.links.live && (
                <a className="btn" href={p.links.live} target="_blank" rel="noopener noreferrer">Visit live site <span aria-hidden="true">↗</span></a>
              )}
              {p.links.figma && (
                <a className="btn btn--blue" href={p.links.figma} target="_blank" rel="noopener noreferrer">Open in Figma <span aria-hidden="true">↗</span></a>
              )}
              {p.apk && (
                <a className="btn" href={`mailto:${site.email}?subject=${encodeURIComponent(`${p.title} APK`)}`}>Ask for the APK <span aria-hidden="true">→</span></a>
              )}
            </div>
          </div>
          {p.logo && (
            <div className={`plate plate--${p.plate}`} data-r="stamp" style={{ ["--d" as string]: "300ms" }}>
              <Image src={p.logo.src} alt={`${p.title} logo`} width={p.logo.w} height={p.logo.h} sizes="280px" />
            </div>
          )}
        </div>
        <dl className="wrap meta">
          {meta
            .filter(([, v]) => v)
            .map(([k, v], i) => (
              <div key={k} data-r="chpop" style={{ ["--i" as string]: i, ["--d" as string]: "300ms" }}>
                <span className="meta__rule" data-r="rule" style={{ ["--i" as string]: i }} />
                <dt className="label">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
        </dl>
      </header>

      <div className="case__cover">
        <div className="wrap">
          {hasDemo(p.slug) ? (
            <div data-r="deal" className="case__demo" style={{ ["--accent" as string]: p.accent }}>
              <p className="label case__demolabel">Try it · {p.title} prototype</p>
              <DemoShell slug={p.slug} title={p.title} />
            </div>
          ) : (
            <div className="case__coverbox" data-r="deal" style={{ ["--accent" as string]: p.accent }}>
              <Cover project={p} sizes="(max-width: 1100px) 92vw, 1100px" priority />
            </div>
          )}
        </div>
      </div>
      </div>

      <section className="story tone-ink slant grain grain--dark on-dark" aria-labelledby="overview-title">
        <div className="wrap story__grid">
          <div>
            <p className="label" data-r="tag">Overview</p>
            <h2 className="sr-only" id="overview-title">Overview</h2>
            {p.overview.map((t, i) => (
              <p className="story__lead" key={i} data-r="chpop" style={{ ["--i" as string]: i }}>{t}</p>
            ))}
          </div>
          {p.features.length > 0 && (
            <div>
              <p className="label" data-r="tag">Key features</p>
              <ol className="feats">
                {p.features.map((f, i) => (
                  <li className="feat" key={f.title + i} data-r="chpop" style={{ ["--i" as string]: i }}>
                    <span className="feat__rule" data-r="rule" style={{ ["--i" as string]: i }} />
                    <span className="feat__n display" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      {f.title && <h3 className="feat__title">{f.title}</h3>}
                      <p>{f.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </section>

      <section className="duo tone-blue slant grain grain--dark on-dark" aria-label="Challenge and outcome">
        <div className="wrap duo__grid">
          <div className="duo__card" data-r="deal" style={{ ["--tilt" as string]: "-0.8deg" }}>
            <p className="label">Challenge and solution</p>
            {p.challenge.map((t, i) => <p key={i}>{t}</p>)}
          </div>
          <div className="duo__card duo__card--alt" data-r="deal" style={{ ["--tilt" as string]: "0.8deg", ["--i" as string]: 1 }}>
            <p className="label">Outcome</p>
            {p.outcome.map((t, i) => <p key={i}>{t}</p>)}
          </div>
        </div>
      </section>

      <div className="tone-sand slant grain gallery-wrap">
        {hasDemo(p.slug) ? (
          <div className="wrap">
            <details className="orig">
              <summary className="orig__sum">
                <span className="label">Original design files</span>
                <span className="orig__t">{p.images.length} Figma {p.images.length === 1 ? "screen" : "screens"} this prototype was rebuilt from</span>
                <span className="orig__chev" aria-hidden="true">+</span>
              </summary>
              <Gallery project={p} />
            </details>
          </div>
        ) : (
          <Gallery project={p} />
        )}
      </div>

      <section className="hire tone-blue grain grain--dark on-dark" aria-label="Work with me">
        <div className="wrap hire__in">
          <div>
            <p className="label" data-r="tag">Work with me</p>
            <h2 className="display headline" data-r="chup">Need something like this?</h2>
            <p className="lede" data-r="chpop">I design and build websites, web apps and product interfaces for small businesses and startups. Tell me what you are making and I will reply within one business day.</p>
          </div>
          <div className="hire__cta" data-r="stamp">
            <Link href="/#contact" className="btn btn--sand">Start a project <span aria-hidden="true">→</span></Link>
            <a className="label ulink" href={`mailto:${site.email}?subject=${encodeURIComponent(`Project enquiry, saw ${p.title}`)}`}>{site.email}</a>
          </div>
        </div>
      </section>

      <nav className="nextcase tone-ink slant slant--last grain grain--dark on-dark" aria-label="Next project">
        <div className="wrap nextcase__inner">
          <p className="label" data-r="tag">Next piece</p>
          <Link href={`/work/${next.slug}`} className="nextcase__link" data-r="deal">
            <span className="display nextcase__title">{next.title}</span>
            <span className="nextcase__tag">{next.tagline}</span>
            <span className="btn btn--sand">Open case <span aria-hidden="true">→</span></span>
          </Link>
          <Link href="/#work" className="label ulink">Back to all work</Link>
        </div>
      </nav>
    </article>
  );
}
