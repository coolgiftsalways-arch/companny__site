import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { reducedMotion } from "../lib/store.js";

/* One transparent canvas laid over a card grid. Each object is placed on its card's
   [data-object] slot, so any number of cards share a single WebGL context. */
const metal = { color: "#2b323c", metalness: .9, roughness: .28 }, pale = { color: "#c9ced6", metalness: .75, roughness: .24 };
const orange = { color: "#ff6a00", emissive: "#ff5200", emissiveIntensity: 1.5, roughness: .4 };
const glass = { color: "#7fa0c4", metalness: .15, roughness: .06, transparent: true, opacity: .26, depthWrite: false };
const useClock = (fn) => { const r = useRef(), still = reducedMotion(); useFrame((s, dt) => r.current && fn(r.current, still ? 1.2 : s.clock.elapsedTime, dt)); return r; };

function Software() {                                       // interface layers pulled apart
  const r = useClock((g, t) => g.children.forEach((c, i) => { c.position.z = (i - 1) * (.42 + .1 * Math.sin(t * .9)); }));
  return <group ref={r} rotation={[-.28, .62, .06]}>
    <RoundedBox args={[2, 1.36, .07]} radius={.035}><meshStandardMaterial {...metal} /></RoundedBox>
    <group>{[[-.45,.32,.8],[-.2,.1,1.3],[-.5,-.12,.7],[-.3,-.34,1.1]].map(([x,y,w],i) => <RoundedBox key={i} args={[w,.09,.06]} radius={.02} position={[x,y,0]}><meshStandardMaterial {...(i === 1 ? orange : pale)} /></RoundedBox>)}</group>
    <RoundedBox args={[2, 1.36, .05]} radius={.025}><meshStandardMaterial {...glass} /></RoundedBox>
  </group>;
}
function Cloud() {                                          // a cloud feeding the rack below it
  const r = useClock((g, t) => { g.rotation.y = Math.sin(t * .45) * .4; g.children[0].position.y = .34 + Math.sin(t * .9) * .05;
    g.children[1].children.forEach((c, i) => { const k = (t * .5 + i * .23) % 1; c.position.y = .2 - k * .82; c.scale.y = Math.sin(k * Math.PI); }); });
  return <group ref={r} rotation-x={.2}>
    <group>{[[0,.2,0,.52],[-.52,.02,.06,.38],[.54,.04,0,.42],[-.9,-.12,0,.24],[.94,-.1,0,.26],[.2,-.02,.24,.4],[-.2,-.06,.26,.34]].map(([x,y,z,q],i) => <mesh key={i} position={[x,y,z]}><sphereGeometry args={[q, 36, 26]} /><meshStandardMaterial color="#aeb8c6" metalness={.45} roughness={.34} /></mesh>)}</group>
    <group>{[-.6,-.3,0,.3,.6].map((x) => <mesh key={x} position-x={x}><boxGeometry args={[.035, .26, .035]} /><meshStandardMaterial {...orange} /></mesh>)}</group>
    {[-.72, -.98].map((y, i) => <RoundedBox key={y} args={[1.7, .2, .9]} radius={.04} position={[0, y, 0]}><meshStandardMaterial {...(i ? metal : pale)} /></RoundedBox>)}
  </group>;
}
function Security() {
  const geo = useMemo(() => { const f = (k) => { const s = new THREE.Shape(); s.moveTo(0, 1.05*k); s.quadraticCurveTo(.45*k, .82*k, .86*k, .76*k); s.lineTo(.86*k, .05*k); s.quadraticCurveTo(.8*k, -.68*k, 0, -1.08*k); s.quadraticCurveTo(-.8*k, -.68*k, -.86*k, .05*k); s.lineTo(-.86*k, .76*k); s.quadraticCurveTo(-.45*k, .82*k, 0, 1.05*k); return s; };
    const o = f(1); o.holes.push(new THREE.Path(f(.84).getPoints(24))); const e = { bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3, curveSegments: 24 };
    return [new THREE.ExtrudeGeometry(o, { depth: .3, ...e }), new THREE.ExtrudeGeometry(f(.74), { depth: .12, ...e })]; }, []);
  const r = useClock((g, t) => { g.rotation.y = -.45 + Math.sin(t * .6) * .28; });
  return <group ref={r} rotation-x={-.08}><mesh geometry={geo[0]} position-z={-.15}><meshStandardMaterial {...pale} /></mesh><mesh geometry={geo[1]} position-z={-.06}><meshStandardMaterial {...metal} /></mesh>
    <mesh position={[0, .12, .14]}><torusGeometry args={[.17, .05, 14, 36]} /><meshStandardMaterial {...orange} /></mesh><mesh position={[0, -.2, .14]}><boxGeometry args={[.1, .36, .1]} /><meshStandardMaterial {...orange} /></mesh></group>;
}
function Intelligence() {                                   // a small network: nodes on a sphere, lit in turn
  const { nodes, tubes } = useMemo(() => { const n = Array.from({ length: 22 }, (_, i) => { const y = 1 - 2 * (i + .5) / 22, k = Math.sqrt(1 - y * y), a = i * 2.4; return new THREE.Vector3(Math.cos(a) * k, y, Math.sin(a) * k); }), t = [];
    n.forEach((a, i) => n.slice(i + 1).forEach((b) => { if (a.distanceTo(b) < .78) t.push(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, .012, 5)); })); return { nodes: n, tubes: t }; }, []);
  const r = useClock((g, t) => { g.rotation.y = t * .22; g.children.forEach((c, i) => { if (i < nodes.length) c.scale.setScalar(.8 + .5 * Math.max(0, Math.sin(t * 1.4 + i * 1.7))); }); });
  return <group ref={r} rotation-x={.25}>{nodes.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[.075, 18, 14]} /><meshStandardMaterial {...(i % 4 ? pale : orange)} /></mesh>)}
    {tubes.map((g, i) => <mesh key={i} geometry={g}><meshStandardMaterial {...pale} /></mesh>)}<mesh><icosahedronGeometry args={[.44, 1]} /><meshStandardMaterial {...metal} flatShading /></mesh></group>;
}
function Payments() {                                       // cards moving through a gate
  const r = useClock((g, t) => g.children.forEach((c, i) => { if (i < 5) { const k = (t * .11 + i / 5) % 1; c.position.x = -2.3 + k * 4.6; c.scale.setScalar(Math.min(1, Math.sin(k * Math.PI) * 3.2)); } }));
  return <group ref={r} rotation={[.32, -.62, .05]}>{[0,1,2,3,4].map((i) => <group key={i}><RoundedBox args={[.05, .8, 1.26]} radius={.024}><meshStandardMaterial {...(i === 2 ? orange : i % 2 ? pale : metal)} /></RoundedBox><mesh position={[-.035, .12, .36]}><boxGeometry args={[.02, .17, .22]} /><meshStandardMaterial color="#d9a066" metalness={.9} roughness={.3} /></mesh></group>)}
    <mesh rotation-y={Math.PI / 2}><torusGeometry args={[1.12, .07, 20, 72]} /><meshStandardMaterial {...metal} /></mesh><mesh rotation-y={Math.PI / 2}><torusGeometry args={[1.02, .016, 10, 72]} /><meshStandardMaterial {...orange} /></mesh></group>;
}
function Clinic() {                                         // appointment grid with a travelling pulse
  const r = useClock((g, t) => g.children.forEach((c, i) => { const x = i % 7, y = Math.floor(i / 7), p = Math.max(0, 1 - Math.abs(((t * 1.6) % 10) - x - y * .5) * .7); c.position.z = p * .34; c.material.emissiveIntensity = p * 1.5; }));
  return <group ref={r} rotation={[-.5, .5, .16]}>{Array.from({ length: 35 }, (_, i) => <mesh key={i} position={[(i % 7 - 3) * .32, (Math.floor(i / 7) - 2) * .32, 0]}><boxGeometry args={[.26, .26, .14]} /><meshStandardMaterial {...((i * 7) % 5 ? metal : pale)} emissive="#ff5200" emissiveIntensity={0} /></mesh>)}</group>;
}
function Migration() {                                      // racks lifting off, one by one
  const r = useClock((g, t) => g.children.forEach((c, i) => { const k = (t * .16 + i / 6) % 1, e = k * k * (3 - 2 * k); c.position.y = -1.05 + e * 2.1; c.scale.setScalar(Math.min(1, Math.sin(k * Math.PI) * 2.6)); }));
  return <group ref={r} rotation={[.42, .7, 0]}>{[0,1,2,3,4,5].map((i) => <group key={i} position={[(i % 2 - .5) * .9, 0, (i % 3 - 1) * .5]}><RoundedBox args={[.76, .22, .76]} radius={.03}><meshStandardMaterial {...(i % 3 ? metal : pale)} /></RoundedBox>{[-.22,-.1].map((x) => <mesh key={x} position={[x, 0, .385]}><boxGeometry args={[.06, .05, .02]} /><meshStandardMaterial {...orange} /></mesh>)}</group>)}</group>;
}
const OBJECTS = { software: Software, cloud: Cloud, security: Security, ai: Intelligence, payments: Payments, clinic: Clinic, migration: Migration };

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
  const [slots, setSlots] = useState([]);
  useEffect(() => {
    const el = container.current;
    const measure = () => { const W = el.offsetWidth, H = el.offsetHeight;
      setSlots([...el.querySelectorAll("[data-object]")].map((s) => { let x = s.offsetWidth / 2, y = s.offsetHeight / 2, n = s; while (n && n !== el) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
        return { card: s.closest("[data-reveal]"), id: s.dataset.object, x: x - W / 2, y: H / 2 - y, size: Math.min(s.offsetWidth * .3, s.offsetHeight * .345, 120) }; })); };
    measure(); const ro = new ResizeObserver(measure); ro.observe(el); return () => ro.disconnect();
  }, [container]);
  return (
    <div className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
      <Canvas frameloop={active || !warm ? "always" : "never"} orthographic camera={{ position: [0, 0, 600], zoom: 1, near: 1, far: 1400 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
        <directionalLight position={[-3, 4, 5]} intensity={1.6} color="#a9c4ea" /><directionalLight position={[5, 1, 2]} intensity={2.6} color="#ff8a3c" />
        <Environment resolution={64} frames={1}><Lightformer position={[0, 4, 3]} scale={[8, 2, 1]} intensity={2.4} color="#bcd0ee" /><Lightformer position={[5, 0, 1]} scale={[2, 6, 1]} intensity={3} color="#ff7a2a" /><Lightformer position={[-5, 0, 2]} scale={[1, 6, 1]} intensity={1.4} color="#7f9cc8" /></Environment>
        {slots.length > 0 && !warm && <Warmup done={() => setWarm(true)} />}
        {slots.map((s) => <Slot key={s.id} {...s} active={hover === s.id} />)}
      </Canvas>
    </div>
  );
}
