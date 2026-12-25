import { useEffect, useRef, useState } from "react";
import font from "@fontsource-variable/unbounded/files/unbounded-latin-wght-normal.woff2?url";
import { gsap, lenis } from "../lib/scroll.js";
import { getState, rig, setState, useStore, reducedMotion } from "../lib/store.js";

const params = new URLSearchParams(location.search);
const hold = import.meta.env.DEV && params.has("loader") ? +params.get("loader") : undefined;   // ?loader=0.5 freezes it while designing

/* Starts the 3D loading scene in a worker, or on this page when the browser cannot do that. */
async function open(canvas, digits, post) {
  const dpr = Math.min(devicePixelRatio || 1, innerWidth < 768 ? 2 : 1.5), d = digits.getBoundingClientRect();
  digits.width = Math.round(d.width * dpr); digits.height = Math.round(d.height * dpr);
  const size = { width: innerWidth, height: innerHeight, dpr, hold };
  if (canvas.transferControlToOffscreen && window.Worker && window.OffscreenCanvas) {
    const worker = new Worker(new URL("../loader/worker.js", import.meta.url), { type: "module" }); worker.onmessage = (e) => post(e.data); worker.onerror = () => post({ type: "fail" });
    const a = canvas.transferControlToOffscreen(), b = digits.transferControlToOffscreen();
    worker.postMessage({ type: "start", canvas: a, digits: b, font: new URL(font, location.href).href, ...size }, [a, b]);
    return { send: (type, ...args) => worker.postMessage({ type, args }), stop: () => worker.terminate() };
  }
  const { createLoader } = await import("../loader/scene.js"), l = createLoader({ canvas, digits, ...size, frame: (f) => requestAnimationFrame(f), post });
  return { send: (type, ...args) => l[type](...args), stop: () => l.destroy() };
}

export default function Loader() {
  const root = useRef(), stageEl = useRef(), scene = useRef(null), left = useRef(false);
  const [mode, setMode] = useState(() => (reducedMotion() ? "simple" : "waiting")), [gone, setGone] = useState(false);
  const progress = useStore((s) => s.progress), stage = useStore((s) => s.stage), ready = useStore((s) => s.ready);

  const enter = () => {                                    // the city takes over
    if (left.current) return; left.current = true;
    setState({ entered: true }); lenis?.start();
    gsap.to(rig, { intro: 1, duration: reducedMotion() || scrollY > innerHeight * .5 ? .01 : 7.5, ease: "power3.out" });
  };
  useEffect(() => {
    if (mode === "simple") return;
    let live = true, box = root.current, give = setTimeout(() => live && setMode((m) => (m === "waiting" ? "simple" : m)), 9000);
    const canvas = box.querySelector("[data-scene]").appendChild(document.createElement("canvas")), digits = box.querySelector("[data-digits]").appendChild(document.createElement("canvas"));
    canvas.className = digits.className = "block size-full";
    const post = (m) => {
      if (!live) return;
      if (m.type === "live") { clearTimeout(give); setMode("scene"); }
      if (m.type === "full") { if (import.meta.env.DEV) window.__loaderSlow = m.slow; gsap.to(box.querySelectorAll("[data-out]"), { autoAlpha: 0, y: 24, duration: .5, stagger: .05, ease: "power2.in" }); }
      if (m.type === "open") enter();
      if (m.type === "gone") { enter(); setGone(true); }
      if (m.message) console.warn("Loading page:", m.message);
      if (m.type === "fail") setMode("simple");
    };
    open(canvas, digits, post).then((s) => { if (!live) return s.stop(); scene.current = s; s.send("progress", getState().progress); if (getState().ready) s.send("finish"); }).catch(() => live && setMode("simple"));
    const move = (e) => scene.current?.send("pointer", e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), size = () => scene.current?.send("resize", innerWidth, innerHeight);
    addEventListener("pointermove", move, { passive: true }); addEventListener("resize", size);
    return () => { live = false; clearTimeout(give); removeEventListener("pointermove", move); removeEventListener("resize", size); scene.current?.stop(); scene.current = null; canvas.remove(); digits.remove(); };
  }, [mode === "simple"]);
  useEffect(() => { scene.current?.send("progress", progress); }, [progress]);
  useEffect(() => { if (stageEl.current) gsap.fromTo(stageEl.current, { yPercent: 110 }, { yPercent: 0, duration: .7, ease: "power3.out", overwrite: true }); }, [stage]);
  useEffect(() => {
    if (!ready || gone || hold != null) return;
    if (getState().failed && mode !== "simple") return setMode("simple");   // no 3D city to reveal, so go straight in
    if (mode === "simple") {
      const tl = gsap.timeline({ onComplete: () => setGone(true) }).add(enter, .35).to(root.current, { autoAlpha: 0, duration: .9, ease: "power2.inOut" }, .2); return () => tl.kill();
    }
    scene.current?.send("finish");
    const late = setTimeout(() => { if (!document.hidden) { enter(); setGone(true); } }, 16000); return () => clearTimeout(late);   // never trap a visitor here
  }, [ready, mode === "simple"]);

  if (gone) return null;
  const simple = mode === "simple";
  return (
    <div ref={root} className={`fixed inset-0 z-50 ${mode === "scene" ? "" : "bg-navy"}`} role="status" aria-label="Loading the NEX IT city">
      <div data-scene className="absolute inset-0" aria-hidden="true" />
      {simple && <div className="absolute inset-0 grid place-items-center"><img src="/images/logo.webp" width="900" height="899" alt="" className="w-[min(22rem,68vw)] transition-[clip-path] duration-500" style={{ clipPath: `inset(0 ${100 - progress * 100}% 0 0)` }} /></div>}
      <div data-out className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-linear-to-t from-navy/90 to-transparent" />
      <div className="gutter absolute inset-x-0 bottom-6 flex items-end justify-between gap-6 md:bottom-9">
        <div data-out data-digits className={`h-[clamp(3.4rem,9vw,8rem)] w-[calc(clamp(3.4rem,9vw,8rem)*2.05)] ${simple ? "hidden" : ""}`} aria-hidden="true" />
        <p data-out className="ml-auto overflow-hidden pb-1 text-right text-[.95rem] text-mist md:pb-3 md:text-lg"><span ref={stageEl} className="block">{stage}</span></p>
      </div>
    </div>
  );
}
