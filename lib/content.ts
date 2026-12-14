import "server-only";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import media from "@/content/media.generated.json";

export type Niche = "ui-ux" | "web-design" | "web-dev" | "graphics";
export type Plate = "ink" | "paper" | "white";

export interface MediaImage {
  src: string;
  w: number;
  h: number;
  label: string;
  kind: "phone" | "wide" | "tall";
  blur?: string;
}

export interface Project {
  slug: string;
  order: number;
  title: string;
  tagline: string;
  niches: Niche[];
  kind: string;
  year?: number;
  role: string;
  team?: string;
  status: string;
  stack: string[];
  links: { live?: string; repo?: string; figma?: string };
  apk: boolean;
  featured: boolean;
  strip: boolean;
  cover: "phones" | "wide";
  coverImages: number[];
  plate: Plate;
  accent: string;
  draft: boolean;
  overview: string[];
  features: { title: string; text: string }[];
  challenge: string[];
  outcome: string[];
  images: MediaImage[];
  logo?: { src: string; w: number; h: number };
  demoCover?: { src: string; w: number; h: number; blur?: string };
}

const NICHES = ["ui-ux", "web-design", "web-dev", "graphics"] as const;

const flag = z.string().default("false").transform((v) => v.trim().toLowerCase() === "true");

const Front = z.object({
  order: z.coerce.number(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  tagline: z.string().default(""),
  niche: z.string().transform((s) => s.split(",").map((x) => x.trim()).filter(Boolean)).pipe(z.array(z.enum(NICHES)).min(1)),
  kind: z.string(),
  year: z.coerce.number().optional(),
  role: z.string(),
  team: z.string().optional(),
  status: z.string(),
  stack: z.string().default("").transform((s) => s.split(",").map((x) => x.trim()).filter(Boolean)),
  live: z.string().url().optional(),
  repo: z.string().url().optional(),
  figma: z.string().url().optional(),
  apk: flag,
  featured: flag,
  strip: flag,
  cover: z.enum(["phones", "wide"]),
  coverImages: z.string().transform((s) => s.split(",").map((x) => Number(x.trim()))),
  plate: z.enum(["ink", "paper", "white"]),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  draft: flag,
});

function parseFront(raw: string): { data: Record<string, string>; body: string } {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error("Missing front matter");
  const data: Record<string, string> = {};
  for (const line of (m[1] ?? "").split("\n")) {
    const kv = line.match(/^([A-Za-z]+):\s*(.*)$/);
    if (!kv) continue;
    let v = (kv[2] ?? "").trim();
    if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1).replace(/\\"/g, '"');
    data[kv[1] as string] = v;
  }
  return { data, body: m[2] ?? "" };
}

function sections(body: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of body.split(/\n## /)) {
    const clean = part.replace(/^## /, "");
    const i = clean.indexOf("\n");
    if (i < 0) continue;
    out[clean.slice(0, i).trim().toLowerCase()] = clean.slice(i + 1).trim();
  }
  return out;
}

const paragraphs = (s = "") => s.split(/\n{2,}/).map((p) => p.replace(/\n/g, " ").trim()).filter(Boolean);

function featureList(s = "") {
  return s
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("- "))
    .map((l) => {
      const m = l.slice(2).match(/^\*\*(.+?):?\*\*:?\s*(.*)$/);
      return m ? { title: (m[1] ?? "").replace(/:$/, ""), text: m[2] ?? "" } : { title: "", text: l.slice(2) };
    });
}

type MediaShape = {
  projects: Record<string, { images: MediaImage[]; logo?: { src: string; w: number; h: number } }>;
  site: Record<string, { src: string; w: number; h: number; blur?: string }>;
};
const M = media as unknown as MediaShape;

export const siteMedia = M.site;

let cache: Project[] | null = null;

export function getProjects(): Project[] {
  if (cache) return cache;
  const dir = path.join(process.cwd(), "content", "projects");
  const list = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((file): Project => {
      const { data, body } = parseFront(fs.readFileSync(path.join(dir, file), "utf8"));
      const f = Front.parse({ ...data, apk: data.apk === "true" ? "true" : "", featured: data.featured === "true" ? "true" : "", strip: data.strip === "true" ? "true" : "", draft: data.draft === "true" ? "true" : "" });
      const s = sections(body);
      const mm = M.projects[f.slug];
      if (!mm || mm.images.length === 0) throw new Error(`No media for ${f.slug}`);
      return {
        slug: f.slug,
        order: f.order,
        title: f.title,
        tagline: f.tagline,
        niches: f.niche as Niche[],
        kind: f.kind,
        year: f.year,
        role: f.role,
        team: f.team,
        status: f.status,
        stack: f.stack,
        links: { live: f.live, repo: f.repo, figma: f.figma },
        apk: f.apk,
        featured: f.featured,
        strip: f.strip,
        cover: f.cover,
        coverImages: f.coverImages.map((n) => n - 1).filter((n) => n >= 0 && n < mm.images.length),
        plate: f.plate,
        accent: f.accent,
        draft: f.draft,
        overview: paragraphs(s["overview"]),
        features: featureList(s["key features"]),
        challenge: paragraphs(s["challenge and solution"]),
        outcome: paragraphs(s["outcome"]),
        images: mm.images,
        logo: mm.logo,
        demoCover: (mm as { demoCover?: Project["demoCover"] }).demoCover,
      };
    })
    .sort((a, b) => a.order - b.order);
  cache = list;
  return list;
}

export const getProject = (slug: string) => getProjects().find((p) => p.slug === slug);

export function getNeighbours(slug: string) {
  const all = getProjects();
  const i = all.findIndex((p) => p.slug === slug);
  return { next: all[(i + 1) % all.length] as Project, prev: all[(i - 1 + all.length) % all.length] as Project };
}
