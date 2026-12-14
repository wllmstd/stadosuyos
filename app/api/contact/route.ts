import { NextResponse } from "next/server";
import { z } from "zod";
import { Resend } from "resend";
import { contactEmail } from "@/lib/email";
import { site } from "@/lib/site";

export const runtime = "nodejs";

const Body = z.object({
  name: z.string().trim().min(1, "Please add your name.").max(80),
  email: z.string().trim().email("That email doesn't look right.").max(120),
  message: z.string().trim().min(10, "Tell me a little more (10 characters or more).").max(4000),
  company: z.string().max(200).optional().default(""),
  t: z.number().optional(),
});

// Per-instance, in-memory limiter. Good enough to blunt a script; swap for a shared store if the site grows.
const hits = new Map<string, number[]>();
const WINDOW = 10 * 60 * 1000;
const MAX = 5;

function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 500) for (const [k, v] of hits) if (v.every((t) => now - t > WINDOW)) hits.delete(k);
  return list.length > MAX;
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    } catch {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
  }

  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0]!.trim();
  if (limited(ip)) return NextResponse.json({ error: "Too many messages. Please try again in a few minutes." }, { status: 429 });

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }
  const parsed = Body.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Check the form and try again." }, { status: 400 });
  const { name, email, message, company, t } = parsed.data;

  // Honeypot and too-fast submissions look like success to bots.
  if (company || (typeof t === "number" && t < 2500)) return NextResponse.json({ ok: true });

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO || "stadosuyos@gmail.com";
  const from = process.env.CONTACT_FROM;
  if (!key || !from) {
    if (process.env.NODE_ENV !== "production") {
      console.log("[contact:dev] would send:", { name, email, message });
      return NextResponse.json({ ok: true, dev: true });
    }
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  try {
    const resend = new Resend(key);
    const mail = contactEmail({ name, email, message, siteUrl: site.url });
    const { error } = await resend.emails.send({
      from,
      to,
      replyTo: email,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    });
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "I couldn't send that just now. Please email me directly." }, { status: 502 });
  }
}
