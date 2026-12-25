import Lenis from "lenis";

/* Smooth scrolling and the dot-and-ring cursor for the plain pages, as on the home page. */
const lenis = new Lenis({ lerp: .085, wheelMultiplier: .9, anchors: true });
const html = document.documentElement, box = document.createElement("div"); box.className = "cursor"; box.setAttribute("aria-hidden", "true");
box.innerHTML = '<div class="cursor-pos"><i class="cursor-ring"></i></div><div class="cursor-pos"><i class="cursor-dot"></i></div>'; document.body.append(box);
const [ring, dot] = box.children; let x = 0, y = 0, rx = 0, ry = 0, seen = false, last = 0;
const place = (el, a, b) => { el.style.transform = `translate(${a}px, ${b}px)`; };
(function frame(now = 0) { lenis.raf(now); const k = 1 - Math.exp(-(now - last) / 85); last = now; if (seen) { rx += (x - rx) * k; ry += (y - ry) * k; place(ring, rx, ry); } requestAnimationFrame(frame); })();
addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return; x = e.clientX; y = e.clientY; place(dot, x, y);
  if (!seen) { seen = true; rx = x; ry = y; html.classList.add("has-cursor"); }
  html.dataset.cursor = e.target.closest?.("input, select, textarea") ? "field" : e.target.closest?.("a, button, label, summary") ? "link" : "";
}, { passive: true });
addEventListener("pointerdown", () => html.classList.add("cursor-down")); addEventListener("pointerup", () => html.classList.remove("cursor-down"));
html.addEventListener("mouseleave", () => { seen = false; html.classList.remove("has-cursor"); });
