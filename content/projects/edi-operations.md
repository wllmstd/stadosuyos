---
order: 7
slug: edi-operations
title: "EDI Operations"
tagline: "A central workspace for monitoring, managing, and moving critical EDI traffic."
niche: ui-ux
kind: "Web app"
role: "UI/UX design and front-end prototype"
status: "Interactive prototype"
stack: "Figma, Next.js, TypeScript"
cover: wide
coverImages: 1
plate: ink
accent: "#1E56A8"
draft: true
---

## Overview

EDI Operations is a web workspace for monitoring electronic data interchange traffic. Every document (850 purchase orders, 856 advance ship notices, 810 invoices) moves through five steps: Incoming, Review, Process, Acknowledge and Completed, and anything needing attention is surfaced first. The prototype runs on sample data. In TeamApp's line-up it appears as the EDI Command Center.

## Key features

- **Home triage:** A greeting, the count of transactions needing attention, counters for each of the five steps, a Needs attention list and recent activity.
- **EDI transactions table:** Filter by All, Needs attention, In progress and Completed, with type, direction, reference, progress and status per document.
- **Next-step actions:** Context actions such as Fix item, Resend, Review, Approve, Check ack and View.
- **Simulate incoming:** A button that simulates an incoming document for the prototype.
- **Workspace navigation:** Home, EDI, Orders, Shipments, Stock, Inbox and Scan, behind a sign-in screen.

## Challenge and solution

EDI documents arrive continuously and each one must pass through the same five steps, so a team needs to see what is stuck without reading every row. The home screen leads with "Needs attention" and a counter for each step, and the transactions table pairs every status with its next action: Fix item, Resend, Review, Approve. The prototype runs on sample data, with a Simulate incoming button to demonstrate the flow.

## Outcome

A three-screen web prototype (sign in, home, EDI transactions) showing how a team could triage purchase orders, ship notices and invoices at a glance and act on problems from the same screen.

This case study is a fully clickable prototype for desktop and phone, rebuilt from the original design with sample data. Switch between the web and mobile views above and try the flows.
