"use client";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/jetbrains-mono";
import { ArrowRight, ArrowUp, Check, Image as Img, Loader2, Palette, RefreshCw, Send, Sparkles, Upload, Wand2, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Sheet, cx, useToast } from "../../kit";
import type { DemoProps } from "../../types";
import "./webstudio.css";

type Stage = "idea" | "setup" | "assets" | "brief" | "build" | "preview";
const IDEAS: [string, string, string][] = [["A website for my specialty coffee roastery", "Northwind Coffee", "Food and drink"], ["Portfolio for a freelance photographer", "Lena Marsh Photography", "Creative"], ["Landing page for a neighbourhood yoga studio", "Still Point Yoga", "Wellness"], ["Online booking for a family dental clinic", "BrightSmile Dental", "Health"]];
const PURPOSE = ["Get more customers", "Showcase my work", "Sell products", "Take bookings", "Share information"];
const AUDIENCE = ["Local customers", "Businesses", "Young adults", "Families", "Creatives", "Professionals"];
const TRAITS = ["Friendly", "Premium", "Playful", "Trustworthy", "Bold", "Calm", "Modern", "Traditional"];
const PAGES = ["Home", "About", "Services", "Pricing", "Testimonials", "Contact"];
const FEATURES: [string, string, boolean][] = [["Contact form", "Messages land in your inbox", false], ["Online booking", "Needs a backend, simulated here", true], ["Newsletter signup", "Collect emails", false], ["Image gallery", "Showcase photos", false], ["Online shop", "Needs a backend, simulated here", true]];
interface Look { id: string; name: string; sw: [string, string, string]; bg: string; fg: string; accent: string; head: string; radius: number; mono?: boolean }
const LOOKS: Look[] = [
  { id: "min", name: "Modern minimal", sw: ["#ffffff", "#111111", "#e8262d"], bg: "#ffffff", fg: "#111111", accent: "#e8262d", head: "var(--b)", radius: 10 },
  { id: "ed", name: "Warm editorial", sw: ["#f6efe3", "#2d2118", "#b4532a"], bg: "#f6efe3", fg: "#2d2118", accent: "#b4532a", head: "var(--f)", radius: 4 },
  { id: "play", name: "Bold and playful", sw: ["#fff3c4", "#1b1b3a", "#5b4bff"], bg: "#fff3c4", fg: "#1b1b3a", accent: "#5b4bff", head: "var(--b)", radius: 22 },
  { id: "tech", name: "Dark and technical", sw: ["#0b0d12", "#e8ecf4", "#2de2a6"], bg: "#0b0d12", fg: "#e8ecf4", accent: "#2de2a6", head: "var(--m)", radius: 6, mono: true },
];
const SETUP = ["Company", "Purpose", "Audience", "Personality", "Design", "Pages", "Features"] as const;
const HEADS = (n: string, p: string) => [`${n}, made with care.`, `Where ${p.toLowerCase()} begins.`, `Meet ${n}.`, `${n}. Better, simply.`];

export default function WebStudio({ mode }: DemoProps) {
  const mobile = mode === "mobile";
  const [stage, setStage] = useState<Stage>("idea");
  const [idea, setIdea] = useState("");
  const [step, setStep] = useState(0);
  const [name, setName] = useState("Northwind Coffee");
  const [industry, setIndustry] = useState("Food and drink");
  const [purpose, setPurpose] = useState(PURPOSE[0]!);
  const [aud, setAud] = useState<string[]>(["Local customers"]);
  const [traits, setTraits] = useState<string[]>(["Friendly", "Premium"]);
  const [lookId, setLookId] = useState("min");
  const [pages, setPages] = useState<string[]>(["Home", "About", "Services", "Contact"]);
  const [feats, setFeats] = useState<string[]>(["Contact form"]);
  const [assets, setAssets] = useState<string[]>([]);
  const [rev, setRev] = useState(0);
  const [auth, setAuth] = useState(false);
  const [guest, setGuest] = useState(false);
  const [toast, say] = useToast();
  const look = LOOKS.find((l) => l.id === lookId)!;
  const toggle = (set: (f: (l: string[]) => string[]) => void, v: string) => set((l) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]));
  const back = () => { if (stage === "setup" && step > 0) setStep(step - 1); else if (stage === "setup") setStage("idea"); else if (stage === "assets") { setStage("setup"); setStep(6); } else if (stage === "brief") setStage("assets"); else if (stage === "preview") setStage("brief"); };
  const pick = (i: number) => { const x = IDEAS[i]!; setIdea(x[0]); setName(x[1]); setIndustry(x[2]); };
  const progress = stage === "idea" ? 0 : stage === "setup" ? (step + 1) / 10 : stage === "assets" ? 0.8 : stage === "brief" ? 0.9 : 1;

  return (
    <div className="da ws" data-mode={mode}>
      <header className="ws-top"><button className="ws-logo" onClick={() => { setStage("idea"); setStep(0); }} aria-label="WebStudio home"><Image loading="eager" src="/media/webstudio/logo-dark.svg" alt="WebStudio" width={281} height={64} unoptimized /></button>
        <span className="ws-pill"><i />Internal prototype · AI simulated</span>
        <div className="ws-top__r">{guest ? <span className="ws-guest">Guest</span> : <><button className="ws-ghost" onClick={() => setAuth(true)}>Sign in</button>{!mobile && <button className="ws-btn ws-btn--sm" onClick={() => setAuth(true)}>Create account</button>}</>}</div></header>
      {stage !== "idea" && <div className="ws-prog" role="progressbar" aria-valuenow={Math.round(progress * 100)}><i style={{ width: `${progress * 100}%` }} /></div>}
      <main className="ws-main d-scroll">
        {stage === "idea" && (
          <section className="ws-idea"><p className="ws-mono">STEP 0 · YOUR IDEA</p><h1>What should we <em>build today?</em></h1><p className="ws-lede">Describe your website in a sentence. We’ll ask a few questions, then draft a design you can steer by chatting.</p>
            <form className="ws-compose" onSubmit={(e) => { e.preventDefault(); if (!idea.trim()) { say("Describe your idea or pick a suggestion"); return; } setStage("setup"); setStep(0); }}>
              <textarea value={idea} onChange={(e) => setIdea(e.target.value)} placeholder="e.g. A website for my specialty coffee roastery" rows={3} aria-label="Describe your website" />
              <div className="ws-compose__bar"><span className="ws-mono">{idea.length}/240</span><button className="ws-send" type="submit" aria-label="Start"><ArrowUp size={18} /></button></div></form>
            <div className="ws-chips">{IDEAS.map(([t], i) => <button key={t} onClick={() => pick(i)}><Sparkles size={13} />{t}</button>)}</div>
            <p className="ws-note">No real accounts exist. <button onClick={() => { setGuest(true); say("Continuing as guest"); }}>Continue as guest</button></p></section>)}

        {stage === "setup" && (
          <section className="ws-card"><ol className="ws-steps">{SETUP.map((s, i) => <li key={s} className={cx(i === step && "is-on", i < step && "is-done")}>{i < step ? <Check size={12} /> : i + 1}<span>{s}</span></li>)}</ol>
            <div className="ws-q" key={step}>
              {step === 0 && <><h2>What’s your company called?</h2><label>Company name<input value={name} onChange={(e) => setName(e.target.value)} /></label><label>Industry<input value={industry} onChange={(e) => setIndustry(e.target.value)} /></label></>}
              {step === 1 && <><h2>What is the website for?</h2><div className="ws-opts">{PURPOSE.map((p) => <button key={p} className={cx(purpose === p && "is-on")} onClick={() => setPurpose(p)}>{p}</button>)}</div></>}
              {step === 2 && <><h2>Who are you talking to?</h2><p className="ws-hint">Pick all that apply.</p><div className="ws-opts">{AUDIENCE.map((p) => <button key={p} className={cx(aud.includes(p) && "is-on")} onClick={() => toggle(setAud, p)}>{p}</button>)}</div></>}
              {step === 3 && <><h2>How should it feel?</h2><p className="ws-hint">Choose up to four.</p><div className="ws-opts">{TRAITS.map((p) => <button key={p} className={cx(traits.includes(p) && "is-on")} onClick={() => (traits.includes(p) || traits.length < 4) && toggle(setTraits, p)}>{p}</button>)}</div></>}
              {step === 4 && <><h2>Pick a design direction</h2><div className="ws-looks">{LOOKS.map((l) => <button key={l.id} className={cx(lookId === l.id && "is-on")} onClick={() => setLookId(l.id)}><span className="ws-sw">{l.sw.map((c) => <i key={c} style={{ background: c }} />)}</span><b>{l.name}</b><small style={{ fontFamily: l.mono ? "var(--m)" : undefined }}>Aa</small></button>)}</div></>}
              {step === 5 && <><h2>Which pages do you need?</h2><div className="ws-opts">{PAGES.map((p) => <button key={p} disabled={p === "Home"} className={cx(pages.includes(p) && "is-on")} onClick={() => toggle(setPages, p)}>{p}</button>)}</div></>}
              {step === 6 && <><h2>Any special features?</h2><ul className="ws-feats">{FEATURES.map(([f, d, be]) => <li key={f}><button className={cx("ws-toggle", feats.includes(f) && "is-on")} onClick={() => toggle(setFeats, f)} role="switch" aria-checked={feats.includes(f)} aria-label={f}><i /></button><span><b>{f}</b><small>{d}</small></span>{be && <em>needs backend</em>}</li>)}</ul></>}
            </div>
            <div className="ws-nav"><button className="ws-ghost" onClick={back}>Back</button><button className="ws-btn" onClick={() => (step < 6 ? setStep(step + 1) : setStage("assets"))}>{step < 6 ? "Continue" : "Add brand materials"}<ArrowRight size={15} /></button></div></section>)}

        {stage === "assets" && (
          <section className="ws-card"><h2>Brand materials <small>(optional)</small></h2><p className="ws-hint">Drop anything that helps us match your brand. Files stay in this browser tab.</p>
            <div className="ws-drops">{["Logo", "Brand guidelines", "Images", "Design references"].map((a) => { const on = assets.includes(a); return <button key={a} className={cx(on && "is-on")} onClick={() => toggle(setAssets, a)}>{on ? <Check size={20} /> : a === "Images" ? <Img size={20} /> : <Upload size={20} />}<b>{a}</b><small>{on ? "sample.file attached" : "Click to attach"}</small></button>; })}</div>
            <label>Competitors or sites you like<input placeholder="e.g. blueparrot.com, stumptown.com" /></label>
            <div className="ws-nav"><button className="ws-ghost" onClick={back}>Back</button><button className="ws-btn" onClick={() => setStage("brief")}>Draft my brief<ArrowRight size={15} /></button></div></section>)}

        {stage === "brief" && <Brief {...{ name, setName, idea: idea || IDEAS[0]![0], purpose, aud, traits, look, pages, feats, rev, setRev, back, build: () => setStage("build"), say }} />}
        {stage === "build" && <Build done={() => setStage("preview")} name={name} />}
        {stage === "preview" && <Preview {...{ name, idea: idea || IDEAS[0]![0], purpose, look, lookId, pages: pages, feats, rev, mobile, back, say, setLook: setLookId, setPages }} />}
      </main>
      <Sheet open={auth} onClose={() => setAuth(false)} title="Sign in">
        <form className="ws-auth" onSubmit={(e) => { e.preventDefault(); setAuth(false); setGuest(true); say("Signed in as demo user"); }}><p className="ws-hint">No real accounts exist in this prototype. Any email and password works.</p><label>Email<input defaultValue="user@example.com" /></label><label>Password<input type="password" defaultValue="password" /></label><button className="ws-btn" type="submit">Sign in</button></form>
      </Sheet>
      {toast}
    </div>
  );
}

function Brief({ name, setName, idea, purpose, aud, traits, look, pages, feats, rev, setRev, back, build, say }: { name: string; setName: (s: string) => void; idea: string; purpose: string; aud: string[]; traits: string[]; look: Look; pages: string[]; feats: string[]; rev: number; setRev: (n: number) => void; back: () => void; build: () => void; say: (m: string) => void }) {
  const [busy, setBusy] = useState(false);
  const regen = () => { setBusy(true); setTimeout(() => { setRev(rev + 1); setBusy(false); say("Brief regenerated"); }, 900); };
  const tone = traits.slice(0, 3).join(", ").toLowerCase() || "friendly";
  const rows: [string, string][] = [["Brand direction", `${name} should feel ${tone}. Voice: ${["warm and direct", "confident and clear", "plain and welcoming", "crisp and human"][rev % 4]}.`], ["Audience", aud.join(", ") || "General visitors"], ["Goal", `${purpose}. Primary call to action: ${["Get in touch", "Book a visit", "See what we do", "Start today"][rev % 4]}.`], ["Sitemap", pages.join("  ›  ")], ["Design", `${look.name}, ${look.sw[2]} accent, ${look.mono ? "monospaced" : "geometric"} headings.`], ["Functionality", feats.length ? feats.join(", ") : "Static pages only"]];
  return (
    <section className="ws-card ws-brief"><div className="ws-brief__h"><div><p className="ws-mono">DRAFT BRIEF · v{rev + 1}</p><h2><input aria-label="Company name" value={name} onChange={(e) => setName(e.target.value)} /></h2><p className="ws-hint">“{idea}”</p></div><button className="ws-ghost" onClick={regen} disabled={busy}>{busy ? <Loader2 className="ws-spin" size={15} /> : <RefreshCw size={15} />}Regenerate</button></div>
      <dl className={cx("ws-dl", busy && "is-busy")}>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd contentEditable suppressContentEditableWarning spellCheck={false}>{v}</dd></div>)}</dl>
      <p className="ws-hint"><Wand2 size={13} /> Click any line to edit it. Features marked “needs backend” are shown as mock-ups.</p>
      <div className="ws-nav"><button className="ws-ghost" onClick={back}>Back</button><button className="ws-btn" onClick={build}>Build my site<ArrowRight size={15} /></button></div></section>
  );
}

function Build({ done, name }: { done: () => void; name: string }) {
  const msgs = ["Reading your brief", "Choosing colour and type", "Drafting the sitemap", "Writing first-pass copy", "Laying out pages"];
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => x + 1), 650); return () => clearInterval(t); }, []);
  useEffect(() => { if (i >= msgs.length) done(); }, [i, done, msgs.length]);
  return <section className="ws-build"><div className="ws-orb"><Sparkles size={28} /></div><h2>Building {name}</h2><ul>{msgs.map((m, k) => <li key={m} className={cx(k < i && "is-done", k === i && "is-cur")}>{k < i ? <Check size={14} /> : k === i ? <Loader2 className="ws-spin" size={14} /> : <i />}{m}</li>)}</ul></section>;
}

interface Site { theme: "light" | "dark"; extras: string[]; hero: "classic" | "modern"; pages: string[] }
function Preview({ name, idea, purpose, look, lookId, pages, feats, rev, mobile, back, say, setLook, setPages }: { name: string; idea: string; purpose: string; look: Look; lookId: string; pages: string[]; feats: string[]; rev: number; mobile: boolean; back: () => void; say: (m: string) => void; setLook: (s: string) => void; setPages: (f: (l: string[]) => string[]) => void }) {
  const [site, setSite] = useState<Site>({ theme: look.id === "tech" ? "dark" : "light", extras: [], hero: "classic", pages });
  const [log, setLog] = useState<{ me: boolean; t: string }[]>([{ me: false, t: "Your first draft is ready. I’m rule-based, so I can handle a fixed set of edits. Try a suggestion below." }]);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [txt, setTxt] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [log, open]);
  const dark = site.theme === "dark";
  const fg = dark ? "#f2f4f8" : look.fg;
  const bg = dark ? (look.id === "tech" ? look.bg : "#101216") : look.bg;
  const has = (p: string) => site.pages.includes(p);
  const reply = (q: string) => {
    const s = q.toLowerCase(); let t = ""; const sp = site;
    if (s.includes("modern")) { setSite({ ...sp, hero: "modern" }); t = "Done. I switched the hero to a larger, split layout with a stronger headline."; }
    else if (s.includes("testimonial")) { setSite({ ...sp, pages: sp.pages.includes("Testimonials") ? sp.pages : [...sp.pages, "Testimonials"] }); t = "Added a testimonials section above the contact area."; }
    else if (s.includes("dark")) { setSite({ ...sp, theme: "dark" }); t = "Switched to a dark theme. Contrast checks pass."; }
    else if (s.includes("light")) { setSite({ ...sp, theme: "light" }); t = "Back to a light theme."; }
    else if (s.includes("pric")) { setSite({ ...sp, pages: sp.pages.includes("Pricing") ? sp.pages : [...sp.pages, "Pricing"] }); t = "Added a three-tier pricing section."; }
    else if (s.includes("remove") && s.includes("about")) { setSite({ ...sp, pages: sp.pages.filter((p) => p !== "About") }); t = "Removed the About section."; }
    else if (s.includes("playful") || s.includes("editorial") || s.includes("minimal")) { setLook(s.includes("playful") ? "play" : s.includes("editorial") ? "ed" : "min"); t = "Updated the design direction."; }
    else t = "I’m a rule-based prototype, so I can’t do that yet. Try: make the hero more modern, add testimonials, dark theme, add pricing or remove about section.";
    setLog((l) => [...l, { me: true, t: q }]); setBusy(true);
    setTimeout(() => { setLog((l) => [...l, { me: false, t }]); setBusy(false); }, 700);
  };
  const order = ["About", "Services", "Pricing", "Testimonials", "Contact"].filter(has);
  const heads = HEADS(name, purpose);
  const sect = (p: string) => {
    if (p === "About") return <section key={p} className="sx-sec"><h3>About us</h3><p>{name} started with a simple idea: {idea.toLowerCase().replace(/^an? /, "")}. We keep things small, careful and personal.</p></section>;
    if (p === "Services") return <section key={p} className="sx-sec"><h3>What we do</h3><div className="sx-3">{["Craft", "Care", "Delivery"].map((x, i) => <article key={x}><span>0{i + 1}</span><b>{x}</b><p>A short line explaining how {name} handles {x.toLowerCase()} for every customer.</p></article>)}</div></section>;
    if (p === "Pricing") return <section key={p} className="sx-sec"><h3>Simple pricing</h3><div className="sx-3">{[["Starter", "$29"], ["Standard", "$59"], ["Plus", "$99"]].map(([t, pr], i) => <article key={t} className={cx(i === 1 && "is-hot")}><b>{t}</b><strong>{pr}<small>/mo</small></strong><p>Everything you need to get going.</p></article>)}</div></section>;
    if (p === "Testimonials") return <section key={p} className="sx-sec"><h3>Kind words</h3><div className="sx-2">{["Honest, quick and a pleasure to deal with.", "The little details are what won us over."].map((t, i) => <blockquote key={t}>“{t}”<cite>Customer {i + 1}</cite></blockquote>)}</div></section>;
    return <section key={p} className="sx-sec sx-contact"><h3>Say hello</h3><form onSubmit={(e) => { e.preventDefault(); say("Form is a mock-up"); }}><input placeholder="Your name" /><input placeholder="Email" /><button>Send</button></form></section>;
  };
  const chips = ["Make hero more modern", "Add testimonials", "Dark theme", "Add pricing", "Remove about section"];
  const Chat = (
    <div className="ws-chat"><div className="ws-chat__h"><Wand2 size={16} />Studio assistant<em>rule-based</em></div>
      <div className="ws-chat__log">{log.map((m, i) => <p key={i} className={cx(m.me && "is-me")}>{m.t}</p>)}{busy && <p className="ws-typing"><i /><i /><i /></p>}<div ref={end} /></div>
      <div className="ws-chat__chips">{chips.map((c) => <button key={c} onClick={() => reply(c)}>{c}</button>)}</div>
      <form onSubmit={(e) => { e.preventDefault(); if (txt.trim()) { reply(txt); setTxt(""); } }}><input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Ask for a change" aria-label="Ask for a change" /><button aria-label="Send"><Send size={15} /></button></form></div>
  );
  return (
    <section className="ws-prev"><div className="ws-prev__bar"><button className="ws-ghost" onClick={back}>Back to brief</button><span className="ws-mono">PREVIEW · v{rev + 1}</span>{mobile && <button className="ws-btn ws-btn--sm" onClick={() => setOpen(true)}><Wand2 size={14} />Edit</button>}</div>
      <div className="ws-prev__grid"><div className="ws-frame" style={{ ["--sb" as string]: bg, ["--sf" as string]: fg, ["--sa" as string]: look.accent, ["--sh" as string]: look.head, ["--sr" as string]: `${look.radius}px` }}>
        <nav className="sx-nav"><b>{name}</b><span>{site.pages.filter((p) => p !== "Home").slice(0, mobile ? 0 : 5).map((p) => <a key={p}>{p}</a>)}</span><button>{purpose.includes("Book") ? "Book now" : "Contact"}</button></nav>
        <header className={cx("sx-hero", site.hero === "modern" && "is-modern")}><div><small>{look.name.toUpperCase()}</small><h2>{heads[rev % 4]}</h2><p>{idea}. Built around {purpose.toLowerCase()}.</p><div className="sx-cta"><button>Get started</button><button className="is-line">Learn more</button></div></div><div className="sx-art" aria-hidden="true"><Palette size={48} /></div></header>
        {order.map(sect)}{feats.includes("Newsletter signup") && <section className="sx-sec"><h3>Stay in the loop</h3><form onSubmit={(e) => { e.preventDefault(); say("Mock-up only"); }}><input placeholder="Email" /><button>Subscribe</button></form></section>}
        <footer className="sx-foot">© 2026 {name}. Generated preview.</footer></div>
        {!mobile && Chat}</div>
      <Sheet open={open} onClose={() => setOpen(false)} title="Studio assistant">{Chat}</Sheet></section>
  );
}
