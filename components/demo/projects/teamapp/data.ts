export type Col = "backlog" | "todo" | "doing" | "review" | "done";
export interface Check { t: string; d: boolean }
export interface Task { id: string; title: string; col: Col; who: string; pri: "low" | "med" | "high"; due: string; tag: string; desc: string; checks: Check[] }
export interface Person { id: string; name: string; role: string; dept: string; city: string; tz: string; color: string; boss?: string; email: string }
export interface Ev { id: string; day: number; time: string; title: string; kind: "sync" | "review" | "focus" | "1:1"; who: string[]; len: number }
export interface Msg { who: string; text: string; t: string }

export const COLS: { id: Col; name: string }[] = [
  { id: "backlog", name: "Backlog" },
  { id: "todo", name: "To do" },
  { id: "doing", name: "In progress" },
  { id: "review", name: "Review" },
  { id: "done", name: "Done" },
];

export const PEOPLE: Person[] = [
  { id: "dana", name: "Dana Whitfield", role: "Head of Product", dept: "Product", city: "Chicago", tz: "America/Chicago", color: "#F0252F", email: "dana@teamapp.co" },
  { id: "marco", name: "Marco Reyes", role: "Engineering Lead", dept: "Engineering", city: "Manila", tz: "Asia/Manila", color: "#5B8CFF", boss: "dana", email: "marco@teamapp.co" },
  { id: "ana", name: "Ana Lim", role: "Product Designer", dept: "Design", city: "Manila", tz: "Asia/Manila", color: "#B07CFF", boss: "dana", email: "ana@teamapp.co" },
  { id: "jordan", name: "Jordan Blake", role: "Operations Manager", dept: "Operations", city: "Houston", tz: "America/Chicago", color: "#2FD39B", boss: "dana", email: "jordan@teamapp.co" },
  { id: "priya", name: "Priya Nair", role: "Finance Analyst", dept: "Finance", city: "London", tz: "Europe/London", color: "#FFB020", boss: "jordan", email: "priya@teamapp.co" },
  { id: "kenji", name: "Kenji Sato", role: "QA Engineer", dept: "Engineering", city: "Tokyo", tz: "Asia/Tokyo", color: "#34C3E8", boss: "marco", email: "kenji@teamapp.co" },
  { id: "sofia", name: "Sofia Alvarez", role: "Customer Success", dept: "Operations", city: "Miami", tz: "America/New_York", color: "#FF7AA8", boss: "jordan", email: "sofia@teamapp.co" },
  { id: "lena", name: "Lena Fischer", role: "Marketing Lead", dept: "Product", city: "Sydney", tz: "Australia/Sydney", color: "#8BD450", boss: "dana", email: "lena@teamapp.co" },
  { id: "carlo", name: "Carlo Mendoza", role: "Frontend Engineer", dept: "Engineering", city: "Manila", tz: "Asia/Manila", color: "#FF9A5B", boss: "marco", email: "carlo@teamapp.co" },
];
export const ME = "marco";
export const person = (id: string) => PEOPLE.find((p) => p.id === id) ?? PEOPLE[0]!;

export const CITIES = [
  { name: "Manila", tz: "Asia/Manila" },
  { name: "Houston", tz: "America/Chicago" },
  { name: "Miami", tz: "America/New_York" },
  { name: "New York", tz: "America/New_York" },
  { name: "London", tz: "Europe/London" },
  { name: "Tokyo", tz: "Asia/Tokyo" },
  { name: "Sydney", tz: "Australia/Sydney" },
  { name: "Dubai", tz: "Asia/Dubai" },
];

export const TASKS: Task[] = [
  { id: "T-142", title: "Ship launcher tiles for connected systems", col: "doing", who: "marco", pri: "high", due: "Fri", tag: "Platform", desc: "Add status, last sync and deep links to the six connected products so nobody has to remember URLs.", checks: [{ t: "Tile layout", d: true }, { t: "Status endpoint", d: true }, { t: "Deep links", d: false }, { t: "QA pass", d: false }] },
  { id: "T-139", title: "Weekly report template v2", col: "review", who: "ana", pri: "med", due: "Thu", tag: "Reports", desc: "Cleaner sections, a KPI strip at the top and an export that survives a trip to PDF.", checks: [{ t: "KPI strip", d: true }, { t: "PDF export", d: true }, { t: "Review with Dana", d: false }] },
  { id: "T-151", title: "Reconcile November AR with Produce ERP", col: "todo", who: "priya", pri: "high", due: "Tue", tag: "Finance", desc: "Match open invoices against the ledger export and flag anything over 60 days.", checks: [{ t: "Export ledger", d: false }, { t: "Match invoices", d: false }] },
  { id: "T-147", title: "Fix timezone drift on recurring meetings", col: "doing", who: "carlo", pri: "high", due: "Wed", tag: "Calendar", desc: "Recurring events slide by an hour when the US changes clocks and Manila does not.", checks: [{ t: "Repro", d: true }, { t: "Store in UTC", d: false }, { t: "Backfill", d: false }] },
  { id: "T-133", title: "Onboard two new Sydney contractors", col: "todo", who: "jordan", pri: "med", due: "Fri", tag: "People", desc: "Accounts, hardware, and an intro to the Sydney overlap window.", checks: [{ t: "Accounts", d: false }, { t: "Hardware", d: false }, { t: "Intro call", d: false }] },
  { id: "T-128", title: "Incident review: EDI acknowledgement delay", col: "review", who: "kenji", pri: "med", due: "Mon", tag: "Ops", desc: "Write up the root cause and the new alert threshold.", checks: [{ t: "Timeline", d: true }, { t: "Root cause", d: true }, { t: "Alert threshold", d: false }] },
  { id: "T-155", title: "Explore AI command bar", col: "backlog", who: "ana", pri: "low", due: "Next wk", tag: "Research", desc: "A single prompt that jumps to a person, a task or a report.", checks: [] },
  { id: "T-157", title: "Holiday coverage plan", col: "backlog", who: "jordan", pri: "low", due: "Next wk", tag: "People", desc: "Who is on call across Manila and Chicago between Dec 24 and Jan 2.", checks: [] },
  { id: "T-120", title: "Dark mode contrast audit", col: "done", who: "ana", pri: "low", due: "Done", tag: "Design", desc: "All text meets AA on the navy surfaces.", checks: [{ t: "Audit", d: true }, { t: "Fixes", d: true }] },
  { id: "T-118", title: "Migrate team directory to the new API", col: "done", who: "carlo", pri: "med", due: "Done", tag: "Platform", desc: "", checks: [] },
  { id: "T-116", title: "Quarterly OKR check-in deck", col: "done", who: "dana", pri: "med", due: "Done", tag: "Product", desc: "", checks: [] },
];

export const EVENTS: Ev[] = [
  { id: "e1", day: 0, time: "09:30", title: "Daily stand-up", kind: "sync", who: ["marco", "ana", "carlo", "kenji"], len: 15 },
  { id: "e2", day: 0, time: "10:30", title: "Design crit: launcher tiles", kind: "review", who: ["ana", "marco", "dana"], len: 45 },
  { id: "e3", day: 0, time: "14:00", title: "1:1 with Dana", kind: "1:1", who: ["dana"], len: 30 },
  { id: "e4", day: 0, time: "20:00", title: "Manila–Chicago overlap sync", kind: "sync", who: ["dana", "jordan", "marco"], len: 30 },
  { id: "e5", day: 1, time: "09:30", title: "Daily stand-up", kind: "sync", who: ["marco", "ana", "carlo", "kenji"], len: 15 },
  { id: "e6", day: 1, time: "13:00", title: "AR reconciliation", kind: "review", who: ["priya", "jordan"], len: 60 },
  { id: "e7", day: 2, time: "11:00", title: "Sprint planning", kind: "sync", who: ["marco", "dana", "ana", "carlo"], len: 60 },
  { id: "e8", day: 3, time: "15:00", title: "Focus: timezone fix", kind: "focus", who: ["carlo"], len: 120 },
  { id: "e9", day: 4, time: "10:00", title: "Report template review", kind: "review", who: ["ana", "dana"], len: 30 },
  { id: "e10", day: 4, time: "16:00", title: "Team demo Friday", kind: "sync", who: ["marco", "ana", "carlo", "dana", "kenji"], len: 45 },
  { id: "e11", day: 7, time: "09:00", title: "Quarterly planning", kind: "sync", who: ["dana", "marco", "jordan"], len: 90 },
  { id: "e12", day: -2, time: "11:00", title: "Retro", kind: "sync", who: ["marco", "ana", "carlo"], len: 45 },
  { id: "e13", day: 9, time: "10:00", title: "Sydney contractor intro", kind: "1:1", who: ["jordan", "lena"], len: 30 },
  { id: "e14", day: 12, time: "13:30", title: "Holiday coverage", kind: "sync", who: ["jordan", "dana"], len: 30 },
];

export const CHANNELS = [
  { id: "announcements", name: "announcements", topic: "Company-wide updates", unread: 0 },
  { id: "engineering-sync", name: "engineering-sync", topic: "Builds, releases and blockers", unread: 3 },
  { id: "design-crit", name: "design-crit", topic: "Work in progress and feedback", unread: 1 },
  { id: "ops-desk", name: "ops-desk", topic: "Orders, shipments and EDI", unread: 0 },
  { id: "random", name: "random", topic: "Everything else", unread: 0 },
];

export const CHAT: Record<string, Msg[]> = {
  announcements: [
    { who: "dana", text: "Good morning from Chicago. Launcher tiles go to review this week. Thank you, Manila team, for the late push.", t: "08:02" },
    { who: "jordan", text: "Reminder: holiday coverage sheet is in Reports. Please add your dates by Friday.", t: "08:40" },
  ],
  "engineering-sync": [
    { who: "carlo", text: "Recurring meetings still drift an hour after the US clock change. I can reproduce it on staging.", t: "09:12" },
    { who: "marco", text: "Store everything in UTC and convert on read. Can you take it and pair with Kenji on test cases?", t: "09:15" },
    { who: "kenji", text: "Yes. I will add DST edge cases for Manila, Chicago and Sydney.", t: "09:21" },
  ],
  "design-crit": [
    { who: "ana", text: "New launcher tiles are up. Status dot and sync time are the two things I want opinions on.", t: "10:05" },
  ],
  "ops-desk": [{ who: "sofia", text: "EDI acknowledgements are back to normal after this morning's delay.", t: "07:48" }],
  random: [{ who: "lena", text: "Sydney is already at 34 degrees. Send help (and iced coffee).", t: "06:30" }],
};

export const REPLIES = ["Got it, thanks.", "On it.", "Makes sense. I will update the board.", "Nice. Let's talk through it in stand-up.", "Added to my list for today."];

export const REPORTS = [
  { id: "weekly", name: "Weekly status", blurb: "Progress, blockers and next steps across the team.", mins: 4, color: "#F0252F" },
  { id: "monthly", name: "Monthly review", blurb: "KPIs, highlights and a look at the month ahead.", mins: 9, color: "#5B8CFF" },
  { id: "incident", name: "Incident report", blurb: "Timeline, impact, root cause and follow-ups.", mins: 12, color: "#FFB020" },
  { id: "project", name: "Project brief", blurb: "Goals, scope, owners and milestones in one page.", mins: 7, color: "#2FD39B" },
];

export const SYSTEMS = [
  { name: "Produce ERP", sub: "AR, statements and reconciliation", slug: "cropledger", color: "#4B8B3B", data: [4, 6, 5, 8, 7, 9, 11] },
  { name: "EDI Command Center", sub: "Orders, shipments and acknowledgements", slug: "edi-operations", color: "#3B82F6", data: [9, 7, 8, 6, 8, 5, 6] },
  { name: "Assist", sub: "Open-model assistant for the team", slug: "assist", color: "#7C8CFF", data: [2, 3, 5, 4, 7, 8, 9] },
  { name: "SafeSignal", sub: "Alerts and incident reporting", slug: "safesignal", color: "#E5484D", data: [3, 3, 4, 3, 5, 4, 4] },
  { name: "WebStudio", sub: "From brief to site preview", slug: "webstudio", color: "#F0252F", data: [1, 2, 2, 4, 5, 6, 6] },
  { name: "LotCommerce", sub: "Land listings and enquiries", slug: "lotcommerce", color: "#F5A332", data: [5, 5, 6, 7, 6, 8, 8] },
];

export const ACTIVITY = [
  { who: "carlo", text: "moved Fix timezone drift to In progress", t: "12m" },
  { who: "ana", text: "commented on Weekly report template v2", t: "34m" },
  { who: "kenji", text: "closed Incident review: EDI ack delay", t: "1h" },
  { who: "dana", text: "scheduled Quarterly planning", t: "2h" },
  { who: "priya", text: "uploaded November AR export", t: "3h" },
];
