import { lazy, Suspense, useRef, useState } from "react";
import { HiArrowRight, HiArrowUpRight } from "react-icons/hi2";
import { site } from "../data/site.js";
import { goTo } from "../lib/scroll.js";
import { useReveal } from "../lib/useReveal.js";
import { useTilt, useStage } from "../lib/cards.js";
const load = import("../three/ObjectStage.jsx");              // fetched straight away, not on scroll
const ObjectStage = lazy(() => load);

export default function Work() {
  const root = useRef(), grid = useRef(), [hover, setHover] = useState(null); useReveal(root);
  const tilt = useTilt(2), stage = useStage(grid), p = site.project, e = site.engagement;
  const ask = (ev) => { ev.preventDefault(); window.dispatchEvent(new CustomEvent("nex:service", { detail: p.service })); goTo("#contact"); };
  return (
    <section id="work" ref={root} className="relative mt-[70vh] outline-none">
      <div className="gutter relative flex min-h-screen flex-col justify-center pb-28 pt-[62vh]">
        <div className="scrim-full pointer-events-none absolute inset-x-0 bottom-0 top-[38vh]" />
        <h2 data-reveal className="h2 relative max-w-[13em]">Featured project</h2>
        <div ref={grid} className="relative mt-12">
          <article data-reveal>
            <div className="card3d panel grid overflow-hidden lg:grid-cols-[1.05fr_1fr]" {...tilt} onPointerEnter={() => setHover(p.id)} onPointerLeave={(ev) => { tilt.onPointerLeave(ev); setHover(null); }}>
              <div data-object={p.id} className="h-72 md:h-96 lg:h-auto lg:min-h-[31rem]" />
              <div className="flex flex-col justify-center p-6 md:p-10">
                <h3 className="wide text-3xl font-semibold leading-tight md:text-5xl">{p.title}</h3>
                <p className="body mt-5 max-w-[34rem] md:text-lg">{p.text}</p>
                <dl className="mt-8 border-t border-white/12">
                  {p.facts.map((f) => <div key={f.title} className="grid gap-x-6 border-b border-white/12 py-3.5 sm:grid-cols-[8.5rem_1fr]"><dt className="text-mist">{f.title}</dt><dd>{f.text}</dd></div>)}
                </dl>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Visit {p.website} <HiArrowUpRight /></a>
                  <a href="#contact" onClick={ask} className="btn btn-line">Start one like this</a>
                </div>
              </div>
            </div>
          </article>
          <Suspense>{stage.mount && <ObjectStage container={grid} hover={hover} active={stage.near} />}</Suspense>
        </div>
        <div className="relative mt-[18vh] grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-20">
          <div>
            <h2 data-reveal className="h2 max-w-[9em]">{e.title}</h2>
            <a data-reveal href="#contact" onClick={(ev) => { ev.preventDefault(); goTo("#contact"); }} className="group mt-8 inline-flex items-center gap-2.5 py-2 font-semibold transition-colors hover:text-orange">Talk to us about the right one <HiArrowRight className="transition-transform duration-500 group-hover:translate-x-1.5" /></a>
          </div>
          <ul className="panel px-6 py-2 md:px-8">
            {e.models.map((m) => <li key={m} data-reveal className="wide border-b border-white/12 py-4 last:border-0 text-lg font-medium md:text-xl">{m}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
