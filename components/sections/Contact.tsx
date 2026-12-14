import { availability, site } from "@/lib/site";
import ContactForm from "./ContactForm";

export default function Contact() {
  return (
    <section id="contact" className="contact tone-blue slant grain grain--dark on-dark" aria-labelledby="contact-title">
      <div className="wrap contact__grid">
        <div>
          <p className="label" data-r="tag">Contact</p>
          <h2 className="display headline contact__title" id="contact-title">
            <span className="chars-line" data-r="chup">Let's build</span>
            <span className="chars-line" data-r="chup" style={{ ["--d" as string]: "120ms" }}>your project.</span>
          </h2>
          <p className="lede" data-r="chpop" style={{ ["--d" as string]: "240ms" }}>
            Tell me what you are building, who it is for and when you need it. I reply within one business day with next steps and a fixed quote.
          </p>
          <ul className="contact__links">
            {site.socials.map((s, i) => (
              <li key={s.href} data-r="chpop" style={{ ["--i" as string]: i }}>
                <a className="label ulink" href={s.href} target="_blank" rel="noopener noreferrer">{s.label} ↗</a>
              </li>
            ))}
          </ul>
          <p className="note contact__loc">{availability.status} · {site.location} · {availability.works}</p>
        </div>
        <div className="contact__card" data-r="deal">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
