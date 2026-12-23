import { useEffect, useRef, useState } from "react";
import { HiArrowRight, HiOutlineEnvelope, HiOutlinePhone, HiOutlineMapPin } from "react-icons/hi2";
import { site } from "../data/site.js";
import { useReveal } from "../lib/useReveal.js";
import { goTo } from "../lib/scroll.js";
import Wordmark from "./Wordmark.jsx";

/* Set VITE_API_URL to post to the NEX IT backend (POST /api/contact). Without it, the form
   opens the visitor's email app with the message filled in, so no enquiry is silently lost. */
const API = import.meta.env.VITE_API_URL;

export default function Contact() {
  const root = useRef(); useReveal(root);
  const [service, setService] = useState(site.services[0].title), [status, setStatus] = useState({ kind: "", text: "" });
  useEffect(() => { const on = (e) => setService(e.detail); addEventListener("nex:service", on); return () => removeEventListener("nex:service", on); }, []);
  const submit = async (e) => {
    e.preventDefault(); const form = e.currentTarget, d = Object.fromEntries(new FormData(form));
    if (d.website) return;
    if (API === undefined) {
      const body = `Name: ${d.name}\nEmail: ${d.email}\nCompany: ${d.company || "-"}\nService: ${d.service}\n\n${d.message}`;
      const link = document.createElement("a"); link.href = `mailto:${site.email}?subject=${encodeURIComponent(`Project enquiry: ${d.service}`)}&body=${encodeURIComponent(body)}`; link.click();
      setStatus({ kind: "info", text: `Your email app should open with the message ready to send. If it doesn't, write to ${site.email}.` }); return;
    }
    setStatus({ kind: "busy", text: "Sending your message" });
    try {
      const r = await fetch(`${API}/api/contact`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
      const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.message || "");
      form.reset(); setStatus({ kind: "ok", text: "Message sent. We'll reply by email." });
    } catch (err) { setStatus({ kind: "error", text: err.message && err.message !== "Failed to fetch" ? err.message : `Your message didn't go through. Try again, or write to ${site.email}.` }); }
  };
  const info = [[HiOutlineEnvelope, site.email, `mailto:${site.email}`], [HiOutlinePhone, site.phone, `tel:${site.phone.replace(/\s/g, "")}`], [HiOutlineMapPin, site.address]];
  return (
    <section id="contact" ref={root} className="relative mt-[110vh] outline-none">
      <div className="gutter relative flex min-h-screen flex-col justify-end pb-20 pt-28 md:justify-center">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(270deg,rgb(7_17_31/.88),rgb(7_17_31/.5)_48%,transparent_80%)] max-lg:bg-navy/70" style={{ maskImage: "linear-gradient(transparent, #000 16%, #000)" }} />
        <div className="relative md:ml-auto md:w-[min(37rem,74vw)]">
          <h2 data-reveal className="h2">Tell us what you want to build.</h2>
          <p data-reveal className="body mt-5 max-w-[32rem] md:text-lg">A few lines are enough to start. We'll come back with questions, not a sales pitch.</p>
          <form data-reveal onSubmit={submit} className="panel mt-9 grid gap-5 p-5 sm:grid-cols-2 sm:p-8">
            <label className="field"><span>Name</span><input name="name" required minLength={2} maxLength={80} autoComplete="name" /></label>
            <label className="field"><span>Email</span><input name="email" type="email" required maxLength={120} autoComplete="email" /></label>
            <label className="field"><span>Company (optional)</span><input name="company" maxLength={120} autoComplete="organization" /></label>
            <label className="field"><span>Service</span><select name="service" value={service} onChange={(e) => setService(e.target.value)}>{[...site.services.map((s) => s.title), "Something else"].map((s) => <option key={s}>{s}</option>)}</select></label>
            <label className="field sm:col-span-2"><span>What are you building?</span><textarea name="message" required minLength={10} maxLength={3000} rows={3} /></label>
            <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
            <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
              <button className="btn btn-primary" disabled={status.kind === "busy"}>Send message <HiArrowRight className="go" /></button>
              <p role="status" className={`min-w-0 flex-1 basis-52 text-[.95rem] ${status.kind === "error" ? "text-[#ffb38a]" : "text-[#c9d1dc]"}`}>{status.text}</p>
            </div>
          </form>
          <ul data-reveal className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            {info.map(([Icon, text, href]) => <li key={text} className="flex items-center gap-2.5"><Icon className="text-orange" aria-hidden="true" />{href ? <a className="navlink !py-1" href={href}>{text}</a> : text}</li>)}
          </ul>
        </div>
      </div>
      <footer className="gutter relative flex flex-wrap items-center justify-between gap-5 bg-navy/85 py-8 text-[.95rem] text-[#c9d1dc]">
        <a href="#top" onClick={(e) => { e.preventDefault(); goTo("#top"); }} aria-label="NEX IT, back to top" className="py-2"><Wordmark className="h-4" title="" /></a>
        <p>© {new Date().getFullYear()} NEX IT. {site.hero.tagline}</p>
      </footer>
    </section>
  );
}
