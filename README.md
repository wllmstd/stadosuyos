# Stad Osuyos · Portfolio

Next.js (App Router) · TypeScript · Node. A paint-on-the-hero portfolio with a
hand-built motion system inspired by the *feel* of andrewreff.com (hard-offset
shadows, stamped entrances, slanted sections, pinned side-scrolling strip,
scorecard-style loader). No assets, copy or code were taken from that site.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
npm run typecheck
```

Node 20.9 or newer.

## What is where

| Path | What it holds |
| --- | --- |
| `app/page.tsx` | Home: Hero → Easel strip → Work wall → Palette (skills) → About → Contact |
| `app/work/[slug]/page.tsx` | One case page per project, generated from `content/projects/*.md` |
| `app/api/contact/route.ts` | Contact form endpoint (zod, origin check, rate limit, honeypot, Resend) |
| `components/paint/` | The paint canvas on the hero (engine + UI + lazy loader) |
| `components/motion/` | `RevealObserver` and `Chars`, the whole reveal system |
| `components/sections/` | Home sections |
| `styles/motion.css` | Keyframes, easings and the `data-r` reveal vocabulary |
| `lib/site.ts` | Your name, socials, nav, bio, services, process, availability |
| `content/projects/*.md` | Project copy and front matter (edit these) |
| `content/media.generated.json` | Image list per project (paths, sizes, captions) |
| `public/media/` | Optimised WebP images made from your zip (about 7 MB total) |

## Editing a project

Open `content/projects/<slug>.md`. The front matter controls the card and the page:

```yaml
order: 1            # position on the wall
slug: cashmate      # lowercase, digits, dashes; matches the file name
title: "CashMate"
tagline: "One line under the title"
niche: ui-ux        # one or more, comma separated: ui-ux, web-design, web-dev, graphics
kind: "Mobile app"
year: 2025          # leave out if unknown
role: "UI/UX and AIML developer"
team: "Team"        # optional
status: "Thesis project"
stack: "Flutter, Dart, YOLOv8"
live: "https://..."  # optional links: live, repo, figma
apk: true           # shows "Ask for the APK" (an email button)
featured: true      # gets the FEATURED tag
strip: true         # appears in the pinned side-scroll strip on the home page
cover: phones       # phones | wide
coverImages: 2,3,6  # which images (1-based) make the cover
plate: white        # ink | paper | white (the logo plate colour)
accent: "#E9A81B"
draft: true         # a reminder for you that details are unconfirmed; not shown to visitors
```

Body sections are `## Overview`, `## Key features` (a bullet list),
`## Challenge and solution`, `## Outcome`.

## Adding or replacing images

1. Put a WebP (or JPG/PNG) in `public/media/<slug>/`.
2. Add an entry to that project's `images` list in `content/media.generated.json`:
   `{ "src": "/media/<slug>/07-new.webp", "w": 1440, "h": 900, "label": "Dashboard", "kind": "wide" }`
   (`kind` is `phone`, `wide` or `tall`; `blur` is optional.)

## Interactive demos (projects 03 to 10)

Projects 03 to 10 are clickable prototypes with a Web view and a Mobile view, not screenshots.

| Where | What |
| --- | --- |
| `components/demo/projects/<slug>/` | One responsive React component per project (`index.tsx`) and its stylesheet |
| `components/demo/registry.tsx` | Maps a slug to its demo, the address-bar text and the phone status-bar tone |
| `lib/demos.ts` | The slugs that have a demo; the case page shows the demo instead of the cover for these |
| `components/demo/DemoShell.tsx` | Browser and phone frames, Web/Mobile toggle, Reset, Full screen |
| `components/demo/kit.tsx` | Shared helpers: toast, sheet, avatar, rings |

All data in the demos is sample data. The original Figma screens sit in a collapsed "Original design files" drawer at the bottom of each case page. Home-page tile covers are `public/media/<slug>/cover-*.webp` and are listed under `demoCover` in `content/media.generated.json`. Media is cached for a year, so give a changed cover a new file name.

## The email you receive

The branded message sent by the contact form is built in `lib/email.ts` (inline-styled tables, so it renders in Gmail and Outlook) and sent from `app/api/contact/route.ts`. Its logo and brush stroke are `public/email/logo.png` and `public/email/swoosh.png`. Both are loaded from your live site, so they appear once the site is deployed.

## Freelance copy

Positioning, services, working process and availability live in `lib/site.ts` (`site`, `disciplines`, `workflow`, `availability`, `bio`). The hero line is in `components/hero/Hero.tsx`.

## Contact form

Copy `.env.example` to `.env.local` and fill it in:

```
RESEND_API_KEY=   # from resend.com
CONTACT_TO=stadosuyos@gmail.com
CONTACT_FROM=     # a sender verified in Resend
NEXT_PUBLIC_SITE_URL=https://your-domain
```

Without a key, the form tells visitors to email you directly (it never fails
silently). In `npm run dev` it echoes the message to the terminal instead.

## The paint canvas

Pointer and touch painting on the hero; four brushes (round, flat, spray,
wash), eight colours (your five palette colours plus three extras in the tray),
sizes, undo, clear (and undo the clear), and save as PNG. Strokes persist in
`localStorage` and replay identically. Keyboard: focus the canvas, then arrows
and Space to paint, `1–8` colours, `B` brush, `[` `]` size, `U` undo, `C` clear.

## Calm mode

The header's CALM button (or `?calm`, or the OS reduced-motion setting) turns
off the loader, entrance animations, pinned scrolling and the paint hero's
motion. The choice is remembered.

## Deploy (Vercel)

1. Push this folder to GitHub (replace the old static site in `wllmstd/stadosuyos`, or use a new repo).
2. Import the repo in Vercel; framework is detected as Next.js.
3. Add the env vars above, then deploy.
4. Set `NEXT_PUBLIC_SITE_URL` to the final domain so the sitemap and share card use it.

## Palette

Rich Cerulean `#2274A5` · Sand Dune `#E7DFC6` · Alice Blue `#E9F1F7` ·
Ink Black `#131B23` · Taupe `#816C61`. Fonts: Big Shoulders Display (headlines),
Inter (text), DM Mono (labels), all self-hosted through Fontsource.
