import { useEffect, useRef } from "react";
import { gsap } from "../lib/scroll.js";
import { reducedMotion } from "../lib/store.js";

/* Orange dot with a trailing ring. Only runs with a real mouse; touch screens,
   reduced-motion visitors and form fields keep the normal cursor. */
export default function Cursor() {
  const dot = useRef(),
    ring = useRef();

  useEffect(() => {
    if (
      !matchMedia("(hover: hover) and (pointer: fine)").matches ||
      reducedMotion()
    )
      return;
    const html = document.documentElement;
    const ringX = gsap.quickTo(ring.current, "x", {
      duration: 0.45,
      ease: "power3",
    });
    const ringY = gsap.quickTo(ring.current, "y", {
      duration: 0.45,
      ease: "power3",
    });
    let seen = false;

    const move = (e) => {
      if (e.pointerType !== "mouse") return;
      const { clientX: x, clientY: y } = e;
      gsap.set(dot.current, { x, y });
      if (seen) {
        ringX(x);
        ringY(y);
      } else {
        seen = true;
        ringX(x, x);
        ringY(y, y);
        html.classList.add("has-cursor");
      }
      const field = e.target.closest?.("input, select, textarea");
      const link = e.target.closest?.("a, button, label");
      html.dataset.cursor = field ? "field" : link ? "link" : "";
    };
    const down = () => html.classList.add("cursor-down");
    const up = () => html.classList.remove("cursor-down");
    const leave = () => {
      seen = false;
      html.classList.remove("has-cursor");
    };

    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", down);
    addEventListener("pointerup", up);
    html.addEventListener("mouseleave", leave);
    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
      html.removeEventListener("mouseleave", leave);
      leave();
      up();
      delete html.dataset.cursor;
    };
  }, []);

  return (
    <div className="cursor" aria-hidden="true">
      <div ref={ring} className="cursor-pos">
        <i className="cursor-ring" />
      </div>
      <div ref={dot} className="cursor-pos">
        <i className="cursor-dot" />
      </div>
    </div>
  );
}
