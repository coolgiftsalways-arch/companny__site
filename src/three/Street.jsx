import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rng } from "./builder.js";
import { reflective, uTime } from "./atmosphere.js";
import { quality } from "./quality.js";

const LINES = [-290, -190, -90, 90, 190, 290];
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
const place = (x, y, z, ry = 0, s = 1) => M.compose(P.set(x, y, z), Q.setFromEuler(E.set(0, ry, 0)), S.setScalar(s)).clone();

export function Instances({ geometry, material, matrices, colors, ...rest }) {
  const ref = useRef();
  useLayoutEffect(() => {
    matrices.forEach((m, i) => ref.current.setMatrixAt(i, m));
    colors?.forEach((c, i) => ref.current.setColorAt(i, c));
    ref.current.instanceMatrix.needsUpdate = true; ref.current.computeBoundingSphere();
  }, [matrices, colors]);
  return <instancedMesh ref={ref} args={[geometry, material, matrices.length]} {...rest} />;
}

/* ---------- Street lamps ---------- */
function lampSpots() {
  const out = [], along = []; for (let a = 15; a < 330; a += 50) along.push(a, -a);
  for (const l of LINES) for (const a of along) for (const side of [-1, 1]) {
    if (Math.abs((((Math.abs(a) - 40) % 100) + 100) % 100 - 50) < 12) continue;
    out.push(place(l + side * 11.4, 0, a, side > 0 ? Math.PI : 0), place(a, 0, l + side * 11.4, side > 0 ? Math.PI / 2 : -Math.PI / 2));
  }
  return out;
}
function Lamps() {
  const { pole, head, dark, glow, spots } = useMemo(() => {
    const p = new THREE.CylinderGeometry(.07, .12, 8.4, 6); p.translate(0, 4.2, 0);
    const a = new THREE.BoxGeometry(2.8, .1, .12); a.translate(1.35, 8.4, 0);
    const h = new THREE.BoxGeometry(1.1, .1, .34); h.translate(2.4, 8.32, 0);
    return { pole: mergeGeometries([p, a]), head: h, spots: lampSpots(),
      dark: new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: .5, metalness: .7 }),
      glow: new THREE.MeshBasicMaterial({ color: new THREE.Color(5.5, 3.1, 1.35) }) };
  }, []);
  return <><Instances geometry={pole} material={dark} matrices={spots} /><Instances geometry={head} material={glow} matrices={spots} /></>;
}

/* ---------- Trees: leaf cards around a branching trunk ---------- */
function leafTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"), r = rng(9);
  for (let i = 0; i < 130; i++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * 104, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, l = 11 + r() * 11, k = 90 + r() * 165;
    g.save(); g.translate(x, y); g.rotate(r() * 6.28); g.fillStyle = `rgb(${k * .82},${k},${k * .6})`;
    g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * .55, l, 0); g.quadraticCurveTo(0, l * .55, -l, 0); g.fill(); g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function treeGeometry() {
  const r = rng(4), cards = [], N = 46;
  for (let i = 0; i < N; i++) {
    const g = new THREE.PlaneGeometry(2.7, 2.7), y = 1 - 2 * (i + .5) / N, a = i * 2.399, k = Math.sqrt(1 - y * y), rad = .55 + .45 * r();
    const c = new THREE.Vector3(Math.cos(a) * k * 2.35 * rad, 6.1 + y * 2.35 * rad, Math.sin(a) * k * 2.35 * rad);
    g.rotateX(r() * 3); g.rotateY(r() * 6.28); g.translate(c.x, c.y, c.z);
    const p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3();
    for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j).sub(P.set(0, 5.2, 0)).normalize(); n.setXYZ(j, v.x, v.y, v.z); }
    cards.push(g);
  }
  const bark = [], t = new THREE.CylinderGeometry(.11, .19, 4.6, 7); t.translate(0, 2.3, 0); bark.push(t);
  for (let i = 0; i < 5; i++) { const b = new THREE.CylinderGeometry(.03, .08, 2.8, 5); b.translate(0, 1.4, 0); b.rotateZ(.55 + r() * .3); b.rotateY(i * 1.26 + r()); b.translate(0, 3.6 + r() * .7, 0); bark.push(b); }
  return { leaves: mergeGeometries(cards), bark: mergeGeometries(bark) };
}
function Trees() {
  const d = useMemo(() => {
    const r = rng(77), plaza = [], street = [];
    const add = (list, x, z, s) => list.push(place(x, 0, z, r() * 6.28, s * (.85 + r() * .3)));
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) add(plaza, s * 11.6, 47 + i * 5.4, .72);          // promenade
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) add(plaza, s * (36 + r() * 36), 48 + r() * 24, .95 + r() * .35);
    for (let i = -7; i <= 7; i++) { if (Math.abs(i) > 2) add(plaza, i * 10, 77, .95); add(plaza, i * 10, -76, 1); for (const s of [-1, 1]) add(plaza, s * 77, i * 10, 1); }
    for (let i = 0; i < 46; i++) {                          // park across the avenue, clear of the camera's path
      const x = -72 + r() * 144, z = 108 + r() * 64, k = Math.min(1, Math.max(0, ((x + 112) * 108 - (z - 196) * 115) / (108 * 108 + 115 * 115)));
      if (Math.hypot(x + 112 - 108 * k, z - 196 + 115 * k) > 13 && Math.abs(x + 12) > 16) add(plaza, x, z, .85 + r() * .3);
    }
    for (const l of LINES) for (let a = -340; a < 340; a += 12.5) for (const s of [-1, 1]) {
      if (r() > .72 * quality.trees) continue;
      const cr = Math.abs((((Math.abs(a) - 40) % 100) + 100) % 100 - 50); if (Math.abs(a) > 40 && cr < 17) continue;
      if (Math.abs(l) === 90 && Math.abs(a) < 82 && s * l < 0) continue;
      r() > .5 ? add(street, l + s * 13.4, a, .95) : add(street, a, l + s * 13.4, .95);
    }
    const map = leafTexture();
    const make = (up) => {
      const m = new THREE.MeshStandardMaterial({ map, alphaTest: .42, side: THREE.DoubleSide, roughness: .85, color: 0x55613a });
      m.onBeforeCompile = (s) => {
        s.uniforms.uTime = uTime;
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTime; varying float vH;")
          .replace("#include <begin_vertex>", `#include <begin_vertex>
            vH = position.y; float ph = instanceMatrix[3].x * .3 + instanceMatrix[3].z * .2;
            transformed.x += sin(uTime * 1.1 + ph + position.y) * .06; transformed.z += cos(uTime * .9 + ph + position.x) * .05;`);
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vH;")
          .replace("#include <emissivemap_fragment>", `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.50, .55, .64), fogColor.z * .62 * smoothstep(4.6, 8., vH)); totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .60, .28) * ${up.toFixed(2)} * pow(clamp((8.6 - vH) / 5.2, 0., 1.), 2.) * (1. - .9 * max(-fogColor.x, 0.));`)
          // Lit from both sides: keep the crown normals facing outwards.
          .replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\nnormal = normalize(vNormal);");
      };
      m.customProgramCacheKey = () => "leaf" + up;
      return reflective(m, .7);
    };
    const colors = (n) => Array.from({ length: n }, () => new THREE.Color().setHSL(.19 + r() * .08, .2 + r() * .2, .42 + r() * .25));
    return { ...treeGeometry(), plaza, street, warm: make(2.6), cool: make(.7), cp: colors(plaza.length), cs: colors(street.length),
      wood: new THREE.MeshStandardMaterial({ color: 0x2a211b, roughness: .95 }) };
  }, []);
  return (<>
    <Instances geometry={d.leaves} material={d.warm} matrices={d.plaza} colors={d.cp} castShadow />
    <Instances geometry={d.bark} material={d.wood} matrices={d.plaza} castShadow />
    <Instances geometry={d.leaves} material={d.cool} matrices={d.street} colors={d.cs} />
    <Instances geometry={d.bark} material={d.wood} matrices={d.street} />
  </>);
}

/* ---------- Traffic: moved entirely on the GPU ---------- */
function carGeometry() {
  const parts = [];
  const add = (w, h, l, x, y, z, col, em = [0, 0, 0], top = 1) => {
    const g = new THREE.BoxGeometry(w, h, l), p = g.attributes.position, n = p.count;
    if (top !== 1) for (let i = 0; i < n; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * .84); p.setZ(i, p.getZ(i) * top); }
    g.translate(x, y, z); g.computeVertexNormals();
    g.setAttribute("aPaint", new THREE.Float32BufferAttribute(Array(n).fill(col).flat(), 4));
    g.setAttribute("aEm", new THREE.Float32BufferAttribute(Array(n).fill(em).flat(), 3)); parts.push(g);
  };
  add(1.86, .62, 4.5, 0, .66, 0, [1, 1, 1, 1]);                       // body
  add(1.66, .56, 2.5, 0, 1.22, -.2, [.02, .025, .03, 0], [0, 0, 0], .66); // glasshouse
  for (const x of [-.93, .93]) for (const z of [-1.4, 1.4]) add(.12, .62, .62, x, .33, z, [.012, .012, .012, 0]);
  add(2.1, .02, 4.8, 0, .03, 0, [.002, .002, .002, 0]);               // contact shadow
  for (const x of [-.66, .66]) { add(.42, .17, .08, x, .74, 2.26, [1, 1, 1, 0], [9, 7.6, 5.8]); add(.46, .14, .08, x, .78, -2.26, [1, 0, 0, 0], [7, .42, .16]); }
  return mergeGeometries(parts);
}
/* Motorbike or bicycle with its rider, facing +z like the cars. */
function bikeGeometry(motor) {
  const parts = [];
  const add = (g, col, tint = 0, em = [0, 0, 0]) => { g = g.index ? g : g; const n = g.attributes.position.count;
    g.setAttribute("aPaint", new THREE.Float32BufferAttribute(Array(n).fill([...col, tint]).flat(), 4)); g.setAttribute("aEm", new THREE.Float32BufferAttribute(Array(n).fill(em).flat(), 3)); parts.push(g); };
  const rod = (a, b, r) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), 6);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); return g.translate(A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2); };
  const W = motor ? .68 : .53, R = motor ? .31 : .34, t = motor ? .075 : .022;
  for (const z of [-W, W]) add(new THREE.TorusGeometry(R - t, t, 6, 16).rotateY(Math.PI / 2).translate(0, R, z), [.012, .012, .014]);
  if (motor) {
    add(new THREE.BoxGeometry(.28, .34, .62).translate(0, .52, 0), [.05, .05, .055]); add(new THREE.SphereGeometry(.24, 10, 8).scale(.85, .7, 1.35).translate(0, .82, .2), [1, 1, 1], 1);
    add(new THREE.BoxGeometry(.26, .1, .72).translate(0, .82, -.36), [.02, .02, .02]); add(new THREE.BoxGeometry(.2, .16, .3).translate(0, .88, -.72), [1, 1, 1], 1);
    add(new THREE.BoxGeometry(.2, .16, .06).translate(0, .92, .72), [1, 1, 1], 0, [10, 8.6, 6.6]); add(new THREE.BoxGeometry(.16, .07, .05).translate(0, .9, -.89), [1, 0, 0], 0, [8, .4, .15]);
  } else {
    for (const [a, b] of [[[0, .34, -W], [0, .82, -.18]], [[0, .82, -.18], [0, .78, .36]], [[0, .3, 0], [0, .78, .36]], [[0, .3, 0], [0, .82, -.18]], [[0, .34, -W], [0, .3, 0]], [[0, .34, W], [0, .95, .36]]]) add(rod(a, b, .022), [1, 1, 1], 1);
    add(new THREE.BoxGeometry(.14, .06, .26).translate(0, .9, -.2), [.02, .02, .02]);
    add(new THREE.BoxGeometry(.08, .07, .05).translate(0, .93, .46), [1, 1, 1], 0, [8, 7.4, 6.4]); add(new THREE.BoxGeometry(.07, .06, .04).translate(0, .8, -.36), [1, 0, 0], 0, [7, .3, .12]);
  }
  add(rod([-.33, 1.02, .42], [.33, 1.02, .42], .022), [.05, .05, .05]);
  const hip = [0, .95, -.28], neck = [0, 1.48, motor ? .02 : .08], coat = motor ? [.13, .14, .17] : [.34, .28, .22];
  add(rod(hip, neck, .17).scale(1.15, 1, 1), coat);
  for (const s of [-1, 1]) { add(rod([s * .2, 1.4, 0], [s * .3, 1.04, .4], .05), coat); add(rod([s * .1, .92, -.25], [s * .19, .74, .16], .08), [.02, .022, .03]); add(rod([s * .19, .74, .16], [s * .17, .32, -.02], .062), [.02, .022, .03]); }
  add(new THREE.SphereGeometry(.15, 12, 9).scale(.92, 1.05, 1.08).translate(0, 1.66, .08), [1, 1, 1], 1); add(new THREE.BoxGeometry(.2, .1, .06).translate(0, 1.67, .22), [.01, .01, .015]);
  return mergeGeometries(parts);
}
const FLEETS = {
  cars: { count: () => quality.cars, geometry: carGeometry, seed: 31, offsets: [2.6, 7], speed: (off) => 8 + (off > 5 ? 0 : 4) },
  motorbikes: { count: () => Math.round(quality.cars * .34), geometry: () => bikeGeometry(true), seed: 63, offsets: [4.8, 4.8], speed: () => 12.5 },
  bicycles: { count: () => Math.round(quality.cars * .2), geometry: () => bikeGeometry(false), seed: 87, offsets: [9.1, 9.1], speed: () => 4.2 },
};
function Traffic({ fleet }) {
  const { geo, mat } = useMemo(() => {
    const F = FLEETS[fleet], r = rng(F.seed), n = F.count(), base = F.geometry(), geo = new THREE.InstancedBufferGeometry();
    geo.index = base.index; Object.entries(base.attributes).forEach(([k, a]) => geo.setAttribute(k, a)); geo.instanceCount = n;
    const lane = [], phase = [], paint = [], cols = [[.02,.022,.026],[.05,.055,.06],[.32,.32,.33],[.03,.05,.09],[.12,.025,.02],[.16,.16,.17]];
    for (let i = 0; i < n; i++) {
      const ax = r() > .5 ? 1 : 0, dir = r() > .5 ? 1 : -1, L = LINES[Math.floor(r() * 6)], off = F.offsets[r() > .5 ? 0 : 1];
      lane.push(ax, L + (ax ? 1 : -1) * dir * off, dir, F.speed(off) + r() * 1.5); phase.push(r() * 1400);
      paint.push(...cols[Math.floor(r() * cols.length)]);
    }
    geo.setAttribute("aLane", new THREE.InstancedBufferAttribute(new Float32Array(lane), 4));
    geo.setAttribute("aPhase", new THREE.InstancedBufferAttribute(new Float32Array(phase), 1));
    geo.setAttribute("aBody", new THREE.InstancedBufferAttribute(new Float32Array(paint), 3));
    const mat = new THREE.MeshStandardMaterial({ roughness: .28, metalness: .55 });
    mat.onBeforeCompile = (s) => {
      s.uniforms.uTime = uTime;
      const turn = (v) => `${v}.xz *= aLane.z; if (aLane.x > .5) ${v} = vec3(${v}.z, ${v}.y, -${v}.x);`;
      s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
          uniform float uTime; attribute vec4 aLane, aPaint; attribute float aPhase; attribute vec3 aBody, aEm; varying vec3 vPaint, vEm;`)
        .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\n${turn("objectNormal")}`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>\n${turn("transformed")}
          float run = mod(aPhase + aLane.z * aLane.w * uTime + 1400., 1400.) - 700.;
          transformed += aLane.x > .5 ? vec3(run, 0., aLane.y) : vec3(aLane.y, 0., run);
          vPaint = mix(aPaint.rgb, aBody, aPaint.a); vEm = aEm;`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vPaint, vEm;")
        .replace("#include <color_fragment>", "diffuseColor.rgb = vPaint;")
        .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += vEm * (1. - .8 * max(-fogColor.x, 0.));");
    };
    return { geo, mat: reflective(mat, 1) };
  }, [fleet]);
  return <mesh geometry={geo} material={mat} frustumCulled={false} />;
}

export default function Street() { return <group name="street"><Lamps /><Trees /><Traffic fleet="cars" /><Traffic fleet="motorbikes" /><Traffic fleet="bicycles" /></group>; }
