"use client";
import "@fontsource-variable/ibm-plex-sans";
import "@fontsource/ibm-plex-mono/latin-400";
import "@fontsource/ibm-plex-mono/latin-500";
import { AlertTriangle, ArrowDownLeft, ArrowUpRight, Boxes, Check, Home, Inbox, Package, Plus, Search, Truck, Zap } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { Sheet, cx, useToast } from "../../kit";
import type { DemoProps } from "../../types";
import "./edi.css";

type Type = "850" | "856" | "810";
interface Tx { id: string; type: Type; dir: "In" | "Out"; partner: string; kind: string; step: number; issue?: "item" | "ack"; qty: number; value: number; sku: string; at: string }
const STEPS = ["Incoming", "Review", "Process", "Acknowledge", "Completed"] as const;
const KIND: Record<Type, string> = { "850": "Purchase order", "856": "Advance ship notice", "810": "Invoice" };
const PARTNERS = ["Summit Medical Supply", "Cedar Grove Supply", "Pine Ridge Foods", "Westhaven Packaging", "Harbor Linen Co."];
const SEED: Tx[] = [
  { id: "PO-77104", type: "850", dir: "In", partner: "Summit Medical Supply", kind: "Purchase order", step: 1, issue: "item", qty: 200, value: 840, sku: "MED-GLV-200", at: "10:12" },
  { id: "SHP-2038", type: "856", dir: "Out", partner: "Cedar Grove Supply", kind: "Advance ship notice", step: 3, issue: "ack", qty: 48, value: 0, sku: "FRZ-CHK-48", at: "10:02" },
  { id: "PO-77120", type: "850", dir: "In", partner: "Cedar Grove Supply", kind: "Purchase order", step: 0, qty: 120, value: 2160, sku: "PKG-BOX-120", at: "10:12" },
  { id: "PO-5521", type: "850", dir: "In", partner: "Pine Ridge Foods", kind: "Purchase order", step: 0, qty: 64, value: 1280, sku: "FRZ-PEA-64", at: "10:02" },
  { id: "INV-2209", type: "810", dir: "Out", partner: "Cedar Grove Supply", kind: "Invoice", step: 1, qty: 1, value: 4600, sku: "—", at: "09:46" },
  { id: "PO-5498", type: "850", dir: "In", partner: "Westhaven Packaging", kind: "Purchase order", step: 2, qty: 300, value: 1950, sku: "PKG-TAP-300", at: "09:40" },
  { id: "SHP-2036", type: "856", dir: "Out", partner: "Summit Medical Supply", kind: "Advance ship notice", step: 3, qty: 90, value: 0, sku: "MED-MSK-90", at: "09:32" },
  { id: "PO-5455", type: "850", dir: "In", partner: "Pine Ridge Foods", kind: "Purchase order", step: 4, qty: 80, value: 1520, sku: "FRZ-CRN-80", at: "08:50" },
  { id: "SHP-2033", type: "856", dir: "Out", partner: "Pine Ridge Foods", kind: "Advance ship notice", step: 4, qty: 80, value: 0, sku: "FRZ-CRN-80", at: "08:44" },
  { id: "PO-5440", type: "850", dir: "In", partner: "Cedar Grove Supply", kind: "Purchase order", step: 4, qty: 56, value: 980, sku: "PKG-BOX-56", at: "08:20" },
];
const STOCK = [
  { sku: "FRZ-CHK-48", name: "Frozen chicken, 48 ct", on: 410, min: 300, max: 900 },
  { sku: "FRZ-PEA-64", name: "Garden peas, 64 ct", on: 96, min: 150, max: 600 },
  { sku: "PKG-BOX-120", name: "Shipping carton, 120 ct", on: 1280, min: 400, max: 2000 },
  { sku: "PKG-TAP-300", name: "Packing tape, 300 ct", on: 210, min: 250, max: 800 },
  { sku: "MED-MSK-90", name: "Procedure masks, 90 ct", on: 540, min: 200, max: 900 },
  { sku: "MED-GLV-200", name: "Nitrile gloves, 200 ct", on: 0, min: 120, max: 600, unmapped: true },
];
type V = "home" | "edi" | "orders" | "ship" | "stock";
const stepName = (t: Tx) => (t.issue ? "Needs attention" : t.step === 4 ? "Completed" : t.step === 0 ? "Incoming" : "In progress");
const cta = (t: Tx) => (t.issue === "item" ? "Fix item" : t.issue === "ack" ? "Resend" : ["Review", t.type === "810" ? "Approve" : "Approve", "Process", "Check ack", "View"][t.step]!);
const raw = (t: Tx) => [
  `ISA*00*          *00*          *ZZ*${t.partner.replace(/[^A-Z]/gi, "").toUpperCase().slice(0, 12).padEnd(12)}*ZZ*EDIOPS        *261214*${t.at.replace(":", "")}*U*00401*000007${t.id.slice(-3)}*0*P*>~`,
  `ST*${t.type}*0001~`,
  t.type === "850" ? `BEG*00*SA*${t.id}**20261214~` : t.type === "856" ? `BSN*00*${t.id}*20261214*${t.at.replace(":", "")}~` : `BIG*20261214*${t.id}~`,
  `N1*${t.dir === "In" ? "BY" : "ST"}*${t.partner}~`,
  t.type === "810" ? `TDS*${Math.round(t.value * 100)}~` : `${t.type === "850" ? "PO1" : "SN1"}*1*${t.qty}*EA${t.type === "850" ? `*${(t.value / t.qty).toFixed(2)}**VP*${t.sku}` : ""}~`,
  `SE*5*0001~`,
];

export default function EDI({ mode }: DemoProps) {
  const mobile = mode === "mobile";
  const [authed, setAuthed] = useState(false);
  const [view, setView] = useState<V>("home");
  const [tx, setTx] = useState<Tx[]>(SEED);
  const [log, setLog] = useState<{ t: string; text: string }[]>([{ t: "10:12", text: "Received from Cedar Grove Supply · Purchase order PO-77120" }, { t: "10:02", text: "Received from Pine Ridge Foods · Purchase order PO-5521" }, { t: "09:46", text: "Review started · Invoice INV-2209" }]);
  const [sel, setSel] = useState<string | null>(null);
  const [fix, setFix] = useState<string | null>(null);
  const [toast, say] = useToast();
  const time = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const note = (text: string) => setLog((l) => [{ t: time(), text }, ...l].slice(0, 8));

  const advance = (t: Tx) => {
    if (t.issue === "item") { setFix(t.id); return; }
    if (t.step === 4) { setSel(t.id); return; }
    const next = t.issue === "ack" ? 3 : t.step + 1;
    setTx((l) => l.map((x) => (x.id === t.id ? { ...x, step: next, issue: undefined } : x)));
    note(`${t.issue === "ack" ? "Resent" : ["Review started", "Approved", "Processed", "Acknowledged"][t.step]} · ${t.kind} ${t.id}`);
    say(t.issue === "ack" ? `${t.id} resent` : next === 4 ? `${t.id} completed` : `${t.id} moved to ${STEPS[next]}`);
  };
  const simulate = () => {
    const n = 77121 + tx.filter((t) => t.id.startsWith("PO-771")).length;
    const p = PARTNERS[tx.length % PARTNERS.length]!;
    setTx((l) => [{ id: `PO-${n}`, type: "850", dir: "In", partner: p, kind: "Purchase order", step: 0, qty: 40 + (n % 7) * 20, value: 600 + (n % 9) * 140, sku: "PKG-BOX-120", at: time() }, ...l]);
    note(`Received from ${p} · Purchase order PO-${n}`);
    say(`New 850 from ${p}`);
  };
  const doFix = (sku: string) => {
    const id = fix!;
    setTx((l) => l.map((x) => (x.id === id ? { ...x, issue: undefined, sku, step: 2 } : x)));
    note(`Item mapped to ${sku} · ${id}`);
    say(`${id} fixed and sent to Process`);
    setFix(null);
  };
  const attn = tx.filter((t) => t.issue);
  const counts = STEPS.map((_, i) => tx.filter((t) => t.step === i).length);
  const NAV: [V, string, typeof Home][] = [["home", "Home", Home], ["edi", "EDI", Zap], ["orders", "Orders", Package], ["ship", "Shipments", Truck], ["stock", "Stock", Boxes]];
  const cur = tx.find((t) => t.id === sel);

  if (!authed) {
    return (
      <div className="da ed" data-mode={mode}><div className="ed-login">
        <Image loading="eager" src="/media/edi-operations/logo.webp" alt="EDI Operations" width={279} height={151} unoptimized />
        <form onSubmit={(e) => { e.preventDefault(); setAuthed(true); }}>
          <h2>Sign in</h2><p>Continue to your EDI workspace.</p>
          <label>Email<input defaultValue="user@example.com" /></label><label>Password<input type="password" defaultValue="password123" /></label>
          <button className="ed-btn ed-btn--blue" type="submit">Sign in</button><button type="button" className="ed-link" onClick={() => say("Reset link is simulated")}>Forgot password?</button>
        </form>
        <small>Prototype with sample data. Any email and password works.</small>{toast}
      </div></div>
    );
  }

  const Row = ({ t }: { t: Tx }) => (
    <div className={cx("ed-tr", t.issue && "has-issue")} role="row">
      <button className="ed-tr__main" onClick={() => setSel(t.id)}>
        <span className="ed-type">{t.type}</span><span className="ed-dir">{t.dir === "In" ? <ArrowDownLeft size={13} /> : <ArrowUpRight size={13} />}{t.dir}</span>
        <span className="ed-ref"><b>{t.id}</b><small>{t.kind}, {t.partner}</small></span>
        {!mobile && <span className="ed-dots" aria-label={`Step ${t.step + 1} of 5`}>{STEPS.map((_, i) => <i key={i} className={cx(i < t.step && "is-done", i === t.step && "is-cur", t.issue && i === t.step && "is-bad")} />)}</span>}
        <span className={cx("ed-st", t.issue ? "is-attn" : t.step === 4 ? "is-ok" : t.step === 0 ? "is-new" : "is-prog")}>{t.issue && <AlertTriangle size={12} />}{stepName(t)}</span>
      </button>
      <button className={cx("ed-act", t.step === 4 && !t.issue && "is-ghost")} onClick={() => advance(t)}>{cta(t)}</button>
    </div>
  );

  return (
    <div className="da ed" data-mode={mode}>
      <header className="ed-top">
        <Image loading="eager" className="ed-top__logo" src="/media/edi-operations/logo.webp" alt="EDI Operations" width={279} height={151} unoptimized />
        {!mobile && <label className="ed-search"><Search size={15} /><input placeholder="Search transactions" aria-label="Search" /></label>}
        {!mobile && <nav aria-label="Primary">{NAV.map(([id, l, I]) => <button key={id} className={cx(view === id && "is-on")} onClick={() => setView(id)}><I size={16} />{l}</button>)}</nav>}
        <button className="ed-av" onClick={() => setAuthed(false)} aria-label="Sign out">DW</button>
      </header>
      <main className="ed-main d-scroll">
        {view === "home" && (
          <div className="ed-page">
            <header className="ed-head"><div><h1>Good morning, Dana</h1><p>{attn.length} transaction{attn.length === 1 ? " needs" : "s need"} attention.</p></div>{!mobile && <button className="ed-btn ed-btn--blue" onClick={() => setView("edi")}>All transactions</button>}</header>
            <section className="ed-tiles" aria-label="Pipeline">
              {STEPS.map((s, i) => <button key={s} className={cx("ed-tile", i === 4 && "is-done")} onClick={() => setView("edi")}><span className="ed-tile__n">{counts[i]}</span><b>{s}</b><small>{["to review", "needs attention", "ready to process", "awaiting ack", "done today"][i]}</small>{i < 4 && tx.filter((t) => t.step === i && t.issue).length > 0 && <em>{tx.filter((t) => t.step === i && t.issue).length} needs attention</em>}</button>)}
            </section>
            <div className="ed-two">
              <section className="ed-card"><h2>Needs attention</h2>
                {attn.length === 0 && <p className="ed-ok"><Check size={16} />All clear. Nothing is waiting on you.</p>}
                <ul>{attn.map((t) => <li key={t.id}><span className="ed-warn"><AlertTriangle size={16} /></span><span><b>{t.kind} {t.id}</b><small>{t.partner} · {t.issue === "item" ? `Unknown item ${t.sku}` : "Acknowledgement rejected"}</small></span><button className="ed-act" onClick={() => advance(t)}>{cta(t)}</button></li>)}
                  {tx.filter((t) => !t.issue && t.step === 0).slice(0, 2).map((t) => <li key={t.id}><span className="ed-warn is-new"><Inbox size={16} /></span><span><b>{t.kind} {t.id}</b><small>{t.partner}, received {t.at}</small></span><button className="ed-act" onClick={() => advance(t)}>Review</button></li>)}</ul>
              </section>
              <section className="ed-card"><h2>Recent activity</h2><ul className="ed-log">{log.map((l, i) => <li key={i}><i /><span>{l.text}</span><time>{l.t}</time></li>)}</ul></section>
            </div>
          </div>
        )}
        {view === "edi" && <EdiTable tx={tx} mobile={mobile} simulate={simulate} Row={Row} />}
        {view === "orders" && (
          <div className="ed-page"><header className="ed-head"><div><h1>Orders</h1><p>Purchase orders received from trading partners.</p></div></header>
            <div className="ed-card ed-card--flush"><table className="ed-table"><thead><tr><th>PO</th><th>Partner</th><th>Item</th><th>Qty</th><th>Value</th><th>Status</th></tr></thead><tbody>{tx.filter((t) => t.type === "850").map((t) => <tr key={t.id} onClick={() => setSel(t.id)}><td className="ed-m">{t.id}</td><td>{t.partner}</td><td className="ed-m">{t.sku}</td><td className="ed-m">{t.qty}</td><td className="ed-m">${t.value.toLocaleString()}</td><td><span className={cx("ed-st", t.issue ? "is-attn" : t.step === 4 ? "is-ok" : "is-prog")}>{stepName(t)}</span></td></tr>)}</tbody></table></div></div>
        )}
        {view === "ship" && (
          <div className="ed-page"><header className="ed-head"><div><h1>Shipments</h1><p>Advance ship notices sent to partners.</p></div></header>
            <div className="ed-ships">{tx.filter((t) => t.type === "856").map((t, i) => <article key={t.id} className="ed-card"><div className="ed-ship__h"><b>{t.id}</b><span className={cx("ed-st", t.issue ? "is-attn" : t.step === 4 ? "is-ok" : "is-prog")}>{stepName(t)}</span></div><p className="ed-mut">{t.partner} · {t.qty} units · {["Reefer 14", "Dry van 9", "Reefer 22"][i % 3]}</p><div className="ed-track"><i style={{ width: `${(t.step / 4) * 100}%` }} /></div><div className="ed-track__l"><span>Packed</span><span>Shipped</span><span>Delivered</span></div></article>)}</div></div>
        )}
        {view === "stock" && (
          <div className="ed-page"><header className="ed-head"><div><h1>Stock</h1><p>On-hand against reorder points.</p></div></header>
            <div className="ed-card"><ul className="ed-stock">{STOCK.map((s) => { const low = s.on < s.min; const mapped = !(s.unmapped && tx.some((t) => t.sku === s.sku && t.issue)); return <li key={s.sku}><span><b>{s.name}</b><small className="ed-m">{s.sku}</small></span><div className="ed-bar"><i className={cx(low && "is-low")} style={{ width: `${Math.min(100, (s.on / s.max) * 100)}%` }} /><u style={{ left: `${(s.min / s.max) * 100}%` }} /></div><span className="ed-m">{s.on}</span>{!mapped ? <span className="ed-st is-attn"><AlertTriangle size={12} />Unmapped</span> : low ? <button className="ed-act" onClick={() => say(`Reorder drafted for ${s.sku}`)}>Reorder</button> : <span className="ed-st is-ok">OK</span>}</li>; })}</ul></div></div>
        )}
      </main>
      {mobile && <nav className="ed-tabs" aria-label="Primary">{NAV.map(([id, l, I]) => <button key={id} className={cx(view === id && "is-on")} onClick={() => setView(id)}><I size={20} /><span>{l}</span></button>)}</nav>}

      <Sheet open={!!cur} onClose={() => setSel(null)} title={cur ? `${cur.kind} ${cur.id}` : ""} wide>
        {cur && (
          <div className="ed-detail">
            <ol className="ed-steps">{STEPS.map((s, i) => <li key={s} className={cx(i < cur.step && "is-done", i === cur.step && "is-cur", cur.issue && i === cur.step && "is-bad")}><i>{i < cur.step ? <Check size={12} /> : i + 1}</i>{s}</li>)}</ol>
            <dl className="ed-kv"><div><dt>Partner</dt><dd>{cur.partner}</dd></div><div><dt>Direction</dt><dd>{cur.dir}bound</dd></div><div><dt>Item</dt><dd className="ed-m">{cur.sku}</dd></div><div><dt>Quantity</dt><dd className="ed-m">{cur.qty}</dd></div></dl>
            {cur.issue && <p className="ed-alert"><AlertTriangle size={15} />{cur.issue === "item" ? `Item ${cur.sku} is not in the catalogue. Map it to continue.` : "The partner rejected our acknowledgement (997). Resend after checking the ISA qualifier."}</p>}
            <p className="ed-eyebrow">Raw X12</p>
            <pre className="ed-raw">{raw(cur).map((l, i) => <span key={i}><u>{String(i + 1).padStart(2, "0")}</u>{l}{"\n"}</span>)}</pre>
            <div className="ed-row2"><button className="ed-btn" onClick={() => setSel(null)}>Close</button>{cur.step < 4 && <button className="ed-btn ed-btn--blue" onClick={() => { advance(cur); if (!cur.issue || cur.issue === "ack") setSel(null); else setSel(null); }}>{cta(cur)}</button>}</div>
          </div>
        )}
      </Sheet>
      <Sheet open={!!fix} onClose={() => setFix(null)} title="Map unknown item">
        <div className="ed-fix"><p className="ed-mut">The partner sent <b className="ed-m">MED-GLV-200</b>, which is not in your catalogue. Choose the matching item.</p>
          {[["MED-GLV-200", "Nitrile gloves, 200 ct (create new)"], ["MED-GLV-100", "Nitrile gloves, 100 ct"], ["MED-MSK-90", "Procedure masks, 90 ct"]].map(([sku, n], i) => <button key={sku} className={cx("ed-opt", i === 0 && "is-rec")} onClick={() => doFix(sku!)}><b className="ed-m">{sku}</b><span>{n}</span>{i === 0 && <em>Suggested</em>}</button>)}</div>
      </Sheet>
      {toast}
    </div>
  );
}

function EdiTable({ tx, mobile, simulate, Row }: { tx: Tx[]; mobile: boolean; simulate: () => void; Row: React.FC<{ t: Tx }> }) {
  const [f, setF] = useState<"All" | "Needs attention" | "In progress" | "Completed">("All");
  const [ty, setTy] = useState<"all" | Type>("all");
  const rows = useMemo(() => tx.filter((t) => (f === "All" || (f === "Needs attention" ? !!t.issue : f === "Completed" ? t.step === 4 : !t.issue && t.step < 4)) && (ty === "all" || t.type === ty)), [tx, f, ty]);
  const n = (k: typeof f) => tx.filter((t) => (k === "All" ? true : k === "Needs attention" ? !!t.issue : k === "Completed" ? t.step === 4 : !t.issue && t.step < 4)).length;
  return (
    <div className="ed-page">
      <header className="ed-head"><div><h1>EDI transactions</h1><p>Every document moves through the same five steps.</p></div><button className="ed-btn" onClick={simulate}><Plus size={15} />Simulate incoming</button></header>
      <div className="ed-filters"><div className="ed-chips">{(["All", "Needs attention", "In progress", "Completed"] as const).map((k) => <button key={k} className={cx("ed-chip", f === k && "is-on")} onClick={() => setF(k)}>{k}<b>{n(k)}</b></button>)}</div>
        <select value={ty} onChange={(e) => setTy(e.target.value as typeof ty)} aria-label="Type"><option value="all">All types</option><option value="850">850 Purchase order</option><option value="856">856 Ship notice</option><option value="810">810 Invoice</option></select></div>
      <div className="ed-card ed-card--flush">{!mobile && <div className="ed-tr ed-tr--h"><span>Type</span><span>Reference</span><span>Progress</span><span>Status</span></div>}{rows.map((t) => <Row key={t.id} t={t} />)}{rows.length === 0 && <p className="ed-empty">Nothing in this view.</p>}</div>
    </div>
  );
}
