"use client";
import "@fontsource-variable/sora";
import "@fontsource-variable/inter-tight";
import { ArrowUp, Bell, CalendarDays, Check, CheckSquare, FileText, Folder, Home, MessageSquare, Mic, MicOff, Plus, Sparkles, StickyNote, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { cx } from "../../kit";
import type { DemoProps } from "../../types";
import "./assist.css";

type V = "home" | "chat" | "tasks" | "cal" | "notes" | "files";
interface Task { id: number; t: string; by: "you" | "assist"; st: "todo" | "doing" | "done"; p: number }
interface Msg { me: boolean; t: string; card?: { title: string; lines: string[] } }
interface Ev { t: string; time: string; day: string; w?: string }
const NAV: [V, string, typeof Home][] = [["home", "Home", Home], ["chat", "Chats", MessageSquare], ["tasks", "Tasks", CheckSquare], ["cal", "Calendar", CalendarDays], ["notes", "Notes", StickyNote], ["files", "Files", Folder]];
const NOTES = [["Q1 roadmap sync", "Ship onboarding v2 by March. Hire a second designer. Revisit pricing after the pilot."], ["Customer call: Harbor Co.", "Wants SSO and an audit log. Renewal in April. Champion is Priya."], ["Reading list", "Shape Up, Inspired, The Mom Test."]];
const FILES = [["Weekly update.docx", "Edited 2h ago · 48 KB"], ["Roadmap Q1.pdf", "Edited yesterday · 1.2 MB"], ["Harbor Co notes.md", "Edited Mon · 6 KB"], ["Brand assets", "12 items"]];
type Isl = "idle" | "listening" | "working" | "expanded" | "done";
const WAVE = Array.from({ length: 22 }, (_, i) => i);

export default function Assist({ mode }: DemoProps) {
  const mobile = mode === "mobile";
  const [view, setView] = useState<V>(mobile ? "chat" : "home");
  const [tasks, setTasks] = useState<Task[]>([{ id: 1, t: "Review Harbor Co. contract", by: "you", st: "todo", p: 0 }, { id: 2, t: "Prepare Monday stand-up notes", by: "assist", st: "doing", p: 62 }, { id: 3, t: "Book travel for the offsite", by: "assist", st: "done", p: 100 }, { id: 4, t: "Reply to Lena about the brief", by: "you", st: "todo", p: 0 }]);
  const [events, setEvents] = useState<Ev[]>([{ t: "Design review", time: "10:30", day: "Today", w: "Priya, Marcus" }, { t: "Lunch with Alex", time: "12:30", day: "Today" }, { t: "Customer call: Harbor Co.", time: "15:00", day: "Today", w: "Priya" }, { t: "Planning", time: "09:30", day: "Tomorrow" }]);
  const [msgs, setMsgs] = useState<Msg[]>([{ me: false, t: "Good afternoon, John. You have 3 meetings today and 2 tasks I can take off your plate. What would you like to do first?" }]);
  const [activity, setActivity] = useState<string[]>(["Booked flights for the offsite (2 travellers)", "Summarised 14 unread emails into 3 actions", "Moved “Planning” to tomorrow at 09:30"]);
  const [txt, setTxt] = useState("");
  const [typing, setTyping] = useState(false);
  const [voice, setVoice] = useState(false);
  const [isl, setIsl] = useState<Isl>("idle");
  const [job, setJob] = useState<{ title: string; p: number } | null>(null);
  const [hey, setHey] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const idc = useRef(10);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, typing, view]);

  // Assist's ongoing task progress
  useEffect(() => {
    const t = setInterval(() => setTasks((l) => l.map((x) => (x.st === "doing" && x.by === "assist" ? (x.p >= 100 ? { ...x, st: "done", p: 100 } : { ...x, p: Math.min(100, x.p + 3) }) : x))), 900);
    return () => clearInterval(t);
  }, []);
  // Island: track running job
  useEffect(() => {
    if (!job) return;
    const t = setInterval(() => setJob((j) => (j ? { ...j, p: Math.min(100, j.p + 7) } : j)), 450);
    return () => clearInterval(t);
  }, [job?.title]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (job && job.p >= 100) { setIsl("done"); setActivity((a) => [`Finished: ${job.title}`, ...a].slice(0, 6)); setMsgs((m) => [...m, { me: false, t: "All done. Here’s a draft you can edit or send.", card: { title: job.title, lines: ["Shipped onboarding v2 to 20% of accounts", "Two design reviews completed, one blocked on copy", "Next: pricing test and SSO scoping"] } }]); const t = setTimeout(() => { setJob(null); setIsl("idle"); }, 2400); return () => clearTimeout(t); }
  }, [job?.p]); // eslint-disable-line react-hooks/exhaustive-deps

  const say = useCallback((t: string, card?: Msg["card"]) => { setTyping(true); setTimeout(() => { setTyping(false); setMsgs((m) => [...m, { me: false, t, card }]); }, 900); }, []);
  const send = (raw: string) => {
    const q = raw.trim(); if (!q) return; setMsgs((m) => [...m, { me: true, t: q }]); setTxt(""); const s = q.toLowerCase();
    if (/(draft|email|update|write)/.test(s)) { say("On it. I’ll draft the weekly update from your notes and last week’s tasks. You can keep working."); setTimeout(() => { setJob({ title: "Weekly update", p: 6 }); if (mobile) setIsl("working"); setTasks((l) => [{ id: idc.current++, t: "Draft weekly update", by: "assist", st: "doing", p: 6 }, ...l]); }, 900); }
    else if (/(schedule|meeting|book|calendar)/.test(s)) { setEvents((e) => [...e, { t: "Catch-up with Priya", time: "10:00", day: "Tomorrow", w: "Priya" }]); setActivity((a) => ["Scheduled “Catch-up with Priya” tomorrow 10:00", ...a].slice(0, 6)); say("Done. I found a free slot tomorrow at 10:00 and sent Priya an invite. It’s on your calendar."); }
    else if (/(summar|notes|recap)/.test(s)) say("Here’s the short version of your recent notes:", { title: "Summary", lines: [NOTES[0]![1]!, NOTES[1]![1]!] });
    else if (/(task|remind|todo|to-do)/.test(s)) { setTasks((l) => [...l, { id: idc.current++, t: q.replace(/^(add|create|remind me to)\s*(a )?(task )?(to )?/i, "") || q, by: "you", st: "todo", p: 0 }]); say("Added to your tasks. I’ll nudge you before it’s due."); }
    else say("I can draft updates and emails, schedule meetings, summarise notes and add tasks. Try “draft the weekly update” or “schedule a catch-up with Priya”.");
  };
  const toggleTask = (id: number) => setTasks((l) => l.map((x) => (x.id === id ? { ...x, st: x.st === "done" ? "todo" : "done", p: x.st === "done" ? 0 : 100 } : x)));
  const heyAssist = () => { setHey(true); setIsl("listening"); setTimeout(() => { setIsl("idle"); setHey(false); setView("cal"); setTimeout(() => say("Your next meeting is the Design review at 10:30 with Priya and Marcus. Want me to send the agenda?"), 300); }, 3200); setView("cal"); };
  const toggleIsl = () => setIsl((s) => (s === "working" ? "expanded" : s === "expanded" ? "working" : s));

  const Composer = (
    <form className="as-comp" onSubmit={(e) => { e.preventDefault(); send(txt); }}>
      <button type="button" className={cx("as-mic", voice && "is-on")} onClick={() => { setVoice((v) => !v); if (!voice) setTimeout(() => setVoice(false), 3500); }} aria-pressed={voice} aria-label="Voice input">{voice ? <MicOff size={18} /> : <Mic size={18} />}</button>
      {voice ? <div className="as-wave" aria-label="Listening">{WAVE.map((i) => <i key={i} style={{ animationDelay: `${i * 70}ms` }} />)}<span>Listening…</span></div> : <input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Ask Assist to do something" aria-label="Message Assist" />}
      <button className="as-send" aria-label="Send"><ArrowUp size={18} /></button>
    </form>
  );
  const Chat = (
    <div className="as-chat"><div className="as-log d-scroll">{msgs.map((m, i) => <div key={i} className={cx("as-msg", m.me && "is-me")}>{!m.me && <span className="as-bot"><Image loading="eager" src="/media/assist/logo.webp" alt="" width={117} height={113} unoptimized /></span>}<div><p>{m.t}</p>{m.card && <div className="as-card"><b><FileText size={14} />{m.card.title}</b><ul>{m.card.lines.map((l) => <li key={l}>{l}</li>)}</ul><div><button onClick={() => setView("files")}>Open</button><button>Copy</button></div></div>}</div></div>)}{typing && <div className="as-msg"><span className="as-bot"><Image loading="eager" src="/media/assist/logo.webp" alt="" width={117} height={113} unoptimized /></span><p className="as-typing"><i /><i /><i /></p></div>}<div ref={end} /></div>
      <div className="as-sugg">{["Draft the weekly update", "Schedule a catch-up with Priya", "Summarise my notes", "Add a task to call the vendor"].map((s) => <button key={s} onClick={() => send(s)}>{s}</button>)}</div>{Composer}</div>
  );
  const TaskList = ({ compact }: { compact?: boolean }) => (
    <ul className="as-tasks">{tasks.filter((t) => !compact || t.st !== "done").slice(0, compact ? 4 : 20).map((t) => <li key={t.id} className={cx(t.st === "done" && "is-done")}><button onClick={() => toggleTask(t.id)} role="checkbox" aria-checked={t.st === "done"} aria-label={t.t}>{t.st === "done" && <Check size={13} />}</button><span><b>{t.t}</b>{t.st === "doing" ? <div className="as-bar"><i style={{ width: `${t.p}%` }} /></div> : <small>{t.by === "assist" ? "Assist" : "You"}{t.st === "done" ? " · done" : ""}</small>}</span>{t.by === "assist" && <em>{t.st === "doing" ? `${t.p}%` : "Assist"}</em>}</li>)}</ul>
  );
  const Events = ({ day }: { day?: string }) => <ul className="as-events">{events.filter((e) => !day || e.day === day).sort((a, b) => a.time.localeCompare(b.time)).map((e, i) => <li key={e.t + i}><time>{e.time}</time><span><b>{e.t}</b>{e.w && <small>{e.w}</small>}</span></li>)}</ul>;
  const body = (v: V) => v === "chat" ? Chat : v === "tasks" ? <div className="as-pad"><h2>Tasks</h2><TaskList /><button className="as-add" onClick={() => { setTasks((l) => [...l, { id: idc.current++, t: "New task", by: "you", st: "todo", p: 0 }]); }}><Plus size={15} />Add task</button></div> : v === "cal" ? <div className="as-pad"><h2>Calendar</h2><h4>Today</h4><Events day="Today" /><h4>Tomorrow</h4><Events day="Tomorrow" /></div> : v === "notes" ? <div className="as-pad"><h2>Notes</h2><div className="as-notes">{NOTES.map(([t, d]) => <article key={t}><b>{t}</b><p>{d}</p></article>)}</div></div> : v === "files" ? <div className="as-pad"><h2>Files</h2><ul className="as-files">{FILES.map(([t, d]) => <li key={t}><FileText size={18} /><span><b>{t}</b><small>{d}</small></span></li>)}</ul></div> : null;

  if (mobile) {
    const tabs: [V, string, typeof Home][] = [["chat", "Chat", MessageSquare], ["tasks", "Tasks", CheckSquare], ["cal", "Calendar", CalendarDays], ["notes", "Notes", StickyNote]];
    return (
      <div className="da as" data-mode="mobile">
        <div className={cx("as-isl", `is-${isl}`)} onClick={toggleIsl} role={isl === "working" || isl === "expanded" ? "button" : undefined} aria-label="Live activity">
          {isl === "listening" && <div className="as-isl__listen"><div className="as-wave as-wave--sm">{WAVE.slice(0, 16).map((i) => <i key={i} style={{ animationDelay: `${i * 60}ms` }} />)}</div><span>Hey Assist</span></div>}
          {(isl === "working" || isl === "expanded") && job && <><div className="as-isl__row"><Image loading="eager" src="/media/assist/logo.webp" alt="" width={117} height={113} unoptimized /><span>{isl === "working" ? job.title : "Assist is working"}</span><b>{job.p}%</b></div>{isl === "expanded" && <div className="as-isl__more"><p>{job.title}</p><div className="as-bar"><i style={{ width: `${job.p}%` }} /></div><div className="as-isl__btns"><button onClick={(e) => { e.stopPropagation(); setJob(null); setIsl("idle"); }}>Stop</button><button onClick={(e) => { e.stopPropagation(); setIsl("working"); }}>Hide</button></div></div>}</>}
          {isl === "done" && <div className="as-isl__row"><Check size={16} /><span>Done</span></div>}
        </div>
        <header className="as-mh"><Image loading="eager" src="/media/assist/logo.webp" alt="Assist" width={117} height={113} unoptimized /><div><b>Assist</b><small>{job ? "Working on a task" : "Ready"}</small></div><button className="as-hey" onClick={heyAssist} disabled={hey}><Sparkles size={14} />Hey Assist</button></header>
        <main className="as-mmain">{body(view)}</main>
        {hey && <div className="as-heycard"><div className="as-wave as-wave--sm">{WAVE.slice(0, 14).map((i) => <i key={i} style={{ animationDelay: `${i * 70}ms` }} />)}</div><p>“What’s my next meeting?”</p></div>}
        <nav className="as-tabs">{tabs.map(([id, l, I]) => <button key={id} className={cx(view === id && "is-on")} onClick={() => setView(id)}><I size={20} /><span>{l}</span></button>)}</nav>
      </div>
    );
  }

  return (
    <div className="da as" data-mode="web">
      <aside className="as-side"><Image loading="eager" className="as-side__logo" src="/media/assist/logo.webp" alt="Desk Assist" width={117} height={113} unoptimized /><b className="as-side__name">Desk Assist</b>
        <nav>{NAV.map(([id, l, I]) => <button key={id} className={cx(view === id && "is-on")} onClick={() => setView(id)}><I size={17} />{l}</button>)}</nav>
        <div className="as-side__st"><i className={cx(job && "is-live")} />{job ? `Working: ${job.title} ${job.p}%` : "Assist is idle"}</div></aside>
      <section className="as-main">
        <header className="as-top"><h1>{view === "home" ? "Home" : NAV.find((n) => n[0] === view)![1]}</h1><div><button className="as-ic" aria-label="Notifications"><Bell size={17} /></button><span className="as-me">JD</span></div></header>
        <div className="as-body d-scroll">
          {view === "home" ? (
            <div className="as-home"><div className="as-hello"><h2>Hi, John</h2><p>What can I do for you today?</p>
              <form className="as-bigcomp" onSubmit={(e) => { e.preventDefault(); if (txt.trim()) { send(txt); setView("chat"); } }}><input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Draft the weekly update, schedule a meeting, summarise my notes…" aria-label="Ask Assist" /><button aria-label="Send"><ArrowUp size={18} /></button></form>
              <div className="as-sugg">{["Draft the weekly update", "Schedule a catch-up with Priya", "Summarise my notes"].map((s) => <button key={s} onClick={() => { send(s); setView("chat"); }}>{s}</button>)}</div></div>
              <div className="as-cols"><section className="as-panel"><h3>Current tasks</h3><TaskList compact /></section><section className="as-panel"><h3>Up next</h3><Events day="Today" /></section><section className="as-panel"><h3>Assist’s activity</h3><ul className="as-act">{activity.map((a, i) => <li key={a + i}><i />{a}</li>)}</ul></section></div></div>
          ) : view === "chat" ? <div className="as-chatwrap">{Chat}</div> : body(view)}
        </div>
      </section>
    </div>
  );
}
