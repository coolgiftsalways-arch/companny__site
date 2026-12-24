import { createLoader } from "./scene.js";

/* Draws the loading page away from the main thread, so it stays smooth while the city is built. */
let loader;
self.onmessage = async ({ data }) => {
  try {
    if (data.type === "start") {
      if (data.font && self.FontFace) { const f = new FontFace("Loader", `url(${data.font})`, { weight: "200 900" }); self.fonts.add(f); f.load().then(() => { self.loaderFont = "Loader"; }).catch((e) => self.postMessage({ type: "note", message: String(e) })); }
      loader = createLoader({ ...data, frame: (f) => self.requestAnimationFrame(f), post: (m) => self.postMessage(m) });
    } else loader?.[data.type]?.(...(data.args || []));
  } catch (e) { self.postMessage({ type: "fail", message: String(e) }); }
};
