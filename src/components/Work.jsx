import { lazy, Suspense, useRef, useState } from "react";
import { HiArrowRight } from "react-icons/hi2";
import { site } from "../data/site.js";
import { goTo } from "../lib/scroll.js";
import { useReveal } from "../lib/useReveal.js";
import { useTilt, useStage } from "../lib/cards.js";
const load = import("../three/ObjectStage.jsx");              // fetched straight away, not on scroll
const ObjectStage = lazy(() => load);

export default function Work() {
  const root = useRef(), grid = useRef(), [hover, setHover] = useState(null); useReveal(root);
  const tilt = useTilt(2.5), stage = useStage(grid);
  const ask = (e, service) => { e.preventDefault(); window.dispatchEvent(new CustomEvent("nex:service", { detail: service })); goTo("#contact"); };
  return (
    <section id="work" ref={root} className="relative mt-[70vh] outline-none">
      <div className="gutter relative flex min-h-screen flex-col justify-center pb-28 pt-[62vh]">
        <div className="scrim-full pointer-events-none absolute inset-x-0 bottom-0 top-[38vh]" />
        <h2 data-reveal className="h2 relative max-w-[13em]">Work that holds up after launch.</h2>
        <div ref={grid} className="relative mt-12 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
          {site.work.map((w, i) => (
            <article key={w.id} data-reveal={i * .08} className={i === 0 ? "lg:row-span-2" : ""}>
              <a href="#contact" onClick={(e) => ask(e, w.service)} className={`card3d panel group flex h-full flex-col overflow-hidden ${i ? "sm:flex-row" : ""}`} {...tilt}
                onPointerEnter={() => setHover(w.id)} onPointerLeave={(e) => { tilt.onPointerLeave(e); setHover(null); }}>
                <div data-object={w.id} className={i ? "h-52 shrink-0 sm:h-auto sm:min-h-60 sm:w-[44%]" : "h-64 grow md:h-96"} />
                <div className={`flex flex-col p-6 md:p-7 ${i ? "sm:justify-center" : ""}`}>
                  <p className="text-[.94rem] text-mist">{w.sector}</p>
                  <h3 className={`wide mt-1 font-semibold leading-tight ${i ? "text-xl" : "text-2xl md:text-3xl"}`}>{w.title}</h3>
                  <p className="body mt-3 max-w-[34rem] text-base">{w.text}</p>
                  <p className="mt-5 flex items-center gap-2.5 font-semibold transition-colors group-hover:text-orange">Ask about a project like this <HiArrowRight className="transition-transform duration-500 group-hover:translate-x-1.5" /></p>
                </div>
              </a>
            </article>
          ))}
          <Suspense>{stage.mount && <ObjectStage container={grid} hover={hover} active={stage.near} />}</Suspense>
        </div>
      </div>
    </section>
  );
}
