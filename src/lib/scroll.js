import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { rig, reducedMotion } from "./store.js";

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };
export let lenis = null;

export function startLenis() {
  if (!reducedMotion()) {
    lenis = new Lenis({ lerp: .085, wheelMultiplier: .9, anchors: false });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t) => lenis?.raf(t * 1000);
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    lenis.stop();
    return () => { gsap.ticker.remove(tick); lenis.destroy(); lenis = null; };
  }
  return () => {};
}
export function goTo(hash, now = false) {
  const el = document.querySelector(hash); if (!el) return;
  history.replaceState(null, "", hash === "#top" ? location.pathname + location.search : hash);
  if (now) { if (lenis) { lenis.resize(); lenis.scrollTo(el, { immediate: true, force: true }); } else el.scrollIntoView(); }
  else if (lenis) { lenis.start(); lenis.scrollTo(el, { duration: 2.4, easing: (t) => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2 }); }
  else el.scrollIntoView();
  el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true });
}

/* The camera journey: a scrubbed timeline whose segments are as long as the sections they cross.
   The camera travels while sections change over and drifts slowly while one is being read. */
export function buildJourney() {
  let tl;
  const make = () => {
    tl?.scrollTrigger?.kill(); tl?.kill();
    const vh = innerHeight, max = Math.max(1, document.documentElement.scrollHeight - vh);
    const top = (id) => document.getElementById(id).getBoundingClientRect().top + scrollY;
    const end = (id) => top(id) + document.getElementById(id).offsetHeight - vh;
    const marks = [
      [0, 0], [top("about"), 1], [Math.max(top("about") + 1, end("about")), 1.12],
      [top("services"), 2], [Math.max(top("services") + 1, end("services")), 2.12],
      [top("work"), 3], [Math.max(top("work") + 1, end("work")), 3.05],
      [top("process"), 4], [end("process"), 5], [top("team"), 5.5], [Math.max(top("team") + 1, end("team")), 5.62], [top("contact"), 6], [max, 6.6],
    ];
    tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { start: 0, end: max, scrub: reducedMotion() ? true : 1.1 } });
    let at = 0;
    for (let i = 1; i < marks.length; i++) {
      const y = Math.min(max, Math.max(at + 1, marks[i][0]));
      tl.fromTo(rig, { t: marks[i - 1][1] }, { t: marks[i][1], duration: y - at, ease: marks[i][1] - marks[i - 1][1] > .5 && i < 9 ? "sine.inOut" : "none", immediateRender: false }, at); at = y;
    }
  };
  make();
  let timer, w = innerWidth, h = document.documentElement.scrollHeight;
  const ro = new ResizeObserver(() => { const nh = document.documentElement.scrollHeight; if (innerWidth === w && Math.abs(nh - h) < 4) return;
    w = innerWidth; h = nh; clearTimeout(timer); timer = setTimeout(() => { make(); ScrollTrigger.refresh(); }, 180); });
  ro.observe(document.body);
  return () => { ro.disconnect(); clearTimeout(timer); tl?.scrollTrigger?.kill(); tl?.kill(); };
}
