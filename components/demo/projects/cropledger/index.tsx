"use client";
import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/ibm-plex-sans";
import "@fontsource/ibm-plex-mono/latin-400";
import "@fontsource/ibm-plex-mono/latin-500";
import { ArrowDownUp, BadgeCheck, Check, ChevronRight, Download, FileSpreadsheet, FileText, Landmark, LayoutList, Link2, Plus, ReceiptText, Search, Send, Sparkles, Trash2, Upload } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { Sheet, cx, useToast } from "../../kit";
import type { DemoProps } from "../../types";
import "./cropledger.css";

type Status = "Open" | "Partial" | "Overdue" | "Paid";
interface Inv { id: string; cust: string; age: number; terms: number; amount: number; paid: number; note?: string }
const CUSTOMERS = ["Fresh Harvest Market", "Pacific Produce Co.", "Greenleaf Grocers", "Sunrise Wholesale", "Valley Fresh Foods", "Coastal Provisions"];
const SEED: Inv[] = [
  { id: "INV-2026-0861", cust: "Fresh Harvest Market", age: 4, terms: 30, amount: 24500, paid: 0, note: "Romaine, 40 pallets" },
  { id: "INV-2026-0858", cust: "Pacific Produce Co.", age: 9, terms: 30, amount: 18750, paid: 0, note: "Strawberries, 22 pallets" },
  { id: "INV-2026-0856", cust: "Greenleaf Grocers", age: 12, terms: 30, amount: 15320, paid: 0 },
  { id: "INV-2026-0853", cust: "Sunrise Wholesale", age: 17, terms: 30, amount: 22140, paid: 0, note: "Mixed greens" },
  { id: "INV-2026-0850", cust: "Valley Fresh Foods", age: 24, terms: 30, amount: 17710, paid: 0 },
  { id: "INV-2026-0847", cust: "Pacific Produce Co.", age: 38, terms: 30, amount: 16200, paid: 2000, note: "Deposit received Nov 20" },
  { id: "INV-2026-0844", cust: "Coastal Provisions", age: 44, terms: 30, amount: 11050, paid: 0 },
  { id: "INV-2026-0841", cust: "Greenleaf Grocers", age: 53, terms: 30, amount: 7020, paid: 0 },
  { id: "INV-2026-0829", cust: "Sunrise Wholesale", age: 71, terms: 30, amount: 6840, paid: 0, note: "Dispute closed, awaiting remittance" },
  { id: "INV-2026-0822", cust: "Valley Fresh Foods", age: 86, terms: 30, amount: 5050, paid: 0 },
  { id: "INV-2026-0839", cust: "Fresh Harvest Market", age: 33, terms: 30, amount: 19800, paid: 19800 },
  { id: "INV-2026-0835", cust: "Coastal Provisions", age: 41, terms: 30, amount: 8640, paid: 8640 },
];
const DEPOSITS = [
  { id: "d1", memo: "ACH · PACIFIC PRODUCE", amt: 14200, inv: "INV-2026-0847", conf: 98 },
  { id: "d2", memo: "WIRE · SUNRISE WHOLESALE", amt: 6840, inv: "INV-2026-0829", conf: 100 },
  { id: "d3", memo: "CHECK 4471 · GREENLEAF", amt: 7020, inv: "INV-2026-0841", conf: 97 },
  { id: "d4", memo: "ACH · VALLEY FRESH", amt: 5050, inv: "INV-2026-0822", conf: 96 },
  { id: "d5", memo: "DEPOSIT · NO REFERENCE", amt: 3310, inv: "", conf: 0 },
];
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const bal = (i: Inv) => i.amount - i.paid;
const status = (i: Inv): Status => (bal(i) <= 0 ? "Paid" : i.age > i.terms + 30 ? "Overdue" : i.paid > 0 ? "Partial" : "Open");
const bucket = (i: Inv) => (i.age <= 30 ? 0 : i.age <= 60 ? 1 : 2);
const dt = (age: number) => new Date(Date.now() - age * 864e5).toLocaleDateString("en-US", { month: "short", day: "numeric" });
type V = "ar" | "entry" | "match" | "stmt";
interface Row { id: string; cust: string; amount: string; terms: string }

export default function CropLedger({ mode }: DemoProps) {
  const mobile = mode === "mobile";
  const [authed, setAuthed] = useState(false);
  const [signup, setSignup] = useState(false);
  const [view, setView] = useState<V>("ar");
  const [inv, setInv] = useState<Inv[]>(SEED);
  const [toast, say] = useToast();

  if (!authed) {
    return (
      <div className="da cl" data-mode={mode}>
        <div className="cl-auth">
          {!mobile && (
            <aside className="cl-auth__art">
              <div className="cl-auth__top"><Image loading="eager" src="/media/cropledger/logo-dark.svg" alt="CropLedger" width={294} height={64} unoptimized /></div>
              <Rows />
              <div className="cl-auth__copy">
                <h1>Financial clarity for smart farm operations.</h1>
                <p>Automatic ledger matching at your fingertips.</p>
                <dl><div><dt>58,334</dt><dd>records mirrored</dd></div><div><dt>99.9%</dt><dd>uptime</dd></div><div><dt>4 min</dt><dd>to close a month</dd></div></dl>
              </div>
            </aside>
          )}
          <form className="cl-auth__form" onSubmit={(e) => { e.preventDefault(); setAuthed(true); }}>
            {mobile && <Image loading="eager" src="/media/cropledger/logo.svg" alt="CropLedger" width={294} height={64} unoptimized style={{ marginBottom: 30 }} />}
            <h2>{signup ? "Create your account" : "Welcome back"}</h2>
            <p className="cl-mut">{signup ? "Set up a ledger for your operation in a minute." : "Sign in to your receivables desk."}</p>
            {signup && <label>Farm or company<input defaultValue="Rolling Hills Produce" /></label>}
            <label>Work email<input type="email" defaultValue="accounts@example.com" /></label>
            <label>Password<input type="password" defaultValue="demo-password" /></label>
            <button className="cl-btn cl-btn--solid" type="submit">{signup ? "Create account" : "Sign in"} <ChevronRight size={16} /></button>
            <button type="button" className="cl-text" onClick={() => setSignup((s) => !s)}>{signup ? "I already have an account" : "New here? Create an account"}</button>
            <p className="cl-fine">Prototype with sample data. Any email and password works.</p>
          </form>
        </div>
      </div>
    );
  }

  const open = inv.filter((i) => bal(i) > 0);
  const b = [0, 1, 2].map((k) => open.filter((i) => bucket(i) === k).reduce((a, i) => a + bal(i), 0));
  const total = b[0]! + b[1]! + b[2]!;
  const pay = (id: string, amt?: number) => setInv((l) => l.map((i) => (i.id === id ? { ...i, paid: amt === undefined ? i.amount : Math.min(i.amount, i.paid + amt) } : i)));
  const NAV: [V, string, typeof LayoutList][] = [["ar", "Receivables", LayoutList], ["entry", "AR entry", FileSpreadsheet], ["match", "Matching", Link2], ["stmt", "Statements", ReceiptText]];
  const props = { inv, setInv, pay, say, mobile, b, total, go: setView };

  return (
    <div className="da cl" data-mode={mode}>
      {!mobile && (
        <aside className="cl-side">
          <Image loading="eager" className="cl-side__logo" src="/media/cropledger/logo.svg" alt="CropLedger" width={294} height={64} unoptimized />
          <nav aria-label="Primary">
            {NAV.map(([id, l, I]) => <button key={id} className={cx("cl-nav", view === id && "is-on")} onClick={() => setView(id)}><I size={17} />{l}</button>)}
          </nav>
          <div className="cl-sync"><i /> Synced with Airtable<small>58,334 records · 2m ago</small></div>
          <button className="cl-out" onClick={() => setAuthed(false)}>Sign out</button>
        </aside>
      )}
      <main className="cl-main d-scroll">
        {mobile && <header className="cl-mtop"><Image loading="eager" src="/media/cropledger/logo.svg" alt="CropLedger" width={294} height={64} unoptimized /><span className="cl-sync cl-sync--m"><i />Synced</span></header>}
        {view === "ar" && <AR {...props} />}
        {view === "entry" && <Entry {...props} />}
        {view === "match" && <Match {...props} />}
        {view === "stmt" && <Stmt {...props} />}
      </main>
      {mobile && <nav className="cl-tabs" aria-label="Primary">{NAV.map(([id, l, I]) => <button key={id} className={cx(view === id && "is-on")} onClick={() => setView(id)}><I size={20} /><span>{l}</span></button>)}</nav>}
      {toast}
    </div>
  );
}

interface P { inv: Inv[]; setInv: React.Dispatch<React.SetStateAction<Inv[]>>; pay: (id: string, amt?: number) => void; say: (m: string) => void; mobile: boolean; b: number[]; total: number; go: (v: V) => void }

function Rows() {
  return (
    <svg className="cl-rows" viewBox="0 0 400 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${200 + (i - 7) * 8} 140 L${200 + (i - 7) * 90} 520`} stroke="#6aa84f" strokeWidth={1.2 + i * 0.05} opacity={0.14 + i * 0.012} />)}
      {Array.from({ length: 9 }, (_, i) => <path key={"h" + i} d={`M0 ${200 + i * i * 6} Q200 ${180 + i * i * 6} 400 ${200 + i * i * 6}`} stroke="#e1c36a" strokeWidth="1" fill="none" opacity={0.08 + i * 0.02} />)}
      <circle cx="320" cy="90" r="34" fill="#e1c36a" opacity=".85" />
    </svg>
  );
}

function AR({ inv, pay, say, mobile, b, total }: P) {
  const [q, setQ] = useState("");
  const [f, setF] = useState<"All" | Status>("All");
  const [sort, setSort] = useState<{ k: "age" | "amount" | "cust"; dir: 1 | -1 }>({ k: "age", dir: -1 });
  const [sel, setSel] = useState<string | null>(null);
  const rows = useMemo(() => inv.filter((i) => (f === "All" || status(i) === f) && (i.id + i.cust).toLowerCase().includes(q.toLowerCase())).sort((a, z) => (sort.k === "cust" ? a.cust.localeCompare(z.cust) : a[sort.k] - z[sort.k]) * sort.dir), [inv, q, f, sort]);
  const cur = inv.find((i) => i.id === sel);
  const th = (k: "age" | "amount" | "cust", l: string) => <button className="cl-th" onClick={() => setSort((s) => ({ k, dir: s.k === k ? (s.dir === 1 ? -1 : 1) : -1 }))}>{l}<ArrowDownUp size={12} /></button>;
  const pct = (n: number) => `${(n / Math.max(1, total)) * 100}%`;
  return (
    <div className="cl-page">
      <header className="cl-head">
        <div><p className="cl-eyebrow">Accounts receivable · as of {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p><h1>Receivables &amp; statements</h1></div>
        {!mobile && <div className="cl-acts"><button className="cl-btn" onClick={() => say("CSV exported: ar-aging.csv")}><Download size={15} />Export</button><button className="cl-btn cl-btn--solid" onClick={() => say("Open the Statements tab to preview")}><FileText size={15} />Generate statements</button></div>}
      </header>
      <section className="cl-kpis" aria-label="Aging summary">
        <article className="cl-kpi cl-kpi--main"><p className="cl-eyebrow">Total AR</p><p className="cl-big">{usd(total)}</p><small>{inv.filter((i) => bal(i) > 0).length} open invoices</small></article>
        {[["Current", "0–30 days", "var(--leaf)"], ["31–60 days", "Follow up", "var(--wheat)"], ["60+ days", "Escalate", "var(--rust)"]].map(([l, s2, c], i) => (
          <article className="cl-kpi" key={l} style={{ ["--c" as string]: c }}><p className="cl-eyebrow"><i />{l}</p><p className="cl-num">{usd(b[i]!)}</p><small>{s2}</small></article>
        ))}
      </section>
      <section className="cl-aging" aria-label="Aging distribution">
        <div className="cl-aging__bar" role="img" aria-label="Aging split"><i style={{ width: pct(b[0]!), background: "var(--leaf)" }} /><i style={{ width: pct(b[1]!), background: "var(--wheat)" }} /><i style={{ width: pct(b[2]!), background: "var(--rust)" }} /></div>
        <p className="cl-mut">{Math.round((b[0]! / Math.max(1, total)) * 100)}% of receivables are current. {usd(b[2]!)} needs escalation.</p>
      </section>
      <section className="cl-card">
        <div className="cl-tools">
          <label className="cl-search"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search invoice or customer" aria-label="Search invoices" /></label>
          <div className="cl-chips">{(["All", "Open", "Partial", "Overdue", "Paid"] as const).map((s) => <button key={s} className={cx("cl-chip", f === s && "is-on")} onClick={() => setF(s)}>{s}</button>)}</div>
        </div>
        {!mobile ? (
          <div className="cl-table" role="table">
            <div className="cl-tr cl-tr--h" role="row"><span>Invoice</span>{th("cust", "Customer")}<span>Date</span>{th("age", "Age")}{th("amount", "Amount")}<span>Balance</span><span>Status</span></div>
            {rows.map((i) => (
              <button className="cl-tr" role="row" key={i.id} onClick={() => setSel(i.id)}>
                <span className="cl-mono">{i.id}</span><span>{i.cust}</span><span>{dt(i.age)}</span><span className="cl-mono">{i.age}d</span><span className="cl-mono">{usd(i.amount)}</span><span className="cl-mono"><b>{usd(bal(i))}</b></span><span><em className={cx("cl-st", "cl-st--" + status(i).toLowerCase())}>{status(i)}</em></span>
              </button>
            ))}
            {rows.length === 0 && <p className="cl-empty">No invoices match.</p>}
          </div>
        ) : (
          <ul className="cl-cards">
            {rows.map((i) => (
              <li key={i.id}><button onClick={() => setSel(i.id)}><span><b>{i.cust}</b><small className="cl-mono">{i.id} · {i.age}d</small></span><span className="cl-right"><b className="cl-mono">{usd(bal(i))}</b><em className={cx("cl-st", "cl-st--" + status(i).toLowerCase())}>{status(i)}</em></span></button></li>
            ))}
          </ul>
        )}
      </section>
      <Sheet open={!!cur} onClose={() => setSel(null)} title={cur?.id ?? ""}>
        {cur && (
          <div className="cl-detail">
            <h3>{cur.cust}</h3>
            <p className="cl-mut">{cur.note ?? "Net 30 terms"}</p>
            <dl className="cl-dl"><div><dt>Amount</dt><dd>{usd(cur.amount)}</dd></div><div><dt>Balance</dt><dd>{usd(bal(cur))}</dd></div><div><dt>Issued</dt><dd>{dt(cur.age)}</dd></div><div><dt>Due</dt><dd>{dt(cur.age - cur.terms)}</dd></div></dl>
            <ol className="cl-steps"><li className="is-on">Issued</li><li className="is-on">Sent</li><li className={cx(cur.age < 60 && "is-on")}>Viewed</li><li className={cx(bal(cur) <= 0 && "is-on")}>Paid</li></ol>
            <div className="cl-acts" style={{ marginTop: 16 }}>
              <button className="cl-btn" onClick={() => say(`Reminder sent to ${cur.cust}`)}><Send size={14} />Send reminder</button>
              <button className="cl-btn cl-btn--solid" disabled={bal(cur) <= 0} onClick={() => { pay(cur.id); say(`${cur.id} marked paid`); setSel(null); }}><BadgeCheck size={14} />Record payment</button>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}

function Entry({ setInv, say, mobile, go }: P) {
  const blank = (): Row => ({ id: "", cust: "", amount: "", terms: "30" });
  const [rows, setRows] = useState<Row[]>([{ id: "INV-2026-0862", cust: "Fresh Harvest Market", amount: "12400", terms: "30" }, blank(), blank()]);
  const [imp, setImp] = useState(false);
  const set = (i: number, k: keyof Row, v: string) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const valid = (r: Row) => r.id && r.cust && Number(r.amount) > 0;
  const ready = rows.filter(valid);
  const importXlsx = () => {
    setImp(true);
    setTimeout(() => {
      setRows((r) => [...r.filter((x) => x.id || x.cust || x.amount), ...[["INV-2026-0863", "Pacific Produce Co.", "9300"], ["INV-2026-0864", "Greenleaf Grocers", "13850"], ["INV-2026-0865", "Coastal Provisions", "7120"], ["INV-2026-0866", "Valley Fresh Foods", "10480"]].map(([id, cust, amount]) => ({ id: id!, cust: cust!, amount: amount!, terms: "30" })), blank()]);
      setImp(false);
      say("Imported 4 rows from 2026-AR.xlsx");
    }, 900);
  };
  const post = () => {
    setInv((l) => [...ready.map((r) => ({ id: r.id, cust: r.cust, age: 0, terms: Number(r.terms), amount: Number(r.amount), paid: 0 })), ...l]);
    say(`Posted ${ready.length} ${ready.length === 1 ? "entry" : "entries"} to the ledger`);
    setRows([blank(), blank(), blank()]);
    go("ar");
  };
  return (
    <div className="cl-page">
      <header className="cl-head"><div><p className="cl-eyebrow">Matches the 2026 AR workbook</p><h1>AR entry</h1></div>
        <div className="cl-acts"><button className="cl-btn" onClick={importXlsx} disabled={imp}><Upload size={15} />{imp ? "Reading file…" : "Import Excel"}</button><button className="cl-btn cl-btn--solid" disabled={!ready.length} onClick={post}><Check size={15} />Post {ready.length || ""}</button></div>
      </header>
      <section className="cl-card cl-grid" aria-label="Entry grid">
        <div className="cl-grow cl-grow--h"><span>Invoice #</span><span>Customer</span><span>Amount</span><span>Terms</span><span /></div>
        {rows.map((r, i) => (
          <div className={cx("cl-grow", valid(r) && "is-ok")} key={i}>
            <label data-l="Invoice #"><input value={r.id} onChange={(e) => set(i, "id", e.target.value)} placeholder="INV-2026-…" aria-label={`Row ${i + 1} invoice number`} /></label>
            <label data-l="Customer"><select value={r.cust} onChange={(e) => set(i, "cust", e.target.value)} aria-label={`Row ${i + 1} customer`}><option value="">Select…</option>{CUSTOMERS.map((c) => <option key={c}>{c}</option>)}</select></label>
            <label data-l="Amount"><input inputMode="decimal" value={r.amount} onChange={(e) => set(i, "amount", e.target.value.replace(/[^\d.]/g, ""))} placeholder="0.00" aria-label={`Row ${i + 1} amount`} /></label>
            <label data-l="Terms"><select value={r.terms} onChange={(e) => set(i, "terms", e.target.value)} aria-label={`Row ${i + 1} terms`}><option value="15">Net 15</option><option value="30">Net 30</option><option value="45">Net 45</option></select></label>
            <button className="cl-x" onClick={() => setRows((l) => (l.length > 1 ? l.filter((_, j) => j !== i) : l))} aria-label="Remove row"><Trash2 size={15} /></button>
          </div>
        ))}
        <button className="cl-add" onClick={() => setRows((r) => [...r, blank()])}><Plus size={15} />Add row</button>
      </section>
      <p className="cl-mut">Rows turn green when they are ready to post. {ready.length} of {rows.length} ready · total {usd(ready.reduce((a, r) => a + Number(r.amount), 0))}</p>
    </div>
  );
}

function Match({ inv, pay, say, mobile }: P) {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const apply = (d: (typeof DEPOSITS)[number]) => { if (!d.inv) return; pay(d.inv); setDone((x) => ({ ...x, [d.id]: true })); };
  const auto = () => {
    setBusy(true);
    DEPOSITS.filter((d) => d.inv && !done[d.id]).forEach((d, i) => setTimeout(() => { apply(d); if (i === 3) { setBusy(false); say("4 deposits matched automatically"); } }, 450 * (i + 1)));
  };
  const matched = Object.keys(done).length;
  return (
    <div className="cl-page">
      <header className="cl-head"><div><p className="cl-eyebrow">Automatic ledger matching</p><h1>Bank matching</h1></div>
        <button className="cl-btn cl-btn--solid" onClick={auto} disabled={busy || matched >= 4}><Sparkles size={15} />{matched >= 4 ? "All matched" : busy ? "Matching…" : "Auto-match all"}</button></header>
      <section className="cl-card"><ul className="cl-dep">
        {DEPOSITS.map((d) => {
          const i = inv.find((x) => x.id === d.inv);
          return (
            <li key={d.id} className={cx(done[d.id] && "is-done")}>
              <Landmark size={18} /><span><b className="cl-mono">{d.memo}</b><small>{d.inv ? <>→ {d.inv} · {i?.cust}</> : "No matching invoice found"}</small></span>
              <b className="cl-mono">{usd(d.amt)}</b>
              {!mobile && <span className="cl-conf" title="Match confidence"><i style={{ width: `${d.conf}%` }} />{d.conf ? `${d.conf}%` : "?"}</span>}
              {done[d.id] ? <em className="cl-st cl-st--paid">Matched</em> : d.inv ? <button className="cl-btn" onClick={() => { apply(d); say("Matched and recorded"); }}>Match</button> : <button className="cl-btn" onClick={() => say("Sent to review queue")}>Review</button>}
            </li>
          );
        })}
      </ul></section>
    </div>
  );
}

function Stmt({ inv, say, b }: P) {
  const [c, setC] = useState<string | null>(null);
  const list = CUSTOMERS.map((n) => ({ n, items: inv.filter((i) => i.cust === n && bal(i) > 0) })).filter((x) => x.items.length);
  const cur = list.find((x) => x.n === c);
  return (
    <div className="cl-page">
      <header className="cl-head"><div><p className="cl-eyebrow">Monthly statements</p><h1>Statements</h1></div><button className="cl-btn cl-btn--solid" onClick={() => say(`${list.length} statements queued`)}><Send size={15} />Send all</button></header>
      <div className="cl-stmtgrid">
        {list.map((x) => (
          <button key={x.n} className="cl-card cl-cust" onClick={() => setC(x.n)}>
            <span className="cl-av">{x.n.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
            <b>{x.n}</b><small>{x.items.length} open invoice{x.items.length > 1 ? "s" : ""}</small>
            <span className="cl-num">{usd(x.items.reduce((a, i) => a + bal(i), 0))}</span>
          </button>
        ))}
      </div>
      <Sheet open={!!cur} onClose={() => setC(null)} title="Statement preview" wide>
        {cur && (
          <article className="cl-paper">
            <header><Image loading="eager" src="/media/cropledger/logo.svg" alt="CropLedger" width={294} height={64} unoptimized /><span>Statement of account<small>{new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}</small></span></header>
            <p className="cl-eyebrow">Bill to</p><h3>{cur.n}</h3>
            <table><thead><tr><th>Invoice</th><th>Date</th><th>Age</th><th>Balance</th></tr></thead>
              <tbody>{cur.items.map((i) => <tr key={i.id}><td className="cl-mono">{i.id}</td><td>{dt(i.age)}</td><td>{i.age}d</td><td className="cl-mono">{usd(bal(i))}</td></tr>)}</tbody>
              <tfoot><tr><td colSpan={3}>Total due</td><td className="cl-mono">{usd(cur.items.reduce((a, i) => a + bal(i), 0))}</td></tr></tfoot></table>
            <div className="cl-acts" style={{ justifyContent: "flex-end", marginTop: 14 }}><button className="cl-btn" onClick={() => say("PDF downloaded")}><Download size={14} />PDF</button><button className="cl-btn cl-btn--solid" onClick={() => { say(`Statement sent to ${cur.n}`); setC(null); }}><Send size={14} />Send</button></div>
          </article>
        )}
      </Sheet>
      <span hidden>{b.length}</span>
    </div>
  );
}
