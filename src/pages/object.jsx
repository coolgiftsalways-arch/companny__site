import { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Canvas, useFrame } from "@react-three/fiber";
import { OBJECTS, StageLights } from "../three/ObjectStage.jsx";
import { POSE } from "../lib/detail.js";

function Turn({ id, ready }) {
  const g = useRef(), n = useRef(0), O = OBJECTS[id];
  useFrame(({ pointer }, dt) => { const k = Math.min(1, dt * 3); g.current.rotation.y += (POSE[id] + pointer.x * .5 - g.current.rotation.y) * k; g.current.rotation.x += (-pointer.y * .25 - g.current.rotation.x) * k; if (++n.current === 5) ready(); });
  return <group ref={g} rotation-y={POSE[id]}><O /></group>;
}
function Live({ id, image }) {
  const [on, setOn] = useState(false);
  return <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: on ? 1 : 0 }} aria-hidden="true">
    <Canvas camera={{ position: [0, 0, 7.2], fov: 26 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }} eventSource={document.body} eventPrefix="client"><StageLights /><Turn id={id} ready={() => { setOn(true); image.style.transition = "opacity .5s"; image.style.opacity = 0; }} /></Canvas></div>;
}
export function mount(el) {
  const image = el.querySelector("img"), box = document.createElement("div"); el.append(box);
  createRoot(box, { onUncaughtError: () => { box.remove(); image.style.opacity = 1; } }).render(<Live id={el.dataset.object3d} image={image} />);
}
