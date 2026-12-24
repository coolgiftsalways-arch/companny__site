import { useEffect, useMemo, useState } from "react";
import { reducedMotion, useStore } from "./store.js";

/* Pointer tilt through CSS variables: no React renders while the mouse moves. */
export function useTilt(max = 6) {
  return useMemo(() => ({
    onPointerMove: (e) => { if (e.pointerType === "touch" || reducedMotion()) return; const el = e.currentTarget, r = el.getBoundingClientRect();
      el.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - .5) * 2 * max}deg`); el.style.setProperty("--rx", `${(.5 - (e.clientY - r.top) / r.height) * 2 * max * .6}deg`); },
    onPointerLeave: (e) => { e.currentTarget.style.setProperty("--ry", "0deg"); e.currentTarget.style.setProperty("--rx", "0deg"); },
  }), [max]);
}
/* Card canvases are built behind the loading screen and kept, so they are ready before you scroll
   to them. They only animate while near the viewport. Skipped entirely when WebGL is unavailable. */
export function useStage(ref) {
  const near = useNear(ref);
  const mount = useStore((s) => !s.failed && s.progress >= .94);
  return { mount, near };
}
/* True while the element is close to the viewport. */
export function useNear(ref, margin = "35%") {
  const [near, set] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: margin }); io.observe(ref.current); return () => io.disconnect(); }, [ref, margin]);
  return near;
}
