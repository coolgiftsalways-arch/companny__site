import { useEffect, useRef } from "react";
import { HiXMark } from "react-icons/hi2";
import { gsap, lenis } from "../lib/scroll.js";
import { getState, rig, setState, useStore, reducedMotion } from "../lib/store.js";

let tl;
const LENGTH = 24;
export function playFilm() {
  if (getState().film || !getState().entered || !getState().ready) return;
  setState({ film: true }); lenis?.stop(); document.documentElement.style.overflow = "hidden";
  tl?.kill(); rig.filmT = 0;
  tl = gsap.timeline({ onComplete: stopFilm }).to(rig, { film: 1, duration: 1.6, ease: "power2.inOut" }, 0);
  if (reducedMotion()) tl.to(rig, { filmT: 1, duration: 10, ease: "steps(4)" }, 0);
  else tl.to(rig, { filmT: 1, duration: LENGTH, ease: "sine.inOut" }, .4);
}
export function stopFilm() {
  if (!getState().film) return; tl?.kill();
  gsap.to(rig, { film: 0, duration: 2, ease: "power2.inOut" });
  document.documentElement.style.overflow = ""; lenis?.start(); setState({ film: false });
}
const LINES = [[2.5, 6.5, "A city runs on systems nobody sees."], [8, 12, "We build the ones it can rely on."], [18, 22.5, "Build smarter. Grow faster."]];

export default function Film() {
  const film = useStore((s) => s.film), root = useRef(), close = useRef();
  useEffect(() => {
    if (!film) return;
    const back = document.activeElement; close.current.focus({ preventScroll: true });
    const key = (e) => e.key === "Escape" && stopFilm(); addEventListener("keydown", key);
    const ctx = gsap.context(() => {
      gsap.from(".bar", { scaleY: 0, duration: 1.3, ease: "power3.inOut" });
      LINES.forEach(([a, b], i) => gsap.timeline({ delay: a }).fromTo(`.line${i}`, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: "power2.out" }).to(`.line${i}`, { autoAlpha: 0, duration: .9 }, b - a));
      gsap.fromTo(".run", { scaleX: 0 }, { scaleX: 1, duration: LENGTH, ease: "none" });
    }, root);
    return () => { removeEventListener("keydown", key); ctx.revert(); if (back?.isConnected) setTimeout(() => back.focus({ preventScroll: true }), 50); };
  }, [film]);
  if (!film) return null;
  return (
    <div ref={root} role="dialog" aria-modal="true" aria-label="NEX IT intro film" className="fixed inset-0 z-40">
      <div className="bar absolute inset-x-0 top-0 h-[10vh] origin-top bg-navy" /><div className="bar absolute inset-x-0 bottom-0 h-[10vh] origin-bottom bg-navy" />
      <div className="pointer-events-none absolute inset-x-0 bottom-[10vh] h-[26vh] bg-[linear-gradient(transparent,rgb(7_17_31/.88)_62%)]" />
      {LINES.map(([, , t], i) => <p key={t} className={`line${i} wide invisible absolute inset-x-6 bottom-[15vh] text-center text-[clamp(1rem,1.9vw,1.6rem)]`} style={{ textShadow: "0 1px 24px #07111f, 0 0 4px #07111f" }}>{t}</p>)}
      <div className="absolute right-0 top-[calc(5vh-1.6rem)] md:right-6"><button ref={close} onClick={stopFilm} className="btn"><HiXMark className="text-xl" /> Close</button></div>
      <div className="run absolute inset-x-0 bottom-0 h-0.5 origin-left bg-orange" />
    </div>
  );
}
