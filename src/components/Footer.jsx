import { site } from "../data/site.js";
import { goTo } from "../lib/scroll.js";
import Wordmark from "./Wordmark.jsx";

export default function Footer() {
  return (
    <footer className="relative bg-navy/95 text-[.97rem] text-[#c9d1dc]">
      <div className="gutter grid gap-10 border-t border-white/10 py-14 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.6fr_1fr]">
        <div>
          <a href="#top" onClick={(e) => { e.preventDefault(); goTo("#top"); }} aria-label="NEX IT, back to top" className="inline-block py-2"><Wordmark className="h-14" /></a>
          <p className="mt-3 max-w-[20rem]">{site.address}</p>
        </div>
        <nav aria-label="Services"><h2 className="font-semibold text-white">Services</h2><ul className="mt-3 grid gap-x-8 lg:grid-cols-2">{site.services.map((s) => <li key={s.id}><a className="foot" href={`/services/${s.slug}/`}>{s.title}</a></li>)}</ul></nav>
        <nav aria-label="Company"><h2 className="font-semibold text-white">Company</h2><ul className="mt-3">{site.links.map((l) => <li key={l.href}><a className="foot" href={l.href}>{l.label}</a></li>)}{site.social.map((l) => <li key={l.url}><a className="foot" href={l.url} target="_blank" rel="noopener noreferrer me">{l.name}</a></li>)}</ul></nav>
      </div>
      <p className="gutter border-t border-white/10 py-6 pr-24 text-[.9rem]">© {new Date().getFullYear()} {site.name}. Established {site.established}.</p>
    </footer>
  );
}
