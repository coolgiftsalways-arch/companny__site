import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/* Movement for /our-team/. The page is complete without it. */
gsap.registerPlugin(ScrollTrigger);
const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches, turn = document.querySelector("[data-turn]");

/* Opening: the symbol swings into place, then the title rises line by line */
gsap.timeline({ defaults: { ease: "power4.out" } })
  .fromTo(turn, { rotationY: -115, rotationX: 24, scale: .7, autoAlpha: 0 }, { rotationY: -22, rotationX: 8, scale: 1, autoAlpha: 1, duration: 2.2 }, 0)
  .from(".team-title [data-rise]", { yPercent: 115, duration: 1.3, stagger: .12 }, .35)
  .from(".team-lead", { autoAlpha: 0, y: 24, duration: 1.1 }, .9)
  .add(() => {
    if (!mouse) return void gsap.to(turn, { rotationY: 22, duration: 5, ease: "sine.inOut", yoyo: true, repeat: -1 });
    const y = gsap.quickTo(turn, "rotationY", { duration: 1.1, ease: "power3" }), x = gsap.quickTo(turn, "rotationX", { duration: 1.1, ease: "power3" });
    addEventListener("pointermove", (e) => { y((e.clientX / innerWidth - .5) * 64); x((.5 - e.clientY / innerHeight) * 36); }, { passive: true });
  });
gsap.to("[data-symbol]", { yPercent: 34, scale: .82, autoAlpha: .15, ease: "none", scrollTrigger: { trigger: ".team-hero", start: "top top", end: "bottom top", scrub: true } });

/* People: each portrait opens like a shutter */
if (document.querySelector("[data-person]")) gsap.from("[data-person]", { autoAlpha: 0, y: 70, rotation: (i) => (i % 2 ? 5 : -5), duration: .9, stagger: .08, ease: "power3.out", scrollTrigger: { trigger: "#people .passports", start: "top 88%", once: true } });
const group = document.querySelector("[data-photo] img");
if (group) gsap.fromTo("[data-photo]", { clipPath: "inset(10% 14% 10% 14%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: "[data-photo]", start: "top 90%", end: "top 15%", scrub: .5 } });

/* Skills: the 3D object of the row under the pointer follows it */
const list = document.querySelector("[data-skills]"), view = document.querySelector("[data-view]");
if (mouse && innerWidth > 1023) {
  const img = view.querySelector("img"), x = gsap.quickTo(view, "x", { duration: .7, ease: "power3" }), y = gsap.quickTo(view, "y", { duration: .7, ease: "power3" }), tilt = gsap.quickTo(img, "rotation", { duration: .6, ease: "power2" });
  list.querySelectorAll("[data-image]").forEach((li) => { new Image().src = li.dataset.image; li.addEventListener("pointerenter", () => { img.src = li.dataset.image; gsap.fromTo(img, { scale: .8 }, { scale: 1, duration: .6, ease: "back.out(1.8)", overwrite: "auto" }); }); });
  list.addEventListener("pointerenter", (e) => { gsap.set(view, { x: e.clientX, y: e.clientY }); gsap.to(view, { autoAlpha: 1, duration: .35 }); });
  list.addEventListener("pointermove", (e) => { x(e.clientX); y(e.clientY); tilt(Math.max(-14, Math.min(14, e.movementX * .9))); });
  list.addEventListener("pointerleave", () => gsap.to(view, { autoAlpha: 0, duration: .3 }));
}

/* Steps: each sheet settles back as the next one covers it */
const sheets = gsap.utils.toArray(".stack li");
sheets.slice(0, -1).forEach((el, i) => gsap.to(el, { scale: .94, ease: "none", scrollTrigger: { trigger: sheets[i + 1], start: "top bottom", end: "top 30%", scrub: true } }));
addEventListener("load", () => ScrollTrigger.refresh());
