import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { reflective, snowy, uTime } from "./atmosphere.js";
import { Instances } from "./Street.jsx";

/* Elevated metro: a viaduct above the avenue in front of the headquarters, one station,
   and two trains that brake into the platform, wait, and pull away again. */
const LINE_Z = 90;       // the avenue it runs above
const DECK = 11;         // rail height in metres
const STATION_X = 50;    // centre of the platform
const HALF = 950;        // length of line on each side
const SPEED = 27;        // cruising speed, metres per second
const BRAKE = 130;       // braking and accelerating distance
const WAIT = 7;          // seconds at the platform
const CARS = 4, CAR = 18.6;

const box = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return prep(g); };
const prep = (g) => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute("uv"); return n; };
const std = (color, roughness, metalness, env = .7) => reflective(new THREE.MeshStandardMaterial({ color, roughness, metalness }), env);
const glow = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });

/* ---------- Viaduct ---------- */
function Viaduct() {
  const d = useMemo(() => {
    const L = HALF * 2;
    const concrete = [box(L, .9, 8.6, 0, DECK - .75, 0), box(L, .8, 4.4, 0, DECK - 1.5, 0)];
    for (const s of [-1, 1]) concrete.push(box(L, 1.1, .25, 0, DECK + .2, s * 4.25));
    const rails = [];
    for (const track of [-2.1, 2.1]) for (const s of [-.72, .72]) rails.push(box(L, .14, .1, 0, DECK - .2, track + s));
    const led = [-1, 1].map((s) => box(L, .07, .07, 0, DECK - 1.12, s * 4.34));
    const pier = mergeGeometries([box(1.7, DECK - 2.4, 2.2, 0, (DECK - 2.4) / 2, 0), box(1.9, .7, 6.4, 0, DECK - 2.15, 0)]);
    const spots = [];
    for (let x = -HALF + 25; x < HALF; x += 50) spots.push(new THREE.Matrix4().makeTranslation(x, 0, 0));
    return { concrete: mergeGeometries(concrete), rails: mergeGeometries(rails), led: mergeGeometries(led), pier, spots,
      mc: Object.assign(snowy(std(0x8b8c90, .75, .05, .8)), { emissive: new THREE.Color(.020, .015, .012) }), mr: std(0x8d9096, .3, .9), ml: glow(1.5, .075, 0) };
  }, []);
  return (<>
    <mesh geometry={d.concrete} material={d.mc} castShadow receiveShadow />
    <mesh geometry={d.rails} material={d.mr} />
    <mesh geometry={d.led} material={d.ml} />
    <Instances geometry={d.pier} material={d.mc} matrices={d.spots} castShadow />
  </>);
}

/* ---------- Station ---------- */
function signTexture() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 128;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const draw = () => {
    const g = c.getContext("2d"); g.fillStyle = "#0a1420"; g.fillRect(0, 0, 1024, 128);
    g.fillStyle = "#ff6a00"; g.fillRect(20, 16, 96, 96);
    g.textBaseline = "middle"; g.font = "700 78px 'Archivo Variable', Arial, sans-serif";
    g.fillStyle = "#07111f"; g.textAlign = "center"; g.fillText("M", 68, 69);
    g.fillStyle = "#f5f5f5"; g.textAlign = "left"; g.font = "600 68px 'Archivo Variable', Arial, sans-serif"; g.fillText("NEX IT Headquarters", 148, 69);
    t.needsUpdate = true;
  };
  draw(); document.fonts?.load("700 78px 'Archivo Variable'").then(draw).catch(() => {});
  return t;
}
function Station() {
  const d = useMemo(() => {
    const W = 84, dark = [], stone = [], warm = [], led = [], glass = [];
    for (const s of [-1, 1]) {
      stone.push(box(W, .5, 4.2, 0, DECK + .55, s * 6.3), box(W, 1, .5, 0, DECK - .1, s * 8.1));
      led.push(box(W, .07, .07, 0, DECK + .72, s * 4.18), box(W, .08, .08, 0, DECK + .35, s * 8.42));
      for (let x = -36; x <= 36; x += 12) {
        dark.push(box(.32, 5, .32, x, DECK + 3.2, s * 7.6), box(.9, DECK, .9, x, DECK / 2 - .4, s * 7));
      }
      for (let x = -30; x <= 30; x += 20) dark.push(box(3.4, .14, .6, x, DECK + 1.3, s * 7));
      glass.push(box(W - 2, 2.3, .06, 0, DECK + 2, s * 8.1));
      warm.push(box(W - 6, .06, .24, 0, DECK + 5.62, s * 6.2));
      // Stairs down to the pavement at the far end
      for (let i = 0; i < 22; i++) stone.push(box(.62, .2, 2.4, 42 + i * .6, DECK + .5 - i * .52, s * 6.6));
    }
    const roof = [];                                       // shallow vaulted canopy
    const N = 12, R = 24, a0 = Math.asin(9.2 / R);
    for (let i = 0; i < N; i++) {
      const a = -a0 + (i + .5) / N * a0 * 2, g = new THREE.BoxGeometry(W + 2, .22, a0 * 2 * R / N + .12);
      g.translate(0, R, 0); g.rotateX(a); g.translate(0, DECK + 7.5 - R, 0); roof.push(prep(g));
    }
    const signs = [];
    for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(32, 4); if (s < 0) g.rotateY(Math.PI); g.translate(-14, DECK + 7.8, s * 9.32); signs.push(g); dark.push(box(32.5, 4.4, .2, -14, DECK + 7.8, s * 9.2)); }
    const m = (a) => mergeGeometries(a);
    return [
      [m(stone), std(0x5a5855, .7, .05, .4), true], [m([...dark, ...roof]), snowy(std(0x1b1d21, .42, .7)), true],
      [m(warm), glow(3, 2, 1.15)], [m(led), glow(2.6, .13, 0)],
      [m(glass), reflective(new THREE.MeshStandardMaterial({ color: 0x0a1016, roughness: .05, metalness: .2, transparent: true, opacity: .2, depthWrite: false }), 2.4)],
      [m(signs), new THREE.MeshBasicMaterial({ map: signTexture(), color: new THREE.Color(1.15, 1.15, 1.15) })],
    ];
  }, []);
  return <group position-x={STATION_X}>{d.map(([g, m, shadow], i) => <mesh key={i} geometry={g} material={m} castShadow={!!shadow} receiveShadow={!!shadow} />)}</group>;
}

/* ---------- Trains ---------- */
function trainParts() {
  const shell = [], dark = [], windows = [], stripe = [], heads = [], tails = [], total = CARS * CAR;
  const s = new THREE.Shape();                              // rounded body cross-section
  s.moveTo(-1.42, .5); s.lineTo(1.42, .5); s.quadraticCurveTo(1.56, 1.9, 1.46, 3.05); s.quadraticCurveTo(1.3, 3.85, .7, 3.9);
  s.lineTo(-.7, 3.9); s.quadraticCurveTo(-1.3, 3.85, -1.46, 3.05); s.quadraticCurveTo(-1.56, 1.9, -1.42, .5);
  for (let c = 0; c < CARS; c++) {
    const x = (c - (CARS - 1) / 2) * CAR, len = CAR - .7;
    const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: true, bevelSize: .06, bevelThickness: .12, bevelSegments: 2, curveSegments: 6 });
    g.translate(0, 0, -len / 2); g.rotateY(Math.PI / 2); g.translate(x, 0, 0); shell.push(prep(g));
    dark.push(box(CAR, 2.7, 2.3, x, 1.95, 0), box(len - 2, .5, 2.2, x, .28, 0), box(5, .3, 1.6, x, 4.02, 0));
    for (const z of [-1, 1]) {
      dark.push(box(len - .7, 1.2, .04, x, 2.42, z * 1.565));
      stripe.push(box(len - .3, .13, .05, x, 1.42, z * 1.565));
      for (let i = 0; i < 6; i++) windows.push(box(1.85, .86, .05, x + (i - 2.5) * 2.75, 2.44, z * 1.585));
      for (const k of [-1, 1]) dark.push(box(.06, 2.3, .05, x + k * 4.1, 1.95, z * 1.575));
    }
  }
  for (const [k, list] of [[1, heads], [-1, tails]]) {
    dark.push(box(.12, 1.35, 2.2, k * (total / 2 - .17), 2.55, 0));
    for (const z of [-.95, .95]) list.push(box(.12, .16, .46, k * (total / 2 - .14), 1.2, z));
  }
  return { shell, dark, windows, stripe, heads, tails };
}
const LEG = HALF + CARS * CAR / 2;
/* Position along the line for a train heading in +x that stops at `stop`. */
function timetable(stop) {
  const a = stop + LEG, b = LEG - stop, brake = 2 * BRAKE / SPEED, t1 = (a - BRAKE) / SPEED, t2 = t1 + brake, t3 = t2 + WAIT, t4 = t3 + brake, end = t4 + (b - BRAKE) / SPEED;
  const at = (t) => {
    t = ((t % end) + end) % end;
    if (t < t1) return -LEG + SPEED * t;
    if (t < t2) { const k = 1 - (t - t1) / brake; return stop - BRAKE * k * k; }
    if (t < t3) return stop;
    if (t < t4) { const k = (t - t3) / brake; return stop + BRAKE * k * k; }
    return stop + BRAKE + SPEED * (t - t4);
  };
  return { at, arrive: t1 };
}
function Trains() {
  const a = useRef(), b = useRef();
  const d = useMemo(() => {
    const p = trainParts(), m = Object.fromEntries(Object.entries(p).map(([k, v]) => [k, mergeGeometries(v)]));
    const east = timetable(STATION_X), west = timetable(-STATION_X);
    return { east, west, meshes: [
      [m.shell, std(0xb9bec6, .26, .8, 1.3)], [m.dark, std(0x0b0d11, .22, .5, 1)], [m.windows, glow(1.9, 1.3, .72)],
      [m.stripe, glow(1.9, .1, 0)], [m.heads, glow(7, 6.2, 5)], [m.tails, glow(4, .12, .06)]] };
  }, []);
  useFrame(() => {                                          // the first train is pulling in as the site opens
    const t = uTime.value;
    a.current.position.x = d.east.at(t + d.east.arrive - 1);
    b.current.position.x = -d.west.at(t + d.west.arrive - 24);
  });
  const body = d.meshes.map(([g, m], i) => <mesh key={i} geometry={g} material={m} />);
  return (<>
    <group ref={a} position={[-LEG, DECK - .12, 2.1]}>{body}</group>
    <group ref={b} position={[LEG, DECK - .12, -2.1]} rotation-y={Math.PI}>{body}</group>
  </>);
}

export default function Metro() {
  return <group name="metro" position-z={LINE_Z}><Viaduct /><Station /><Trains /></group>;
}
