"use client";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/jetbrains-mono";
import { Bell, CalendarDays, Command, FileText, Globe, Grid2x2, Hash, House, KanbanSquare, MoreHorizontal, Search, Users } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { Avatar, Sheet, cx, fmtTime, useNow, useToast } from "../../kit";
import type { DemoProps } from "../../types";
import "./teamapp.css";
import { COLS, ME, PEOPLE, person, type Col, type Task } from "./data";
import { init, reduce } from "./store";
import { Actions, Calendar, Channels, Home, Reports, Systems, TaskSheet, Team, WorldClock, type View, type VP } from "./views";

const NAV: { id: View; label: string; icon: typeof House }[] = [
  { id: "home", label: "Home", icon: House },
  { id: "channels", label: "Channels", icon: Hash },
  { id: "actions", label: "Actions", icon: KanbanSquare },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "team", label: "Team", icon: Users },
  { id: "reports", label: "Reports", icon: FileText },
  { id: "clock", label: "World clock", icon: Globe },
  { id: "systems", label: "Systems", icon: Grid2x2 },
];

export default function TeamApp({ mode }: DemoProps) {
  const mobile = mode === "mobile";
  const [s, d] = useReducer(reduce, init);
  const [view, setView] = useState<View>("home");
  const now = useNow(1000);
  const [toast, say] = useToast();
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<null | { kind: "task"; col: Col } | { kind: "meeting" }>(null);
  const [pal, setPal] = useState(false);
  const [bell, setBell] = useState(false);
  const [more, setMore] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  const go = useCallback((v: View) => { setView(v); setPal(false); setMore(false); scroller.current?.scrollTo({ top: 0 }); }, []);
  const vp: VP = { s, d, mobile, go, now, say, openTask: setOpenId, newTask: (col = "todo") => setForm({ kind: "task", col }), newMeeting: () => setForm({ kind: "meeting" }) };
  const unread = s.notifs.filter((n) => !n.read).length;

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPal(true); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const page = {
    home: <Home {...vp} />, channels: <Channels {...vp} />, actions: <Actions {...vp} />, calendar: <Calendar {...vp} />,
    team: <Team {...vp} />, reports: <Reports {...vp} />, clock: <WorldClock {...vp} />, systems: <Systems {...vp} />,
  }[view];

  return (
    <div className="da ta" data-mode={mode}>
      {!mobile && (
        <aside className="ta-side-nav">
          <button className="ta-logo" onClick={() => go("home")} aria-label="TeamApp home"><Image loading="eager" src="/media/teamapp/logo-dark.svg" alt="TeamApp" width={260} height={64} unoptimized /></button>
          <nav aria-label="Primary">
            {NAV.map((n) => (
              <button key={n.id} className={cx("ta-nav", view === n.id && "is-on")} aria-current={view === n.id ? "page" : undefined} onClick={() => go(n.id)}>
                <n.icon size={18} /> {n.label}
                {n.id === "channels" && Object.values(s.unread).reduce((a, b) => a + b, 0) > 0 && <b>{Object.values(s.unread).reduce((a, b) => a + b, 0)}</b>}
              </button>
            ))}
          </nav>
          <div className="ta-me"><Avatar name={person(ME).name} color={person(ME).color} size={34} /><span><b>{person(ME).name}</b><small>{person(ME).role}</small></span></div>
        </aside>
      )}
      <div className="ta-main">
        <header className="ta-top">
          {mobile ? <Image loading="eager" className="ta-top__logo" src="/media/teamapp/logo-dark.svg" alt="TeamApp" width={260} height={64} unoptimized /> : null}
          <button className="ta-searchbtn" onClick={() => setPal(true)} aria-label="Search"><Search size={16} />{!mobile && <><span>Search people, tasks, pages</span><kbd><Command size={11} />K</kbd></>}</button>
          <div className="ta-clockpair" aria-label="Local times">
            <span><small>PH</small><b>{now ? fmtTime(now, "Asia/Manila") : "--:--"}</b></span>
            <span><small>CST</small><b>{now ? fmtTime(now, "America/Chicago") : "--:--"}</b></span>
          </div>
          <div className="ta-bellwrap">
            <button className="ta-icon ta-icon--b" onClick={() => { setBell((b) => !b); if (!bell) d({ type: "notifs" }); }} aria-label={`Notifications${unread ? `, ${unread} new` : ""}`}><Bell size={17} />{unread > 0 && <i className="ta-badge">{unread}</i>}</button>
            {bell && (
              <div className="ta-pop" role="menu">
                <p className="ta-eyebrow">Notifications</p>
                {s.notifs.map((n) => <p key={n.id} className="ta-pop__i">{n.text}<small>{n.t} ago</small></p>)}
              </div>
            )}
          </div>
          {!mobile && <Avatar name={person(ME).name} color={person(ME).color} size={34} />}
        </header>
        <main className="ta-view d-scroll" ref={scroller} onClick={() => bell && setBell(false)}>{page}</main>
      </div>

      {mobile && (
        <nav className="ta-tabs" aria-label="Primary">
          {([["home", House, "Home"], ["channels", Hash, "Chat"], ["actions", KanbanSquare, "Tasks"], ["calendar", CalendarDays, "Calendar"]] as const).map(([id, I, l]) => (
            <button key={id} className={cx(view === id && "is-on")} onClick={() => go(id)}><I size={21} /><span>{l}</span></button>
          ))}
          <button className={cx(["team", "reports", "clock", "systems"].includes(view) && "is-on")} onClick={() => setMore(true)}><MoreHorizontal size={21} /><span>More</span></button>
        </nav>
      )}

      <Sheet open={more} onClose={() => setMore(false)} title="More">
        <div className="ta-more">{NAV.filter((n) => ["team", "reports", "clock", "systems"].includes(n.id)).map((n) => <button key={n.id} onClick={() => go(n.id)}><n.icon size={20} />{n.label}</button>)}</div>
      </Sheet>
      <TaskSheet t={s.tasks.find((t) => t.id === openId)} onClose={() => setOpenId(null)} d={d} say={say} />
      <NewForm form={form} onClose={() => setForm(null)} onTask={(t) => { d({ type: "task", task: t }); setForm(null); say(`${t.id} created`); }} onMeeting={(ev) => { d({ type: "event", ev }); setForm(null); say("Meeting scheduled"); }} />
      <Palette open={pal} onClose={() => setPal(false)} go={go} s={s} open_={(id) => { setPal(false); setOpenId(id); }} />
      {toast}
    </div>
  );
}

function NewForm({ form, onClose, onTask, onMeeting }: { form: null | { kind: "task"; col: Col } | { kind: "meeting" }; onClose: () => void; onTask: (t: Task) => void; onMeeting: (e: import("./data").Ev) => void }) {
  const [title, setTitle] = useState("");
  const [who, setWho] = useState(ME);
  const [pri, setPri] = useState<Task["pri"]>("med");
  const [time, setTime] = useState("10:00");
  const [day, setDay] = useState(1);
  useEffect(() => { if (form) { setTitle(""); setPri("med"); setWho(ME); } }, [form]);
  if (!form) return null;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = title.trim() || (form.kind === "task" ? "Untitled task" : "New meeting");
    if (form.kind === "task") onTask({ id: `T-${160 + Math.floor(Math.random() * 90)}`, title: t, col: form.col, who, pri, due: "Fri", tag: "New", desc: "", checks: [] });
    else onMeeting({ id: `n${Date.now()}`, day, time, title: t, kind: "sync", who: [ME, who], len: 30 });
  };
  return (
    <Sheet open onClose={onClose} title={form.kind === "task" ? "New task" : "Schedule a meeting"}>
      <form className="ta-form" onSubmit={submit}>
        <label>Title<input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder={form.kind === "task" ? "What needs doing?" : "What is it about?"} /></label>
        <label>{form.kind === "task" ? "Assignee" : "With"}<select value={who} onChange={(e) => setWho(e.target.value)}>{PEOPLE.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        {form.kind === "task" ? (
          <>
            <label>Priority<select value={pri} onChange={(e) => setPri(e.target.value as Task["pri"])}><option value="high">High</option><option value="med">Medium</option><option value="low">Low</option></select></label>
            <label>Column<input value={COLS.find((c) => c.id === form.col)?.name} readOnly /></label>
          </>
        ) : (
          <>
            <label>Day<select value={day} onChange={(e) => setDay(Number(e.target.value))}>{[0, 1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n === 0 ? "Today" : n === 1 ? "Tomorrow" : `In ${n} days`}</option>)}</select></label>
            <label>Time (Manila)<input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
          </>
        )}
        <button className="ta-btn ta-btn--red" type="submit">{form.kind === "task" ? "Create task" : "Schedule"}</button>
      </form>
    </Sheet>
  );
}

function Palette({ open, onClose, go, s, open_ }: { open: boolean; onClose: () => void; go: (v: View) => void; s: import("./store").State; open_: (id: string) => void }) {
  const [q, setQ] = useState("");
  useEffect(() => { if (open) setQ(""); }, [open]);
  if (!open) return null;
  const items = [
    ...NAV.map((n) => ({ k: `p-${n.id}`, label: `Go to ${n.label}`, hint: "Page", run: () => go(n.id) })),
    ...s.tasks.map((t) => ({ k: t.id, label: t.title, hint: t.id, run: () => open_(t.id) })),
    ...PEOPLE.map((p) => ({ k: p.id, label: p.name, hint: p.role, run: () => go("team") })),
  ].filter((i) => i.label.toLowerCase().includes(q.toLowerCase())).slice(0, 7);
  return (
    <div className="ta-pal" role="dialog" aria-modal="true" aria-label="Search">
      <button className="d-sheet__scrim" onClick={onClose} aria-label="Close search" />
      <div className="ta-pal__box">
        <label><Search size={16} /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") onClose(); if (e.key === "Enter" && items[0]) items[0].run(); }} placeholder="Search people, tasks, pages…" /></label>
        <ul>{items.map((i) => <li key={i.k}><button onClick={i.run}>{i.label}<small>{i.hint}</small></button></li>)}{items.length === 0 && <li className="ta-empty">No results</li>}</ul>
      </div>
    </div>
  );
}
