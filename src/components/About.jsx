import { useRef } from "react";
import { site } from "../data/site.js";
import { useReveal } from "../lib/useReveal.js";

export default function About() {
  const root = useRef(); useReveal(root); const a = site.about;
  return (
    <section id="about" ref={root} className="relative pb-[45vh] outline-none">
      <div className="scrim-left pointer-events-none absolute inset-x-0 -top-[20vh] bottom-[20vh]" style={{ maskImage: "linear-gradient(transparent, #000 18%, #000 82%, transparent)" }} />
      <div className="gutter relative flex min-h-screen flex-col justify-center py-28">
        <div className="max-w-[40rem]">
          <h2 data-reveal className="h2">{a.title}</h2>
          <p data-reveal className="body mt-7 max-w-[34rem] md:text-lg">{a.text}</p>
          <dl className="mt-12 max-w-[34rem] border-t border-white/15">
            {a.values.map((v) => (
              <div key={v.title} data-reveal className="grid gap-x-8 gap-y-1 border-b border-white/15 py-5 sm:grid-cols-[11rem_1fr]">
                <dt className="font-semibold">{v.title}</dt><dd className="body">{v.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <p data-reveal className="gutter wide relative mt-[24vh] max-w-[62rem] text-[clamp(1.6rem,3.4vw,3rem)] font-medium leading-[1.16] tracking-[-.02em] text-balance" style={{ textShadow: "0 0 44px #07111f, 0 0 12px #07111f" }}>{a.vision}</p>
    </section>
  );
}
