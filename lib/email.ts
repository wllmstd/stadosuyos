/**
 * The email you receive when someone uses the contact form.
 *
 * Email clients ignore most modern CSS, so this is built the old way: nested
 * tables, inline styles and bgcolor attributes. Web fonts do not load in inboxes,
 * so every font stack falls back to something close to the site (Impact stands
 * in for Big Shoulders Display). The logo and brush stroke are PNGs in
 * public/email, loaded from the live site by absolute URL.
 *
 * Kept free of imports so it can be tested on its own.
 */

const C = {
  sand: "#E7DFC6",
  card: "#F4EFDF",
  ink: "#131B23",
  cerulean: "#2274A5",
  alice: "#E9F1F7",
  taupe: "#816C61",
  muted: "#5B6670",
} as const;

const DISPLAY = "'Big Shoulders Display','Arial Narrow',Impact,'Haettenschweiler',sans-serif";
const BODY = "Inter,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";
const MONO = "'DM Mono','SFMono-Regular',Menlo,Consolas,'Courier New',monospace";

export type ContactEmailInput = {
  name: string;
  email: string;
  message: string;
  /** Absolute site URL without a trailing slash, e.g. https://stadosuyos.vercel.app */
  siteUrl: string;
  /** Defaults to now. */
  when?: Date;
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

function manila(d: Date) {
  return new Intl.DateTimeFormat("en-PH", { dateStyle: "full", timeStyle: "short", timeZone: "Asia/Manila" }).format(d);
}

export function contactEmail({ name, email, message, siteUrl, when = new Date() }: ContactEmailInput) {
  const cleanName = oneLine(name);
  const first = cleanName.split(" ")[0] || cleanName;
  const received = manila(when);
  const host = siteUrl.replace(/^https?:\/\//, "");
  const subject = `Portfolio message from ${cleanName}`;
  const reply = `mailto:${email}?subject=${encodeURIComponent("Re: your message on my portfolio")}`;
  const bodyHtml = esc(message.trim()).replace(/\r?\n/g, "<br>");
  const preheader = oneLine(message).slice(0, 110);
  const nameSize = cleanName.length > 22 ? 34 : cleanName.length > 14 ? 44 : 56;

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>${esc(subject)}</title>
</head>
<body style="margin:0;padding:0;background:${C.sand};" bgcolor="${C.sand}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:${C.sand};">${esc(preheader)}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.sand}" style="background:${C.sand};">
<tr><td align="center" style="padding:32px 14px 40px;">

  <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
  <tr><td style="background:${C.ink};border-radius:20px 20px 0 0;padding:0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td width="76" style="padding:18px 0 18px 22px;" valign="middle">
        <img src="${siteUrl}/email/logo.png" width="46" height="46" alt="" style="display:block;border:0;border-radius:10px;">
      </td>
      <td valign="middle" style="padding:18px 0;font-family:${MONO};font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${C.sand};">
        Stad Osuyos<br><span style="color:${C.taupe};">Portfolio inbox</span>
      </td>
      <td align="right" valign="middle" style="padding:18px 22px 18px 0;">
        <span style="display:inline-block;background:${C.cerulean};color:${C.alice};font-family:${MONO};font-size:11px;letter-spacing:2px;text-transform:uppercase;padding:7px 12px;border-radius:999px;">New message</span>
      </td>
    </tr>
    </table>
  </td></tr>

  <tr><td bgcolor="${C.card}" style="background:${C.card};padding:36px 32px 8px;border-left:2px solid ${C.ink};border-right:2px solid ${C.ink};">
    <div style="font-family:${MONO};font-size:12px;letter-spacing:2.5px;text-transform:uppercase;color:${C.taupe};">Someone said hello</div>
    <div style="font-family:${DISPLAY};font-weight:800;font-size:${nameSize}px;line-height:1;letter-spacing:-0.5px;text-transform:uppercase;color:${C.ink};padding-top:10px;word-break:break-word;">${esc(cleanName)}</div>
    <div style="font-family:${DISPLAY};font-weight:800;font-size:${nameSize}px;line-height:1;letter-spacing:-0.5px;text-transform:uppercase;color:${C.cerulean};">wrote in.</div>
    <img src="${siteUrl}/email/swoosh.png" width="330" alt="" style="display:block;border:0;width:330px;max-width:70%;height:auto;margin:14px 0 6px;">
  </td></tr>

  <tr><td bgcolor="${C.card}" style="background:${C.card};padding:18px 32px 6px;border-left:2px solid ${C.ink};border-right:2px solid ${C.ink};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr><td colspan="2" style="border-top:2px solid ${C.ink};font-size:0;line-height:0;height:1px;">&nbsp;</td></tr>
      <tr>
        <td width="100" valign="top" style="padding:13px 0;font-family:${MONO};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${C.taupe};">From</td>
        <td valign="top" style="padding:11px 0;font-family:${BODY};font-size:16px;font-weight:600;color:${C.ink};">${esc(cleanName)}</td>
      </tr>
      <tr><td colspan="2" style="border-top:1px solid #cfc6aa;font-size:0;line-height:0;height:1px;">&nbsp;</td></tr>
      <tr>
        <td width="100" valign="top" style="padding:13px 0;font-family:${MONO};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${C.taupe};">Email</td>
        <td valign="top" style="padding:11px 0;font-family:${BODY};font-size:16px;"><a href="mailto:${esc(email)}" style="color:${C.cerulean};text-decoration:underline;">${esc(email)}</a></td>
      </tr>
      <tr><td colspan="2" style="border-top:1px solid #cfc6aa;font-size:0;line-height:0;height:1px;">&nbsp;</td></tr>
      <tr>
        <td width="100" valign="top" style="padding:13px 0;font-family:${MONO};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${C.taupe};">Received</td>
        <td valign="top" style="padding:11px 0;font-family:${BODY};font-size:15px;color:${C.ink};">${esc(received)} <span style="color:${C.muted};">(Manila)</span></td>
      </tr>
      <tr><td colspan="2" style="border-top:2px solid ${C.ink};font-size:0;line-height:0;height:1px;">&nbsp;</td></tr>
    </table>
  </td></tr>

  <tr><td bgcolor="${C.card}" style="background:${C.card};padding:22px 32px 8px;border-left:2px solid ${C.ink};border-right:2px solid ${C.ink};">
    <div style="font-family:${MONO};font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:${C.taupe};padding-bottom:10px;">Their message</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td width="5" bgcolor="${C.cerulean}" style="background:${C.cerulean};font-size:0;line-height:0;">&nbsp;</td>
        <td bgcolor="${C.alice}" style="background:${C.alice};padding:20px 22px;font-family:${BODY};font-size:16px;line-height:1.65;color:${C.ink};word-break:break-word;">${bodyHtml}</td>
      </tr>
    </table>
  </td></tr>

  <tr><td bgcolor="${C.card}" style="background:${C.card};padding:26px 32px 38px;border-left:2px solid ${C.ink};border-right:2px solid ${C.ink};">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
      <tr><td bgcolor="${C.ink}" style="background:${C.ink};border-radius:999px;">
        <a href="${reply}" style="display:inline-block;padding:15px 28px;font-family:${MONO};font-size:13px;letter-spacing:2px;text-transform:uppercase;font-weight:600;color:${C.sand};text-decoration:none;border-radius:999px;">Reply to ${esc(first)} &rarr;</a>
      </td></tr>
    </table>
    <div style="font-family:${BODY};font-size:13px;line-height:1.5;color:${C.muted};padding-top:14px;">Hitting reply in your mail app also goes straight to ${esc(email)}.</div>
  </td></tr>

  <tr><td bgcolor="${C.ink}" style="background:${C.ink};border-radius:0 0 20px 20px;padding:20px 28px 22px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td style="font-family:${MONO};font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:${C.taupe};line-height:1.7;">Sent from the contact form<br><a href="${siteUrl}/#contact" style="color:${C.sand};text-decoration:none;">${esc(host)}</a></td>
      <td align="right" valign="middle" style="font-family:${DISPLAY};font-weight:800;font-size:20px;letter-spacing:.5px;text-transform:uppercase;color:${C.cerulean};">Let&rsquo;s build</td>
    </tr>
    </table>
  </td></tr>
  </table>

</td></tr>
</table>
</body>
</html>`;

  const text = [
    `New message from your portfolio`,
    ``,
    `From:     ${cleanName}`,
    `Email:    ${email}`,
    `Received: ${received} (Manila)`,
    ``,
    message.trim(),
    ``,
    `---`,
    `Reply to this email to answer ${first} directly.`,
    `${host}`,
  ].join("\n");

  return { subject, html, text };
}
