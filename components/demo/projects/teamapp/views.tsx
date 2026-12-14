"use client";
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Clock, FileText, Hash, Mail, MapPin, Moon, Plus, Search, Send, Sun } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type Dispatch } from "react";
import { Avatar, Ring, Sheet, Spark, cx, fmtTime } from "../../kit";
import { ACTIVITY, CHANNELS, CITIES, COLS, ME, PEOPLE, REPLIES, REPORTS, SYSTEMS, person, type Col, type Task } from "./data";
import type { Act, State } from "./store";

export type View = "home" | "channels" | "actions" | "calendar" | "team" | "reports" | "clock" | "systems";
export interface VP { s: State; d: Dispatch<Act>; mobile: boolean; go: (v: View) => void; now: Date | null; say: (m: string) => void; openTask: (id: string) => void; newTask: (col?: Col) => void; newMeeting: () => void }

const priColor = { high: "#F0252F", med: "#FFB020", low: "#2FD39B" } as const;
const dayName = (d: Date) => d.toLocaleDateString("en-US", { weekday: "short" });
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

/* ───────────────────────── Home ───────────────────────── */
export function Home({ s, now, mobile, go, newTask, newMeeting, say, openTask }: VP) {
  const count = (c: Col) => s.tasks.filter((t) => t.col === c).length;
    const pct = 88 + count("done") * 2;
  const hour = now ? Number(fmtTime(now, "Asia/Manila", { hour: "2-digit", hour12: false })) : 9;
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const [agenda, setAgenda] = useState<Record<string, boolean>>({});
  const todays = s.events.filter((e) => e.day === 0).sort((a, b) => a.time.localeCompare(b.time));
  const stats = [
    { k: "To do", v: 8 + count("todo") + count("backlog"), c: "#5B8CFF", d: [3, 5, 4, 6, 8, 7, 9] },
    { k: "In progress", v: 4 + count("doing") + count("review"), c: "#FFB020", d: [6, 5, 7, 6, 8, 9, 8] },
    { k: "Done", v: 12 + count("done"), c: "#2FD39B", d: [2, 3, 3, 5, 6, 8, 9] },
  ];
  return (
    <div className="ta-page">
      <header className="ta-hello">
        <div>
          <p className="ta-eyebrow">{now ? now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : " "} · Week {now ? Math.ceil((+now - +new Date(now.getFullYear(), 0, 1)) / 6048e5) : ""}</p>
          <h1>{greet}, Marco.</h1>
          <p className="ta-sub">{count("doing")} tasks in progress and {todays.length} meetings today. Manila is {now ? fmtTime(now, "Asia/Manila") : "--:--"}, Chicago is {now ? fmtTime(now, "America/Chicago") : "--:--"}.</p>
        </div>
        {!mobile && (
          <div className="ta-hello__acts">
            <button className="ta-btn" onClick={newMeeting}><Plus size={16} /> Schedule</button>
            <button className="ta-btn ta-btn--red" onClick={() => newTask()}><Plus size={16} /> New task</button>
          </div>
        )}
      </header>

      <section className="ta-stats" aria-label="This week">
        {stats.map((x) => (
          <article className="ta-card ta-stat" key={x.k}>
            <p className="ta-eyebrow">{x.k}</p>
            <p className="ta-stat__v">{x.v}</p>
            <Spark data={x.d} color={x.c} w={mobile ? 90 : 150} h={36} />
          </article>
        ))}
        <article className="ta-card ta-stat ta-stat--ring">
          <div>
            <p className="ta-eyebrow">Completed</p>
            <p className="ta-stat__v">{Math.min(99, pct)}%</p>
            <p className="ta-sub">vs plan this week</p>
          </div>
          <Ring value={Math.min(99, pct)} size={mobile ? 62 : 78} stroke={8} color="#F0252F" track="rgba(255,255,255,.08)" />
        </article>
      </section>

      <div className="ta-grid2">
        <section className="ta-card" aria-label="Today's agenda">
          <div className="ta-card__h"><h2>Today</h2><button className="ta-link" onClick={() => go("calendar")}>Calendar <ChevronRight size={14} /></button></div>
          <ul className="ta-agenda">
            {todays.map((e) => (
              <li key={e.id} className={cx(agenda[e.id] && "is-done")}>
                <button className="ta-check" aria-pressed={!!agenda[e.id]} aria-label={`Mark ${e.title} done`} onClick={() => { setAgenda((a) => ({ ...a, [e.id]: !a[e.id] })); say(agenda[e.id] ? "Marked as upcoming" : "Nice. Marked as attended"); }}>{agenda[e.id] && <Check size={12} strokeWidth={3} />}</button>
                <span className="ta-agenda__t">{e.time}</span>
                <span className="ta-agenda__n">{e.title}<small>{e.len} min · {e.kind}</small></span>
                <span className="ta-stack">{e.who.slice(0, 3).map((w) => <Avatar key={w} name={person(w).name} color={person(w).color} size={22} ring="#101828" />)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="ta-card" aria-label="Your tasks">
          <div className="ta-card__h"><h2>Needs attention</h2><button className="ta-link" onClick={() => go("actions")}>Board <ChevronRight size={14} /></button></div>
          <ul className="ta-list">
            {s.tasks.filter((t) => t.col !== "done" && (t.who === ME || t.pri === "high")).slice(0, 4).map((t) => (
              <li key={t.id}>
                <button className="ta-row" onClick={() => openTask(t.id)}>
                  <i className="ta-dot" style={{ background: priColor[t.pri] }} />
                  <span className="ta-row__main">{t.title}<small>{t.id} · {t.tag} · due {t.due}</small></span>
                  <Avatar name={person(t.who).name} color={person(t.who).color} size={24} />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="ta-card ta-span" aria-label="Quick actions and activity">
          <div className="ta-card__h"><h2>Quick actions</h2></div>
          <div className="ta-quick">
            {[
              { l: "New task", i: <Plus size={18} />, f: () => newTask() },
              { l: "Schedule meeting", i: <Clock size={18} />, f: newMeeting },
              { l: "Post update", i: <Hash size={18} />, f: () => go("channels") },
              { l: "Generate report", i: <FileText size={18} />, f: () => go("reports") },
            ].map((q) => (
              <button key={q.l} className="ta-qa" onClick={q.f}>{q.i}<span>{q.l}</span></button>
            ))}
          </div>
          {!mobile && (
            <>
              <div className="ta-card__h" style={{ marginTop: 22 }}><h2>Recent activity</h2></div>
              <ul className="ta-feed">
                {ACTIVITY.map((a, i) => (
                  <li key={i}><Avatar name={person(a.who).name} color={person(a.who).color} size={26} /><span><b>{person(a.who).name.split(" ")[0]}</b> {a.text}</span><time>{a.t}</time></li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

/* ───────────────────────── Channels ───────────────────────── */
export function Channels({ s, d, mobile }: VP) {
  const [ch, setCh] = useState(mobile ? "" : "engineering-sync");
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const msgs = s.chat[ch] ?? [];
  const meta = CHANNELS.find((c) => c.id === ch);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs.length, typing, ch]);
  useEffect(() => { if (ch) d({ type: "read", ch }); }, [ch, d]);
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const v = text.trim();
    if (!v) return;
    const t = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    d({ type: "msg", ch, msg: { who: ME, text: v, t } });
    setText("");
    setTyping(true);
    const pool = msgs.map((m) => m.who).filter((w) => w !== ME);
    const who = pool[pool.length - 1] ?? "ana";
    setTimeout(() => { setTyping(false); d({ type: "msg", ch, msg: { who, text: REPLIES[Math.floor(Math.random() * REPLIES.length)]!, t: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) } }); }, 1400);
  };
  const list = (
    <nav className="ta-chlist" aria-label="Channels">
      <p className="ta-eyebrow">Channels</p>
      {CHANNELS.map((c) => (
        <button key={c.id} className={cx("ta-ch", ch === c.id && "is-on")} onClick={() => setCh(c.id)}>
          <Hash size={15} /> <span>{c.name}</span>{(s.unread[c.id] ?? 0) > 0 && <b>{s.unread[c.id]}</b>}
        </button>
      ))}
      <p className="ta-eyebrow" style={{ marginTop: 18 }}>Direct messages</p>
      {PEOPLE.slice(0, 4).filter((p) => p.id !== ME).map((p) => (
        <button key={p.id} className="ta-ch" onClick={() => setCh("random")}><Avatar name={p.name} color={p.color} size={20} /> <span>{p.name.split(" ")[0]}</span><i className="ta-on" /></button>
      ))}
    </nav>
  );
  if (mobile && !ch) return <div className="ta-page">{list}</div>;
  return (
    <div className="ta-chat">
      {!mobile && list}
      <section className="ta-conv" aria-label={`#${ch}`}>
        <header className="ta-conv__h">
          {mobile && <button className="ta-icon" onClick={() => setCh("")} aria-label="Back to channels"><ChevronLeft size={20} /></button>}
          <div><h2># {meta?.name}</h2><p className="ta-sub">{meta?.topic} · {PEOPLE.length} members</p></div>
          {!mobile && <span className="ta-stack">{PEOPLE.slice(0, 5).map((p) => <Avatar key={p.id} name={p.name} color={p.color} size={26} ring="#101828" />)}</span>}
        </header>
        <div className="ta-msgs d-scroll">
          {msgs.map((m, i) => {
            const p = person(m.who);
            return (
              <div key={i} className={cx("ta-msg", m.who === ME && "is-me")}>
                <Avatar name={p.name} color={p.color} size={32} />
                <div><p className="ta-msg__h"><b>{p.name}</b><time>{m.t}</time></p><p className="ta-msg__b">{m.text}</p></div>
              </div>
            );
          })}
          {typing && <div className="ta-typing" aria-live="polite"><i /><i /><i /> typing…</div>}
          <div ref={end} />
        </div>
        <form className="ta-compose" onSubmit={send}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={`Message #${meta?.name}`} aria-label="Message" />
          <button className="ta-send" type="submit" aria-label="Send" disabled={!text.trim()}><Send size={16} /></button>
        </form>
      </section>
    </div>
  );
}

/* ───────────────────────── Actions (kanban) ───────────────────────── */
export function Actions({ s, d, mobile, newTask, openTask }: VP) {
  const [col, setCol] = useState<Col>("doing");
  const [over, setOver] = useState<Col | null>(null);
  const [who, setWho] = useState<string>("all");
  const tasks = s.tasks.filter((t) => who === "all" || t.who === who);
  const cols = mobile ? COLS.filter((c) => c.id === col) : COLS;
  return (
    <div className="ta-page ta-page--board">
      <header className="ta-hello">
        <div><p className="ta-eyebrow">Sprint 48 · ends Friday</p><h1>Actions</h1></div>
        {!mobile && <div className="ta-hello__acts"><button className="ta-btn ta-btn--red" onClick={() => newTask()}><Plus size={16} /> New task</button></div>}
      </header>
      <div className="ta-filter">
        <button className={cx("ta-chip", who === "all" && "is-on")} onClick={() => setWho("all")}>Everyone</button>
        {PEOPLE.filter((p) => ["marco", "ana", "carlo", "priya", "jordan"].includes(p.id)).map((p) => (
          <button key={p.id} className={cx("ta-chip", who === p.id && "is-on")} onClick={() => setWho(p.id)}><Avatar name={p.name} color={p.color} size={18} />{p.name.split(" ")[0]}</button>
        ))}
      </div>
      {mobile && (
        <div className="ta-seg" role="tablist">
          {COLS.map((c) => <button key={c.id} role="tab" aria-selected={col === c.id} className={cx(col === c.id && "is-on")} onClick={() => setCol(c.id)}>{c.name}<b>{tasks.filter((t) => t.col === c.id).length}</b></button>)}
        </div>
      )}
      <div className="ta-board">
        {cols.map((c) => {
          const items = tasks.filter((t) => t.col === c.id);
          return (
            <section key={c.id} className={cx("ta-col", over === c.id && "is-over")} aria-label={c.name}
              onDragOver={(e) => { e.preventDefault(); setOver(c.id); }} onDragLeave={() => setOver((o) => (o === c.id ? null : o))}
              onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData("text/plain"); if (id) d({ type: "move", id, col: c.id }); setOver(null); }}>
              {!mobile && <header><h2>{c.name}</h2><b>{items.length}</b><button className="ta-icon" onClick={() => newTask(c.id)} aria-label={`Add task to ${c.name}`}><Plus size={15} /></button></header>}
              <div className="ta-cards d-scroll">
                {items.map((t) => <Card key={t.id} t={t} onOpen={() => openTask(t.id)} />)}
                {items.length === 0 && <p className="ta-empty">Nothing here. Drop a card or add one.</p>}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Card({ t, onOpen }: { t: Task; onOpen: () => void }) {
  const p = person(t.who);
  const done = t.checks.filter((c) => c.d).length;
  return (
    <button className="ta-task" draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", t.id)} onClick={onOpen}>
      <span className="ta-task__top"><span className="ta-tag">{t.tag}</span><i className="ta-dot" style={{ background: priColor[t.pri] }} title={`${t.pri} priority`} /></span>
      <span className="ta-task__t">{t.title}</span>
      <span className="ta-task__f">
        <small>{t.id}</small>
        {t.checks.length > 0 && <small className="ta-prog"><Check size={12} /> {done}/{t.checks.length}</small>}
        <small>{t.due}</small>
        <Avatar name={p.name} color={p.color} size={22} />
      </span>
    </button>
  );
}

export function TaskSheet({ t, onClose, d, say }: { t: Task | undefined; onClose: () => void; d: Dispatch<Act>; say: (m: string) => void }) {
  if (!t) return null;
  const p = person(t.who);
  return (
    <Sheet open onClose={onClose} title={t.id}>
      <div className="ta-detail">
        <h3>{t.title}</h3>
        <div className="ta-meta">
          <span><i>Assignee</i><Avatar name={p.name} color={p.color} size={20} /> {p.name}</span>
          <span><i>Priority</i><i className="ta-dot" style={{ background: priColor[t.pri] }} /> {t.pri}</span>
          <span><i>Due</i>{t.due}</span>
          <span><i>Tag</i>{t.tag}</span>
        </div>
        {t.desc && <p className="ta-sub">{t.desc}</p>}
        <p className="ta-eyebrow" style={{ marginTop: 16 }}>Status</p>
        <div className="ta-seg ta-seg--wrap">{COLS.map((c) => <button key={c.id} className={cx(t.col === c.id && "is-on")} onClick={() => { d({ type: "move", id: t.id, col: c.id }); say(`Moved to ${c.name}`); }}>{c.name}</button>)}</div>
        {t.checks.length > 0 && (
          <>
            <p className="ta-eyebrow" style={{ marginTop: 16 }}>Checklist</p>
            <ul className="ta-checks">{t.checks.map((c, i) => <li key={i}><button className={cx("ta-checkrow", c.d && "is-done")} onClick={() => d({ type: "check", id: t.id, i })}><span className="ta-check">{c.d && <Check size={12} strokeWidth={3} />}</span>{c.t}</button></li>)}</ul>
          </>
        )}
      </div>
    </Sheet>
  );
}

/* ───────────────────────── Calendar ───────────────────────── */
export function Calendar({ s, now, mobile, newMeeting }: VP) {
  const base = now ?? new Date();
  const [sel, setSel] = useState(0);
  const [off, setOff] = useState(0);
  const first = new Date(base.getFullYear(), base.getMonth() + off, 1);
  const startPad = first.getDay();
  const dim = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((startPad + dim) / 7) * 7 }, (_, i) => i - startPad + 1);
  const dayOff = (n: number) => Math.round((+new Date(first.getFullYear(), first.getMonth(), n) - +new Date(base.getFullYear(), base.getMonth(), base.getDate())) / 864e5);
  const evs = (o: number) => s.events.filter((e) => e.day === o).sort((a, b) => a.time.localeCompare(b.time));
  const selDate = addDays(new Date(base.getFullYear(), base.getMonth(), base.getDate()), sel);
  return (
    <div className="ta-page">
      <header className="ta-hello">
        <div><p className="ta-eyebrow">Calendar</p><h1>{first.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h1></div>
        <div className="ta-hello__acts">
          <button className="ta-icon ta-icon--b" onClick={() => setOff((o) => o - 1)} aria-label="Previous month"><ChevronLeft size={18} /></button>
          <button className="ta-icon ta-icon--b" onClick={() => setOff((o) => o + 1)} aria-label="Next month"><ChevronRight size={18} /></button>
          {!mobile && <button className="ta-btn ta-btn--red" onClick={newMeeting}><Plus size={16} /> New meeting</button>}
        </div>
      </header>
      <div className="ta-cal">
        <div className="ta-month" role="grid" aria-label="Month">
          {["S", "M", "T", "W", "T", "F", "S"].map((w, i) => <span key={i} className="ta-dow">{mobile ? w : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][i]}</span>)}
          {cells.map((n, i) => {
            const inM = n >= 1 && n <= dim;
            const o = inM ? dayOff(n) : 9999;
            const list = inM ? evs(o) : [];
            return (
              <button key={i} disabled={!inM} className={cx("ta-day", o === 0 && "is-today", o === sel && "is-sel")} onClick={() => setSel(o)} aria-label={inM ? `${n}, ${list.length} events` : undefined}>
                <span>{inM ? n : ""}</span>
                {!mobile && list.slice(0, 2).map((e) => <em key={e.id} data-k={e.kind}>{e.time} {e.title}</em>)}
                {mobile && list.length > 0 && <span className="ta-dots">{list.slice(0, 3).map((e) => <i key={e.id} data-k={e.kind} />)}</span>}
                {!mobile && list.length > 2 && <small>+{list.length - 2} more</small>}
              </button>
            );
          })}
        </div>
        <aside className="ta-card ta-side">
          <p className="ta-eyebrow">{selDate.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}</p>
          {evs(sel).length === 0 && <p className="ta-sub" style={{ marginTop: 10 }}>No meetings. Good day for focus work.</p>}
          <ul className="ta-timeline">
            {evs(sel).map((e) => (
              <li key={e.id} data-k={e.kind}><time>{e.time}</time><div><b>{e.title}</b><small>{e.len} min · {e.who.map((w) => person(w).name.split(" ")[0]).join(", ")}</small></div></li>
            ))}
          </ul>
          <button className="ta-btn" style={{ marginTop: 14, width: "100%" }} onClick={newMeeting}><Plus size={15} /> Add meeting</button>
          <div className="ta-avail">
            <p className="ta-eyebrow">Shared availability</p>
            <p className="ta-sub">Best overlap between Manila and Chicago is 20:00–23:00 PH, which is 06:00–09:00 CST.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ───────────────────────── Team ───────────────────────── */
export function Team({ mobile }: VP) {
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("All");
  const [tab, setTab] = useState<"dir" | "org">("dir");
  const [open, setOpen] = useState<string | null>(null);
  const depts = ["All", ...Array.from(new Set(PEOPLE.map((p) => p.dept)))];
  const list = PEOPLE.filter((p) => (dept === "All" || p.dept === dept) && (p.name + p.role + p.city).toLowerCase().includes(q.toLowerCase()));
  const now = useMemo(() => new Date(), []);
  const kids = (id: string) => PEOPLE.filter((p) => p.boss === id);
  const Node = ({ id }: { id: string }) => {
    const p = person(id);
    const k = kids(id);
    return (
      <li>
        <button className="ta-node" onClick={() => setOpen(id)}><Avatar name={p.name} color={p.color} size={34} /><b>{p.name}</b><small>{p.role}</small></button>
        {k.length > 0 && <ul>{k.map((c) => <Node key={c.id} id={c.id} />)}</ul>}
      </li>
    );
  };
  const sel = open ? person(open) : null;
  return (
    <div className="ta-page">
      <header className="ta-hello"><div><p className="ta-eyebrow">{PEOPLE.length} people · 8 time zones</p><h1>Team</h1></div>
        <div className="ta-seg"><button className={cx(tab === "dir" && "is-on")} onClick={() => setTab("dir")}>Directory</button><button className={cx(tab === "org" && "is-on")} onClick={() => setTab("org")}>Org chart</button></div>
      </header>
      {tab === "dir" ? (
        <>
          <div className="ta-filter">
            <label className="ta-search"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, role or city" aria-label="Search people" /></label>
            {depts.map((x) => <button key={x} className={cx("ta-chip", dept === x && "is-on")} onClick={() => setDept(x)}>{x}</button>)}
          </div>
          <div className="ta-people">
            {list.map((p) => (
              <button key={p.id} className="ta-card ta-person" onClick={() => setOpen(p.id)}>
                <Avatar name={p.name} color={p.color} size={46} />
                <b>{p.name}</b><small>{p.role}</small>
                <span className="ta-loc"><MapPin size={12} /> {p.city} · {fmtTime(now, p.tz)}</span>
              </button>
            ))}
            {list.length === 0 && <p className="ta-empty">No one matches that search.</p>}
          </div>
        </>
      ) : (
        <div className={cx("ta-org d-scroll", mobile && "is-m")}><ul className="ta-tree"><Node id="dana" /></ul></div>
      )}
      <Sheet open={!!sel} onClose={() => setOpen(null)} title={sel?.name ?? ""}>
        {sel && (
          <div className="ta-detail">
            <div className="ta-profile"><Avatar name={sel.name} color={sel.color} size={64} /><div><h3>{sel.name}</h3><p className="ta-sub">{sel.role} · {sel.dept}</p></div></div>
            <div className="ta-meta"><span><i>Based in</i>{sel.city}</span><span><i>Local time</i>{fmtTime(now, sel.tz)}</span><span><i>Reports to</i>{sel.boss ? person(sel.boss).name : "Founders"}</span></div>
            <a className="ta-btn" style={{ marginTop: 14 }} href={`mailto:${sel.email}`}><Mail size={15} /> {sel.email}</a>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ───────────────────────── Reports ───────────────────────── */
export function Reports({ s, d, say }: VP) {
  const [rep, setRep] = useState<string | null>(null);
  const [prog, setProg] = useState(0);
  const r = REPORTS.find((x) => x.id === rep);
  useEffect(() => {
    if (!rep) return;
    setProg(0);
    const t = setInterval(() => setProg((p) => (p >= 100 ? 100 : p + 5)), 90);
    return () => clearInterval(t);
  }, [rep]);
  useEffect(() => { if (prog === 100) d({ type: "report" }); }, [prog, d]);
  const doneN = s.tasks.filter((t) => t.col === "done").length;
  return (
    <div className="ta-page">
      <header className="ta-hello"><div><p className="ta-eyebrow">Document center</p><h1>Reports</h1></div></header>
      <p className="ta-sub" style={{ maxWidth: 520 }}>Pick a template and TeamApp fills it from the board, calendar and channels.{s.reports > 0 && ` ${s.reports} generated this session.`}</p>
      <div className="ta-tpls">
        {REPORTS.map((x) => (
          <button key={x.id} className="ta-card ta-tpl" onClick={() => setRep(x.id)}>
            <span className="ta-tpl__art" style={{ ["--c" as string]: x.color }}><i /><i /><i /><i /></span>
            <b>{x.name}</b><small>{x.blurb}</small><span className="ta-tpl__f">~{x.mins} min <ArrowUpRight size={14} /></span>
          </button>
        ))}
      </div>
      <Sheet open={!!r} onClose={() => setRep(null)} title={r?.name ?? ""} wide>
        {r && (
          <div className="ta-doc">
            <div className="ta-bar"><i style={{ width: `${prog}%`, background: r.color }} /></div>
            <p className="ta-sub">{prog < 100 ? ["Collecting tasks…", "Reading calendar…", "Summarising channels…", "Formatting…"][Math.min(3, Math.floor(prog / 26))] : "Ready. Review and send."}</p>
            <div className={cx("ta-paper", prog < 100 && "is-wait")}>
              <h3>{r.name} · {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })}</h3>
              <div className="ta-kpis"><span><b>{doneN}</b>done</span><span><b>{s.tasks.filter((t) => t.col === "doing").length}</b>in progress</span><span><b>{s.events.filter((e) => e.day >= 0 && e.day < 7).length}</b>meetings</span></div>
              <h4>Highlights</h4>
              <ul><li>Launcher tiles in review; QA starts Thursday.</li><li>Timezone drift reproduced and scoped.</li><li>EDI acknowledgement delay closed with a new alert threshold.</li></ul>
              <h4>Blockers</h4>
              <ul><li>November AR export pending from Finance.</li></ul>
            </div>
            <div className="ta-row2"><button className="ta-btn" onClick={() => { say("Copied link to report"); setRep(null); }}>Copy link</button><button className="ta-btn ta-btn--red" disabled={prog < 100} onClick={() => { say("Report sent to #announcements"); setRep(null); }}>Send to #announcements</button></div>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ───────────────────────── World clock ───────────────────────── */
function Analog({ now, tz, size = 56 }: { now: Date; tz: string; size?: number }) {
  const [h, m] = fmtTime(now, tz).split(":").map(Number) as [number, number];
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <circle cx="30" cy="30" r="28" fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="1.5" />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1="30" y1="4" x2="30" y2={i % 3 ? 6.5 : 8} stroke="rgba(255,255,255,.35)" strokeWidth="1.2" transform={`rotate(${i * 30} 30 30)`} />)}
      <line x1="30" y1="30" x2="30" y2="16" stroke="#EAF0FA" strokeWidth="2.6" strokeLinecap="round" transform={`rotate(${ha} 30 30)`} />
      <line x1="30" y1="30" x2="30" y2="9" stroke="#F0252F" strokeWidth="1.8" strokeLinecap="round" transform={`rotate(${ma} 30 30)`} />
      <circle cx="30" cy="30" r="2.4" fill="#EAF0FA" />
    </svg>
  );
}

/** For each Manila hour 0-23, is it 08:00-19:00 in `tz`? */
const work = (tz: string, now: Date) => Array.from({ length: 24 }, (_, i) => {
  const hh = Number(fmtTime(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), i - 8)), tz, { hour: "2-digit", hour12: false }));
  return hh >= 8 && hh < 19;
});

export function WorldClock({ now: n, mobile }: VP) {
  const now = n ?? new Date();
  const [hour, setHour] = useState(20);
  const picks = ["Manila", "Houston", "London", "Sydney"].map((x) => CITIES.find((c) => c.name === x)!);
  const manilaToUtc = hour - 8;
  const localHour = (tz: string) => {
    const base = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), manilaToUtc, 0));
    return Number(fmtTime(base, tz, { hour: "2-digit", hour12: false }));
  };
  const offsetVsManila = (tz: string) => {
    const a = Number(fmtTime(now, tz, { hour: "2-digit", hour12: false })) * 60 + Number(fmtTime(now, tz, { minute: "2-digit" }));
    const b = Number(fmtTime(now, "Asia/Manila", { hour: "2-digit", hour12: false })) * 60 + Number(fmtTime(now, "Asia/Manila", { minute: "2-digit" }));
    let diff = Math.round((a - b) / 60);
    if (diff > 12) diff -= 24;
    if (diff < -12) diff += 24;
    return diff;
  };
  return (
    <div className="ta-page">
      <header className="ta-hello"><div><p className="ta-eyebrow">Live</p><h1>World clock</h1></div></header>
      <div className="ta-clocks">
        {CITIES.map((c) => {
          const hr = Number(fmtTime(now, c.tz, { hour: "2-digit", hour12: false }));
          const day = hr >= 6 && hr < 18;
          const diff = offsetVsManila(c.tz);
          return (
            <article key={c.name} className="ta-card ta-clock">
              <Analog now={now} tz={c.tz} size={mobile ? 46 : 58} />
              <div><b>{c.name}</b><p className="ta-time">{fmtTime(now, c.tz)}</p><small>{diff === 0 ? "Your time" : `${diff > 0 ? "+" : ""}${diff}h vs Manila`}</small></div>
              <span className="ta-sun" title={day ? "Daytime" : "Night"}>{day ? <Sun size={16} /> : <Moon size={16} />}</span>
            </article>
          );
        })}
      </div>
      <section className="ta-card ta-plan" aria-label="Meeting planner">
        <div className="ta-card__h"><h2>Meeting planner</h2><p className="ta-sub">Drag to pick a start time in Manila</p></div>
        <input type="range" min={0} max={23} value={hour} onChange={(e) => setHour(Number(e.target.value))} aria-label="Meeting hour in Manila" />
        <div className="ta-plan__rows">
          {picks.map((c) => {
            const lh = localHour(c.tz);
            const ok = lh >= 8 && lh < 19;
            return (
              <div key={c.name} className="ta-plan__row">
                <span>{c.name}</span>
                <div className="ta-hours">{work(c.tz, now).map((w, i) => <i key={i} data-w={w ? "1" : "0"} data-now={i === hour ? "1" : "0"} />)}</div>
                <b className={ok ? "is-ok" : "is-no"}>{String(lh).padStart(2, "0")}:00 {ok ? "good" : "off hours"}</b>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/* ───────────────────────── Systems ───────────────────────── */
export function Systems({ mobile }: VP) {
  return (
    <div className="ta-page">
      <header className="ta-hello"><div><p className="ta-eyebrow">One front door</p><h1>Connected systems</h1></div></header>
      <div className={cx("ta-sys", mobile && "is-m")}>
        {SYSTEMS.map((x) => (
          <Link key={x.name} href={`/work/${x.slug}`} className="ta-card ta-syst">
            <span className="ta-syst__h"><i style={{ background: x.color }} />{x.name}<ArrowUpRight size={16} /></span>
            <small>{x.sub}</small>
            <Spark data={x.data} color={x.color} w={mobile ? 260 : 200} h={40} />
            <span className="ta-syst__f"><i className="ta-on" /> Operational · synced 2m ago</span>
          </Link>
        ))}
      </div>
      <p className="ta-sub" style={{ marginTop: 16 }}>Each tile opens its own case study in this portfolio.</p>
    </div>
  );
}
