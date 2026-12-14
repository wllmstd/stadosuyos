import type { Metadata, Viewport } from "next";
import "@fontsource/big-shoulders-display/latin-700";
import "@fontsource/big-shoulders-display/latin-900";
import "@fontsource-variable/inter";
import "@fontsource/dm-mono/latin-400";
import "@fontsource/dm-mono/latin-500";
import "./globals.css";
import Loader from "@/components/loader/Loader";
import RevealObserver from "@/components/motion/RevealObserver";
import Footer from "@/components/site/Footer";
import Header from "@/components/site/Header";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} · Freelance web developer and UI/UX designer`, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: `${site.name} portfolio`,
  authors: [{ name: site.name }],
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: `${site.name} portfolio`, title: `${site.name} · Freelance web developer and UI/UX designer`, description: site.description, url: "/" },
  twitter: { card: "summary_large_image", title: `${site.name} · Freelance web developer and UI/UX designer`, description: site.description },
};

export const viewport: Viewport = { themeColor: "#e7dfc6", width: "device-width", initialScale: 1 };

// Runs before first paint: marks the page as scripted, resolves Calm mode, and decides whether the loader plays.
const boot = `(function(){var d=document.documentElement;d.classList.add('js');try{var s=localStorage.getItem('stad:calm');var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;var q=/[?&]calm(=|&|$)/.test(location.search);var calm=s==='1'||(s===null&&rm)||q;d.dataset.calm=calm?'1':'0';if(!calm&&location.pathname==='/'&&!sessionStorage.getItem('stad:seen'))d.classList.add('loading')}catch(e){d.dataset.calm='0'}window.__revealGuard=setTimeout(function(){d.classList.remove('js','loading')},6000)})();`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  alternateName: site.legalName,
  jobTitle: site.role,
  email: `mailto:${site.email}`,
  url: site.url,
  address: { "@type": "PostalAddress", addressLocality: "Iloilo City", addressCountry: "PH" },
  sameAs: site.socials.map((s) => s.href),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        <a className="skip label" href="#main">Skip to content</a>
        <Loader />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <RevealObserver />
      </body>
    </html>
  );
}
