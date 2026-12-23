import { useEffect, useRef, useState } from "react";
import { site } from "../data/site.js";
import { ScrollTrigger } from "../lib/scroll.js";

/* The camera is riding the outside of the tower here, so the workflow is a lift: four stops, one shaft. */
const FLOORS = [8, 17, 26, 34];
export default function Process() {
  const root = useRef(), car = useRef(), floor = useRef(), [step, setStep] = useState(0), n = site.process.length;
  useEffect(() => {
    const st = ScrollTrigger.create({ trigger: root.current, start: "top top", end: "bottom bottom", onUpdate: ({ progress: p }) => {
      setStep(Math.min(n - 1, Math.floor(p * n))); car.current.style.bottom = `${p * 100}%`;
      floor.current.textContent = String(Math.round(5 + p * 30)).padStart(2, "0"); } });
    return () => st.kill();
  }, [n]);
  const jump = (i) => { const r = root.current; window.scrollTo({ top: r.offsetTop + (r.offsetHeight - innerHeight) * ((i + .5) / n), behavior: "smooth" }); };
  return (
    <section id="process" ref={root} className="relative mt-[90vh] h-[420vh] outline-none">
      <div className="sticky top-0 h-[100svh]">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(270deg,rgb(7_17_31/.9),rgb(7_17_31/.62)_42%,transparent_78%)] max-md:bg-[linear-gradient(180deg,transparent,rgb(7_17_31/.88)_48%)]" />
        <div className="gutter relative flex h-full items-end pb-14 md:items-center md:justify-end md:pb-0">
          <div className="flex w-full gap-6 md:w-[min(40rem,56vw)] md:gap-14">
            <div className="relative w-12 shrink-0 md:w-16" aria-hidden="true">
              <div className="absolute inset-y-0 left-1/2 w-px bg-white/20" />
              {FLOORS.map((f, i) => <i key={f} className={`absolute left-1/2 h-px w-4 -translate-x-1/2 transition-colors ${i <= step ? "bg-orange" : "bg-white/40"}`} style={{ bottom: `${(i + .5) / n * 100}%` }} />)}
              <div ref={car} className="absolute left-0 right-0 bottom-0 grid h-11 translate-y-1/2 place-items-center rounded-[3px] bg-orange text-lg font-semibold tabular-nums text-navy"><span ref={floor}>05</span></div>
            </div>
            <div className="min-w-0 grow py-2">
              <h2 className="h2">From first call to steady running.</h2>
              <ol className="mt-8 md:mt-10">
                {site.process.map((p, i) => (
                  <li key={p.title} className="border-t border-white/15 last:border-b">
                    <button onClick={() => jump(i)} aria-current={step === i ? "step" : undefined} className={`block w-full cursor-pointer py-4 text-left transition-opacity duration-500 md:py-5 ${step === i ? "" : "opacity-60 hover:opacity-90"}`}>
                      <span className="wide flex items-baseline gap-4 text-xl font-semibold md:text-2xl"><span className={`w-5 text-base tabular-nums transition-colors ${step === i ? "text-orange" : "text-mist"}`}>{i + 1}</span>{p.title}</span>
                      <span className="grid transition-[grid-template-rows,opacity] duration-700" style={{ gridTemplateRows: step === i ? "1fr" : "0fr", opacity: step === i ? 1 : 0 }}><span className="overflow-hidden"><span className="body block pl-9 pt-2">{p.text}</span></span></span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
