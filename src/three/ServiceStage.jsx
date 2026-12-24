import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { site } from "../data/site.js";
import { view } from "../lib/detail.js";
import { rig } from "../lib/store.js";
import { quality } from "./quality.js";
import { OBJECTS, StageLights } from "./ObjectStage.jsx";

const COUNT = quality.name === "low" ? 900 : 1800, FOV = 32;

/* Small cubes that fly in and settle on the surface of an object, or travel from one object to the next. */
function createCubes() {
  const g = new THREE.InstancedBufferGeometry(), box = new THREE.BoxGeometry(1, 1, 1);
  g.index = box.index; g.setAttribute("position", box.attributes.position); g.setAttribute("normal", box.attributes.normal); g.instanceCount = COUNT;
  g.setAttribute("aA", new THREE.InstancedBufferAttribute(new Float32Array(COUNT * 3), 3)); g.setAttribute("aB", new THREE.InstancedBufferAttribute(new Float32Array(COUNT * 3), 3));
  g.setAttribute("aRnd", new THREE.InstancedBufferAttribute(Float32Array.from({ length: COUNT * 4 }, Math.random), 4));
  const uniforms = { uForm: { value: 0 }, uMorph: { value: 0 }, uCube: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ metalness: .55, roughness: .35 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
      attribute vec3 aA, aB; attribute vec4 aRnd; uniform float uForm, uMorph, uCube; varying float vTint;
      mat3 turn(vec3 a, float r){ float c = cos(r), s = sin(r), t = 1. - c; a = normalize(a);
        return mat3(t*a.x*a.x+c, t*a.x*a.y+s*a.z, t*a.x*a.z-s*a.y, t*a.x*a.y-s*a.z, t*a.y*a.y+c, t*a.y*a.z+s*a.x, t*a.x*a.z+s*a.y, t*a.y*a.z-s*a.x, t*a.z*a.z+c); }`)
      .replace("#include <beginnormal_vertex>", `
        float k = clamp(uMorph * 1.7 - aRnd.x * .7, 0., 1.); k = k * k * (3. - 2. * k);
        float f = clamp(uForm * 1.6 - aRnd.y * .6, 0., 1.); f = 1. - pow(1. - f, 3.);
        float arc = sin(k * 3.14159);
        mat3 tumble = turn(aRnd.xyz - .47, (1. - f) * 7. + arc * 4.);
        vec3 objectNormal = tumble * normal;`)
      .replace("#include <begin_vertex>", `
        vec3 home = mix(aA, aB, k) + (aRnd.yzw - .5) * arc * 2.4;
        vec3 away = (vec3(aRnd.z, aRnd.w, aRnd.x) - vec3(.5, .5, .45)) * vec3(17., 11., 9.);
        vec3 at = turn(vec3(0., 1., 0.), (1. - f) * 2.2) * mix(away, home, f);
        vec3 transformed = tumble * position * uCube * (.05 + .07 * aRnd.w) * smoothstep(0., .1, f) + at;
        vTint = step(aRnd.x, .2);`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vTint;")
      .replace("#include <color_fragment>", "diffuseColor.rgb = mix(vec3(.62, .66, .72), vec3(1., .16, 0.), vTint);")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += vec3(1., .1, 0.) * vTint * .9;");
  };
  return { g, m, uniforms };
}
/* Picks points spread evenly over every surface of an object, remembered against the moving part they sit on. */
function samplePoints(root) {
  const parts = []; let total = 0; root.updateMatrixWorld(true);
  root.traverse((o) => { if (!o.isMesh) return; const s = new MeshSurfaceSampler(o).build(), scale = Math.cbrt(Math.abs(o.matrixWorld.determinant())) || 1; total += s.distribution[s.distribution.length - 1] * scale * scale; parts.push([o, s, total]); });
  return Array.from({ length: COUNT }, () => { const r = Math.random() * total, [mesh, s] = parts.find((p) => r <= p[2]) || parts[0], p = new THREE.Vector3(); s.sample(p); return [mesh, p]; });
}

function World({ idle }) {
  const holders = useRef([]), cubes = useRef(), c = useMemo(createCubes, []), warm = useRef(0), quiet = useRef(0), { size, camera } = useThree();
  useEffect(() => { camera.position.set(0, 0, size.height / 2 / Math.tan(FOV * Math.PI / 360)); camera.near = 20; camera.far = camera.position.z * 3; camera.updateProjectionMatrix(); }, [size, camera]);
  useEffect(() => {
    const points = holders.current.map((h) => { h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); h.scale.setScalar(1); return samplePoints(h); }), p = new THREE.Vector3();
    const write = (name, i) => { const h = holders.current[i], a = c.g.attributes[name]; h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); h.scale.setScalar(1); h.updateMatrixWorld(true);
      points[i].forEach(([mesh, at], n) => { p.copy(at).applyMatrix4(mesh.matrixWorld); a.setXYZ(n, p.x, p.y, p.z); }); a.needsUpdate = true; };
    view.shape = (from, to) => { write("aA", from); write("aB", to); };
    return () => { view.shape = () => {}; };
  }, [c]);
  useFrame((_, dt) => {
    const warming = warm.current < 4; if (warming) warm.current++;         // draw everything once, tiny, so nothing stutters later
    view.spinV *= Math.exp(-dt * 2.6); view.spin += view.spinV * dt;
    const put = (o, s) => { o.position.set(view.x - size.width / 2, size.height / 2 - view.y, 0); o.rotation.set(rig.py * .16, view.spin + rig.px * .3, 0); o.scale.setScalar(Math.max(.0001, s)); };
    holders.current.forEach((h, i) => { h.visible = warming || (i === view.i && view.solid > .002); put(h, warming ? .01 : view.size * view.solid); });
    cubes.current.visible = warming || view.cubes > .002; put(cubes.current, warming ? .01 : view.size);
    c.uniforms.uForm.value = view.form; c.uniforms.uMorph.value = view.morph; c.uniforms.uCube.value = warming ? 1 : view.cubes;
    const still = !warming && view.solid < .003 && view.cubes < .003; quiet.current = still ? quiet.current + 1 : 0; if (quiet.current === 12) idle();
  });
  return (<>
    <StageLights />
    {site.services.map((s, i) => { const O = OBJECTS[s.id]; return <group key={s.id} ref={(h) => { if (h) holders.current[i] = h; }}><O /></group>; })}
    <mesh ref={cubes} geometry={c.g} material={c.m} frustumCulled={false} />
  </>);
}

/* One transparent layer over the page. It sleeps whenever there is nothing to show. */
export default function ServiceStage() {
  const [awake, setAwake] = useState(true);
  useEffect(() => { view.wake = () => setAwake(true); return () => { view.wake = () => {}; }; }, []);
  const dpr = Math.min(devicePixelRatio || 1, quality.name === "low" ? 1.25 : 1.5, Math.max(1, Math.sqrt(2.4e6 / (innerWidth * innerHeight))));
  return (
    <div className="pointer-events-none fixed inset-0 z-[45]" aria-hidden="true">
      <Canvas frameloop={awake ? "always" : "never"} camera={{ fov: FOV }} dpr={dpr} gl={{ antialias: true, alpha: true }} style={{ pointerEvents: "none" }}><World idle={() => setAwake(false)} /></Canvas>
    </div>
  );
}
