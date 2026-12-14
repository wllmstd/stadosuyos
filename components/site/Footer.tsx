import Image from "next/image";
import { site } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="footer tone-ink slant slant--last grain grain--dark on-dark">
      <div className="wrap footer__inner">
        <div className="footer__sig" data-r="chup">
          <Image src="/media/site/mark.png" alt="" width={72} height={72} />
          <p className="display footer__name">{site.name}</p>
        </div>
        <ul className="footer__links">
          {site.socials.map((s, i) => (
            <li key={s.href} data-r="chpop" style={{ ["--i" as string]: i }}>
              <a className="label" href={s.href} target="_blank" rel="noopener noreferrer">
                {s.label} ↗
              </a>
            </li>
          ))}
          <li>
            <a className="label" href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </li>
        </ul>
        <p className="note footer__fine">
          © {new Date().getFullYear()} {site.name} · {site.location} · Painted by hand, built with Next.js
        </p>
      </div>
    </footer>
  );
}
