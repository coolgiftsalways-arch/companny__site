import { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Builder, rect, rounded } from "./builder.js";
import { createFacade } from "./facade.js";
import { reflective, snowy } from "./atmosphere.js";
import { GLYPHS, WORDMARK_WIDTH } from "../lib/wordmark.js";
import { Instances } from "./Street.jsx";

export const HQ = { top: 178, crown: 194 };
const LED = new THREE.Color(2.6, .13, 0);

/* Extruded wordmark, the same outlines as the logo in the navigation. */
export function Sign({ width, depth = .8, power = 1.75, ...props }) {
  const { white, orange, body, mw, mo, side } = useMemo(() => {
    const k = width / WORDMARK_WIDTH, shape = (g) => new THREE.Shape(g.pts.map(([x, y]) => new THREE.Vector2((x + g.x) * k, y * k)));
    const make = (tone) => mergeGeometries(GLYPHS.filter((g) => g.tone === tone).map((g) => new THREE.ShapeGeometry(shape(g)).translate(-width / 2, 0, depth + .02)));
    const body = mergeGeometries(GLYPHS.map((g) => new THREE.ExtrudeGeometry(shape(g), { depth, bevelEnabled: false }).translate(-width / 2, 0, 0)));
    return { body, white: make("white"), orange: make("orange"),
      mw: new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .95, .88).multiplyScalar(power) }),
      mo: new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .052, 0).multiplyScalar(power * 1.3) }),
      side: new THREE.MeshStandardMaterial({ color: 0x1a1410, roughness: .5 }) };
  }, [width, depth, power]);
  return <group {...props}><mesh geometry={body} material={side} /><mesh geometry={white} material={mw} /><mesh geometry={orange} material={mo} /></group>;
}

const box = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y + h / 2, z); return g; };
/* A thin ring that follows a rounded footprint: used for every LED line. */
function ring(w, d, r, cx, cz, y, h, out = .25) {
  const s = new THREE.Shape(), hole = new THREE.Path();
  const trace = (p, W, D, R) => { const x = W / 2, z = D / 2; p.moveTo(-x + R, -z); p.lineTo(x - R, -z); p.quadraticCurveTo(x, -z, x, -z + R);
    p.lineTo(x, z - R); p.quadraticCurveTo(x, z, x - R, z); p.lineTo(-x + R, z); p.quadraticCurveTo(-x, z, -x, z - R); p.lineTo(-x, -z + R); p.quadraticCurveTo(-x, -z, -x + R, -z); };
  trace(s, w + out * 2, d + out * 2, r + out); trace(hole, w - .1, d - .1, r); s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 6 });
  g.rotateX(Math.PI / 2); g.translate(cx, y + h, cz); g.deleteAttribute("uv"); return g.toNonIndexed ? (g.index ? g.toNonIndexed() : g) : g;
}
const plain = (g) => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute("uv"); return n; };

function Tower() {
  const d = useMemo(() => {
    const b = new Builder();
    const glass = { w: 1.9, h: 4, mull: .045, span: .11, lit: .52, color: [.035, .036, .042], roof: [.04, .04, .045] };
    // Three interlocking slabs with recessed dark joints between them.
    b.prism(rounded(48, 38, 6, 0, -8, 8), 14, HQ.top, { ...glass, seed: 11 });
    b.prism(rounded(27, 30, 5, -33.5, -11, 8), 14, 134, { ...glass, seed: 23, lit: .42 });
    b.prism(rounded(25, 28, 5, 32.5, -13, 8), 14, 98, { ...glass, seed: 37, lit: .46 });
    b.prism(rect(87, 41.5, 0, -14.75), 0, 13, { ...glass, w: 2.9, h: 4.33, seed: 51, lit: .75 }, { roof: false });
    const dark = { color: [.018, .019, .022] };
    b.prism(rect(5, 24, -22.6, -11), 14, 137, dark, { solid: true });
    b.prism(rect(5, 22, 22.4, -13), 14, 101, dark, { solid: true });
    // Crown: setback screen that carries the sign, plus rooftop plant.
    b.prism(rounded(44, 34, 5, 0, -8, 8), HQ.top, HQ.crown, { color: [.022, .023, .027] }, { solid: true });
    b.prism(rounded(20, 16, 3, 0, -9, 5), HQ.crown, HQ.crown + 5, { color: [.03, .031, .036] }, { solid: true });
    b.box(.6, 30, .6, 6, HQ.crown + 4, -12, [.06, .06, .065]); b.box(1, 1, 1, 6, HQ.crown + 34, -12, [9, 1.35, 1.2]);
    b.box(.4, 18, .4, -5, HQ.crown + 4, -8, [.06, .06, .065]);
    b.box(9, 3, 8, -33, 134, -14, [.03, .03, .034]); b.box(9, 3, 8, 32, 98, -14, [.03, .03, .034]);

    // Real vertical fins give the glass depth and a raking shadow line.
    const fins = [], fin = (x, z, y0, y1, ry) => fins.push(new THREE.Matrix4().compose(new THREE.Vector3(x, (y0 + y1) / 2, z),
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(1, y1 - y0, 1)));
    for (let x = -17.1; x <= 17.2; x += 3.8) { fin(x, 11.35, 14, HQ.top, 0); fin(x, -27.35, 14, HQ.top, 0); }
    for (let z = -20; z <= 4; z += 4) { fin(-24.35, z, 135, HQ.top, Math.PI / 2); fin(24.35, z, 99, HQ.top, Math.PI / 2); }
    for (let x = -41; x <= -27; x += 3.8) fin(x, 4.35, 14, 134, 0);
    for (let z = -20; z <= -2; z += 3.8) { fin(-47.35, z, 14, 134, Math.PI / 2); fin(45.35, z - 1, 14, 98, Math.PI / 2); }
    for (let x = 27; x <= 40; x += 3.8) fin(x, 1.35, 14, 98, 0);

    const led = [
      ring(48, 38, 6, 0, -8, HQ.top - .2, .55, .5), ring(44, 34, 5, 0, -8, HQ.crown - .3, .45, .35),
      ring(27, 30, 5, -33.5, -11, 133.6, .5, .4), ring(25, 28, 5, 32.5, -13, 97.6, .5, .4),
      ring(48, 38, 6, 0, -8, 13.9 + 40, .26, .3), ring(48, 38, 6, 0, -8, 13.9 + 84, .26, .3), ring(48, 38, 6, 0, -8, 13.9 + 128, .26, .3),
      // Vertical seams in the joints between the slabs
      plain(box(.5, 119, .5, -24.5, 14.8, 4.6)), plain(box(.5, 83, .5, 24.5, 14.8, 1.6)),
      plain(box(.5, 163, .4, -18.9, 14.8, 11.3)), plain(box(.5, 163, .4, 18.9, 14.8, 11.3)),
    ];
    return { geo: b.build(), mat: createFacade({ glow: 1.25, env: 3.0 }), fins, finGeo: new THREE.BoxGeometry(.26, 1, .8),
      metal: reflective(new THREE.MeshStandardMaterial({ color: 0x1c1d21, metalness: .85, roughness: .34 }), 1.1),
      led: mergeGeometries(led), ledMat: new THREE.MeshBasicMaterial({ color: LED }) };
  }, []);
  return (<>
    <mesh geometry={d.geo} material={d.mat} castShadow receiveShadow />
    <Instances geometry={d.finGeo} material={d.metal} matrices={d.fins} castShadow />
    <mesh geometry={d.led} material={d.ledMat} />
    <Sign width={40} depth={1.2} position={[0, HQ.top + 3.6, 9.6]} />
    <Sign width={29} depth={1.2} position={[-22.6, HQ.top + 4.6, -8]} rotation-y={-Math.PI / 2} />
  </>);
}

/* Podium, atrium and lobby. The camera walks through the front portal, so this is a real interior. */
function Podium() {
  const d = useMemo(() => {
    const dark = [], metal = [], warm = [], led = [], wood = [], stone = [], leather = [], hedge = [];
    // Roof slab with a real skylight opening for the camera's ascent
    const roof = new THREE.Shape(); const R = rounded(94, 82, 8, 0, -4, 8); R.forEach(([x, z], i) => i ? roof.lineTo(x, z) : roof.moveTo(x, z));
    const hole = new THREE.Path(); [[-8, -33], [8, -33], [8, -15], [-8, -15]].forEach(([x, z], i) => i ? hole.lineTo(x, z) : hole.moveTo(x, z)); roof.holes.push(hole);
    const slab = new THREE.ExtrudeGeometry(roof, { depth: 1.7, bevelEnabled: false }); slab.rotateX(-Math.PI / 2); slab.translate(0, 13, 0); dark.push(plain(slab));
    // Fascia light line under the canopy edge, and the skylight frame
    const edge = ring(93.2, 81.2, 7.6, 0, 4, 12.86, .16, .12); led.push(edge);
    for (const x of [-8, 8]) led.push(plain(box(.16, .2, 18, x * .985, 12.9, 24))); for (const z of [15, 33]) led.push(plain(box(16, .2, .16, 0, 12.9, z)));
    // Back core wall in timber battens around a dark stone panel
    dark.push(plain(box(86, 13, 1, 0, 0, 7)));
    stone.push(plain(box(25, 10.4, .5, 0, 1.3, 7.75)));
    for (let x = -41; x <= 41; x += .62) if (Math.abs(x) > 13.4) wood.push(plain(box(.3, 13, .34, x, 0, 7.7)));
    warm.push(plain(box(25.6, .1, .1, 0, 11.9, 7.7)), plain(box(25.6, .1, .1, 0, 1.0, 7.7)));
    // Ceiling: long light lines between dark baffles
    for (let x = -39; x <= 39; x += 6) if (Math.abs(x) > 8.5) warm.push(plain(box(.2, .06, 30, x, 12.9, 25)));
    for (let x = -41; x <= 41; x += 1.5) if (Math.abs(x) > 8.6) metal.push(plain(box(.1, .55, 32, x, 12.4, 24.8)));
    // Columns
    for (const x of [-32, -15, 15, 32]) for (const z of [16, 34]) { const c = new THREE.CylinderGeometry(.75, .75, 13, 28); c.translate(x, 6.5, z); metal.push(plain(c));
      const r = new THREE.TorusGeometry(.79, .035, 6, 40); r.rotateX(Math.PI / 2); r.translate(x, .16, z); led.push(plain(r)); }
    // Reception desk
    stone.push(plain(box(11, 1.15, 1.5, 0, .1, 13))); wood.push(plain(box(11.4, .1, 1.8, 0, 1.25, 13))); led.push(plain(box(11, .05, .05, 0, .12, 13.78)));
    for (const x of [-3, 0, 3]) dark.push(plain(box(.9, .5, .05, x, 1.5, 12.7)));
    // Mezzanines with glass balustrades and stairs
    for (const s of [-1, 1]) {
      dark.push(plain(box(19, .5, 26, s * 33, 6.3, 21))); warm.push(plain(box(.08, .08, 26, s * 23.55, 6.26, 21)));
      metal.push(plain(box(.07, .07, 26, s * 23.6, 7.9, 21)));
      for (let i = 0; i < 17; i++) { stone.push(plain(box(2.6, .16, .6, s * 21.6, .3 + i * .37, 32 - i * .62))); if (i % 2) warm.push(plain(box(2.4, .03, .04, s * 21.6, .27 + i * .37, 32.28 - i * .62))); }
      // Lounge
      for (const [x, z] of [[14.5, 22], [14.5, 28]]) { leather.push(plain(box(4.6, .42, 1.9, s * x, .25, z)), plain(box(4.6, .55, .4, s * x, .6, z + (z > 25 ? .8 : -.8)))); }
      stone.push(plain(box(2, .3, 1.1, s * 14.5, .2, 25)));
      for (const z of [12, 30]) { const p = new THREE.CylinderGeometry(.75, .55, 1, 20); p.translate(s * 10.5, .5, z); dark.push(plain(p)); }
    }
    // Curtain wall frame, leaving the front portal open
    const x0 = 43.6;
    for (let x = -40; x <= 40; x += 4) if (Math.abs(x) > 6) metal.push(plain(box(.16, 13, .4, x, 0, 41.6)));
    for (let z = 10; z <= 38; z += 4) for (const s of [-1, 1]) metal.push(plain(box(.4, 13, .16, s * x0, 0, z)));
    for (const s of [-1, 1]) { metal.push(plain(box(37.4, .16, .34, s * 24.8, 5, 41.6)), plain(box(37.4, .3, .4, s * 24.8, 0, 41.6)), plain(box(.34, .16, 34, s * x0, 5, 24.6))); }
    // Portal
    for (const s of [-1, 1]) { dark.push(plain(box(1.1, 8.2, 4, s * 6.2, 0, 42.2))); led.push(plain(box(.12, 7.9, .12, s * 5.6, .05, 44.2))); }
    dark.push(plain(box(13.5, 1.1, 4, 0, 8.1, 42.2))); led.push(plain(box(11.3, .12, .12, 0, 8.02, 44.2)));
    // The rear of the podium is part of the tower facade mesh
    
    // Plaza: planters, pool edges, benches
    for (const s of [-1, 1]) {
      stone.push(plain(box(38, .62, 1.0, s * 54, 0, 45.6)), plain(box(38, .62, 1.0, s * 54, 0, 73.6)), plain(box(1, .62, 28, s * 34.6, 0, 59.6)), plain(box(1, .62, 28, s * 73.4, 0, 59.6)));
      hedge.push(plain(box(37.6, .5, 27, s * 54, 0, 59.6)));
      hedge.push(plain(box(1.6, 1.25, 26, s * 36.4, 0, 59.6)), plain(box(35, 1.25, 1.4, s * 54, 0, 47.3)));
      led.push(plain(box(39.2, .07, .07, s * 54, .1, 45.02)), plain(box(.07, .07, 28.6, s * 34.02, .1, 59.6)));
      for (const x of [13, 29]) { stone.push(plain(box(.5, .22, 26.8, s * x, 0, 61))); } for (const z of [47.8, 74.2]) stone.push(plain(box(16.5, .22, .5, s * 21, 0, z)));
      for (const x of [13.32, 28.68]) led.push(plain(box(.06, .06, 26, s * x, .09, 61)));
    }
    // Roof terrace
    for (const s of [-1, 1]) hedge.push(plain(box(22, .9, 3, s * 28, 14.7, 38)), plain(box(3, .9, 20, s * 40, 14.7, 24)));

    const glassPanels = [plain(box(37.4, 13, .06, -24.8, 0, 41.7)), plain(box(37.4, 13, .06, 24.8, 0, 41.7)), plain(box(11.2, 3.8, .06, 0, 9.2, 41.7)),
      plain(box(.06, 13, 34, -43.7, 0, 24.6)), plain(box(.06, 13, 34, 43.7, 0, 24.6)), plain(box(.05, 1.1, 26, -23.6, 6.8, 21)), plain(box(.05, 1.1, 26, 23.6, 6.8, 21))];
    const std = (color, roughness, metalness, env) => reflective(new THREE.MeshStandardMaterial({ color, roughness, metalness }), env);
    const lawn = std(0x1d2a14, .95, 0, .5);
    lawn.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvP = position;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vP; float hh(vec3 p){ return fract(sin(dot(floor(p), vec3(12.9, 78.2, 37.7))) * 43758.5); }")
        .replace("#include <color_fragment>", "diffuseColor.rgb *= .55 + .55 * hh(vP * 5.) + .45 * hh(vP * 1.7); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .47, .56), fogColor.z * .75);");
    };
    const M = (a) => mergeGeometries(a);
    return [
      [M(dark), snowy(std(0x191a1e, .45, .5, .6)), true], [M(metal), std(0x5a4a3c, .32, .9, .8), true], [M(wood), std(0x8d6d50, .55, 0, .3), false],
      [M(stone), snowy(std(0x34322f, .32, .1, .5)), true], [M(leather), std(0x5e4d40, .6, 0, .3), false], [M(hedge), lawn, false],
      [M(warm), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.15, 1.25) }), false], [M(led), new THREE.MeshBasicMaterial({ color: LED }), false],
      [M(glassPanels), reflective(new THREE.MeshStandardMaterial({ color: 0x0a1016, roughness: .04, metalness: .2, transparent: true, opacity: .16, depthWrite: false }), 3.2), false],
    ];
  }, []);
  return (<>
    {d.map(([g, m, sh], i) => <mesh key={i} geometry={g} material={m} castShadow={sh} receiveShadow />)}
    <Sign width={16} depth={.3} power={1.5} position={[0, 5.2, 8.05]} />
    <Sign width={19} depth={.5} power={1.5} position={[0, 15.1, 42.6]} />
    <pointLight position={[-20, 9.5, 24]} color="#ffb070" intensity={560} distance={62} />
    <pointLight position={[20, 9.5, 24]} color="#ffb070" intensity={560} distance={62} />
    <pointLight position={[0, 11, 22]} color="#ffc692" intensity={190} distance={34} />
  </>);
}

export default function Headquarters() { return <group name="hq"><Tower /><Podium /></group>; }
