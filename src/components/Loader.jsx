import { useEffect, useRef, useState } from "react";
import { gsap } from "../lib/scroll.js";
import { rig, setState, useStore, reducedMotion } from "../lib/store.js";
import { lenis } from "../lib/scroll.js";
import Wordmark from "./Wordmark.jsx";

/* The wordmark fills as the city is built, then the opening camera move begins. */
export default function Loader() {
  const root = useRef(), fill = useRef(), [gone, setGone] = useState(false);
  const progress = useStore((s) => s.progress), stage = useStore((s) => s.stage), ready = useStore((s) => s.ready);
  useEffect(() => { gsap.to(fill.current, { clipPath: `inset(0 ${100 - progress * 100}% 0 0)`, duration: .8, ease: "power2.out", overwrite: true }); }, [progress]);
  useEffect(() => {
    if (!ready) return;
    const quick = reducedMotion() || scrollY > innerHeight * .5;
    const tl = gsap.timeline({ delay: .5 });
    tl.add(() => { setState({ entered: true }); lenis?.start(); }, .35)
      .to(root.current, { autoAlpha: 0, duration: 1.3, ease: "power2.inOut", onComplete: () => setGone(true) }, 0)
      .to(rig, { intro: 1, duration: quick ? .01 : 7.5, ease: "power3.out" }, 0);
    return () => tl.kill();
  }, [ready]);
  if (gone) return null;
  return (
    <div ref={root} className="fixed inset-0 z-50 grid place-items-center bg-navy" role="status" aria-label="Loading the NEX IT city">
      <div className="w-[min(22rem,64vw)]">
        <div className="relative">
          <Wordmark className="w-full opacity-15" title="" aria-hidden="true" />
          <div ref={fill} className="absolute inset-0" style={{ clipPath: "inset(0 100% 0 0)" }}><Wordmark className="w-full" /></div>
        </div>
        <div className="mt-7 flex justify-between text-sm text-mist"><span>{stage}</span><span className="tabular-nums">{Math.round(progress * 100)}%</span></div>
      </div>
    </div>
  );
}
