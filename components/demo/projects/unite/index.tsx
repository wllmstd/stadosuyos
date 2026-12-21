"use client";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/public-sans";
import { ArrowRight, CalendarDays, Check, ChevronRight, Heart, HandHeart, Menu, Newspaper, Sparkles, Users, Utensils, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Sheet, cx, useToast } from "../../kit";
import type { DemoProps } from "../../types";
import "./unite.css";

type Page = "home" | "about" | "help" | "events" | "news";
const NAV: [Page, string][] = [["home", "Home"], ["about", "About Us"], ["help", "How to Help"], ["events", "Events"], ["news", "News"]];
const STAFF = [["Maya Reyes", "Executive Director", "#E8262D"], ["Daniel Okafor", "Program Manager", "#F08A24"], ["Priya Nair", "Volunteer Lead", "#2E7D6B"], ["Tom Becker", "Operations", "#4A5FC1"]];
const BOARD = [["Eleanor Hayes", "Chair"], ["Marcus Lee", "Treasurer"], ["Sofia Alvarez", "Secretary"], ["James Whitfield", "Member"], ["Anita Rao", "Member"], ["Colin Doyle", "Member"]];
const EVENTS = [
  { t: "Spring Soup Supper", d: "Apr 12", where: "Fellowship Hall", raised: 8420, goal: 10000, past: true },
  { t: "5K Fun Run for Hunger", d: "May 18", where: "Riverside Park", raised: 15310, goal: 15000, past: true },
  { t: "Summer Kickoff Barbecue", d: "Jun 22", where: "Community Garden", raised: 3260, goal: 12000, past: false },
  { t: "Harvest Gala", d: "Oct 10", where: "Grand Hotel Ballroom", raised: 0, goal: 40000, past: false },
];
const NEWS = [
  { c: "Newsletter", t: "Winter Newsletter: 12,400 weekend meals and counting", d: "Dec 02", read: "4 min" },
  { c: "Update", t: "Summer Feeding Program adds three new sites", d: "Nov 18", read: "3 min" },
  { c: "Story", t: "Meet Ms. Alvarez, our longest-serving volunteer", d: "Nov 04", read: "6 min" },
  { c: "Newsletter", t: "Fall Newsletter: thank you, Harvest Gala guests", d: "Oct 21", read: "4 min" },
  { c: "Update", t: "A new cold-storage van is on the road", d: "Sep 30", read: "2 min" },
];

function Sun({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 400 400" aria-hidden="true">
      <circle cx="200" cy="200" r="150" fill="#E8262D" />
      <circle cx="200" cy="200" r="110" fill="#F2B33D" />
      <circle cx="200" cy="200" r="70" fill="#FFF4D9" />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x="196" y="8" width="8" height="36" rx="4" fill="#E8262D" transform={`rotate(${(i * 360) / 16} 200 200)`} />)}
    </svg>
  );
}
function Bowl({ hue = "#E8262D", className }: { hue?: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 300 220" aria-hidden="true">
      <ellipse cx="150" cy="196" rx="110" ry="12" fill="#00000014" />
      <path d="M30 100 Q30 200 150 200 Q270 200 270 100 Z" fill={hue} /><path d="M30 100 Q150 128 270 100" stroke="#fff" strokeOpacity=".4" strokeWidth="6" fill="none" />
      {[["#F2B33D", 110, 80, 36], ["#2E7D6B", 170, 74, 30], ["#F08A24", 214, 88, 26], ["#FFF4D9", 142, 58, 24], ["#2E7D6B", 80, 90, 22]].map(([c, x, y, r], i) => <circle key={i} cx={x as number} cy={y as number} r={r as number} fill={c as string} />)}
    </svg>
  );
}

export default function Unite({ mode }: DemoProps) {
  const mobile = mode === "mobile";
  const [page, setPage] = useState<Page>("home");
  const [menu, setMenu] = useState(false);
  const [give, setGive] = useState(false);
  const [raised, setRaised] = useState(48200);
  const [toast, say] = useToast();
  const scroll = useRef<HTMLDivElement>(null);
  const go = (p: Page) => { setPage(p); setMenu(false); scroll.current?.scrollTo({ top: 0, behavior: "smooth" }); };
  const meals = Math.round(raised * 3);

  return (
    <div className="da un" data-mode={mode}>
      <div className="un-scroll d-scroll" ref={scroll}>
        <header className="un-head">
          <button onClick={() => go("home")} aria-label="Unite home"><Image loading="eager" src="/media/unite/logo.svg" alt="Unite" width={177} height={64} unoptimized /></button>
          {!mobile && <nav aria-label="Primary">{NAV.map(([p, l]) => <button key={p} className={cx(page === p && "is-on")} onClick={() => go(p)}>{l}</button>)}</nav>}
          <button className="un-btn un-btn--red un-head__give" onClick={() => setGive(true)}><Heart size={15} />Donate</button>
          {mobile && <button className="un-burger" onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}>{menu ? <X size={20} /> : <Menu size={20} />}</button>}
        </header>
        {mobile && menu && <nav className="un-menu">{NAV.map(([p, l]) => <button key={p} onClick={() => go(p)}>{l}<ChevronRight size={18} /></button>)}</nav>}

        {page === "home" && (<>
          <section className="un-hero"><div className="un-wrap un-hero__in">
            <div><p className="un-eyebrow"><Sparkles size={14} />Community Harvest</p><h1>Two programs. <em>One goal:</em> no child hungry.</h1><p className="un-lede">Every Friday and every summer day, volunteers in our county pack, cook and deliver meals so that no child has to wonder where the next one comes from.</p>
              <div className="un-cta"><button className="un-btn un-btn--red" onClick={() => setGive(true)}>Give a meal<ArrowRight size={16} /></button><button className="un-btn un-btn--line" onClick={() => go("help")}>Volunteer</button></div></div>
            <div className="un-hero__art"><Sun className="un-sun" /><Bowl className="un-bowl" /><Bowl className="un-bowl un-bowl--b" hue="#2E7D6B" /></div>
          </div></section>
          <section className="un-stats un-wrap"><div><b>{meals.toLocaleString()}</b><span>meals funded this year</span></div><div><b>312</b><span>children fed each weekend</span></div><div><b>46</b><span>volunteers on a Friday</span></div><div><b>$0.33</b><span>cost of one meal</span></div></section>
          <section className="un-sec un-wrap"><p className="un-eyebrow">Our programs</p><h2>Two ways we close the gap</h2>
            <div className="un-two">{[["Weekend Meals", "Backpacks of shelf-stable food go home every Friday so that Saturday and Sunday are not the hungriest days of the week.", "#E8262D"], ["Summer Feeding Program", "Hot lunches at parks, libraries and pools, because school meals stop in June and hunger does not.", "#F08A24"]].map(([t, d, c], i) => <article key={t} className="un-prog" style={{ "--c": c } as React.CSSProperties}><span><Utensils size={22} /></span><h3>{t}</h3><p>{d}</p><button className="un-link" onClick={() => go("about")}>Learn more <ArrowRight size={14} /></button><i>{i === 0 ? "01" : "02"}</i></article>)}</div></section>
          <section className="un-band"><div className="un-wrap un-band__in"><div><h2>$1 feeds a child for three meals.</h2><p>Every dollar you give goes to food, never to overhead.</p></div><div className="un-band__act"><div className="un-mini">{[10, 25, 50].map((n) => <button key={n} onClick={() => { setRaised((r) => r + n); say(`Thank you! $${n} gives ${n * 3} meals (demo)`); }}>${n}</button>)}</div><button className="un-btn un-btn--cream" onClick={() => setGive(true)}>Other amount</button></div></div></section>
          <section className="un-sec un-wrap"><p className="un-eyebrow">Three ways to help</p><h2>Give your treasure, time or talent</h2>
            <div className="un-three">{[["01", "Donate", "Give once or monthly. Every gift is matched this season.", Heart], ["02", "Volunteer", "Pack bags, drive routes or serve lunch at a park.", Users], ["03", "Offer your talent", "Design, accounting, photography or a truck: skills help too.", HandHeart]].map(([n, t, d, I]) => { const Ic = I as typeof Heart; return <button key={n as string} className="un-way" onClick={() => go("help")}><small>{n as string}</small><Ic size={26} /><h3>{t as string}</h3><p>{d as string}</p><ArrowRight size={18} /></button>; })}</div></section>
          <section className="un-sec un-wrap un-sponsors"><p className="un-eyebrow">With thanks to</p><div>{["Harbor Bank", "Greenfield Market", "Redwood Rotary", "Blue Door Bakery", "County Health", "Maple Credit Union"].map((s) => <span key={s}>{s}</span>)}</div></section>
        </>)}

        {page === "about" && (<>
          <section className="un-ph"><div className="un-wrap"><p className="un-eyebrow">About us</p><h1>Neighbours feeding neighbours.</h1><p className="un-lede">Community Harvest began in a church kitchen with eleven backpacks. Today it feeds hundreds of children each week, still run mostly by volunteers.</p></div></section>
          <section className="un-sec un-wrap"><h2>Our team</h2><div className="un-staff">{STAFF.map(([n, r, c]) => <article key={n}><span style={{ background: c }}>{n!.split(" ").map((x) => x[0]).join("")}</span><b>{n}</b><small>{r}</small></article>)}</div></section>
          <section className="un-sec un-wrap"><h2>Board of directors</h2><ul className="un-board">{BOARD.map(([n, r]) => <li key={n}><b>{n}</b><small>{r}</small></li>)}</ul></section>
        </>)}

        {page === "help" && <Help say={say} onGive={() => setGive(true)} />}

        {page === "events" && (<>
          <section className="un-ph"><div className="un-wrap"><p className="un-eyebrow">Events</p><h1>Fundraisers that feed.</h1><p className="un-lede">Join us in person, or sponsor a table from home.</p></div></section>
          <section className="un-sec un-wrap un-events">{EVENTS.map((e) => <article key={e.t}><div className="un-date"><b>{e.d.split(" ")[1]}</b><span>{e.d.split(" ")[0]}</span></div><div><h3>{e.t}</h3><p className="un-mut"><CalendarDays size={14} />{e.where}</p><div className="un-prog-bar"><i style={{ width: `${Math.min(100, (e.raised / e.goal) * 100)}%` }} /></div><small>${e.raised.toLocaleString()} {e.past ? "raised" : "so far"} of ${e.goal.toLocaleString()}</small></div><button className={cx("un-btn", e.past ? "un-btn--line" : "un-btn--red")} onClick={() => (e.past ? say("Photo gallery is simulated") : say(`You’re on the list for ${e.t}`))}>{e.past ? "View recap" : "Save my seat"}</button></article>)}</section>
        </>)}

        {page === "news" && <News />}

        <footer className="un-foot"><div className="un-wrap un-foot__in"><div><Image loading="eager" src="/media/unite/logo-dark.svg" alt="Unite" width={177} height={64} unoptimized /><p>Community Harvest is a sample nonprofit used for this prototype. Tax ID 00-0000000.</p></div>
          <div><h4>Explore</h4>{NAV.map(([p, l]) => <button key={p} onClick={() => go(p)}>{l}</button>)}</div><div><h4>Contact</h4><p>hello@example.org</p><p>(555) 010-0199</p><p>100 Example Street, Demo City</p></div></div><p className="un-fine">© 2026 Community Harvest. Prototype with sample content.</p></footer>
      </div>

      <Sheet open={give} onClose={() => setGive(false)} title="Give a meal" wide>
        <Donate onDone={(n) => { setRaised((r) => r + n); }} close={() => setGive(false)} />
      </Sheet>
      {toast}
    </div>
  );
}

function Donate({ onDone, close }: { onDone: (n: number) => void; close: () => void }) {
  const [amt, setAmt] = useState(25);
  const [custom, setCustom] = useState("");
  const [monthly, setMonthly] = useState(false);
  const [step, setStep] = useState(0);
  const val = custom ? Math.max(1, Number(custom) || 0) : amt;
  if (step === 2) return <div className="un-thanks"><span><Check size={26} /></span><h3>Thank you!</h3><p>Your {monthly ? "monthly " : ""}gift of ${val} provides {val * 3} meals. A receipt is on its way (demo).</p><button className="un-btn un-btn--red" onClick={close}>Done</button></div>;
  return (
    <form className="un-donate" onSubmit={(e) => { e.preventDefault(); if (step === 0) setStep(1); else { onDone(val); setStep(2); } }}>
      <ol className="un-steps"><li className="is-on">Amount</li><li className={cx(step > 0 && "is-on")}>Details</li></ol>
      {step === 0 ? (<>
        <div className="un-seg"><button type="button" className={cx(!monthly && "is-on")} onClick={() => setMonthly(false)}>Give once</button><button type="button" className={cx(monthly && "is-on")} onClick={() => setMonthly(true)}>Monthly</button></div>
        <div className="un-amts">{[10, 25, 50, 100].map((n) => <button type="button" key={n} className={cx(!custom && amt === n && "is-on")} onClick={() => { setAmt(n); setCustom(""); }}>${n}</button>)}</div>
        <label>Other amount<input inputMode="numeric" value={custom} onChange={(e) => setCustom(e.target.value.replace(/\D/g, ""))} placeholder="$ Enter amount" /></label>
        <p className="un-impact"><Utensils size={16} />${val} {monthly ? "every month " : ""}provides <b>{val * 3} meals</b>{monthly ? ` (${val * 36} a year)` : ""}.</p>
        <button className="un-btn un-btn--red" type="submit">Continue</button>
      </>) : (<>
        <label>Full name<input required defaultValue="Jordan Smith" /></label><label>Email<input type="email" required defaultValue="jordan@example.com" /></label><label>Card (demo)<input defaultValue="4242 4242 4242 4242" /></label>
        <label className="un-check"><input type="checkbox" defaultChecked />Add a note: “In honour of Ms. Alvarez”</label>
        <div className="un-row"><button type="button" className="un-btn un-btn--line" onClick={() => setStep(0)}>Back</button><button className="un-btn un-btn--red" type="submit">Give ${val}{monthly ? "/mo" : ""}</button></div>
      </>)}
    </form>
  );
}

function Help({ say, onGive }: { say: (m: string) => void; onGive: () => void }) {
  const [tab, setTab] = useState<"time" | "talent">("time");
  const [done, setDone] = useState(false);
  const [slots, setSlots] = useState<string[]>(["Fri pack"]);
  return (<>
    <section className="un-ph"><div className="un-wrap"><p className="un-eyebrow">How to help</p><h1>Treasure, time or talent.</h1><p className="un-lede">There is a place for everyone at our table.</p></div></section>
    <section className="un-sec un-wrap un-help">
      <article className="un-card un-card--red"><small>01 Donate</small><h3>Your treasure</h3><p>$1 provides three meals. Choose a gift that fits.</p><button className="un-btn un-btn--cream" onClick={onGive}>Donate now<ArrowRight size={15} /></button></article>
      <article className="un-card"><div className="un-seg"><button className={cx(tab === "time" && "is-on")} onClick={() => { setTab("time"); setDone(false); }}>02 Volunteer</button><button className={cx(tab === "talent" && "is-on")} onClick={() => { setTab("talent"); setDone(false); }}>03 Offer a talent</button></div>
        {done ? <div className="un-thanks"><span><Check size={24} /></span><h3>You’re in!</h3><p>Our volunteer lead will email you this week (demo).</p></div> : (
          <form onSubmit={(e) => { e.preventDefault(); setDone(true); say("Sign-up received (demo)"); }}>
            <label>Name<input required placeholder="Your name" /></label><label>Email<input type="email" required placeholder="you@example.com" /></label>
            {tab === "time" ? <div><span className="un-lab">When can you help?</span><div className="un-chips">{["Fri pack", "Sat drive", "Summer lunch", "Events"].map((s) => <button type="button" key={s} className={cx(slots.includes(s) && "is-on")} onClick={() => setSlots((l) => (l.includes(s) ? l.filter((x) => x !== s) : [...l, s]))}>{s}</button>)}</div></div>
              : <label>What can you offer?<select><option>Design and photography</option><option>Accounting and legal</option><option>Trucks and storage</option><option>Something else</option></select></label>}
            <button className="un-btn un-btn--red" type="submit">{tab === "time" ? "Sign me up" : "Offer my talent"}</button>
          </form>)}
      </article>
    </section>
  </>);
}

function News() {
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const rows = NEWS.filter((n) => cat === "All" || n.c === cat);
  return (<>
    <section className="un-ph"><div className="un-wrap"><p className="un-eyebrow">News</p><h1>Stories from the table.</h1></div></section>
    <section className="un-sec un-wrap un-news"><div className="un-chips">{["All", "Newsletter", "Update", "Story"].map((c) => <button key={c} className={cx(cat === c && "is-on")} onClick={() => setCat(c)}>{c}</button>)}</div>
      <ul>{rows.map((n, i) => <li key={n.t}><button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}><span className="un-cat">{n.c}</span><b>{n.t}</b><small><Newspaper size={13} />{n.d} · {n.read}</small></button>{open === i && <p>Thank you to everyone who packed, drove and gave this season. Highlights, volunteer shout-outs and the numbers behind every weekend are inside. (Sample text for this prototype.)</p>}</li>)}</ul></section>
  </>);
}
