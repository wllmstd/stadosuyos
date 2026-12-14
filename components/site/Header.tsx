import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import CalmToggle from "./CalmToggle";

export default function Header() {
  return (
    <header className="header">
      <Link href="/" className="header__brand" aria-label={`${site.name}, home`}>
        <Image src="/media/site/logo.png" alt="" width={32} height={32} priority />
        <span className="label">{site.name}</span>
      </Link>
      <nav aria-label="Primary" className="header__nav">
        {site.nav.map((n) => (
          <Link key={n.href} href={n.href} className="label">
            {n.label}
          </Link>
        ))}
        <CalmToggle />
      </nav>
    </header>
  );
}
