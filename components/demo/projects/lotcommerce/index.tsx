"use client";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/manrope";
import { ArrowRight, Bath, BedDouble, Check, ChevronRight, Heart, Mail, MapPin, Menu, Phone, Search, Ruler, ShieldCheck, Trees, X } from "lucide-react";
import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { cx, useToast } from "../../kit";
import type { DemoProps } from "../../types";
import { Land, Parcel, type Kind } from "./art";
import "./lotcommerce.css";

interface L { id: string; title: string; kind: Kind; cat: "Homes" | "Acreage" | "Farms" | "Commercial"; where: string; price: number; acres: number; beds?: number; baths?: number; status: "For sale" | "Pending" | "Sold"; sky: "day" | "dawn" | "dusk" | "mist"; blurb: string; feats: string[] }
const LIST: L[] = [
  { id: "l1", title: "6.4 acres on the Suwannee", kind: "river", cat: "Acreage", where: "Branford, FL", price: 140000, acres: 6.4, status: "For sale", sky: "dawn", blurb: "Canal access to the Gulf with a gentle slope to the water. Mature oaks, a cleared homesite and power already at the road.", feats: ["Canal access", "Power at road", "No HOA", "Cleared homesite"] },
  { id: "l2", title: "One acre under live oaks", kind: "wood", cat: "Acreage", where: "Ichetucknee area, FL", price: 99900, acres: 1, status: "For sale", sky: "mist", blurb: "A quiet residential lot minutes from the Ichetucknee River with a driveway cut and a perc test on file.", feats: ["Perc test on file", "Driveway cut", "Paved road"] },
  { id: "l3", title: "Brick home in Live Oak", kind: "home", cat: "Homes", where: "Live Oak, FL", price: 297000, acres: 0.8, beds: 3, baths: 2, status: "For sale", sky: "day", blurb: "Updated layout, a screened porch and a canopy of oaks. Fresh roof, new HVAC and a fenced backyard.", feats: ["New roof", "Screened porch", "Fenced yard", "2-car garage"] },
  { id: "l4", title: "Cattle and hay farm", kind: "farm", cat: "Farms", where: "Mayo, FL", price: 865000, acres: 84, status: "Pending", sky: "dusk", blurb: "Eighty-four fenced acres in improved pasture with two ponds, a barn and a well. Cross-fenced into six paddocks.", feats: ["Two ponds", "Barn and shop", "Cross-fenced", "Deep well"] },
  { id: "l5", title: "4.4 acres of wooded land", kind: "wood", cat: "Acreage", where: "Suwannee County, FL", price: 234900, acres: 4.4, status: "Sold", sky: "mist", blurb: "Cleared custom home site with a paved entrance and long river-valley views. Sold above asking.", feats: ["Paved entrance", "Cleared homesite"] },
  { id: "l6", title: "Main Street retail building", kind: "commercial", cat: "Commercial", where: "Live Oak, FL", price: 525000, acres: 0.4, status: "For sale", sky: "day", blurb: "4,200 sq ft with street frontage and rear parking. Currently leased on a triple-net basis.", feats: ["Triple-net lease", "Rear parking", "Corner lot"] },
  { id: "l7", title: "Riverfront cottage lot", kind: "river", cat: "Acreage", where: "Fort White, FL", price: 189000, acres: 2.1, status: "For sale", sky: "dusk", blurb: "A shaded lot with 140 feet of river frontage, ideal for a weekend cabin or a dock.", feats: ["140 ft frontage", "Dock permitted", "Septic approved"] },
  { id: "l8", title: "Farmhouse on twelve acres", kind: "home", cat: "Homes", where: "Lee, FL", price: 412000, acres: 12, beds: 4, baths: 3, status: "For sale", sky: "dawn", blurb: "A wraparound porch, a workshop and room for horses. The pasture is fenced and the pond is stocked.", feats: ["Workshop", "Stocked pond", "Fenced pasture"] },
  { id: "l9", title: "Row-crop acreage", kind: "farm", cat: "Farms", where: "Jasper, FL", price: 318000, acres: 40, status: "For sale", sky: "day", blurb: "Forty tillable acres of Norfolk loam with irrigation rights and two road frontages.", feats: ["Irrigation rights", "Two road frontages", "Soil report"] },
];
const CATS = ["All", "Homes", "Acreage", "Farms", "Commercial"] as const;
const usd = (n: number) => "$" + n.toLocaleString("en-US");
type Page = "home" | "list" | "detail" | "about" | "contact" | "login" | "saved";

export default function LotCommerce({ mode }: DemoProps) {
  const mobile = mode === "mobile";
  const [page, setPage] = useState<Page>("home");
  const [open, setOpen] = useState<string>("l1");
  const [menu, setMenu] = useState(false);
  const [fav, setFav] = useState<Set<string>>(new Set(["l3"]));
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const [q, setQ] = useState("");
  const [max, setMax] = useState(0);
  const [sort, setSort] = useState<"feat" | "lo" | "hi">("feat");
  const [toast, say] = useToast();
  const scroll = useRef<HTMLDivElement>(null);
  const go = (p: Page, id?: string) => { setPage(p); if (id) setOpen(id); setMenu(false); scroll.current?.scrollTo({ top: 0, behavior: "smooth" }); };
  const toggleFav = (id: string) => setFav((s) => { const n = new Set(s); if (n.has(id)) { n.delete(id); say("Removed from saved"); } else { n.add(id); say("Saved to your list"); } return n; });
  const rows = useMemo(() => LIST.filter((l) => (cat === "All" || l.cat === cat) && (!max || l.price <= max) && (l.title + l.where).toLowerCase().includes(q.toLowerCase())).sort((a, b) => (sort === "lo" ? a.price - b.price : sort === "hi" ? b.price - a.price : 0)), [cat, q, max, sort]);
  const cur = LIST.find((l) => l.id === open)!;
  const NAV: [Page, string][] = [["home", "Home"], ["list", "Listings"], ["about", "About"], ["contact", "Contact"]];

  const Card = ({ l }: { l: L }) => (
    <article className="lc-card">
      <button className="lc-card__img" onClick={() => go("detail", l.id)} aria-label={`Open ${l.title}`}>
        <Land seed={LIST.indexOf(l) + 3} kind={l.kind} sky={l.sky} />
        <span className={cx("lc-badge", l.status === "Sold" && "is-sold", l.status === "Pending" && "is-pend")}>{l.status}</span>
      </button>
      <button className={cx("lc-fav", fav.has(l.id) && "is-on")} onClick={() => toggleFav(l.id)} aria-pressed={fav.has(l.id)} aria-label={fav.has(l.id) ? "Remove from saved" : "Save listing"}><Heart size={16} /></button>
      <button className="lc-card__body" onClick={() => go("detail", l.id)}>
        <small><MapPin size={12} />{l.where}</small>
        <h3>{l.title}</h3>
        <p className="lc-price">{usd(l.price)}</p>
        <span className="lc-facts"><span><Ruler size={13} />{l.acres} ac</span>{l.beds && <span><BedDouble size={13} />{l.beds}</span>}{l.baths && <span><Bath size={13} />{l.baths}</span>}</span>
      </button>
    </article>
  );

  return (
    <div className="da lc" data-mode={mode}>
      <div className="lc-scroll d-scroll" ref={scroll}>
        <header className="lc-head">
          <button className="lc-logo" onClick={() => go("home")} aria-label="LotCommerce home"><Image loading="eager" src="/media/lotcommerce/logo.webp" alt="LotCommerce" width={360} height={49} unoptimized /></button>
          {!mobile && <nav aria-label="Primary">{NAV.map(([p, l]) => <button key={p} className={cx(page === p && "is-on")} onClick={() => go(p)}>{l}</button>)}</nav>}
          <div className="lc-head__r">
            <button className="lc-saved" onClick={() => go("saved")} aria-label={`Saved listings (${fav.size})`}><Heart size={16} />{!mobile && "Saved"}<b>{fav.size}</b></button>
            {!mobile && <a className="lc-call" href="tel:2025550142"><Phone size={14} />(202) 555-0142</a>}
            {mobile && <button className="lc-burger" onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}>{menu ? <X size={20} /> : <Menu size={20} />}</button>}
          </div>
        </header>
        {mobile && menu && <nav className="lc-menu">{[...NAV, ["login", "Sign in"] as [Page, string]].map(([p, l]) => <button key={p} onClick={() => go(p)}>{l}<ChevronRight size={16} /></button>)}</nav>}

        {page === "home" && (
          <>
            <section className="lc-hero">
              <Land seed={11} kind="river" sky="dawn" className="lc-hero__art" />
              <div className="lc-hero__veil" />
              <div className="lc-wrap lc-hero__in">
                <p className="lc-kicker">Suwannee Valley land and homes</p>
                <h1>Your land,<br /><em>your legacy.</em></h1>
                <p className="lc-lede">Waterfront tracts, working farms and custom home sites, handled by a local broker who has walked every one of them.</p>
                <form className="lc-search" onSubmit={(e) => { e.preventDefault(); go("list"); }}>
                  <label><span>Looking for</span><select value={cat} onChange={(e) => setCat(e.target.value as typeof cat)}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
                  <label><span>Location or keyword</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Branford, river, farm…" /></label>
                  <label><span>Max price</span><select value={max} onChange={(e) => setMax(Number(e.target.value))}><option value={0}>Any</option><option value={150000}>$150,000</option><option value={300000}>$300,000</option><option value={600000}>$600,000</option></select></label>
                  <button className="lc-btn lc-btn--gold" type="submit"><Search size={16} />Search</button>
                </form>
              </div>
            </section>
            <section className="lc-stats lc-wrap">{[["320+", "Properties sold"], ["18,400", "Acres brokered"], ["22 yrs", "In the valley"], ["4.9★", "Client rating"]].map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}</section>
            <section className="lc-sec lc-wrap">
              <div className="lc-sec__h"><div><p className="lc-kicker lc-kicker--dk">Featured</p><h2>Properties worth the drive</h2></div><button className="lc-link" onClick={() => go("list")}>All listings <ArrowRight size={15} /></button></div>
              <div className="lc-grid">{[LIST[0]!, LIST[2]!, LIST[3]!].map((l) => <Card key={l.id} l={l} />)}</div>
            </section>
            <section className="lc-steps"><div className="lc-wrap"><p className="lc-kicker">How it works</p><h2>From first look to closing day</h2>
              <ol>{[["Search", "Browse listings by type, price and county, and save the ones you like."], ["Visit", "Book a walk-through. We bring the survey, soil report and flood map."], ["Close", "A local title partner and one broker, with no surprises at the table."]].map(([t, d], i) => <li key={t}><span>{String(i + 1).padStart(2, "0")}</span><h3>{t}</h3><p>{d}</p></li>)}</ol></div></section>
            <section className="lc-sec lc-wrap lc-agent">
              <div className="lc-agent__art"><span>SA</span></div>
              <div><p className="lc-kicker lc-kicker--dk">Your broker</p><h2>Sample Agent</h2><p className="lc-mut">Licensed broker and owner. Born on the river, selling it for twenty-two years.</p><blockquote>“She knew which side of the road flooded in 2017. That one fact saved us a fortune.”<cite>Buyer, Branford</cite></blockquote><button className="lc-btn" onClick={() => go("contact")}>Talk to Sample <ArrowRight size={15} /></button></div>
            </section>
          </>
        )}

        {page === "list" && (
          <>
            <section className="lc-pagehead"><div className="lc-wrap"><p className="lc-kicker">Suwannee Valley portfolio</p><h1>Premium local listings</h1><p className="lc-lede">Active investments, legacy farms and custom home building lots along Florida’s historic river corridors.</p></div></section>
            <div className="lc-bar"><div className="lc-wrap lc-bar__in">
              <div className="lc-tabs" role="tablist">{CATS.map((c) => <button key={c} role="tab" aria-selected={cat === c} className={cx(cat === c && "is-on")} onClick={() => setCat(c)}>{c}</button>)}</div>
              <label className="lc-field"><Search size={14} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search properties" aria-label="Search properties" /></label>
              <label className="lc-field"><select value={max} onChange={(e) => setMax(Number(e.target.value))} aria-label="Max price"><option value={0}>Any price</option><option value={150000}>Under $150k</option><option value={300000}>Under $300k</option><option value={600000}>Under $600k</option></select></label>
              <label className="lc-field"><select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sort"><option value="feat">Featured first</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option></select></label>
            </div></div>
            <section className="lc-sec lc-wrap"><p className="lc-mut" style={{ marginBottom: 16 }}>{rows.length} {rows.length === 1 ? "property" : "properties"}</p><div className="lc-grid">{rows.map((l) => <Card key={l.id} l={l} />)}</div>{rows.length === 0 && <p className="lc-empty">Nothing matches yet. Try clearing a filter.</p>}</section>
          </>
        )}

        {page === "saved" && (
          <section className="lc-sec lc-wrap lc-top"><h1 className="lc-h1">Saved listings</h1>{fav.size === 0 ? <p className="lc-empty">No saved properties yet. Tap the heart on any listing.</p> : <div className="lc-grid">{LIST.filter((l) => fav.has(l.id)).map((l) => <Card key={l.id} l={l} />)}</div>}</section>
        )}

        {page === "detail" && <Detail l={cur} go={go} fav={fav.has(cur.id)} onFav={() => toggleFav(cur.id)} say={say} mobile={mobile} />}

        {page === "about" && (
          <section className="lc-sec lc-wrap lc-top lc-about"><div><p className="lc-kicker lc-kicker--dk">About</p><h1 className="lc-h1">Local knowledge, plainly given.</h1><p className="lc-lede lc-dk">LotCommerce is a small brokerage with a long memory. We know the creeks that flood, the wells that run sweet and the neighbours who might sell.</p><ul className="lc-checks">{["Every listing walked and photographed in person", "Survey, soil and flood data shared before an offer", "One broker from first call to closing"].map((t) => <li key={t}><Check size={16} />{t}</li>)}</ul></div><div className="lc-about__art"><Land seed={21} kind="acreage" sky="dusk" /></div></section>
        )}

        {page === "contact" && <ContactForm say={say} go={go} />}

        {page === "login" && (
          <section className="lc-login"><div className="lc-login__art"><Land seed={5} kind="wood" sky="dusk" /><div><p className="lc-kicker">Premium Florida properties</p><h2>Your land, your legacy.</h2></div></div>
            <form onSubmit={(e) => { e.preventDefault(); say("Signed in (demo)"); go("home"); }}><h2>Welcome back</h2><p className="lc-mut">Sign in to manage saved properties and contact your broker directly.</p>
              <label>Email<input type="email" defaultValue="user@example.com" /></label><label>Password<input type="password" defaultValue="password" /></label>
              <button className="lc-btn lc-btn--gold" type="submit">Sign in</button><div className="lc-or"><span>or continue with</span></div><div className="lc-oauth"><button type="button" onClick={() => say("Google sign-in is simulated")}>Google</button><button type="button" onClick={() => say("Apple sign-in is simulated")}>Apple</button></div></form></section>
        )}

        <footer className="lc-foot"><div className="lc-wrap lc-foot__in"><div><Image loading="eager" src="/media/lotcommerce/logo.webp" alt="LotCommerce" width={360} height={49} unoptimized /><p>Example Land Co. is a premier real estate firm based in Branford, Florida, specializing in land, acreage, waterfront, homes and commercial property in the Suwannee River Valley.</p></div>
          <div><h4>Contact</h4><p><Phone size={14} />(202) 555-0142</p><p><Mail size={14} />user@example.com</p><p><MapPin size={14} />100 Example Avenue, Demo City</p></div>
          <div><h4>Explore</h4>{NAV.map(([p, l]) => <button key={p} onClick={() => go(p)}>{l}</button>)}<button onClick={() => go("login")}>Sign in</button></div></div>
          <p className="lc-fine">© 2026 Example Land Co. Licensed real estate broker. Prototype with sample data.</p></footer>
      </div>
      {toast}
    </div>
  );
}

function Detail({ l, go, fav, onFav, say, mobile }: { l: L; go: (p: Page, id?: string) => void; fav: boolean; onFav: () => void; say: (m: string) => void; mobile: boolean }) {
  const [view, setView] = useState(0);
  const [down, setDown] = useState(20);
  const [rate, setRate] = useState(6.8);
  const [sent, setSent] = useState<string | null>(null);
  const loan = l.price * (1 - down / 100);
  const m = rate / 1200;
  const pay = (loan * m) / (1 - Math.pow(1 + m, -360));
  const skies: ("day" | "dawn" | "dusk" | "mist")[] = [l.sky, "day", "dusk"];
  return (
    <section className="lc-sec lc-wrap lc-top lc-detail">
      <button className="lc-link" onClick={() => go("list")}>← All listings</button>
      <div className="lc-detail__grid">
        <div>
          <div className="lc-gal"><Land seed={LIST.indexOf(l) + 3 + view} kind={l.kind} sky={skies[view]!} /><span className={cx("lc-badge", l.status === "Sold" && "is-sold", l.status === "Pending" && "is-pend")}>{l.status}</span></div>
          <div className="lc-thumbs">{[0, 1, 2].map((i) => <button key={i} className={cx(view === i && "is-on")} onClick={() => setView(i)} aria-label={`Photo ${i + 1}`}><Land seed={LIST.indexOf(l) + 3 + i} kind={l.kind} sky={skies[i]!} /></button>)}</div>
          <p className="lc-kicker lc-kicker--dk" style={{ marginTop: 26 }}><MapPin size={13} /> {l.where}</p>
          <h1 className="lc-h1">{l.title}</h1>
          <p className="lc-lede lc-dk">{l.blurb}</p>
          <ul className="lc-checks lc-checks--2">{l.feats.map((f) => <li key={f}><Check size={16} />{f}</li>)}</ul>
          <h3 className="lc-h3">Boundary and frontage</h3>
          <div className="lc-parcel"><Parcel seed={LIST.indexOf(l) + 4} /></div>
        </div>
        <aside className="lc-aside">
          <div className="lc-panel">
            <p className="lc-price lc-price--xl">{usd(l.price)}</p>
            <div className="lc-facts lc-facts--big"><span><Ruler size={15} />{l.acres} acres</span>{l.beds && <span><BedDouble size={15} />{l.beds} bd</span>}{l.baths && <span><Bath size={15} />{l.baths} ba</span>}<span><Trees size={15} />{l.cat}</span></div>
            {sent ? (
              <div className="lc-ok"><ShieldCheck size={22} /><b>Thanks, {sent}.</b><p>A broker will call within one business day to set up a walk-through.</p></div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); const n = String(new FormData(e.currentTarget).get("n") || "friend").split(" ")[0]!; setSent(n); }}>
                <label>Name<input name="n" placeholder="Your name" required /></label><label>Email<input type="email" placeholder="you@example.com" required /></label><label>Message<textarea rows={3} defaultValue={`I'd like to see ${l.title}.`} /></label>
                <button className="lc-btn lc-btn--gold" type="submit">Request a tour</button>
              </form>
            )}
            <button className={cx("lc-btn lc-btn--ghost", fav && "is-on")} onClick={onFav}><Heart size={15} />{fav ? "Saved" : "Save listing"}</button>
          </div>
          <div className="lc-panel">
            <h3 className="lc-h3" style={{ marginTop: 0 }}>Monthly estimate</h3>
            <p className="lc-price lc-price--xl">{usd(Math.round(pay))}<small>/mo</small></p>
            <label className="lc-range">Down payment <b>{down}%</b><input type="range" min={5} max={50} value={down} onChange={(e) => setDown(+e.target.value)} /></label>
            <label className="lc-range">Interest rate <b>{rate.toFixed(1)}%</b><input type="range" min={4} max={9} step={0.1} value={rate} onChange={(e) => setRate(+e.target.value)} /></label>
            <p className="lc-fine lc-fine--dk">30-year fixed on {usd(Math.round(loan))}. Estimate only, before taxes and insurance.{mobile ? "" : ""}</p>
          </div>
        </aside>
      </div>
    </section>
  );
}

function ContactForm({ say, go }: { say: (m: string) => void; go: (p: Page) => void }) {
  const [done, setDone] = useState(false);
  return (
    <section className="lc-sec lc-wrap lc-top lc-contact"><div><p className="lc-kicker lc-kicker--dk">Contact</p><h1 className="lc-h1">Let’s walk the land.</h1><p className="lc-lede lc-dk">Tell us what you’re hoping to find. We answer every message personally.</p>
      <p className="lc-line"><Phone size={15} />(202) 555-0142</p><p className="lc-line"><Mail size={15} />user@example.com</p><p className="lc-line"><MapPin size={15} />100 Example Avenue, Demo City</p></div>
      <div className="lc-panel">{done ? <div className="lc-ok"><ShieldCheck size={22} /><b>Message received.</b><p>We’ll be in touch within one business day.</p><button className="lc-btn" onClick={() => go("list")}>Browse listings</button></div> : (
        <form onSubmit={(e) => { e.preventDefault(); setDone(true); say("Message sent (demo)"); }}><label>Name<input required placeholder="Your name" /></label><label>Email<input type="email" required placeholder="you@example.com" /></label><label>I’m interested in<select><option>Acreage</option><option>Homes</option><option>Farms</option><option>Selling my land</option></select></label><label>Message<textarea rows={4} placeholder="Tell us about the land you have in mind" /></label><button className="lc-btn lc-btn--gold" type="submit">Send message</button></form>)}</div>
    </section>
  );
}
