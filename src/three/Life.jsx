import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rng } from "./builder.js";
import { reflective, uTime, uMood } from "./atmosphere.js";
import { quality } from "./quality.js";

const fill = (n, v) => new THREE.Float32BufferAttribute(Array(n).fill(v).flat(), v.length);

/* ---------- People: walking the pavements and the plaza, animated on the GPU ---------- */
function personGeometry() {
  const parts = [];
  // tint 1 = coat colour of that person; limb = [swing direction, pivot height]; umb = part of the umbrella
  const add = (g, col, tint = 0, limb = [0, 0], umb = 0) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute("uv"); const n = g.attributes.position.count;
    g.setAttribute("aPaint", fill(n, [...col, tint])); g.setAttribute("aLimb", fill(n, [...limb, umb])); parts.push(g); };
  const cap = (r, l, x, y, z) => new THREE.CapsuleGeometry(r, l, 2, 7).translate(x, y, z);
  for (const s of [-1, 1]) {
    add(cap(.082, .62, s * .1, .48, 0), [.018, .02, .028], 0, [s, .88]);
    add(new THREE.BoxGeometry(.11, .08, .27).translate(s * .1, .05, .05), [.02, .015, .012], 0, [s, .88]);
    add(cap(.058, .48, s * .27, 1.13, 0), [1, 1, 1], 1, [-s * .8, 1.42]);
  }
  add(new THREE.LatheGeometry([[.0, .78], [.23, .78], [.2, 1.05], [.235, 1.34], [.17, 1.47], [.06, 1.52], [0, 1.52]].map(([x, y]) => new THREE.Vector2(x, y)), 10).scale(1, 1, .72), [1, 1, 1], 1);
  add(new THREE.SphereGeometry(.108, 10, 8).scale(.92, 1.15, 1).translate(0, 1.64, .01), [.34, .19, .12]);
  add(new THREE.SphereGeometry(.116, 10, 6, 0, 6.3, 0, 1.75).scale(.95, 1.12, 1.04).translate(0, 1.665, -.018), [.02, .014, .012]);
  add(new THREE.CylinderGeometry(.011, .011, 1, 5).translate(.24, 1.72, .12), [.1, .1, .1], 0, [0, 0], 1);
  add(new THREE.ConeGeometry(.66, .24, 10, 1, true).translate(.14, 2.24, .08), [1, 1, 1], 1, [0, 0], 1);
  return mergeGeometries(parts);
}
function People() {
  const { geo, mat } = useMemo(() => {
    const r = rng(512), n = { low: 150, medium: 340, high: 460 }[quality.name], base = personGeometry(), geo = new THREE.InstancedBufferGeometry();
    Object.entries(base.attributes).forEach(([k, a]) => geo.setAttribute(k, a)); geo.instanceCount = n;
    const walk = [], extra = [], coat = [], coats = [[.03,.035,.05],[.10,.075,.05],[.16,.15,.14],[.05,.07,.12],[.22,.05,.03],[.34,.32,.28],[.06,.08,.06],[.55,.17,.02]];
    const lines = [90, 90, 90, -90, -90, 190, -190], blocks = [[0, 76], [0, 76], [140, 37], [-140, 37], [240, 37], [-240, 37]];
    for (let i = 0; i < n; i++) {
      let axis, side, mid, half;
      if (i < n * .1) { axis = 0; side = (r() * 2 - 1) * 7.2; mid = 59; half = 15; }              // the promenade to the entrance
      else { axis = r() > .45 ? 1 : 0; const b = blocks[Math.floor(r() * blocks.length)]; [mid, half] = b;
        side = lines[Math.floor(r() * lines.length)] + (r() > .5 ? 1 : -1) * (12.1 + (r() > .5 ? 2.2 + r() * .5 : r() * .6)); }
      walk.push(axis, side, mid, half); extra.push(1 + r() * .55, r() * 400, .93 + r() * .14, r()); coat.push(...coats[Math.floor(r() * coats.length)]);
    }
    geo.setAttribute("aWalk", new THREE.InstancedBufferAttribute(new Float32Array(walk), 4));
    geo.setAttribute("aExtra", new THREE.InstancedBufferAttribute(new Float32Array(extra), 4));
    geo.setAttribute("aBody", new THREE.InstancedBufferAttribute(new Float32Array(coat), 3));
    const mat = new THREE.MeshStandardMaterial({ roughness: .8, metalness: 0, side: THREE.DoubleSide });
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uTime, uMood });
      const face = (v) => `${v}.xz *= pDir; if (aWalk.x > .5) ${v} = vec3(${v}.z, ${v}.y, -${v}.x);`;
      s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
          uniform float uTime; uniform vec3 uMood; attribute vec4 aWalk, aExtra, aPaint; attribute vec3 aLimb, aBody; varying vec3 vPaint; varying float vHt;
          float pDir, pRun;`)
        .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
          float gone = mod(aExtra.x * uTime + aExtra.y, aWalk.w * 4.);
          pDir = gone < aWalk.w * 2. ? 1. : -1.; pRun = gone < aWalk.w * 2. ? gone - aWalk.w : aWalk.w * 3. - gone;
          ${face("objectNormal")}`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          float sw = sin((aExtra.x * uTime + aExtra.y) * 4.3) * .52 * aLimb.x, cs = cos(sw), sn = sin(sw);
          if (aLimb.x != 0.) { float ly = transformed.y - aLimb.y; transformed.y = aLimb.y + ly * cs - transformed.z * sn; transformed.z = ly * sn + transformed.z * cs; }
          float open = aLimb.z > .5 ? smoothstep(.15, .6, uMood.y) * step(aExtra.w, .75) : 1.;
          transformed = mix(vec3(.2, 1.1, .1), transformed, open);
          transformed *= aExtra.z; vHt = transformed.y;
          transformed.y += abs(cos((aExtra.x * uTime + aExtra.y) * 4.3)) * .035;
          ${face("transformed")}
          transformed += aWalk.x > .5 ? vec3(aWalk.z + pRun, 0., aWalk.y) : vec3(aWalk.y, 0., aWalk.z + pRun);
          vPaint = mix(aPaint.rgb, aBody, aPaint.a);`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vPaint; varying float vHt;")
        .replace("#include <color_fragment>", "diffuseColor.rgb = vPaint;")
        .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += vPaint * vec3(1., .66, .38) * (.22 + .22 * vHt) * (1. - .85 * max(-fogColor.x, 0.));"); // street-lamp fill
    };
    return { geo, mat: reflective(mat, .8) };
  }, []);
  return <mesh geometry={geo} material={mat} frustumCulled={false} />;
}

/* ---------- Aircraft ---------- */
const std = (c, r, m, e = 1) => reflective(new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, side: THREE.DoubleSide }), e);
const light = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
const flat = (g) => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute("uv"); return n; };
const slab = (pts, t) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: t, bevelEnabled: false });
const Blink = ({ position, color, rate = 1, offset = 0, size = .6 }) => {
  const ref = useRef(), mat = useMemo(() => light(...color), []);
  useFrame(() => { ref.current.visible = (uTime.value * rate + offset) % 1 < .14; });
  return <mesh ref={ref} position={position} material={mat}><sphereGeometry args={[size, 8, 6]} /></mesh>;
};

/* A passenger jet, nose along +x, crossing behind the skyline. */
function Airplane() {
  const ref = useRef();
  const d = useMemo(() => {
    const body = [], dark = [], windows = [], orange = [];
    body.push(flat(new THREE.LatheGeometry([[0,-21],[.5,-20],[1.5,-14],[2,-9],[2,13],[1.7,16.5],[1,18.8],[0,20]].map(([x, y]) => new THREE.Vector2(x, y)), 18).rotateZ(-Math.PI / 2)));
    for (const s of [-1, 1]) {
      const wing = slab([[5, 0], [-3, 0], [-9.5, 17.5], [-7.4, 17.5]], .35).rotateX(Math.PI / 2 * s).translate(0, -.8, 0); body.push(flat(wing));
      body.push(flat(slab([[-15.5, 0], [-19, 0], [-20.8, 6.6], [-19.2, 6.6]], .22).rotateX(Math.PI / 2 * s).translate(0, .7, 0)));
      dark.push(flat(new THREE.CylinderGeometry(1.05, .8, 4.2, 14).rotateZ(-Math.PI / 2).translate(1.2, -2.1, s * 6)));
      for (let x = -12; x < 14; x += 1.1) windows.push(flat(new THREE.BoxGeometry(.5, .5, .06).translate(x, .55, s * 1.95)));
    }
    orange.push(flat(slab([[-14.5, 1.2], [-19.8, 1.2], [-21.4, 8.2], [-18.9, 8.2]], .3).translate(0, 0, -.15)));
    return [[mergeGeometries(body), std(0xc9ced6, .35, .4)], [mergeGeometries(dark), std(0x22262d, .4, .6)], [mergeGeometries(windows), light(2, 1.4, .8)], [mergeGeometries(orange), light(1.1, .16, .01)]];
  }, []);
  useFrame(() => {
    const g = ref.current, run = -1200 + ((uTime.value + 10) % 40) * 78; g.visible = run < 1800;   // one crossing every 40 s
    g.position.set(-355 + run * .895, 250 + run * .03, -349 + run * .446);
  });
  return <group ref={ref} rotation={[0, -.4625, .03]} scale={1.35}>
    {d.map(([g, m], i) => <mesh key={i} geometry={g} material={m} />)}
    <mesh position={[-8.4, -.8, 17.6]} material={useMemo(() => light(.3, 5, .8), [])}><sphereGeometry args={[.35, 8, 6]} /></mesh>
    <mesh position={[-8.4, -.8, -17.6]} material={useMemo(() => light(6, .3, .2), [])}><sphereGeometry args={[.35, 8, 6]} /></mesh>
    <Blink position={[0, 2.2, 0]} color={[9, .6, .4]} rate={.9} /><Blink position={[-21, .4, 0]} color={[9, 9, 9]} rate={1.1} offset={.5} /></group>;
}

/* A helicopter circling the headquarters, nose along +x. */
function Helicopter() {
  const ref = useRef(), main = useRef(), tail = useRef();
  const d = useMemo(() => {
    const body = [], dark = [], orange = [];
    body.push(flat(new THREE.SphereGeometry(1.5, 20, 14).scale(1.75, 1, .92)), flat(new THREE.CylinderGeometry(.5, .2, 6.2, 12).rotateZ(Math.PI / 2).translate(-4.9, .35, 0)));
    body.push(flat(slab([[-7.3, .2], [-8.3, .2], [-9.1, 2.3], [-8.3, 2.3]], .14).translate(0, 0, -.07)), flat(new THREE.BoxGeometry(2, .75, 1).translate(-.4, 1.5, 0)));
    dark.push(flat(new THREE.SphereGeometry(1.42, 18, 12, Math.PI * .5, Math.PI, .55, 1.15).rotateY(0).scale(-1.55, .98, .95).translate(.58, .12, 0)), flat(new THREE.CylinderGeometry(.12, .12, .9, 8).translate(-.2, 2.1, 0)));
    for (const s of [-1, 1]) { dark.push(flat(new THREE.CylinderGeometry(.06, .06, 4.4, 6).rotateZ(Math.PI / 2).translate(.1, -2.05, s * 1.15)));
      for (const x of [-.9, 1]) dark.push(flat(new THREE.CylinderGeometry(.05, .05, 1.15, 6).rotateX(-s * .35).translate(x, -1.55, s * .95)));
      orange.push(flat(new THREE.BoxGeometry(4.6, .13, .05).translate(-4.8, .35, s * .44))); }
    const blades = mergeGeometries([0, 1, 2, 3].map((i) => flat(new THREE.BoxGeometry(5.8, .05, .3).translate(3, 0, 0).rotateY(i * Math.PI / 2))));
    return { parts: [[mergeGeometries(body), std(0x39414d, .3, .6, 1.4)], [mergeGeometries(dark), std(0x0c0f14, .15, .7, 1.4)], [mergeGeometries(orange), light(1.8, .1, 0)]], blades,
      blade: std(0x15181d, .5, .4), disc: new THREE.MeshBasicMaterial({ color: 0x8a94a3, transparent: true, opacity: .09, depthWrite: false, side: THREE.DoubleSide }), beam: light(8, 8, 9) };
  }, []);
  useFrame(() => {
    const t = uTime.value, a = 5 + t * .115, R = 112, g = ref.current;
    g.position.set(Math.cos(a) * R, 202 + Math.sin(t * .23) * 9, -8 + Math.sin(a) * R);
    g.rotation.set(.16, -a - Math.PI / 2, -.07, "YXZ");                                          // banked into the turn
    main.current.rotation.y = t * 31; tail.current.rotation.z = t * 47;
  });
  return <group ref={ref} scale={1.55}>
    {d.parts.map(([g, m], i) => <mesh key={i} geometry={g} material={m} />)}
    <group ref={main} position={[-.2, 2.55, 0]}><mesh geometry={d.blades} material={d.blade} /><mesh rotation-x={Math.PI / 2} material={d.disc}><circleGeometry args={[5.9, 40]} /></mesh></group>
    <group ref={tail} position={[-8.5, 1.6, .25]} scale={.17}><mesh geometry={d.blades} rotation-x={Math.PI / 2} material={d.blade} /></group>
    <mesh position={[2.2, -1.1, 0]} material={d.beam}><sphereGeometry args={[.2, 8, 6]} /></mesh>
    <Blink position={[-.4, -1.6, 0]} color={[10, .5, .3]} rate={1.2} size={.28} /><Blink position={[-9, 2.4, 0]} color={[9, 9, 9]} rate={1.2} offset={.5} size={.22} />
  </group>;
}

export default function Life() { return <group name="life"><People /><Airplane /><Helicopter /></group>; }
