export const site = {
  name: "Stad Osuyos",
  legalName: "John Willemstad A. Osuyos",
  role: "Software developer and designer",
  location: "Iloilo City, Philippines",
  email: "stadosuyos@gmail.com",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://stadosuyos.vercel.app",
  description:
    "Stad Osuyos is a software developer and designer in Iloilo City, Philippines, working across UI/UX, web design, web development and graphics.",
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
    name: "UI/UX",
    line: "Wireframes, hi-fi prototypes, UX animations and visual design.",
    tools: ["Figma", "Prototyping", "Wireframing", "Visual design"],
    swatch: "var(--cerulean)",
  },
  {
    key: "web-design",
    name: "Web design",
    line: "Websites that lead with the story and the image: homepages, listings, nonprofits and marketplaces.",
    tools: ["Layout", "Typography", "Responsive design"],
    swatch: "var(--ink)",
  },
  {
    key: "web-dev",
    name: "Web development",
    line: "Front ends in TypeScript and Next.js, with Node and PHP behind them.",
    tools: ["TypeScript", "Next.js", "Node.js", "HTML", "CSS", "PHP", "JavaScript"],
    swatch: "var(--taupe)",
  },
  {
    key: "graphics",
    name: "Graphics",
    line: "Graphic design for brands and products, plus the paint canvas at the top of this page.",
    tools: ["Graphic design", "Paint canvas"],
    swatch: "var(--sand)",
  },
] as const;

export const education = [
  { n: "01", level: "Junior high school", school: "SPED-ISEC" },
  { n: "02", level: "Senior high school", school: "Iloilo National High School", detail: "TVL-ICT track" },
  {
    n: "03",
    level: "College",
    school: "West Visayas State University",
    detail: "BS in Information Technology, major in Software Technologies",
  },
] as const;

export const bio = [
  "I'm a software developer and designer from Iloilo City. I like graphic design, web and mobile development, and I enjoy turning a good-looking design into something that works and feels easy to use.",
  "Along the way I've explored UI/UX, graphics, full-stack development and machine learning, and I keep adding to that list.",
];

export const niches = [
  { key: "all", label: "All work" },
  { key: "ui-ux", label: "UI/UX" },
  { key: "web-design", label: "Web design" },
  { key: "web-dev", label: "Web dev" },
] as const;
