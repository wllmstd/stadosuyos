"use client";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/fraunces";
import { ArrowRight, Check, ChevronRight, Church, Clock, Heart, MapPin, Menu, Package, Search, ShieldCheck, Sparkles, Truck, Users, Utensils, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cx, rng, useToast } from "../../kit";
import type { DemoProps } from "../../types";
import "./open-pantry.css";

type Page = "home" | "about" | "find" | "join";
const NAV: [Page, string][] = [["home", "Home"], ["about", "Our story"], ["find", "Find a pantry"], ["join", "Get involved"]];
interface P { id: string; name: string; hub: string; where: string; open: string; days: string[]; x: number; y: number; stock: Record<string, number> }
const PANTRIES: P[] = [
  { id: "p1", name: "Barangay Hall Cart", hub: "St. Joseph Parish", where: "Mabini Street", open: "6 am to 6 pm", days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], x: 38, y: 34, stock: { Rice: 72, Vegetables: 55, "Canned goods": 40, Eggs: 18 } },
  { id: "p2", name: "Riverside Chapel Pantry", hub: "Riverside Chapel", where: "Rizal Avenue", open: "8 am to 5 pm", days: ["Mon", "Wed", "Fri", "Sat"], x: 62, y: 28, stock: { Rice: 30, Vegetables: 80, "Canned goods": 66, Eggs: 44 } },
  { id: "p3", name: "Market Corner Pantry", hub: "Central Market Coop", where: "Public Market gate 2", open: "5 am to 9 pm", days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], x: 48, y: 58, stock: { Rice: 90, Vegetables: 25, "Canned goods": 15, Eggs: 60 } },
  { id: "p4", name: "School Gate Pantry", hub: "Holy Family Church", where: "Bonifacio Road", open: "7 am to 3 pm", days: ["Mon", "Tue", "Wed", "Thu", "Fri"], x: 24, y: 64, stock: { Rice: 12, Vegetables: 48, "Canned goods": 70, Eggs: 8 } },
  { id: "p5", name: "Seaside Community Pantry", hub: "Our Lady of Peace", where: "Coastal Road", open: "9 am to 7 pm", days: ["Tue", "Thu", "Sat", "Sun"], x: 76, y: 66, stock: { Rice: 55, Vegetables: 62, "Canned goods": 52, Eggs: 35 } },
];
const RULES = [["Take what you need", "Leave some for the next neighbour."], ["Give what you can", "Fresh, labelled and within date."], ["Keep it clean", "Tidy the shelves and wipe the table."], ["Wait your turn", "One household at a time, with respect."], ["Mind the food", "No expired, open or unlabelled items."], ["Say thank you", "Kindness is the real currency."]];
const TIMELINE = [["2021", "One cart on one street", "A single wooden cart with rice, canned fish and a sign: Give what you can, take what you need."], ["2022", "Churches open their doors", "Parishes become hubs, storing and sorting donations for dozens of nearby carts."], ["2023", "A central warehouse", "Bulk buying and a shared warehouse cut waste and keep shelves full."], ["Today", "A network of neighbours", "More than 50 pantries, run by volunteers and fed by a community that refuses to look away."]];

function Cart({ className }: { className?: string }) {
  const r = rng(7);
  return (
    <svg className={className} viewBox="0 0 520 440" aria-hidden="true">
      <ellipse cx="260" cy="410" rx="200" ry="14" fill="#2b103822" />
      <rect x="80" y="70" width="360" height="30" rx="10" fill="#e040c8" /><path d="M96 100 L96 360 M424 100 L424 360" stroke="#7a2a6e" strokeWidth="14" strokeLinecap="round" />
      {[0, 1, 2].map((row) => <g key={row}><rect x="92" y={140 + row * 80} width="336" height="10" rx="4" fill="#a8705a" />{Array.from({ length: 6 }, (_, i) => { const c = ["#ffb627", "#2e9e6b", "#e040c8", "#ff7a59", "#fff0d6", "#5b6bd6"][(i + row * 2) % 6]!; const h = 34 + r() * 22; return <rect key={i} x={106 + i * 53} y={140 + row * 80 - h} width="40" height={h} rx="8" fill={c} />; })}</g>)}
      <rect x="80" y="344" width="360" height="22" rx="8" fill="#a8705a" />
      {[130, 390].map((x) => <g key={x} transform={`translate(${x} 380)`}><circle r="30" fill="#2b1038" /><circle r="14" fill="#ffb627" /></g>)}
      <path d="M200 60 L260 20 L320 60 Z" fill="#ffb627" /><text x="260" y="92" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff6ec" fontFamily="sans-serif">TAKE · GIVE</text>
      {[[60, 40, "#ffb627"], [470, 90, "#e040c8"], [490, 300, "#2e9e6b"], [36, 270, "#ff7a59"]].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r={10 + i * 3} fill={c as string} opacity=".85" />)}
    </svg>
  );
}
function Moment({ seed, hue }: { seed: number; hue: string }) {
  const r = rng(seed);
  return (
    <svg viewBox="0 0 300 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="240" fill={hue} />
      {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={20 + r() * 260} cy={20 + r() * 200} r={20 + r() * 50} fill={["#ffb627", "#e040c8", "#2e9e6b", "#fff0d6", "#ff7a59"][i % 5]!} opacity={0.5 + r() * 0.4} />)}
      <rect x="60" y="150" width="180" height="70" rx="10" fill="#2b1038" opacity=".85" />{[0, 1, 2, 3].map((i) => <circle key={i} cx={92 + i * 40} cy="140" r="22" fill={["#ffb627", "#2e9e6b", "#e040c8", "#fff0d6"][i]!} />)}</svg>
  );
}

function useCount(to: number, on: boolean) {
  const [n, set] = useState(0);
  useEffect(() => {
    if (!on) return;
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => { const k = Math.min(1, (t - t0) / 1400); set(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, on]);
  return n;
}
function Stat({ n, suffix, label }: { n: number; suffix: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return; const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) setOn(true); }, { threshold: 0.4 }); io.observe(el); return () => io.disconnect(); }, []);
  const v = useCount(n, on);
  return <div ref={ref}><b>{v.toLocaleString()}{suffix}</b><span>{label}</span></div>;
}

export default function OpenPantry({ mode }: DemoProps) {
  const mobile = mode === "mobile";
  const [page, setPage] = useState<Page>("home");
  const [menu, setMenu] = useState(false);
  const [step, setStep] = useState(0);
  const [pantries, setPantries] = useState(PANTRIES);
  const [sel, setSel] = useState("p1");
  const [day, setDay] = useState("Any");
  const [toast, say] = useToast();
  const scroll = useRef<HTMLDivElement>(null);
  const go = (p: Page) => { setPage(p); setMenu(false); scroll.current?.scrollTo({ top: 0, behavior: "smooth" }); };
  const cur = pantries.find((p) => p.id === sel)!;
  const shown = pantries.filter((p) => day === "Any" || p.days.includes(day));
  const give = (item: string) => { setPantries((l) => l.map((p) => (p.id === sel ? { ...p, stock: { ...p.stock, [item]: Math.min(100, p.stock[item]! + 12) } } : p))); say(`Thank you! You’ll drop off ${item.toLowerCase()} at ${cur.name}`); };
  const HOW = [[Package, "Central warehouse", "Bulk food is bought, donated and sorted in one place so nothing is wasted."], [Truck, "Weekly distribution", "Volunteer drivers restock every pantry on a fixed, published route."], [Church, "Church hubs", "Parishes store, label and coordinate the pantries in their neighbourhood."], [Users, "Community access", "Anyone can take what they need. No forms, no questions, no queue of shame."]] as const;

  return (
    <div className="da op" data-mode={mode}>
      <div className="op-scroll d-scroll" ref={scroll}>
        <header className="op-head">
          <button onClick={() => go("home")} aria-label="Open Pantry home"><Image loading="eager" src="/media/open-pantry/logo.webp" alt="Open Pantry" width={294} height={178} unoptimized /></button>
          {!mobile && <nav aria-label="Primary">{NAV.map(([p, l]) => <button key={p} className={cx(page === p && "is-on")} onClick={() => go(p)}>{l}</button>)}</nav>}
          <button className="op-btn op-btn--mag op-head__cta" onClick={() => go("join")}>Be part of it</button>
          {mobile && <button className="op-burger" onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}>{menu ? <X size={20} /> : <Menu size={20} />}</button>}
        </header>
        {mobile && menu && <nav className="op-menu">{NAV.map(([p, l]) => <button key={p} onClick={() => go(p)}>{l}<ChevronRight size={18} /></button>)}</nav>}

        {page === "home" && (<>
          <section className="op-hero"><div className="op-wrap op-hero__in"><div><p className="op-kick"><Sparkles size={14} />A community pantry movement</p><h1>No one should worry about their <em>next meal.</em></h1><p className="op-lede">It began with one cart on one street. Today neighbours, churches and volunteers keep over fifty pantries open, free and full.</p><div className="op-cta"><button className="op-btn op-btn--mag" onClick={() => go("find")}><MapPin size={16} />Find a pantry</button><button className="op-btn op-btn--line" onClick={() => go("join")}>Donate or volunteer</button></div></div><Cart className="op-cart" /></div></section>
          <section className="op-stats op-wrap"><Stat n={50} suffix="+" label="Community pantries" /><Stat n={10} suffix="K+" label="Meals shared weekly" /><Stat n={200} suffix="+" label="Active volunteers" /><Stat n={30} suffix="+" label="Church partners" /></section>
          <section className="op-sec op-wrap"><p className="op-kick op-kick--dk">How it works</p><h2>From warehouse to neighbourhood</h2>
            <div className="op-how"><ol>{HOW.map(([I, t], i) => <li key={t}><button className={cx(step === i && "is-on")} onClick={() => setStep(i)}><span><I size={20} /></span><b>{t}</b><small>0{i + 1}</small></button></li>)}</ol><div className="op-how__card" key={step}><i>0{step + 1}</i><h3>{HOW[step]![1]}</h3><p>{HOW[step]![2]}</p><button className="op-link" onClick={() => setStep((step + 1) % 4)}>Next step <ArrowRight size={15} /></button></div></div></section>
          <section className="op-sec op-wrap"><p className="op-kick op-kick--dk">Keeping it fair and safe</p><h2>Six simple rules, kindly kept</h2><div className="op-rules">{RULES.map(([t, d], i) => <article key={t}><span>{i + 1}</span><h3>{t}</h3><p>{d}</p></article>)}</div></section>
          <section className="op-sec op-wrap"><p className="op-kick op-kick--dk">Moments of hope</p><h2>The movement, in snapshots</h2><div className="op-gal">{[[3, "#ffe3a8"], [8, "#f9c5ee"], [14, "#bde8d2"], [21, "#ffd3c2"], [30, "#d9d4ff"]].map(([s, c], i) => <figure key={i} className={cx(i === 0 && "is-big")}><Moment seed={s as number} hue={c as string} /><figcaption>{["Saturday restock", "Neighbours sorting rice", "Fresh from the farm", "Cart number fifty", "Thank-you notes"][i]}</figcaption></figure>)}</div></section>
          <section className="op-band"><div className="op-wrap op-band__in"><div><h2>Be part of the movement.</h2><p>An hour, a bag of rice or a seat on the truck. All of it matters.</p></div><button className="op-btn op-btn--cream" onClick={() => go("join")}>Get involved<ArrowRight size={16} /></button></div></section>
        </>)}

        {page === "about" && (<>
          <section className="op-ph"><div className="op-wrap"><p className="op-kick">Our story</p><h1>Born from compassion.</h1><p className="op-lede">A faith-rooted, neighbour-run movement with one belief: nobody should go hungry while the rest of us have enough.</p></div></section>
          <section className="op-sec op-wrap"><ol className="op-time">{TIMELINE.map(([y, t, d]) => <li key={y}><b>{y}</b><div><h3>{t}</h3><p>{d}</p></div></li>)}</ol></section>
          <section className="op-sec op-wrap op-church"><div><Church size={32} /><h2>The role of the church</h2><p>Parishes lend their halls, their volunteers and their trust. A pantry on church grounds is a pantry people feel safe to visit.</p></div></section>
        </>)}

        {page === "find" && (
          <section className="op-sec op-wrap op-top"><p className="op-kick op-kick--dk">Find a pantry</p><h1 className="op-h1">Food, closer than you think.</h1>
            <div className="op-days">{["Any", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <button key={d} className={cx(day === d && "is-on")} onClick={() => setDay(d)}>{d}</button>)}</div>
            <div className="op-find"><div className="op-map" role="group" aria-label="Pantry map"><svg viewBox="0 0 100 80" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="80" fill="#fdeedd" /><path d="M0 52 C20 44 30 60 52 50 S88 40 100 46 L100 80 L0 80 Z" fill="#cdeaf3" /><path d="M0 22 H100 M0 46 H60 M32 0 V80 M70 0 V60" stroke="#fff" strokeWidth="2.4" />{[[12, 8, 10, 8], [44, 10, 14, 9], [74, 8, 16, 10], [8, 30, 14, 8], [40, 34, 20, 8], [76, 28, 14, 8]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx="1.5" fill="#f5d9bd" />)}</svg>
              {pantries.map((p) => { const off = day !== "Any" && !p.days.includes(day); return <button key={p.id} className={cx("op-pin", sel === p.id && "is-on", off && "is-off")} style={{ left: `${p.x}%`, top: `${p.y}%` }} onClick={() => setSel(p.id)} aria-label={p.name}><MapPin size={mobile ? 26 : 30} /></button>; })}</div>
              <div className="op-detail"><div className="op-list">{shown.map((p) => <button key={p.id} className={cx(sel === p.id && "is-on")} onClick={() => setSel(p.id)}><b>{p.name}</b><small>{p.where}</small></button>)}{shown.length === 0 && <p className="op-mut">No pantry is open that day.</p>}</div>
                <article className="op-pcard"><h3>{cur.name}</h3><p className="op-mut"><Church size={14} />{cur.hub}</p><p className="op-mut"><Clock size={14} />{cur.open} · {cur.days.length === 7 ? "Every day" : cur.days.join(", ")}</p>
                  <div className="op-stock">{Object.entries(cur.stock).map(([k, v]) => <div key={k}><span>{k}</span><div className="op-bar"><i className={cx(v < 25 && "is-low")} style={{ width: `${v}%` }} /></div><button onClick={() => give(k)}>{v < 25 ? "Needed" : "Drop off"}</button></div>)}</div></article></div></div></section>
        )}

        {page === "join" && <Join say={say} />}

        <footer className="op-foot"><div className="op-wrap op-foot__in"><div><Image loading="eager" src="/media/open-pantry/logo.webp" alt="Open Pantry" width={294} height={178} unoptimized /><p>A prototype website for a community pantry network. All names, places and numbers are sample content.</p></div><div><h4>Explore</h4>{NAV.map(([p, l]) => <button key={p} onClick={() => go(p)}>{l}</button>)}</div><div><h4>Reach us</h4><p>hello@example.org</p><p>Mon to Sat, 8 am to 5 pm</p></div></div><p className="op-fine">© 2026 Open Pantry. Prototype.</p></footer>
      </div>
      {toast}
    </div>
  );
}

function Join({ say }: { say: (m: string) => void }) {
  const [tab, setTab] = useState<"donate" | "volunteer">("donate");
  const [done, setDone] = useState(false);
  const [items, setItems] = useState<string[]>(["Rice"]);
  return (
    <section className="op-sec op-wrap op-top op-join"><div><p className="op-kick op-kick--dk">Get involved</p><h1 className="op-h1">Be part of it.</h1><p className="op-lede op-dk">Choose what feels right. Every contribution lands on a real shelf within a week.</p><ul className="op-checks">{["Donate food or funds", "Volunteer an hour or a route", "Host a pantry cart"].map((t) => <li key={t}><Check size={16} />{t}</li>)}</ul></div>
      <div className="op-panel"><div className="op-seg"><button className={cx(tab === "donate" && "is-on")} onClick={() => { setTab("donate"); setDone(false); }}><Heart size={15} />Donate</button><button className={cx(tab === "volunteer" && "is-on")} onClick={() => { setTab("volunteer"); setDone(false); }}><Users size={15} />Volunteer</button></div>
        {done ? <div className="op-ok"><span><Check size={24} /></span><h3>Salamat! Thank you.</h3><p>{tab === "donate" ? "A coordinator will confirm your drop-off time." : "We’ll send your first shift by message."}</p></div> : (
          <form onSubmit={(e) => { e.preventDefault(); setDone(true); say("Received (demo)"); }}><label><span>Name</span><input required placeholder="Your name" /></label><label><span>Mobile or email</span><input required placeholder="How can we reach you?" /></label>
            {tab === "donate" ? <div><span className="op-lab">What would you give?</span><div className="op-chips">{["Rice", "Canned goods", "Vegetables", "Eggs", "Funds"].map((c) => <button type="button" key={c} className={cx(items.includes(c) && "is-on")} onClick={() => setItems((l) => (l.includes(c) ? l.filter((x) => x !== c) : [...l, c]))}>{c}</button>)}</div></div>
              : <label><span>Where can you help?</span><select><option>Restocking route</option><option>Sorting at the warehouse</option><option>Staffing a pantry</option></select></label>}
            <button className="op-btn op-btn--mag" type="submit">{tab === "donate" ? "Pledge my gift" : "Sign me up"}</button></form>)}</div></section>
  );
}
