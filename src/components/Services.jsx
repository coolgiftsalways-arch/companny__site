import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { HiArrowLeft, HiArrowRight, HiOutlinePlus, HiXMark } from "react-icons/hi2";
import { site, whatsapp } from "../data/site.js";
import { gsap, lenis } from "../lib/scroll.js";
import { useReveal } from "../lib/useReveal.js";
import { useStage } from "../lib/cards.js";
import { view } from "../lib/detail.js";
import { reducedMotion, setState } from "../lib/store.js";
const load = import("../three/ServiceStage.jsx");            // fetched straight away, not on scroll
const ServiceStage = lazy(() => load);
const list = site.services, wrap = (i) => (i + list.length) % list.length;

/* The angle each object looks best from. */
const POSE = { web: -.3, apps: .3, ai: 0, marketing: .25, branding: -.25, consulting: .3, support: -.35 }, pose = (i) => POSE[list[i].id] ?? 0;

/* Where the object stands when a service is open: right half on a computer, top on a phone. */
const spot = () => { const w = innerWidth, h = innerHeight; return w >= 1024 ? { x: w * .715, y: h * .49, size: Math.min(w * .165, h * .29) } : { x: w * .5, y: h * .25, size: Math.min(w * .25, h * .125) }; };

export default function Services() {
  const root = useRef(), rows = useRef([]), sheet = useRef(), dialog = useRef(), was = useRef(null), busy = useRef(false), tl = useRef();
  const [cur, setCur] = useState(null); useReveal(root);
  const stage = useStage(root), open = cur !== null;

  /* Pointing at a row shows its object beside it, following the mouse. */
  const point = (e, i) => {
    if (e.pointerType !== "mouse" || open || busy.current || reducedMotion() || innerWidth < 1024) return;
    const first = view.solid < .01; view.wake();
    if (first) { view.x = innerWidth * .84; view.y = e.clientY; view.spin = -.6; }
    if (view.i !== i || first) { view.i = i; view.size = Math.min(104, innerWidth * .068); gsap.killTweensOf(view); gsap.fromTo(view, { solid: first ? 0 : .55 }, { solid: 1, duration: .55, ease: "back.out(1.8)" }); }
    gsap.to(view, { y: e.clientY, x: innerWidth * .84 + (e.clientX / innerWidth - .5) * 70, duration: .6, ease: "power3.out", overwrite: "auto" });
  };
  const away = () => { if (!open && !busy.current) { gsap.killTweensOf(view); gsap.to(view, { solid: 0, duration: .3, ease: "power2.in" }); } };

  const band = (i) => { const r = rows.current[i].getBoundingClientRect(), h = innerHeight, t = Math.max(0, Math.min(h - 2, r.top)), b = Math.max(0, Math.min(h - 2, h - r.bottom)); return `inset(${t}px 0px ${b}px 0px)`; };
  const show = (i) => { if (busy.current) return; setCur(i); };
  const go = (step) => { if (busy.current || cur === null) return; busy.current = true;
    gsap.to(dialog.current.querySelectorAll("[data-line]"), { yPercent: -110, autoAlpha: 0, duration: .32, ease: "power2.in", stagger: .02, onComplete: () => setCur((c) => wrap(c + step)) }); };

  /* Opening and moving between services. Runs before paint, so the new text is never seen in its final place first. */
  useLayoutEffect(() => {
    const prev = was.current; was.current = cur; if (cur === null) return;
    const lines = dialog.current.querySelectorAll("[data-line]"), calm = reducedMotion(); busy.current = true; dialog.current.querySelector("[data-scroll]").scrollTop = 0;
    tl.current?.kill(); gsap.killTweensOf(view); view.wake();
    const t = tl.current = gsap.timeline({ onComplete: () => { busy.current = false; } });
    if (prev === null) {
      const fresh = view.solid < .05, at = spot(), r = rows.current[cur].getBoundingClientRect();
      if (fresh) Object.assign(view, { x: at.x, y: r.top + r.height / 2, size: at.size * .6, spin: -1.2 });
      view.i = cur; view.shape(cur, cur); Object.assign(view, { morph: 1, form: 0, cubes: 1 });
      t.fromTo(sheet.current, { clipPath: band(cur) }, { clipPath: "inset(0px 0px 0px 0px)", duration: 1.05, ease: "expo.inOut" }, 0)
        .fromTo(dialog.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: .3 }, .45)
        .to(view, { solid: 0, duration: .22, ease: "power2.in" }, 0)
        .to(view, { ...at, duration: 1.3, ease: "expo.inOut" }, 0).to(view, { spin: pose(cur), duration: 2.1, ease: "power3.out" }, .1)
        .to(view, { form: 1, duration: 1.55, ease: "power2.inOut" }, .1)
        .call(() => setState({ covered: true }), null, 1.06);
    } else {
      view.shape(prev, cur); Object.assign(view, { morph: 0, form: 1 });
      t.to(view, { cubes: 1, duration: .28 }, 0).to(view, { solid: 0, duration: .3, ease: "power2.in" }, .06).to(view, { spin: "+=" + (Math.PI * 2 + pose(cur) - gsap.utils.wrap(-Math.PI, Math.PI, view.spin)), duration: 1.9, ease: "power2.inOut" }, .1).call(() => { view.i = cur; }, null, .4).to(view, { morph: 1, duration: 1.15, ease: "power1.inOut" }, .2);
    }
    const land = prev === null ? 1.45 : 1.2;
    t.to(view, { solid: 1, duration: .6, ease: "back.out(1.5)" }, land).to(view, { cubes: 0, duration: .55, ease: "power2.in" }, land + .08)
      .fromTo(lines, { yPercent: 110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .95, ease: "expo.out", stagger: .055 }, prev === null ? .62 : .1);
    if (calm) t.progress(1);
  }, [cur]);

  const close = () => {
    if (cur === null || (busy.current && tl.current?.data === "closing")) return;
    const i = cur, row = rows.current[i], r = row.getBoundingClientRect(); busy.current = true;
    if (r.top < 90 || r.bottom > innerHeight - 20) { const y = scrollY + r.top - innerHeight / 2 + r.height / 2; if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); }
    tl.current?.kill(); gsap.killTweensOf(view); view.morph = 1; view.i = i; view.shape(i, i);
    const t = tl.current = gsap.timeline({ data: "closing", onComplete: () => { busy.current = false; setCur(null); } });
    t.call(() => setState({ covered: false }), null, .3).to(dialog.current.querySelectorAll("[data-line]"), { yPercent: -60, autoAlpha: 0, duration: .35, ease: "power2.in", stagger: .015 }, 0).to(dialog.current, { autoAlpha: 0, duration: .3 }, .25)
      .to(view, { cubes: 1, duration: .2 }, 0).to(view, { solid: 0, duration: .3, ease: "power2.in" }, .06).to(view, { form: 0, duration: 1.05, ease: "power2.in" }, .15)
      .to(sheet.current, { clipPath: () => band(i), duration: .95, ease: "expo.inOut" }, .28).to(sheet.current, { autoAlpha: 0, duration: .25 }, 1.05).to(view, { cubes: 0, duration: .3 }, .95);
    if (reducedMotion()) t.progress(1);
  };

  /* While open: page behind is frozen and hidden from the keyboard, Escape and arrow keys work. */
  const act = useRef({}); act.current = { close, go };
  useEffect(() => {
    if (!open) return;
    const back = rows.current[cur], page = document.querySelectorAll("main, header"); page.forEach((el) => { el.inert = true; });
    lenis?.stop(); document.documentElement.style.overflow = "hidden"; dialog.current.querySelector("[data-close]").focus({ preventScroll: true });
    const key = (e) => { if (e.key === "Escape") act.current.close(); if (e.key === "ArrowRight") act.current.go(1); if (e.key === "ArrowLeft") act.current.go(-1); }; addEventListener("keydown", key);
    const fit = () => { if (!busy.current) Object.assign(view, spot()); }; addEventListener("resize", fit);
    return () => { removeEventListener("keydown", key); removeEventListener("resize", fit); page.forEach((el) => { el.inert = false; }); document.documentElement.style.overflow = ""; lenis?.start(); setState({ covered: false }); (rows.current[was.current ?? -1] || back)?.focus({ preventScroll: true }); };
  }, [open]);
  const drag = (e) => { if (e.buttons && !e.target.closest("a, button")) view.spinV = gsap.utils.clamp(-9, 9, view.spinV + e.movementX * .06); };
  const s = list[cur ?? 0];

  return (
    <section id="services" ref={root} className="relative outline-none">
      <div className="scrim-full pointer-events-none absolute inset-x-0 -inset-y-[12vh]" />
      <div className="gutter relative flex min-h-screen flex-col justify-center py-28">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <h2 data-reveal className="h2 max-w-[15em]">{site.servicesIntro.title}</h2>
          <p data-reveal className="body max-w-[27rem]">{site.servicesIntro.text}</p>
        </div>
        <ul className="rows mt-14 border-t border-white/20 md:mt-20" onPointerLeave={away}>
          {list.map((v, i) => (
            <li key={v.id} data-reveal className="border-b border-white/20">
              <button ref={(el) => { rows.current[i] = el; }} onClick={() => show(i)} onPointerMove={(e) => point(e, i)} aria-haspopup="dialog" className="row wide">
                <span className="row-text"><span>{v.title}</span><span aria-hidden="true">{v.title}</span></span><HiOutlinePlus className="row-plus" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      {createPortal(<>
        {open && <div ref={sheet} className="fixed inset-0 z-[44] bg-navy bg-[radial-gradient(60%_70%_at_72%_48%,#152a45,transparent)] max-lg:bg-[radial-gradient(90%_40%_at_50%_24%,#152a45,transparent)]" />}
        <Suspense>{stage.mount && <ServiceStage />}</Suspense>
        {open && <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="service-title" onPointerMove={drag} className="gutter fixed inset-0 z-[46] flex touch-pan-y flex-col justify-between py-5 md:py-8">
          <div className="flex justify-end"><button data-close onClick={close} className="btn btn-line bg-navy/50"><HiXMark className="text-xl" /> Close</button></div>
          <div data-scroll data-lenis-prevent className="scrollbar-none max-h-[calc(100svh-11rem)] max-lg:mt-auto max-lg:max-h-[calc(58svh-5rem)] overflow-y-auto overscroll-contain pb-2 lg:w-[52%]">
            <div className="overflow-hidden pb-1"><h2 data-line id="service-title" className="wide text-[clamp(1.45rem,3.35vw,3.3rem)] leading-[1.14] text-balance">{s.title}</h2></div>
            <ul className="mt-5 max-w-[38rem] lg:mt-9">{s.items.map((t) => <li key={t} className="overflow-hidden"><span data-line className="block border-b border-white/15 py-2.5 text-[1.02rem] md:py-3.5 md:text-xl">{t}</span></li>)}</ul>
            <div className="overflow-hidden"><div data-line className="pt-6 lg:pt-9"><a className="btn btn-primary" href={whatsapp(`Hello Nex IT, I would like to know more about ${s.title}.`)} target="_blank" rel="noopener noreferrer">Ask on WhatsApp <HiArrowRight className="go" /></a></div></div>
          </div>
          <div className="flex items-center justify-between gap-4 pt-4">
            <button onClick={() => go(-1)} className="step"><HiArrowLeft aria-hidden="true" /><span className="sr-only">Previous service: </span><span className="max-md:sr-only">{list[wrap((cur ?? 0) - 1)].title}</span></button>
            <div className="flex gap-1.5" aria-hidden="true">{list.map((v, i) => <i key={v.id} className={`h-0.5 w-5 transition-colors duration-500 md:w-8 ${i === cur ? "bg-orange" : "bg-white/25"}`} />)}</div>
            <button onClick={() => go(1)} className="step text-right"><span className="sr-only">Next service: </span><span className="max-md:sr-only">{list[wrap((cur ?? 0) + 1)].title}</span><HiArrowRight aria-hidden="true" /></button>
          </div>
        </div>}
      </>, document.body)}
    </section>
  );
}
