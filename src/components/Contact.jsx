import { useRef } from "react";
import { HiArrowRight, HiArrowUpRight, HiOutlineEnvelope, HiOutlinePhone } from "react-icons/hi2";
import { site, whatsapp } from "../data/site.js";
import { useReveal } from "../lib/useReveal.js";
import Footer from "./Footer.jsx";

export default function Contact() {
  const root = useRef(); useReveal(root);
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address)}`;
  return (
    <section id="contact" ref={root} className="relative mt-[80vh] outline-none">
      <div className="gutter relative flex min-h-screen flex-col justify-end pb-20 pt-28 md:justify-center">
        <div className="scrim-right pointer-events-none absolute inset-0 bg-[linear-gradient(270deg,rgb(7_17_31/.88),rgb(7_17_31/.5)_48%,transparent_80%)] max-lg:bg-navy/80" style={{ maskImage: "linear-gradient(transparent, #000 16%, #000)" }} />
        <div className="relative md:ml-auto md:w-[min(37rem,74vw)]">
          <h2 data-reveal className="h2">Talk to Nex IT.</h2>
          <ul className="rows mt-10 border-t border-white/20">
            {site.phones.map((n) => (
              <li key={n} data-reveal className="border-b border-white/20">
                <a className="row row-phone wide" href={`tel:+${n.replace(/\D/g, "")}`}><span className="row-text"><span>{n}</span><span aria-hidden="true">{n}</span></span><HiOutlinePhone className="row-plus" aria-hidden="true" /></a>
              </li>
            ))}
            <li data-reveal className="border-b border-white/20">
              <a className="row row-phone wide" href={`mailto:${site.email}`}><span className="row-text"><span>{site.email}</span><span aria-hidden="true">{site.email}</span></span><HiOutlineEnvelope className="row-plus" aria-hidden="true" /></a>
            </li>
          </ul>
          <div data-reveal className="mt-9 flex flex-wrap gap-3">
            <a className="btn btn-primary" href="/free-consultation/">Book a free consultation <HiArrowRight className="go" /></a>
            <a className="btn btn-line" href={whatsapp("Hello Nex IT, I would like to talk about a project.")} target="_blank" rel="noopener noreferrer">Message on WhatsApp</a>
          </div>
          <address data-reveal className="mt-9 max-w-[27rem] not-italic">
            <p className="body">{site.address}</p>
            <a className="navlink mt-2 inline-flex items-center gap-2 font-semibold" href={map} target="_blank" rel="noopener noreferrer">Open in Google Maps <HiArrowUpRight aria-hidden="true" /></a>
          </address>
        </div>
      </div>
      <Footer />
    </section>
  );
}
