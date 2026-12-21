---
order: 2
slug: photography-portfolio
title: "Photography Portfolio"
tagline: "A full-screen viewfinder for my favourite captures."
niche: ui-ux, web-design, web-dev
kind: "Website"
year: 2026
role: "UI/UX design and development"
team: "Solo"
status: "Live"
stack: "TypeScript, Next.js, React"
live: "https://wllmstd.github.io/PhotographyShots/"
featured: true
strip: true
cover: wide
coverImages: 0
plate: paper
accent: "#1F4D2B"
---

## Overview

A personal photography site built to feel like looking through a camera. It opens on a full-screen viewfinder where the photos rack into focus one by one, then settles into a gallery that lets the pictures carry the page. Deep green, bone and amber keep the colour calm so the photographs do the talking.

## Key features

- **Viewfinder hero:** Full-screen photos rack into focus, with a live exposure readout of shutter speed, aperture, ISO and focal length taken from the photo itself.
- **Justified gallery:** Rows keep every photo's real proportions, with filters for Places, People, Pets and Details across 38 photographs.
- **Full-screen viewer:** Keyboard and swipe navigation, plus a shareable link to each photograph.
- **About and contact:** A short story behind the work and a simple way to get in touch.
- **Responsive and light:** Photos are resized ahead of time to WebP with blur previews, so the page stays quick on any screen.

## Challenge and solution

A photography site lives or dies on how fast and how faithfully the pictures show up. I pre-process every image into a few sizes with a blur placeholder, read the camera settings from the file's EXIF data (location is never read), and lay the rows out by aspect ratio so nothing is cropped or stretched.

## Outcome

A live, fast and image-first portfolio that has the feel of a camera rather than a template. It is also a good example of the kind of detail I bring to client sites: motion with purpose, careful performance, and a clear visual identity.
