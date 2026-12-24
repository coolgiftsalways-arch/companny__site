import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { reducedMotion } from "../lib/store.js";

/* One transparent canvas laid over a card grid. Each object is placed on its card's
   [data-object] slot, so any number of cards share a single WebGL context. */
const metal = { color: "#465264", metalness: .72, roughness: .34 }, pale = { color: "#c9ced6", metalness: .75, roughness: .24 };
const orange = { color: "#ff6a00", emissive: "#ff5200", emissiveIntensity: 1.5, roughness: .4 };
const glass = { color: "#7fa0c4", metalness: .15, roughness: .06, transparent: true, opacity: .26, depthWrite: false };
const useClock = (fn) => { const r = useRef(), still = reducedMotion(); useFrame((s, dt) => r.current && fn(r.current, still ? 1.2 : s.clock.elapsedTime, dt)); return r; };

function Web() {                                       // interface layers pulled apart
  const r = useClock((g, t) => g.children.forEach((c, i) => { c.position.z = (i - 1) * (.42 + .1 * Math.sin(t * .9)); }));
  return <group ref={r} rotation={[-.28, .62, .06]}>
    <RoundedBox args={[2, 1.36, .07]} radius={.035}><meshStandardMaterial {...metal} /></RoundedBox>
    <group>{[[-.45,.32,.8],[-.2,.1,1.3],[-.5,-.12,.7],[-.3,-.34,1.1]].map(([x,y,w],i) => <RoundedBox key={i} args={[w,.09,.06]} radius={.02} position={[x,y,0]}><meshStandardMaterial {...(i === 1 ? orange : pale)} /></RoundedBox>)}</group>
    <RoundedBox args={[2, 1.36, .05]} radius={.025}><meshStandardMaterial {...glass} /></RoundedBox>
  </group>;
}
function Intelligence() {                                   // a small network: nodes on a sphere, lit in turn
  const { nodes, tubes } = useMemo(() => { const n = Array.from({ length: 22 }, (_, i) => { const y = 1 - 2 * (i + .5) / 22, k = Math.sqrt(1 - y * y), a = i * 2.4; return new THREE.Vector3(Math.cos(a) * k, y, Math.sin(a) * k); }), t = [];
    n.forEach((a, i) => n.slice(i + 1).forEach((b) => { if (a.distanceTo(b) < .78) t.push(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, .012, 5)); })); return { nodes: n, tubes: t }; }, []);
  const r = useClock((g, t) => { g.rotation.y = t * .22; g.children.forEach((c, i) => { if (i < nodes.length) c.scale.setScalar(.8 + .5 * Math.max(0, Math.sin(t * 1.4 + i * 1.7))); }); });
  return <group ref={r} rotation-x={.25}>{nodes.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[.075, 18, 14]} /><meshStandardMaterial {...(i % 4 ? pale : orange)} /></mesh>)}
    {tubes.map((g, i) => <mesh key={i} geometry={g}><meshStandardMaterial {...pale} /></mesh>)}<mesh><icosahedronGeometry args={[.44, 1]} /><meshStandardMaterial {...metal} flatShading /></mesh></group>;
}
function Apps() {                                           // a phone with its app tiles lifting off
  const r = useClock((g, t) => { g.rotation.y = -.5 + Math.sin(t * .6) * .22; g.children[2].children.forEach((c, i) => { c.position.z = .12 + Math.max(0, Math.sin(t * 1.1 - i * .55)) * .34; }); });
  return <group ref={r} rotation={[-.18, -.5, .08]}>
    <RoundedBox args={[1.12, 2.1, .13]} radius={.06}><meshStandardMaterial {...metal} /></RoundedBox>
    <RoundedBox args={[1, 1.96, .03]} radius={.014} position-z={.066}><meshStandardMaterial color="#0d1622" metalness={.4} roughness={.2} /></RoundedBox>
    <group>{Array.from({ length: 12 }, (_, i) => <RoundedBox key={i} args={[.24, .24, .06]} radius={.028} position={[(i % 3 - 1) * .31, .66 - Math.floor(i / 3) * .36, .12]}><meshStandardMaterial {...(i === 4 || i === 9 ? orange : i % 2 ? pale : metal)} /></RoundedBox>)}</group>
    <RoundedBox args={[.34, .04, .03]} radius={.014} position={[0, -.86, .09]}><meshStandardMaterial {...pale} /></RoundedBox>
  </group>;
}
function Marketing() {                                      // results climbing, step by step
  const heights = [.5, .82, .7, 1.2, 1.62];
  const r = useClock((g, t) => { g.rotation.y = -.55 + Math.sin(t * .5) * .16; g.children[0].children.forEach((c, i) => { const h = heights[i] * (.9 + .12 * Math.sin(t * 1.2 - i * .7)); c.scale.y = h; c.position.y = -.9 + h / 2; }); });
  return <group ref={r} rotation={[.24, -.55, 0]}>
    <group>{heights.map((h, i) => <mesh key={i} position={[(i - 2) * .44, 0, 0]}><boxGeometry args={[.3, 1, .3]} /><meshStandardMaterial {...(i === 4 ? orange : i % 2 ? pale : metal)} /></mesh>)}</group>
    <RoundedBox args={[2.4, .08, .7]} radius={.03} position-y={-.95}><meshStandardMaterial {...metal} /></RoundedBox>
    {[[-.88,-.05,-.44,.28],[-.44,.28,0,.16],[0,.16,.44,.68],[.44,.68,.88,1.12]].map(([a, b, c, d], i) => <mesh key={i} position={[(a + c) / 2, (b + d) / 2, .3]} rotation-z={Math.atan2(d - b, c - a)}><boxGeometry args={[Math.hypot(c - a, d - b) + .03, .045, .045]} /><meshStandardMaterial {...pale} /></mesh>)}
    {[[-.88,-.05],[-.44,.28],[0,.16],[.44,.68],[.88,1.12]].map(([x, y], i) => <mesh key={i} position={[x, y, .3]}><sphereGeometry args={[.075, 18, 14]} /><meshStandardMaterial {...(i === 4 ? orange : pale)} /></mesh>)}
  </group>;
}
function Branding() {                                       // a fan of colour swatches, opening and closing
  const r = useClock((g, t) => { g.rotation.y = .35 + Math.sin(t * .5) * .2; g.children.forEach((c, i) => { if (i < 6) c.rotation.z = (2.5 - i) * (.27 + .05 * Math.sin(t * .9)); }); });
  const tones = [metal, pale, { color: "#5b6f8c", metalness: .7, roughness: .3 }, { color: "#b5451a", metalness: .5, roughness: .35 }, orange, { color: "#ffb27a", metalness: .4, roughness: .35 }];
  return <group ref={r} rotation={[-.2, .35, 0]} position-y={-.85}>{tones.map((m, i) => <group key={i} position-z={i * .075}><RoundedBox args={[.52, 1.9, .05]} radius={.024} position-y={.85}><meshStandardMaterial {...m} /></RoundedBox></group>)}
    <mesh position={[0, .08, .46]} rotation-x={Math.PI / 2}><cylinderGeometry args={[.09, .09, .08, 24]} /><meshStandardMaterial {...pale} /></mesh></group>;
}
function Consulting() {                                     // a clear route up
  const r = useClock((g, t) => { g.rotation.y = -.7 + Math.sin(t * .45) * .16; const k = (t * .45) % 5, i = Math.min(4, Math.floor(k)), f = k - i, n = Math.min(4, i + 1), e = f * f * (3 - 2 * f), at = (j) => [(j - 2) * .46, -.72 + j * .36];
    const [x0, y0] = at(i), [x1, y1] = at(n), b = g.children[5]; b.position.set(x0 + (x1 - x0) * e, y0 + (y1 - y0) * e + Math.sin(f * Math.PI) * .3 * (i < 4 ? 1 : 0) + .16, 0); b.scale.setScalar(Math.min(1, k * 4, (5 - k) * 4)); });
  return <group ref={r} rotation={[.3, -.7, 0]}>{[0,1,2,3,4].map((i) => <RoundedBox key={i} args={[.44, .36 * (i + 1), .9]} radius={.025} position={[(i - 2) * .46, -1.08 + .18 * (i + 1), 0]}><meshStandardMaterial {...(i % 2 ? pale : metal)} /></RoundedBox>)}
    <mesh><sphereGeometry args={[.16, 28, 20]} /><meshStandardMaterial {...orange} /></mesh></group>;
}
function Support() {                                        // gears that keep turning
  const gear = useMemo(() => (teeth, R) => { const s = new THREE.Shape(), n = teeth * 4; for (let i = 0; i <= n; i++) { const a = (i + .5) / n * Math.PI * 2, q = i % 4 < 2 ? R : R * .82; s[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); }
    const hole = new THREE.Path(); hole.absarc(0, 0, R * .42, 0, Math.PI * 2, true); s.holes.push(hole); return new THREE.ExtrudeGeometry(s, { depth: .26, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2, curveSegments: 28 }); }, []);
  const [a, b] = useMemo(() => [gear(14, .86), gear(9, .56)], [gear]);
  const r = useClock((g, t) => { g.children[0].rotation.z = t * .35; g.children[1].rotation.z = -t * .35 * 14 / 9 + .18; });
  return <group ref={r} rotation={[-.35, .5, 0]}><mesh geometry={a} position={[-.38, -.22, 0]}><meshStandardMaterial {...pale} /></mesh><mesh geometry={b} position={[.7, .56, 0]}><meshStandardMaterial {...metal} /></mesh>
    <mesh position={[-.38, -.22, .13]}><torusGeometry args={[.4, .045, 14, 48]} /><meshStandardMaterial {...orange} /></mesh><mesh position={[.7, .56, .13]}><torusGeometry args={[.26, .035, 14, 40]} /><meshStandardMaterial {...orange} /></mesh></group>;
}
function Ink() {                                            // a drop of ink with artists, studios and customers orbiting it
  const drop = useMemo(() => new THREE.LatheGeometry(Array.from({ length: 60 }, (_, i) => { const k = i / 59, a = k * Math.PI; return new THREE.Vector2(Math.max(0, Math.sin(a) * Math.pow(Math.sin(a / 2), 1.6) * .82), Math.cos(a) * 1.02 + .08); }), 64), []);
  const r = useClock((g, t) => { g.children[0].position.y = Math.sin(t * .9) * .05; g.children[1].rotation.y = t * .4; g.children[1].children.forEach((c, i) => { if (i < 9) c.position.y = Math.sin(t * 1.1 + i * 1.3) * .09; }); g.children[2].children.forEach((c, i) => { const k = (t * .22 + i / 3) % 1; c.scale.setScalar(.35 + k * 1.15); c.material.opacity = Math.sin(k * Math.PI) * .75; }); });
  return <group ref={r} rotation={[.34, 0, .06]}>
    <mesh geometry={drop}><meshStandardMaterial color="#3a4658" metalness={.95} roughness={.2} side={THREE.DoubleSide} /></mesh>
    <group>{Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5]}><sphereGeometry args={[i % 3 ? .07 : .12, 22, 16]} /><meshStandardMaterial {...(i % 3 ? pale : orange)} /></mesh>; })}
      <mesh rotation-x={Math.PI / 2}><torusGeometry args={[1.5, .012, 8, 120]} /><meshStandardMaterial {...pale} /></mesh></group>
    <group position-y={-1.02}>{[0,1,2].map((i) => <mesh key={i} rotation-x={Math.PI / 2}><torusGeometry args={[1, .012, 8, 90]} /><meshStandardMaterial {...orange} transparent /></mesh>)}</group>
  </group>;
}
export const StageLights = () => (<>
  <directionalLight position={[-1, 2, 7]} intensity={1.5} color="#dfe9f8" />
  <directionalLight position={[-3, 4, 5]} intensity={1.6} color="#a9c4ea" /><directionalLight position={[5, 1, 2]} intensity={2.6} color="#ff8a3c" />
  <Environment resolution={64} frames={1}><Lightformer position={[-2, 1.5, 7]} scale={[7, 5, 1]} intensity={1.1} color="#c4d4ec" /><Lightformer position={[0, 4, 3]} scale={[8, 2, 1]} intensity={2.4} color="#bcd0ee" /><Lightformer position={[5, 0, 1]} scale={[2, 6, 1]} intensity={3} color="#ff7a2a" /><Lightformer position={[-5, 0, 2]} scale={[1, 6, 1]} intensity={1.4} color="#7f9cc8" /></Environment>
</>);
export const OBJECTS = { web: Web, apps: Apps, ai: Intelligence, marketing: Marketing, branding: Branding, consulting: Consulting, support: Support, ink: Ink };

function Slot({ id, x, y, size, active, card }) {
  const g = useRef(), O = OBJECTS[id], v = useRef(0);
  useFrame((_, dt) => { v.current += ((active ? 1 : 0) - v.current) * Math.min(1, dt * 5); const shown = card?.style.opacity === "" || !card ? 1 : +card.style.opacity; // follow the card's own reveal
    g.current.scale.setScalar(Math.max(.001, size * shown * (1 + v.current * .12))); g.current.rotation.y = v.current * .55; });
  return <group position={[x, y, 0]}><group ref={g}><O /></group></group>;
}
/* Draws a few frames up front so every shader is compiled before the cards are seen. */
function Warmup({ done }) {
  const n = useRef(0);
  useFrame(() => { if (++n.current === 4) done(); });
  return null;
}
export default function ObjectStage({ container, hover, active }) {
  const [warm, setWarm] = useState(false);
  const [slots, setSlots] = useState([]), [dpr, setDpr] = useState(1);
  useEffect(() => {
    const el = container.current;
    const measure = () => { const W = el.offsetWidth, H = el.offsetHeight; setDpr(Math.min(devicePixelRatio || 1, 1.25, Math.max(1, Math.sqrt(2.2e6 / Math.max(1, W * H)))));   // tall grids get fewer pixels
      setSlots([...el.querySelectorAll("[data-object]")].map((s) => { let x = s.offsetWidth / 2, y = s.offsetHeight / 2, n = s; while (n && n !== el) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
        return { card: s.closest("[data-reveal]"), id: s.dataset.object, x: x - W / 2, y: H / 2 - y, size: Math.min(s.offsetWidth * .3, s.offsetHeight * .345, 150) }; })); };
    measure(); const ro = new ResizeObserver(measure); ro.observe(el); return () => ro.disconnect();
  }, [container]);
  return (
    <div className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
      <Canvas frameloop={active || !warm ? "always" : "never"} orthographic camera={{ position: [0, 0, 600], zoom: 1, near: 1, far: 1400 }} dpr={dpr} gl={{ antialias: true, alpha: true }}>
        <StageLights />
        {slots.length > 0 && !warm && <Warmup done={() => setWarm(true)} />}
        {slots.map((s) => <Slot key={s.id} {...s} active={hover === s.id} />)}
      </Canvas>
    </div>
  );
}
