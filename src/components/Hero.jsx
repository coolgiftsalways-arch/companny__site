import { useEffect, useRef } from "react";
import { HiArrowRight, HiPlay } from "react-icons/hi2";
import { site } from "../data/site.js";
import { goTo, gsap } from "../lib/scroll.js";
import { returning, useStore, reducedMotion } from "../lib/store.js";
import { playFilm } from "./Film.jsx";
import Wordmark from "./Wordmark.jsx";

export default function Hero() {
  const root = useRef(), entered = useStore((s) => s.entered), film = useStore((s) => s.film);
  useEffect(() => {
    if (!entered || reducedMotion()) return;
    const ctx = gsap.context(() => {
      const opening = gsap.timeline({ defaults: { ease: "power4.out" } })
        .from("[data-scrim]", { autoAlpha: 0, duration: 2.4 }, 0)
        .from("[data-glyph]", { yPercent: 115, duration: 1.5, stagger: .09 }, .9)
        .from("[data-in]", { autoAlpha: 0, y: 26, duration: 1.2, stagger: .13 }, 1.5);
      if (returning) opening.progress(1);
      gsap.to("[data-leave]", { autoAlpha: 0, y: -90, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "55% top", scrub: true } });
      gsap.to("[data-foot]", { autoAlpha: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "14% top", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, [entered]);
  return (
    <section ref={root} id="top" inert={film} className={`relative h-[185vh] transition-opacity duration-700 ${entered && !film ? "" : "opacity-0"}`} aria-label="Introduction">
      <div data-scrim className="scrim-left pointer-events-none absolute inset-x-0 top-0 h-[100svh]" style={{ maskImage: "linear-gradient(#000 80%, transparent)" }} />
      <div className="gutter relative flex h-[100svh] flex-col justify-end pb-28 md:justify-center md:pb-10 md:pt-20">
        <div data-leave className="max-w-[38rem]">
          <p data-in className="text-[clamp(.72rem,1vw,.9rem)] font-medium tracking-[.14em] text-[#dfe4ea]">{site.hero.label}</p>
          <h1 className="mt-5 overflow-hidden md:mt-7"><Wordmark big className="w-[min(80%,26rem)]" /></h1>
          <p data-in className="wide mt-6 text-[clamp(1.25rem,2.15vw,1.95rem)] leading-snug text-balance md:mt-8">{site.hero.tagline}</p>
          <p data-in className="body mt-4 max-w-[31rem] md:text-lg">{site.hero.text.split(/(AI-powered)/).map((t) => t === "AI-powered" ? <span key={t} className="whitespace-nowrap">{t}</span> : t)}</p>
          <div data-in className="mt-7 flex flex-wrap gap-3 md:mt-9">
            <a href="#work" onClick={(e) => { e.preventDefault(); goTo("#work"); }} className="btn btn-primary">Explore Our Work <HiArrowRight className="go" /></a>
            <button onClick={playFilm} className="btn btn-line"><HiPlay className="text-orange" /> Watch Intro</button>
          </div>
        </div>
        <div data-foot className="gutter absolute inset-x-0 bottom-7 flex items-center justify-between text-[.68rem] font-medium tracking-[.12em] sm:text-[.74rem] sm:tracking-[.14em] text-[#dfe4ea]">
          <button data-in onClick={() => goTo("#about")} className="chip flex cursor-pointer items-center gap-3 px-2 py-0 [letter-spacing:inherit]"><span className="scroll-tick h-7 w-px bg-white/25"><i /></span>SCROLL TO EXPLORE</button>
          <p data-in className="live flex max-sm:hidden sm:mr-20 items-center gap-2.5"><i className="size-1.5 rounded-full bg-orange" />LIVE • HEADQUARTERS</p>
        </div>
      </div>
    </section>
  );
}
