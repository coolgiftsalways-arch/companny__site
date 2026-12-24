import { lazy, Suspense, useRef, useState } from "react";
import { site } from "../data/site.js";
import { useReveal } from "../lib/useReveal.js";
import { useTilt, useStage } from "../lib/cards.js";
const load = import("../three/ObjectStage.jsx");              // fetched straight away, not on scroll
const ObjectStage = lazy(() => load);

export default function Services() {
  const root = useRef(), grid = useRef(), [hover, setHover] = useState(null); useReveal(root);
  const tilt = useTilt(), stage = useStage(grid);
  return (
    <section id="services" ref={root} className="relative outline-none">
      <div className="scrim-full pointer-events-none absolute inset-x-0 -inset-y-[12vh]" />
      <div className="gutter relative flex min-h-screen flex-col justify-center py-28">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <h2 data-reveal className="h2 max-w-[15em]">Four disciplines, under one roof.</h2>
          <p data-reveal className="body max-w-[27rem]">Take one, or let them work together. The people who write your software sit next to the people who host and protect it.</p>
        </div>
        <div ref={grid} className="relative mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {site.services.map((s, i) => (
            <article key={s.id} data-reveal={i * .08}>
              <div className="card3d panel flex h-full flex-col" {...tilt} onPointerEnter={() => setHover(s.id)} onPointerLeave={(e) => { tilt.onPointerLeave(e); setHover(null); }}>
                <div data-object={s.id} className="h-52 xl:h-56" />
                <div className="flex grow flex-col p-6 pt-2">
                  <h3 className="wide text-xl font-semibold leading-tight">{s.title}</h3>
                  <p className="body mt-3 text-base">{s.text}</p>
                  <ul className="mt-auto pt-6 text-[.94rem] text-white">{s.tags.map((t) => <li key={t} className="border-t border-white/12 py-2">{t}</li>)}</ul>
                </div>
              </div>
            </article>
          ))}
          <Suspense>{stage.mount && <ObjectStage container={grid} hover={hover} active={stage.near} />}</Suspense>
        </div>
      </div>
    </section>
  );
}
