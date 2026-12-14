export const site = {
  name: "Stad Osuyos",
  legalName: "John Willemstad A. Osuyos",
  role: "Freelance web developer and UI/UX designer",
  location: "Iloilo City, Philippines",
  email: "stadosuyos@gmail.com",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://stadosuyos.vercel.app",
  description:
    "Stad Osuyos is a freelance web developer and UI/UX designer in Iloilo City, Philippines. He designs and builds websites, web apps and product interfaces for small businesses, startups and teams, working with clients worldwide.",
  socials: [
    { label: "GitHub", href: "https://github.com/wllmstd" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/johnwillemstadosuyos/" },
    { label: "Instagram", href: "https://www.instagram.com/_wllmstd/" },
  ],
  nav: [
    { label: "Work", href: "/#work" },
    { label: "About", href: "/#about" },
    { label: "Contact", href: "/#contact" },
  ],
} as const;

export const disciplines = [
  {
    key: "ui-ux",
    name: "UI/UX design",
    line: "Clear, usable interfaces for apps and dashboards: research, wireframes and clickable prototypes you can test before a line of code is written.",
    tools: ["Product design", "Prototyping", "Wireframing", "Design systems"],
    swatch: "var(--cerulean)",
  },
  {
    key: "web-design",
    name: "Web design",
    line: "Websites that look credible and guide visitors to act: homepages, landing pages, listings and online stores, designed for phones first.",
    tools: ["Layout", "Typography", "Responsive design", "Branding"],
    swatch: "var(--ink)",
  },
  {
    key: "web-dev",
    name: "Web development",
    line: "Fast, accessible sites and web apps built in Next.js and TypeScript, with Node behind them, then launched and handed over cleanly.",
    tools: ["Next.js", "TypeScript", "Node.js", "SEO and speed"],
    swatch: "var(--taupe)",
  },
  {
    key: "graphics",
    name: "Graphics",
    line: "Logos, brand kits and marketing visuals so everything you publish looks like it came from the same hand.",
    tools: ["Logo design", "Brand kits", "Social and print"],
    swatch: "var(--sand)",
  },
] as const;

export const availability = {
  status: "Available for new projects",
  note: "Replies within one business day",
  works: "Remote, across time zones",
} as const;

export const workflow = [
  { n: "01", title: "Discover", text: "A short call about your goals, audience and budget. You get a clear scope and a fixed quote." },
  { n: "02", title: "Design", text: "Wireframes, then a clickable prototype like the ones in this portfolio, so you approve what you will get." },
  { n: "03", title: "Build", text: "A fast, responsive build with weekly previews. You see progress, not surprises." },
  { n: "04", title: "Launch", text: "Hosting, analytics and a walkthrough. Then 30 days of free fixes while you settle in." },
] as const;

export const bio = [
  "I'm a freelance web developer and UI/UX designer based in Iloilo City, working with small businesses, startups and teams around the world. I design the interface, build it, and launch it, so you have one person to talk to from first sketch to live site.",
  "The projects below are interactive prototypes you can click through on desktop and phone. They show how I think about clarity, speed and the details that make a product feel trustworthy.",
];

export const niches = [
  { key: "all", label: "All work" },
  { key: "ui-ux", label: "UI/UX" },
  { key: "web-design", label: "Web design" },
  { key: "web-dev", label: "Web dev" },
] as const;
