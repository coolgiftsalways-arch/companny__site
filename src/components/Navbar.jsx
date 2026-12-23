import { useEffect, useRef, useState } from "react";
import { HiArrowRight } from "react-icons/hi2";
import { site } from "../data/site.js";
import { goTo, lenis } from "../lib/scroll.js";
import { useStore } from "../lib/store.js";
import Wordmark from "./Wordmark.jsx";

export default function Navbar() {
  const [open, setOpen] = useState(false), [solid, setSolid] = useState(false), [active, setActive] = useState("");
  const entered = useStore((s) => s.entered), film = useStore((s) => s.film), toggle = useRef();
  useEffect(() => {
    const on = () => { setSolid(scrollY > innerHeight * .55);
      const hit = site.nav.filter((n) => document.querySelector(n.href)?.getBoundingClientRect().top < innerHeight * .5).pop(); setActive(hit?.href || ""); };
    on(); addEventListener("scroll", on, { passive: true }); return () => removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!open) return; lenis?.stop();
    const key = (e) => { if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); } };
    const wide = matchMedia("(min-width: 1024px)"), close = () => wide.matches && setOpen(false);
    addEventListener("keydown", key); wide.addEventListener("change", close);
    return () => { removeEventListener("keydown", key); wide.removeEventListener("change", close); lenis?.start(); };
  }, [open]);
  const go = (e, href) => { e.preventDefault(); setOpen(false); setTimeout(() => goTo(href), open ? 60 : 0); };
  return (
    <header inert={film || !entered} className={`fixed inset-x-0 top-0 z-40 transition-[opacity,background-color] duration-700 ${entered && !film ? "opacity-100" : "opacity-0"} ${solid || open ? "bg-navy/90" : ""}`}>
      <div className="gutter flex h-20 items-center justify-between gap-8">
        <a href="#top" onClick={(e) => go(e, "#top")} className="py-3" aria-label="NEX IT, back to top"><Wordmark className="h-[1.15rem]" title="" /></a>
        <nav aria-label="Main" className="hidden gap-10 text-[.97rem] lg:flex">
          {site.nav.map((n) => <a key={n.href} href={n.href} onClick={(e) => go(e, n.href)} className="navlink" aria-current={active === n.href}>{n.label}</a>)}
        </nav>
        <div className="flex items-center gap-3">
          <a href="#contact" onClick={(e) => go(e, "#contact")} className="btn btn-primary !hidden !min-h-11 !px-5 text-[.95rem] sm:!inline-flex">Start a Project</a>
          <button ref={toggle} className="grid size-11 cursor-pointer place-items-center lg:hidden" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            <span className="relative block h-3 w-6"><i className={`absolute left-0 h-[1.5px] w-6 bg-white transition-all duration-300 ${open ? "top-[5px] rotate-45" : "top-0"}`} /><i className={`absolute left-0 h-[1.5px] w-6 bg-white transition-all duration-300 ${open ? "top-[5px] -rotate-45" : "top-[11px]"}`} /></span>
          </button>
        </div>
      </div>
      {open && (
        <nav id="menu" aria-label="Mobile" className="gutter flex h-[calc(100dvh-5rem)] flex-col justify-between overflow-y-auto bg-navy/95 pb-10 pt-6 lg:hidden">
          <ul>{site.nav.map((n) => <li key={n.href} className="border-b border-white/10"><a href={n.href} onClick={(e) => go(e, n.href)} className="wide block py-4 text-3xl font-medium">{n.label}</a></li>)}</ul>
          <a href="#contact" onClick={(e) => go(e, "#contact")} className="btn btn-primary mt-8">Start a Project <HiArrowRight /></a>
        </nav>
      )}
    </header>
  );
}
