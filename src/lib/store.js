import { useSyncExternalStore } from "react";

/* Coming back from another page of this site: no loading page again. The sections show at once over a still
   picture of the city, and the live city fades in when it is built. A refresh still plays the loading page. */
const SEEN = "nexit-seen", seen = () => { try { return sessionStorage.getItem(SEEN) === "1"; } catch { return false; } };
const how = performance.getEntriesByType("navigation")[0]?.type;
export const returning = seen() && how !== "reload" && (how === "back_forward" || document.referrer.startsWith(location.origin + "/"));
export const markSeen = () => { try { sessionStorage.setItem(SEEN, "1"); } catch { /* the loading page simply plays each time */ } };

let state = { progress: 0, stage: "Preparing", ready: false, entered: returning, film: false, covered: false, failed: false };
const subs = new Set();
export const getState = () => state;
export const setState = (patch) => { state = { ...state, ...patch }; subs.forEach((f) => f()); };
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const useStore = (sel) => useSyncExternalStore(subscribe, () => sel(state));

/* Values GSAP animates and the camera reads every frame. Kept outside React on purpose. */
export const rig = { t: 0, intro: returning ? 1 : 0, film: 0, filmT: 0, px: 0, py: 0 };

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
