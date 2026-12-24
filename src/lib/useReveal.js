import { useEffect } from "react";
import { gsap } from "./scroll.js";
import { reducedMotion } from "./store.js";

/* Fades and lifts [data-reveal] children in as they enter, in document order. */
export function useReveal(ref) {
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray("[data-reveal]").forEach((el) => {
        const card = el.tagName === "ARTICLE";              // cards arrive sooner and faster than text
        gsap.fromTo(el, { autoAlpha: 0, y: card ? 28 : 46 }, { autoAlpha: 1, y: 0, duration: card ? .6 : 1.1, ease: "power3.out", delay: +(el.dataset.reveal || 0),
          scrollTrigger: { trigger: el, start: card ? "top 100%" : "top 88%", toggleActions: "play none none reverse" } });
      });
    }, ref);
    return () => ctx.revert();
  }, [ref]);
}
