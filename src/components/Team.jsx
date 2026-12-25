import { useEffect, useRef } from "react";
import { site } from "../data/site.js";
import { gsap } from "../lib/scroll.js";
import { reducedMotion } from "../lib/store.js";

/* Our Team while scrolling the home page: the group picture opens up to fill the screen.
   The picture is site.teamPhoto in src/data/site.js. The full page is /our-team/. */
export default function Team() {
  const stage = useRef(), frame = useRef(), photo = useRef();
  useEffect(() => {
    if (reducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", () => {
      const st = { trigger: stage.current, start: "top 85%", end: "top top", scrub: .5 };
      gsap.fromTo(frame.current, { clipPath: "inset(12% 26% 30% 26%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: st });
      gsap.fromTo(photo.current, { scale: 1.18 }, { scale: 1, ease: "none", scrollTrigger: { ...st } });
    });
    return () => mm.revert();
  }, []);
  return (
    <section id="team" className="relative mt-[80vh] outline-none max-[899px]:bg-navy">
      <div ref={stage} className="team-stage">
        <div ref={frame} className="team-stage-in">
          <img ref={photo} className="team-stage-photo" src={site.teamPhoto} width="1672" height="941" alt="The Nex IT team standing together" loading="lazy" />
          <div className="team-stage-text gutter">
            <h2 className="wide text-[clamp(2.2rem,5vw,5.2rem)] leading-[1.04]">One team,<br />start to finish</h2>
            <div className="max-w-[31rem] max-[899px]:mt-6">
              <p className="body text-lg md:text-xl">The people who plan your project also design it, build it and look after it. You talk to one team in Mumbai, whatever you need.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
