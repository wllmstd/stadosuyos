"use client";
import "@fontsource/barlow-condensed/latin-600";
import "@fontsource/barlow-condensed/latin-700";
import "@fontsource-variable/inter-tight";
import { ArrowRight, BadgeCheck, CalendarCheck, Check, ChevronRight, Fuel, Gauge, Heart, MapPin, Menu, Phone, Search, ShieldCheck, Truck as TruckIcon, X } from "lucide-react";
import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { Sheet, cx, useToast } from "../../kit";
import type { DemoProps } from "../../types";
import { KINDS, Road, Truck, type TruckKind } from "./art";
import "./trucksale.css";

interface V { id: string; year: number; make: string; model: string; kind: TruckKind; price: number; miles: number; fuel: string; trans: string; engine: string; color: string; paint: string; vin: string; tag?: string; feats: string[] }
const INV: V[] = [
  { id: "v1", year: 2022, make: "Freightliner", model: "Cascadia", kind: "Semi", price: 89500, miles: 312400, fuel: "Diesel", trans: "Automated 12-speed", engine: "Detroit DD15, 505 hp", color: "#e8262d", paint: "Red", vin: "1FUJHHDR•••••3412", tag: "Featured", feats: ["Mid-roof sleeper", "Fridge and inverter", "Air-ride suspension", "Fresh DOT inspection"] },
  { id: "v2", year: 2021, make: "Kenworth", model: "T680", kind: "Semi", price: 94900, miles: 268900, fuel: "Diesel", trans: "Eaton Fuller 10-speed", engine: "PACCAR MX-13, 455 hp", color: "#2b5fc4", paint: "Blue", vin: "1XKYD49X•••••8821", tag: "New arrival", feats: ["76-inch sleeper", "Dual 120-gal tanks", "Collision mitigation"] },
  { id: "v3", year: 2020, make: "Isuzu", model: "NPR-HD", kind: "Box truck", price: 38900, miles: 98200, fuel: "Diesel", trans: "6-speed automatic", engine: "Isuzu 4HK1, 215 hp", color: "#f2f4f6", paint: "White", vin: "JALC4W16•••••1190", feats: ["16 ft box", "Liftgate, 3,000 lb", "E-track rails"] },
  { id: "v4", year: 2019, make: "Peterbilt", model: "567", kind: "Dump truck", price: 112000, miles: 154000, fuel: "Diesel", trans: "Allison automatic", engine: "Cummins X15, 500 hp", color: "#e8262d", paint: "Red", vin: "1NPCX4TX•••••7715", tag: "Price drop", feats: ["16 ft steel body", "Tri-axle", "Pintle hook"] },
  { id: "v5", year: 2023, make: "Ford", model: "F-350 XL", kind: "Pickup", price: 54800, miles: 21400, fuel: "Diesel", trans: "10-speed automatic", engine: "6.7L Power Stroke", color: "#1a1f26", paint: "Black", vin: "1FT8W3BT•••••0462", feats: ["Crew cab, 4x4", "Gooseneck hitch", "Under factory warranty"] },
  { id: "v6", year: 2018, make: "International", model: "LT625", kind: "Semi", price: 64900, miles: 521000, fuel: "Diesel", trans: "Eaton 13-speed", engine: "Cummins X15, 450 hp", color: "#f08a24", paint: "Orange", vin: "3HSDZAPR•••••2287", feats: ["Day cab", "Wet kit", "New drive tires"] },
  { id: "v7", year: 2020, make: "Hino", model: "268A", kind: "Box truck", price: 46200, miles: 112600, fuel: "Diesel", trans: "Allison 6-speed", engine: "Hino J08E, 260 hp", color: "#f2f4f6", paint: "White", vin: "5PVNJ8JT•••••5543", feats: ["24 ft box", "Roll-up door", "Backup camera"] },
  { id: "v8", year: 2017, make: "Ram", model: "5500 HD", kind: "Flatbed", price: 49500, miles: 88700, fuel: "Diesel", trans: "6-speed automatic", engine: "Cummins 6.7L", color: "#d8dde2", paint: "Silver", vin: "3C7WRNAL•••••9034", tag: "Featured", feats: ["12 ft steel deck", "Stake pockets", "Toolbox"] },
  { id: "v9", year: 2022, make: "Volvo", model: "VNL 760", kind: "Semi", price: 118500, miles: 189300, fuel: "Diesel", trans: "I-Shift 12-speed", engine: "Volvo D13, 500 hp", color: "#2e7d6b", paint: "Green", vin: "4V4NC9EH•••••6671", feats: ["Standup sleeper", "Adaptive cruise", "Apu"] },
];
const usd = (n: number) => "$" + n.toLocaleString("en-US");
const name = (v: V) => `${v.year} ${v.make} ${v.model}`;
type Page = "home" | "inventory" | "detail" | "finance" | "contact";
const NAV: [Page, string][] = [["home", "Home"], ["inventory", "Inventory"], ["finance", "Financing"], ["contact", "Contact"]];

export default function TruckSale({ mode }: DemoProps) {
  const mobile = mode === "mobile";
  const [page, setPage] = useState<Page>("home");
  const [open, setOpen] = useState("v1");
  const [menu, setMenu] = useState(false);
  const [kind, setKind] = useState<"All" | TruckKind>("All");
  const [make, setMake] = useState("All");
  const [max, setMax] = useState(0);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"new" | "lo" | "hi" | "mi">("new");
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [toast, say] = useToast();
  const scroll = useRef<HTMLDivElement>(null);
  const go = (p: Page, id?: string) => { setPage(p); if (id) setOpen(id); setMenu(false); scroll.current?.scrollTo({ top: 0, behavior: "smooth" }); };
  const makes = ["All", ...Array.from(new Set(INV.map((v) => v.make))).sort()];
  const rows = useMemo(() => INV.filter((v) => (kind === "All" || v.kind === kind) && (make === "All" || v.make === make) && (!max || v.price <= max) && name(v).toLowerCase().includes(q.toLowerCase())).sort((a, b) => (sort === "lo" ? a.price - b.price : sort === "hi" ? b.price - a.price : sort === "mi" ? a.miles - b.miles : b.year - a.year)), [kind, make, max, q, sort]);
  const cur = INV.find((v) => v.id === open)!;
  const reset = () => { setKind("All"); setMake("All"); setMax(0); setQ(""); };
  const fav = (id: string) => setSaved((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else { n.add(id); say("Saved to your list"); } return n; });

  const Card = ({ v }: { v: V }) => (
    <article className="ts-card">
      <button className="ts-card__img" onClick={() => go("detail", v.id)} aria-label={`View ${name(v)}`}><Truck kind={v.kind} color={v.color} />{v.tag && <span className="ts-tag">{v.tag}</span>}</button>
      <button className={cx("ts-heart", saved.has(v.id) && "is-on")} onClick={() => fav(v.id)} aria-pressed={saved.has(v.id)} aria-label="Save vehicle"><Heart size={15} /></button>
      <button className="ts-card__body" onClick={() => go("detail", v.id)}><small>{v.kind}</small><h3>{name(v)}</h3><p className="ts-spec"><span><Gauge size={13} />{v.miles.toLocaleString()} mi</span><span><Fuel size={13} />{v.fuel}</span></p><div className="ts-card__foot"><b>{usd(v.price)}</b><span>Details<ChevronRight size={15} /></span></div></button>
    </article>
  );

  return (
    <div className="da ts" data-mode={mode}>
      <div className="ts-scroll d-scroll" ref={scroll}>
        <div className="ts-util">Interactive prototype. Sample inventory. <a>{" "}(555) 010-0148</a></div>
        <header className="ts-head">
          <button onClick={() => go("home")} aria-label="TruckSale home"><Image loading="eager" src="/media/trucksale/logo.svg" alt="TruckSale" width={274} height={64} unoptimized /></button>
          {!mobile && <nav aria-label="Primary">{NAV.map(([p, l]) => <button key={p} className={cx((page === p || (p === "inventory" && page === "detail")) && "is-on")} onClick={() => { if (p === "inventory") reset(); go(p); }}>{l}</button>)}</nav>}
          {!mobile && <button className="ts-btn ts-btn--red" onClick={() => go("contact")}><Phone size={15} />Get a quote</button>}
          {mobile && <button className="ts-burger" onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}>{menu ? <X size={20} /> : <Menu size={20} />}</button>}
        </header>
        {mobile && menu && <nav className="ts-menu">{NAV.map(([p, l]) => <button key={p} onClick={() => go(p)}>{l}<ArrowRight size={18} /></button>)}</nav>}

        {page === "home" && (<>
          <section className="ts-hero"><div className="ts-wrap ts-hero__in">
            <div><p className="ts-eyebrow">Pre-owned commercial trucks</p><h1>Reliable vehicles.<br /><em>Ready for the road.</em></h1><p className="ts-lede">Every truck is inspected end to end, priced honestly and ready to work the day you drive it off the lot.</p>
              <form className="ts-find" onSubmit={(e) => { e.preventDefault(); go("inventory"); }}><label><span>Type</span><select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}><option>All</option>{KINDS.map((k) => <option key={k}>{k}</option>)}</select></label><label><span>Max price</span><select value={max} onChange={(e) => setMax(+e.target.value)}><option value={0}>Any</option><option value={50000}>$50,000</option><option value={100000}>$100,000</option></select></label><button className="ts-btn ts-btn--red" type="submit"><Search size={16} />Search</button></form></div>
            <div className="ts-hero__art"><Truck kind="Semi" color="#e8262d" /></div>
          </div><Road className="ts-road" /></section>
          <section className="ts-trust ts-wrap">{[[ShieldCheck, "120-point inspection", "Every unit, every time"], [BadgeCheck, "90-day powertrain", "Warranty included"], [CalendarCheck, "Same-week delivery", "Anywhere in the region"], [TruckIcon, "Financing in a day", "Credit-challenged welcome"]].map(([I, t, d]) => { const Ic = I as typeof Check; return <div key={t as string}><Ic size={24} /><b>{t as string}</b><span>{d as string}</span></div>; })}</section>
          <section className="ts-sec ts-wrap"><div className="ts-sec__h"><div><p className="ts-eyebrow">Featured vehicles</p><h2>Fresh on the lot</h2></div><button className="ts-link" onClick={() => { reset(); go("inventory"); }}>All inventory<ArrowRight size={15} /></button></div><div className="ts-grid">{[INV[0]!, INV[3]!, INV[7]!].map((v) => <Card key={v.id} v={v} />)}</div></section>
          <section className="ts-sec ts-wrap"><p className="ts-eyebrow">Find the right equipment</p><h2>Shop by type</h2><div className="ts-types">{KINDS.map((k) => <button key={k} onClick={() => { reset(); setKind(k); go("inventory"); }}><Truck kind={k} color="#e8262d" /><b>{k}</b><small>{INV.filter((v) => v.kind === k).length} available</small></button>)}</div></section>
          <section className="ts-band"><div className="ts-wrap ts-band__in"><div><h2>Need it financed?</h2><p>Check a monthly payment in seconds. No impact to your credit.</p></div><button className="ts-btn ts-btn--cream" onClick={() => go("finance")}>Estimate payment<ArrowRight size={16} /></button></div></section>
        </>)}

        {page === "inventory" && (<>
          <section className="ts-ph"><div className="ts-wrap"><p className="ts-eyebrow">Browse our inventory</p><h1>{rows.length} {rows.length === 1 ? "truck" : "trucks"} ready to roll</h1></div></section>
          <section className="ts-wrap ts-inv">
            <aside className="ts-filters"><label><span>Search</span><div className="ts-in"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Make or model" /></div></label>
              <div><span className="ts-lab">Type</span><div className="ts-pills">{(["All", ...KINDS] as const).map((k) => <button key={k} className={cx(kind === k && "is-on")} onClick={() => setKind(k)}>{k}</button>)}</div></div>
              <label><span>Make</span><select value={make} onChange={(e) => setMake(e.target.value)}>{makes.map((m) => <option key={m}>{m}</option>)}</select></label>
              <label><span>Max price</span><select value={max} onChange={(e) => setMax(+e.target.value)}><option value={0}>Any price</option><option value={50000}>Under $50,000</option><option value={80000}>Under $80,000</option><option value={100000}>Under $100,000</option></select></label>
              <label><span>Sort by</span><select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}><option value="new">Newest first</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option><option value="mi">Lowest mileage</option></select></label>
              <button className="ts-link" onClick={reset}>Clear filters</button></aside>
            <div><div className="ts-grid ts-grid--2">{rows.map((v) => <Card key={v.id} v={v} />)}</div>{rows.length === 0 && <p className="ts-empty">No trucks match. <button className="ts-link" onClick={reset}>Clear filters</button></p>}</div>
          </section>
        </>)}

        {page === "detail" && <Detail v={cur} go={go} saved={saved.has(cur.id)} onSave={() => fav(cur.id)} Card={Card} say={say} mobile={mobile} />}
        {page === "finance" && <Finance say={say} />}
        {page === "contact" && (
          <section className="ts-sec ts-wrap ts-top ts-two"><div><p className="ts-eyebrow">Contact</p><h1 className="ts-h1">Talk to a person.</h1><p className="ts-lede ts-dk">Tell us what you haul and we’ll shortlist trucks that fit the job and the budget.</p><p className="ts-line"><Phone size={16} />(555) 010-0148</p><p className="ts-line"><MapPin size={16} />100 Example Road, Demo City</p></div>
            <ContactForm say={say} /></section>
        )}

        <footer className="ts-foot"><div className="ts-wrap ts-foot__in"><div><Image loading="eager" src="/media/trucksale/logo-dark.svg" alt="TruckSale" width={274} height={64} unoptimized /><p>Prototype dealership with sample inventory. Company details are placeholders.</p></div><div><h4>Shop</h4>{KINDS.map((k) => <button key={k} onClick={() => { reset(); setKind(k); go("inventory"); }}>{k}</button>)}</div><div><h4>Company</h4>{NAV.map(([p, l]) => <button key={p} onClick={() => go(p)}>{l}</button>)}</div></div><p className="ts-fine">© 2026 TruckSale. Sample content.</p></footer>
      </div>
      {toast}
    </div>
  );
}

function ContactForm({ say }: { say: (m: string) => void }) {
  const [done, setDone] = useState(false);
  return done ? <div className="ts-panel ts-ok"><span><Check size={24} /></span><h3>Message received</h3><p>A sales advisor will reply within one business day.</p></div> : (
    <form className="ts-panel" onSubmit={(e) => { e.preventDefault(); setDone(true); say("Message sent (demo)"); }}><label><span>Name</span><input required placeholder="Your name" /></label><label><span>Email</span><input type="email" required placeholder="you@example.com" /></label><label><span>What do you haul?</span><select><option>Freight</option><option>Construction materials</option><option>Deliveries</option><option>Towing and equipment</option></select></label><button className="ts-btn ts-btn--red" type="submit">Send message</button></form>
  );
}

function Finance({ say }: { say: (m: string) => void }) {
  const [price, setPrice] = useState(89500);
  const [down, setDown] = useState(10);
  const [term, setTerm] = useState(60);
  const [apr, setApr] = useState(8.9);
  const loan = price * (1 - down / 100);
  const m = apr / 1200;
  const pay = (loan * m) / (1 - Math.pow(1 + m, -term));
  return (
    <section className="ts-sec ts-wrap ts-top ts-two"><div><p className="ts-eyebrow">Financing</p><h1 className="ts-h1">Know your payment before you visit.</h1><p className="ts-lede ts-dk">Move the sliders to see an estimate. Final terms depend on credit approval.</p>
      <div className="ts-panel"><label className="ts-range"><span>Truck price <b>{usd(price)}</b></span><input type="range" min={20000} max={150000} step={500} value={price} onChange={(e) => setPrice(+e.target.value)} /></label><label className="ts-range"><span>Down payment <b>{down}%</b></span><input type="range" min={0} max={40} value={down} onChange={(e) => setDown(+e.target.value)} /></label><label className="ts-range"><span>Term <b>{term} months</b></span><input type="range" min={24} max={84} step={12} value={term} onChange={(e) => setTerm(+e.target.value)} /></label><label className="ts-range"><span>APR <b>{apr.toFixed(1)}%</b></span><input type="range" min={4} max={16} step={0.1} value={apr} onChange={(e) => setApr(+e.target.value)} /></label></div></div>
      <div className="ts-pay"><small>Estimated payment</small><b>{usd(Math.round(pay))}<i>/mo</i></b><p>Financing {usd(Math.round(loan))} over {term} months. Total interest about {usd(Math.round(pay * term - loan))}.</p><button className="ts-btn ts-btn--cream" onClick={() => say("Pre-approval request sent (demo)")}>Start pre-approval<ArrowRight size={16} /></button></div></section>
  );
}

function Detail({ v, go, saved, onSave, Card, say, mobile }: { v: V; go: (p: Page, id?: string) => void; saved: boolean; onSave: () => void; Card: React.FC<{ v: V }>; say: (m: string) => void; mobile: boolean }) {
  const [tab, setTab] = useState<"info" | "visit">("info");
  const [sent, setSent] = useState(false);
  const [day, setDay] = useState(2);
  const [slot, setSlot] = useState("10:00");
  const days = ["Mon 15", "Tue 16", "Wed 17", "Thu 18", "Fri 19"];
  const related = INV.filter((x) => x.id !== v.id && (x.kind === v.kind || x.make === v.make)).slice(0, 3);
  const specs: [string, string][] = [["Year", String(v.year)], ["Make", v.make], ["Model", v.model], ["Mileage", `${v.miles.toLocaleString()} mi`], ["Engine", v.engine], ["Transmission", v.trans], ["Fuel", v.fuel], ["Color", v.paint], ["VIN", v.vin]];
  return (
    <section className="ts-sec ts-wrap ts-top ts-detail"><button className="ts-link" onClick={() => go("inventory")}>← Back to inventory</button>
      <div className="ts-detail__grid"><div>
        <div className="ts-stage"><Truck kind={v.kind} color={v.color} /><Road className="ts-stage__road" /></div>
        <h1 className="ts-h1">{name(v)}</h1><p className="ts-price">{usd(v.price)}<small>Financing from {usd(Math.round((v.price * 0.9 * (0.089 / 12)) / (1 - Math.pow(1 + 0.089 / 12, -60))))}/mo</small></p>
        <ul className="ts-feats">{v.feats.map((f) => <li key={f}><Check size={15} />{f}</li>)}</ul>
        <h3 className="ts-h3">Specifications</h3><dl className="ts-specs">{specs.map(([k, val]) => <div key={k}><dt>{k}</dt><dd>{val}</dd></div>)}</dl></div>
        <aside className="ts-aside"><div className="ts-panel"><div className="ts-seg"><button className={cx(tab === "info" && "is-on")} onClick={() => { setTab("info"); setSent(false); }}>Request info</button><button className={cx(tab === "visit" && "is-on")} onClick={() => { setTab("visit"); setSent(false); }}>Schedule inspection</button></div>
          {sent ? <div className="ts-ok"><span><Check size={24} /></span><h3>{tab === "info" ? "Request sent" : `Booked: ${days[day]} at ${slot}`}</h3><p>{tab === "info" ? "We’ll send the full report and walk-around video." : "We’ll hold the truck and have the keys ready."}</p></div> : (
            <form onSubmit={(e) => { e.preventDefault(); setSent(true); say(tab === "info" ? "Request sent (demo)" : "Inspection booked (demo)"); }}><label><span>Name</span><input required placeholder="Your name" /></label><label><span>Phone or email</span><input required placeholder="How should we reach you?" /></label>
              {tab === "visit" && <><div><span className="ts-lab">Day</span><div className="ts-pills">{days.map((d, i) => <button type="button" key={d} className={cx(day === i && "is-on")} onClick={() => setDay(i)}>{d}</button>)}</div></div><div><span className="ts-lab">Time</span><div className="ts-pills">{["09:00", "10:00", "13:00", "15:30"].map((s) => <button type="button" key={s} className={cx(slot === s && "is-on")} onClick={() => setSlot(s)}>{s}</button>)}</div></div></>}
              <button className="ts-btn ts-btn--red" type="submit">{tab === "info" ? "Request information" : "Book inspection"}</button></form>)}
          <button className={cx("ts-btn ts-btn--line", saved && "is-on")} onClick={onSave}><Heart size={15} />{saved ? "Saved" : "Save truck"}</button></div></aside></div>
      <h3 className="ts-h3">You may also like</h3><div className="ts-grid">{related.map((x) => <Card key={x.id} v={x} />)}</div>{mobile ? null : null}</section>
  );
}
