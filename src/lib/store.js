import { useSyncExternalStore } from "react";

let state = { progress: 0, stage: "Preparing", ready: false, entered: false, film: false, covered: false, failed: false };
const subs = new Set();
export const getState = () => state;
export const setState = (patch) => { state = { ...state, ...patch }; subs.forEach((f) => f()); };
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const useStore = (sel) => useSyncExternalStore(subscribe, () => sel(state));

/* Values GSAP animates and the camera reads every frame. Kept outside React on purpose. */
export const rig = { t: 0, intro: 0, film: 0, filmT: 0, px: 0, py: 0 };

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
