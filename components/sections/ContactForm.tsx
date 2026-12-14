"use client";

import { useRef, useState } from "react";
import { site } from "@/lib/site";

type State = "idle" | "sending" | "sent" | "error";

export default function ContactForm() {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");
  const opened = useRef(Date.now());
  const form = useRef<HTMLFormElement>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const f = new FormData(e.currentTarget);
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.get("name"),
          email: f.get("email"),
          message: f.get("message"),
          company: f.get("company") ?? "",
          t: Date.now() - opened.current,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error === "not_configured" ? "The form isn't switched on yet. Please email me directly." : data.error || "Something went wrong.");
      setState("sent");
      form.current?.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div className="sent" role="status">
        <p className="sent__stamp label">Sent</p>
        <p className="lede">Thanks. I read everything and will get back to you soon.</p>
        <button type="button" className="btn btn--sand" onClick={() => setState("idle")}>
          Send another
        </button>
      </div>
    );
  }

  return (
    <form className="form" ref={form} onSubmit={onSubmit} noValidate={false}>
      <label className="field">
        <span className="label">Your name</span>
        <input name="name" type="text" required maxLength={80} autoComplete="name" />
      </label>
      <label className="field">
        <span className="label">Your email</span>
        <input name="email" type="email" required maxLength={120} autoComplete="email" />
      </label>
      <label className="field field--wide">
        <span className="label">What are we making?</span>
        <textarea name="message" required minLength={10} maxLength={4000} rows={6} />
      </label>
      <div className="hp" aria-hidden="true">
        <label>
          Company
          <input name="company" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="form__row">
        <button type="submit" className="btn btn--sand" disabled={state === "sending"}>
          {state === "sending" ? "Sending" : "Send it"} <span aria-hidden="true">→</span>
        </button>
        <p className="form__alt note">
          or <a className="ulink" href={`mailto:${site.email}`}>{site.email}</a>
        </p>
      </div>
      <p className="form__error label" role="alert">{state === "error" ? error : ""}</p>
    </form>
  );
}
