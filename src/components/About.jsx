import { useRef } from "react";
import { site } from "../data/site.js";
import { useReveal } from "../lib/useReveal.js";

export default function About() {
  const root = useRef(); useReveal(root); const a = site.about;
  return (
    <section id="about" ref={root} className="relative pb-[45vh] outline-none">
      <div className="scrim-left scrim-tall pointer-events-none absolute inset-x-0 -top-[20vh] bottom-[14vh]" style={{ maskImage: "linear-gradient(transparent, #000 8%, #000 92%, transparent)" }} />
      <div className="gutter relative flex min-h-screen flex-col justify-center py-28">
        <div className="max-w-[40rem]">
          <h2 data-reveal className="h2">{a.title}</h2>
          <p data-reveal className="body mt-7 max-w-[34rem] md:text-lg">{a.text}</p>
          <dl className="mt-12 max-w-[34rem] border-t border-white/15">
            {a.facts.map((v) => (
              <div key={v.title} data-reveal className="grid gap-x-8 gap-y-1 border-b border-white/15 py-5 sm:grid-cols-[9rem_1fr]">
                <dt className="font-semibold">{v.title}</dt><dd className="body">{v.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="gutter relative grid gap-20 pt-[12vh] md:gap-28">
        {[["Our mission", a.mission], ["Our vision", a.vision]].map(([title, text]) => (
          <div key={title} data-reveal className="max-w-[40rem]">
            <h3 className="text-lg font-semibold text-orange">{title}</h3>
            <p className="wide mt-4 text-[clamp(1.4rem,2.5vw,2.25rem)] font-medium leading-[1.24] tracking-[-.015em] text-pretty">{text}</p>
          </div>
        ))}
      </div>
      <div className="gutter relative mt-[22vh]">
        <h2 data-reveal className="h2 max-w-[12em]">Why choose Nex IT?</h2>
        <ul className="mt-10 max-w-[40rem] border-t border-white/15">
          {a.why.map((w, i) => <li key={w} data-reveal={(i % 2) * .06} className="wide border-b border-white/15 py-4 text-lg font-medium md:text-2xl">{w}</li>)}
        </ul>
      </div>
    </section>
  );
}
