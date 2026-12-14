import { CHAT, EVENTS, TASKS, type Col, type Ev, type Msg, type Task } from "./data";

export interface State { tasks: Task[]; events: Ev[]; chat: Record<string, Msg[]>; unread: Record<string, number>; notifs: { id: number; text: string; t: string; read: boolean }[]; reports: number }
export type Act =
  | { type: "task"; task: Task }
  | { type: "move"; id: string; col: Col }
  | { type: "check"; id: string; i: number }
  | { type: "event"; ev: Ev }
  | { type: "msg"; ch: string; msg: Msg }
  | { type: "read"; ch: string }
  | { type: "notifs" }
  | { type: "report" };

export const init: State = {
  tasks: TASKS, events: EVENTS, chat: CHAT, unread: { "engineering-sync": 3, "design-crit": 1 },
  notifs: [
    { id: 1, text: "Dana assigned you T-142", t: "8m", read: false },
    { id: 2, text: "Ana commented on Weekly report template v2", t: "34m", read: false },
    { id: 3, text: "Standup moves to 09:30 PH tomorrow", t: "2h", read: true },
  ],
  reports: 0,
};

export function reduce(s: State, a: Act): State {
  switch (a.type) {
    case "task": return { ...s, tasks: [a.task, ...s.tasks] };
    case "move": return { ...s, tasks: s.tasks.map((t) => (t.id === a.id ? { ...t, col: a.col, due: a.col === "done" ? "Done" : t.due === "Done" ? "Fri" : t.due } : t)) };
    case "check": return { ...s, tasks: s.tasks.map((t) => (t.id === a.id ? { ...t, checks: t.checks.map((c, i) => (i === a.i ? { ...c, d: !c.d } : c)) } : t)) };
    case "event": return { ...s, events: [...s.events, a.ev] };
    case "msg": return { ...s, chat: { ...s.chat, [a.ch]: [...(s.chat[a.ch] ?? []), a.msg] } };
    case "read": return { ...s, unread: { ...s.unread, [a.ch]: 0 } };
    case "notifs": return { ...s, notifs: s.notifs.map((n) => ({ ...n, read: true })) };
    case "report": return { ...s, reports: s.reports + 1 };
  }
}
