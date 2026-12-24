import { useRef } from "react";
import { HiArrowRight, HiArrowUpRight, HiOutlinePhone } from "react-icons/hi2";
import { site, whatsapp } from "../data/site.js";
import { useReveal } from "../lib/useReveal.js";
import { goTo } from "../lib/scroll.js";
import Wordmark from "./Wordmark.jsx";

export default function Contact() {
  const root = useRef(); useReveal(root);
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address)}`;
  return (
    <section id="contact" ref={root} className="relative mt-[110vh] outline-none">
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
          </ul>
          <div data-reveal className="mt-9"><a className="btn btn-primary" href={whatsapp("Hello Nex IT, I would like to talk about a project.")} target="_blank" rel="noopener noreferrer">Message on WhatsApp <HiArrowRight className="go" /></a></div>
          <address data-reveal className="mt-9 max-w-[27rem] not-italic">
            <p className="body">{site.address}</p>
            <a className="navlink mt-2 inline-flex items-center gap-2 font-semibold" href={map} target="_blank" rel="noopener noreferrer">Open in Google Maps <HiArrowUpRight aria-hidden="true" /></a>
          </address>
        </div>
      </div>
      <footer className="gutter relative flex flex-wrap items-center justify-between gap-5 bg-navy/85 py-8 text-[.95rem] text-[#c9d1dc]">
        <a href="#top" onClick={(e) => { e.preventDefault(); goTo("#top"); }} aria-label="NEX IT, back to top" className="py-2"><Wordmark className="h-4" title="" /></a>
        <p>© {new Date().getFullYear()} {site.name}. Established {site.established}.</p>
      </footer>
    </section>
  );
}
