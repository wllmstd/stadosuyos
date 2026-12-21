"use client";
import "@fontsource-variable/lexend";
import { AlertTriangle, ArrowLeft, BookOpen, Camera, Check, ChevronRight, CloudLightning, Droplets, Flame, Home, LifeBuoy, Map as MapIcon, MapPin, MoreHorizontal, Navigation, Phone, Plus, Siren, Sun, Waves, Zap } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Sheet, cx, useToast } from "../../kit";
import type { DemoProps } from "../../types";
import "./safesignal.css";

type Lang = "en" | "tl" | "ceb";
type V = "home" | "map" | "centers" | "hotlines" | "guides" | "reports" | "report" | "sos";
type K = "hi" | "warn" | "report" | "evac" | "hot" | "guides" | "near" | "latest" | "sos" | "cont";
const T: Record<Lang, Record<K, string>> = {
  en: { hi: "Hello, Team Member", warn: "Flood warning", report: "Report incident", evac: "Evacuation", hot: "Hotlines", guides: "Safety guides", near: "Nearest evacuation center", latest: "Latest report", sos: "Hold for SOS", cont: "Continue" },
  tl: { hi: "Kumusta, Team Member", warn: "Babala sa baha", report: "Mag-ulat ng insidente", evac: "Evacuation", hot: "Mga hotline", guides: "Gabay sa kaligtasan", near: "Pinakamalapit na evacuation center", latest: "Pinakabagong ulat", sos: "Pindutin para sa SOS", cont: "Magpatuloy" },
  ceb: { hi: "Kumusta, Team Member", warn: "Pasidaan sa baha", report: "Pagreport sa insidente", evac: "Evacuation", hot: "Mga hotline", guides: "Giya sa kaluwasan", near: "Pinakaduol nga evacuation center", latest: "Pinakabag-ong report", sos: "Gunitaa para sa SOS", cont: "Padayon" },
};
const CENTERS = [{ n: "San Roque Elementary School", d: "0.6 km", cap: 400, used: 120, open: true, x: 150, y: 150 }, { n: "Barangay Covered Court", d: "1.2 km", cap: 250, used: 250, open: false, x: 230, y: 120 }, { n: "City Sports Complex", d: "2.4 km", cap: 1200, used: 480, open: true, x: 255, y: 205 }, { n: "Holy Family Parish Hall", d: "3.1 km", cap: 300, used: 90, open: true, x: 110, y: 215 }];
const HOT = [["NDRRMC", "143", "National disaster response"], ["PNP", "911", "Police and emergencies"], ["BFP", "160", "Fire protection"], ["Red Cross", "134", "Rescue and first aid"], ["DOH", "1555", "Health helpline"]];
const GUIDES: [string, typeof Waves, string[]][] = [["Typhoon", CloudLightning, ["Charge phones and power banks", "Secure loose objects outside", "Move to the evacuation center if told", "Keep a go-bag by the door"]], ["Earthquake", Zap, ["Drop, cover and hold on", "Stay away from windows", "After shaking, check for gas and injuries", "Expect aftershocks"]], ["Flood", Waves, ["Move to higher ground early", "Never walk through moving water", "Turn off electricity at the main", "Boil water before drinking"]], ["Heat", Sun, ["Drink water before you are thirsty", "Avoid the sun from 11 am to 3 pm", "Check on elders and children", "Know the signs of heat stroke"]]];
const KINDS: [string, typeof Waves][] = [["Flood", Waves], ["Fire", Flame], ["Landslide", AlertTriangle], ["Road accident", Siren], ["Power line down", Zap], ["Other", MoreHorizontal]];
const LAYERS = ["Evacuation", "Typhoon", "Quake", "Heat"] as const;

function MapArt({ layer, sel, setSel, mobile }: { layer: (typeof LAYERS)[number]; sel: number; setSel: (n: number) => void; mobile: boolean }) {
  return (
    <svg viewBox="0 0 400 300" className="ss-mapsvg" role="img" aria-label={`${layer} map`}>
      <rect width="400" height="300" fill="#0d2a5a" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M0 ${20 + i * 34} Q100 ${10 + i * 34} 200 ${24 + i * 34} T400 ${20 + i * 34}`} stroke="#14396f" strokeWidth="1" fill="none" />)}
      <path d="M70 120 Q60 70 130 60 Q190 40 250 75 Q330 70 340 130 Q350 190 300 235 Q240 275 170 255 Q90 250 75 190 Q65 150 70 120 Z" fill="#1d4a30" /><path d="M95 130 Q90 90 140 82 Q190 70 240 95 Q300 95 308 140 Q316 190 275 218 Q230 248 175 232 Q115 226 104 180 Q96 155 95 130 Z" fill="#2c6a42" />
      <path d="M150 120 Q190 100 230 130 M120 170 Q170 150 210 185 M210 150 Q260 140 290 175" stroke="#3a8556" strokeWidth="2" fill="none" opacity=".7" />
      {layer === "Typhoon" && <g><path d="M395 20 C330 60 280 80 250 130 S190 200 150 210" stroke="#ff5a67" strokeWidth="3" strokeDasharray="8 6" fill="none" /><circle cx="250" cy="130" r="58" fill="#ff5a6722" stroke="#ff5a67" strokeWidth="1.5" /><circle cx="250" cy="130" r="30" fill="#ff5a6744" /><circle cx="250" cy="130" r="8" fill="#fff" /><text x="262" y="112" fontSize="11" fill="#fff" fontWeight="600">Signal 3</text></g>}
      {layer === "Quake" && <g>{[24, 46, 70, 96].map((r, i) => <circle key={r} cx="130" cy="140" r={r} fill="none" stroke="#ffb627" strokeWidth="2" opacity={1 - i * 0.2}><animate attributeName="r" values={`${r};${r + 10};${r}`} dur="2.4s" repeatCount="indefinite" /></circle>)}<circle cx="130" cy="140" r="7" fill="#ffb627" /><text x="144" y="128" fontSize="11" fill="#fff" fontWeight="600">M 5.6 · 14 km deep</text></g>}
      {layer === "Heat" && <g>{[[190, 130, 60, "#ff3d3d", 0.55, "44°C"], [250, 190, 50, "#ff8a2a", 0.5, "40°C"], [120, 200, 46, "#ffc83d", 0.45, "37°C"]].map(([x, y, r, c, o, t]) => <g key={t as string}><circle cx={x as number} cy={y as number} r={r as number} fill={c as string} opacity={o as number} /><text x={x as number} y={(y as number) + 4} fontSize="12" textAnchor="middle" fill="#fff" fontWeight="700">{t as string}</text></g>)}</g>}
      {(layer === "Evacuation" || layer === "Heat") && CENTERS.map((c, i) => (
        <g key={c.n} className="ss-pin" onClick={() => setSel(i)} tabIndex={0} role="button" aria-label={c.n} onKeyDown={(e) => e.key === "Enter" && setSel(i)}><circle cx={c.x} cy={c.y} r={sel === i ? 20 : 15} fill={layer === "Heat" ? "#2d8cff" : c.open ? "#1fae6a" : "#d8232f"} stroke="#fff" strokeWidth="3" /><text x={c.x} y={c.y + 5} textAnchor="middle" fontSize={mobile ? 14 : 13} fill="#fff" fontWeight="700">{layer === "Heat" ? "❄" : "+"}</text></g>
      ))}
      <g><circle cx="168" cy="172" r="9" fill="#4aa3ff" stroke="#fff" strokeWidth="3" /><circle cx="168" cy="172" r="18" fill="none" stroke="#4aa3ff" strokeWidth="2" opacity=".5"><animate attributeName="r" values="12;24;12" dur="2s" repeatCount="indefinite" /></circle></g>
    </svg>
  );
}

export default function SafeSignal({ mode }: DemoProps) {
  const mobile = mode === "mobile";
  const [lang, setLang] = useState<Lang>("en");
  const [started, setStarted] = useState(false);
  const [v, setV] = useState<V>("home");
  const [layer, setLayer] = useState<(typeof LAYERS)[number]>("Evacuation");
  const [sel, setSel] = useState(0);
  const [more, setMore] = useState(false);
  const [open, setOpen] = useState<string | null>("Typhoon");
  const [reports, setReports] = useState([{ id: "SS-2026-0388", k: "Flood", where: "Brgy. San Roque, Riverside St", st: "Acknowledged", at: "Yesterday" }]);
  const [toast, say] = useToast();
  const t = T[lang];
  const go = (x: V) => { setV(x); setMore(false); };
  const submit = (k: string) => { const id = `SS-2026-04${12 + reports.length}`; setReports((r) => [{ id, k, where: "Brgy. San Roque, Riverside St", st: "Received", at: "Just now" }, ...r]); return id; };

  if (!started) {
    return (
      <div className="da ss ss-splash" data-mode={mode}><div className="ss-splash__in"><Image loading="eager" src="/media/safesignal/logo-dark.svg" alt="SafeSignal" width={276} height={64} unoptimized /><h1>Stay safe. Stay connected.</h1><p>Alerts, maps and help for your community.</p>
        <div className="ss-lang" role="radiogroup" aria-label="Language">{([["en", "English"], ["tl", "Tagalog"], ["ceb", "Bisaya"]] as [Lang, string][]).map(([k, l]) => <button key={k} role="radio" aria-checked={lang === k} className={cx(lang === k && "is-on")} onClick={() => setLang(k)}>{l}</button>)}</div>
        <button className="ss-btn" onClick={() => setStarted(true)}>{t.cont}</button><small>Prototype with sample data. Not for real emergencies.</small></div></div>
    );
  }
  const MAIN: [V, string, typeof Home][] = [["home", "Home", Home], ["map", "Map", MapIcon], ["centers", "Centers", LifeBuoy], ["hotlines", t.hot, Phone], ["guides", "Guides", BookOpen], ["reports", "My reports", Check]];

  return (
    <div className="da ss" data-mode={mode}>
      {!mobile && <header className="ss-top"><Image loading="eager" src="/media/safesignal/logo-dark.svg" alt="SafeSignal" width={276} height={64} unoptimized /><nav aria-label="Primary">{MAIN.map(([id, l, I]) => <button key={id} className={cx(v === id && "is-on")} onClick={() => go(id)}><I size={16} />{l}</button>)}</nav><button className="ss-btn ss-btn--sm" onClick={() => go("report")}><Plus size={15} />{t.report}</button></header>}
      {mobile && v !== "sos" && <header className="ss-mtop">{v === "home" ? <Image loading="eager" src="/media/safesignal/logo-dark.svg" alt="SafeSignal" width={276} height={64} unoptimized /> : <><button className="ss-back" onClick={() => go("home")} aria-label="Back"><ArrowLeft size={20} /></button><h2>{MAIN.find((m) => m[0] === v)?.[1] ?? (v === "report" ? t.report : "")}</h2></>}<button className="ss-lang-mini" onClick={() => setLang(lang === "en" ? "tl" : lang === "tl" ? "ceb" : "en")} aria-label="Change language">{lang.toUpperCase()}</button></header>}
      <main className="ss-main d-scroll">
        {v === "home" && (
          <div className="ss-page"><div className="ss-hello"><h1>{t.hi}</h1><p><MapPin size={14} />Brgy. San Roque, Riverside</p></div>
            <div className="ss-alert"><span><Droplets size={20} /></span><div><b>{t.warn}</b><p>River level rising. Expect flooding in low-lying areas within 3 hours.</p><small>PAGASA · 1.8 km away · 10 min ago</small></div></div>
            <div className="ss-quick">{([[t.report, Plus, "report"], [t.evac, LifeBuoy, "centers"], [t.hot, Phone, "hotlines"], [t.guides, BookOpen, "guides"]] as [string, typeof Plus, V][]).map(([l, I, id]) => <button key={id} onClick={() => go(id)}><span><I size={22} /></span>{l}</button>)}</div>
            <div className="ss-two"><section className="ss-card"><small>{t.near}</small><h3>{CENTERS[0]!.n}</h3><p className="ss-mut">{CENTERS[0]!.d} · Open · {CENTERS[0]!.cap - CENTERS[0]!.used} spaces left</p><button className="ss-btn ss-btn--line" onClick={() => say("Opening directions (demo)")}><Navigation size={15} />Directions</button></section>
              <section className="ss-card"><small>{t.latest}</small><h3>{reports[0]!.k} · {reports[0]!.where}</h3><p className="ss-mut">{reports[0]!.id} · {reports[0]!.st} · {reports[0]!.at}</p><button className="ss-btn ss-btn--line" onClick={() => go("reports")}>View all reports</button></section></div></div>
        )}
        {v === "map" && (
          <div className="ss-page"><div className="ss-tabs">{LAYERS.map((l) => <button key={l} className={cx(layer === l && "is-on")} onClick={() => setLayer(l)}>{l}</button>)}</div>
            <div className="ss-map"><MapArt layer={layer} sel={sel} setSel={setSel} mobile={mobile} /></div>
            <div className="ss-info">{layer === "Evacuation" || layer === "Heat" ? <><h3>{layer === "Heat" ? "Cooling station" : "Evacuation center"}: {CENTERS[sel]!.n}</h3><p className="ss-mut">{CENTERS[sel]!.d} · {CENTERS[sel]!.open ? "Open" : "Full"} · {CENTERS[sel]!.used}/{CENTERS[sel]!.cap} people</p></> : layer === "Typhoon" ? <><h3>Typhoon “Marikit”, Signal 3</h3><p className="ss-mut">Winds 130 km/h. Landfall expected in 11 hours, 80 km north-east of you.</p></> : <><h3>Magnitude 5.6 earthquake</h3><p className="ss-mut">Depth 14 km, felt at Intensity V. No tsunami threat. Aftershocks possible.</p></>}</div>
            <p className="ss-advisory"><AlertTriangle size={15} />Safe-zone advisory: stay clear of rivers and the coast. Follow your barangay officials.</p></div>
        )}
        {v === "centers" && (<div className="ss-page"><h1 className="ss-h1">Evacuation centers</h1><ul className="ss-list">{CENTERS.map((c) => <li key={c.n}><div><b>{c.n}</b><small>{c.d} away</small><div className="ss-bar"><i className={cx(!c.open && "is-full")} style={{ width: `${(c.used / c.cap) * 100}%` }} /></div><small>{c.used}/{c.cap} people</small></div><span className={cx("ss-chip", c.open ? "is-open" : "is-full")}>{c.open ? "Open" : "Full"}</span><button className="ss-btn ss-btn--line ss-btn--sm" onClick={() => say(c.open ? "Opening directions (demo)" : "This center is full. Try another.")}><Navigation size={14} />Go</button></li>)}</ul></div>)}
        {v === "hotlines" && (<div className="ss-page"><h1 className="ss-h1">{t.hot}</h1><p className="ss-mut">Sample numbers for this prototype.</p><ul className="ss-list ss-list--hot">{HOT.map(([n, num, d]) => <li key={n}><div><b>{n}</b><small>{d}</small></div><strong>{num}</strong><button className="ss-call" onClick={() => say(`Calling ${n} ${num} (demo)`)} aria-label={`Call ${n}`}><Phone size={18} /></button></li>)}</ul></div>)}
        {v === "guides" && (<div className="ss-page"><h1 className="ss-h1">{t.guides}</h1><div className="ss-guides">{GUIDES.map(([n, I, tips]) => <article key={n} className={cx(open === n && "is-open")}><button onClick={() => setOpen(open === n ? null : n)} aria-expanded={open === n}><span><I size={20} /></span><b>{n}</b><ChevronRight size={18} /></button>{open === n && <ul>{tips.map((x) => <li key={x}><Check size={14} />{x}</li>)}</ul>}</article>)}</div></div>)}
        {v === "reports" && (<div className="ss-page"><h1 className="ss-h1">My reports</h1>{reports.length === 0 ? <p className="ss-mut">No reports yet.</p> : <ul className="ss-list">{reports.map((r) => <li key={r.id}><div><b>{r.k} · {r.where}</b><small>{r.id} · {r.at}</small></div><span className={cx("ss-chip", r.st === "Received" ? "is-new" : "is-open")}>{r.st}</span></li>)}</ul>}<button className="ss-btn" onClick={() => go("report")}><Plus size={16} />{t.report}</button></div>)}
        {v === "report" && <Report onDone={submit} go={go} say={say} />}
        {v === "sos" && <Sos back={() => go("home")} say={say} />}
      </main>
      {v !== "sos" && <SosFab onFire={() => go("sos")} label={t.sos} mobile={mobile} />}
      {mobile && v !== "sos" && <nav className="ss-tabbar">{([["home", "Home", Home], ["map", "Map", MapIcon], ["report", "", Plus], ["centers", "Centers", LifeBuoy]] as [V, string, typeof Home][]).map(([id, l, I]) => <button key={id} className={cx(v === id && "is-on", id === "report" && "is-mid")} onClick={() => go(id)} aria-label={id === "report" ? t.report : l}><I size={id === "report" ? 26 : 20} />{l && <span>{l}</span>}</button>)}<button onClick={() => setMore(true)}><MoreHorizontal size={20} /><span>More</span></button></nav>}
      <Sheet open={more} onClose={() => setMore(false)} title="More"><div className="ss-more">{([["hotlines", t.hot, Phone], ["guides", "Safety guides", BookOpen], ["reports", "My reports", Check]] as [V, string, typeof Home][]).map(([id, l, I]) => <button key={id} onClick={() => go(id)}><I size={18} />{l}<ChevronRight size={16} /></button>)}</div></Sheet>
      {toast}
    </div>
  );
}

function SosFab({ onFire, label, mobile }: { onFire: () => void; label: string; mobile: boolean }) {
  const [p, setP] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const stop = () => { if (timer.current) clearInterval(timer.current); timer.current = null; setP(0); };
  const start = () => { stop(); let n = 0; timer.current = setInterval(() => { n += 5; setP(n); if (n >= 100) { stop(); onFire(); } }, 100); };
  useEffect(() => stop, []);
  return <button className={cx("ss-fab", mobile && "is-m")} onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onFire()} aria-label={label}><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="3" /><circle cx="22" cy="22" r="20" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray={`${p * 1.256} 126`} transform="rotate(-90 22 22)" /></svg><b>SOS</b><small>{label}</small></button>;
}

function Sos({ back, say }: { back: () => void; say: (m: string) => void }) {
  const [share, setShare] = useState(true);
  return <div className="ss-sos"><span className="ss-sos__ring"><Siren size={44} /></span><h1>Alert sent</h1><p>Your location was shared with the barangay emergency team and nearby responders. Help is on the way.</p>
    <div className="ss-sos__card"><b>Call now</b><button className="ss-btn ss-btn--white" onClick={() => say("Calling 911 (demo)")}><Phone size={18} />911 · Emergency</button></div>
    <label className="ss-share"><button className={cx("ss-toggle", share && "is-on")} onClick={() => setShare(!share)} role="switch" aria-checked={share} aria-label="Share live location"><i /></button>Share live location with responders</label>
    <button className="ss-btn ss-btn--ghost" onClick={back}>I’m safe, cancel alert</button></div>;
}

function Report({ onDone, go, say }: { onDone: (k: string) => string; go: (v: V) => void; say: (m: string) => void }) {
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState("Flood");
  const [photos, setPhotos] = useState(0);
  const [id, setId] = useState("");
  if (id) return <div className="ss-page ss-done"><span className="ss-done__i"><Check size={30} /></span><h1>Report sent</h1><p className="ss-mut">Thank you. Responders have been notified.</p><div className="ss-ref"><small>Reference number</small><b>{id}</b></div><button className="ss-btn" onClick={() => go("reports")}>View my reports</button><button className="ss-btn ss-btn--ghost" onClick={() => go("home")}>Back to home</button></div>;
  const titles = ["What are you reporting?", "Confirm location", "Add attachments", "Describe what happened"];
  return (
    <div className="ss-page ss-report"><ol className="ss-prog">{[0, 1, 2, 3].map((i) => <li key={i} className={cx(i <= step && "is-on")} />)}</ol><p className="ss-mut">Step {step + 1} of 4</p><h1 className="ss-h1">{titles[step]}</h1>
      {step === 0 && <div className="ss-kinds">{KINDS.map(([k, I]) => <button key={k} className={cx(kind === k && "is-on")} onClick={() => setKind(k)}><I size={22} />{k}</button>)}</div>}
      {step === 1 && <div><div className="ss-map ss-map--sm"><MapArt layer="Evacuation" sel={-1} setSel={() => undefined} mobile /></div><p className="ss-loc"><MapPin size={16} />Detected: Brgy. San Roque, Riverside St</p><button className="ss-link" onClick={() => say("Pin can be dragged in the full app")}>Adjust pin</button></div>}
      {step === 2 && <div className="ss-photos">{Array.from({ length: photos }, (_, i) => <span key={i} style={{ background: `linear-gradient(135deg, hsl(${200 + i * 40} 40% 30%), hsl(${210 + i * 40} 50% 18%))` }}><Camera size={18} /></span>)}{photos < 4 && <button onClick={() => setPhotos(photos + 1)}><Plus size={22} />Add photo</button>}</div>}
      {step === 3 && <label className="ss-field">Details (optional)<textarea rows={5} placeholder="Water is knee-deep on Riverside St. Two houses cut off." /></label>}
      <div className="ss-nav">{step > 0 ? <button className="ss-btn ss-btn--ghost" onClick={() => setStep(step - 1)}>Back</button> : <span />}<button className="ss-btn" onClick={() => (step < 3 ? setStep(step + 1) : setId(onDone(kind)))}>{step < 3 ? "Next" : "Send report"}</button></div></div>
  );
}
