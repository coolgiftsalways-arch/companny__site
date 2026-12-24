import { useEffect, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, ToneMapping, SMAA, Noise, BrightnessContrast } from "@react-three/postprocessing";
import { ToneMappingMode, BlendFunction } from "postprocessing";
import * as THREE from "three";
import { SUN, applyEnvironment, setEnvironments } from "./atmosphere.js";
import { quality } from "./quality.js";
import { setState, getState, useStore, rig } from "../lib/store.js";
import Sky from "./Sky.jsx";
import City from "./City.jsx";
import Ground, { PlanarReflection, ground } from "./Ground.jsx";
import Headquarters from "./Headquarters.jsx";
import Street from "./Street.jsx";
import Metro from "./Metro.jsx";
import Life from "./Life.jsx";
import Weather, { applyMood } from "./Weather.jsx";
import CameraRig from "./CameraRig.jsx";

const nextPaint = () => new Promise((r) => setTimeout(r, 30));

function Lights() {
  const sun = useRef();
  useEffect(() => { const l = sun.current; l.target.position.set(0, 40, 0); l.target.updateMatrixWorld(); l.shadow.autoUpdate = false; l.shadow.needsUpdate = true; }, []);
  const p = SUN.clone().multiplyScalar(700);
  return (<>
    <directionalLight name="sun" ref={sun} position={[p.x, p.y + 40, p.z]} color="#ff9450" intensity={4.2} castShadow
      shadow-mapSize={[quality.shadow, quality.shadow]} shadow-bias={-.0006} shadow-normalBias={.7} shadow-radius={2.5}>
      <orthographicCamera attach="shadow-camera" args={[-330, 330, 230, -120, 10, 1500]} />
    </directionalLight>
    <hemisphereLight name="fill" args={["#40597f", "#1a1512", .55]} />
  </>);
}

/* Photographs the scene from above the plaza and turns it into a reflection map. */
function capture(gl, scene) {
  const rt = new THREE.WebGLCubeRenderTarget(quality.env * 2, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const cube = new THREE.CubeCamera(1, 3500, rt); cube.position.set(-10, 95, 40); scene.add(cube);
  const hq = scene.getObjectByName("hq"); ground.uReflOn.value = 0; if (hq) hq.visible = false;
  cube.update(gl, scene); if (hq) hq.visible = true; scene.remove(cube);
  const env = new THREE.PMREMGenerator(gl).fromCubemap(rt.texture).texture; rt.dispose();
  applyEnvironment(env); scene.environment = env; scene.environmentIntensity = .6; return env;
}

/* Mounts the world in stages behind the loader, captures the finished city as a reflection
   map, compiles every shader, and only then lets the opening shot play. */
function Boot({ step, setStep }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let live = true;
    (async () => {
      const go = async (progress, stage) => { setState({ progress, stage }); await nextPaint(); };
      if (step === 0) capture(gl, scene);   // sky-only map first, so every shader compiles once in its final form
      if (step < 4) {
        await go([.18, .42, .62, .78][step], ["Raising the skyline", "Building headquarters", "Lighting the streets", "Setting the sun"][step]);
        if (live) setStep(step + 1); return;
      }
      await go(.86, "Catching reflections");
      scene.traverse((o) => { if (o.isDirectionalLight) o.shadow.needsUpdate = true; });  // bake the sun once, now the city exists
      applyMood(scene, [1, 0, 0]); const night = capture(gl, scene); await nextPaint();
      applyMood(scene, [0, 0, 0]); setEnvironments(capture(gl, scene), night);
      await go(.94, "Final checks");
      try { await Promise.race([gl.compileAsync(scene, camera), new Promise((r) => setTimeout(r, 8000))]); } catch { /* compiled on first draw instead */ }
      if (live) { setState({ progress: 1, stage: "Welcome", ready: true }); }
    })().catch((e) => { console.error(e); setState({ failed: true, ready: true, progress: 1 }); });
    return () => { live = false; };
  }, [step]);
  return null;
}

function Effects() {
  return (
    <EffectComposer multisampling={quality.msaa} enableNormalPass={false}>
      <Bloom mipmapBlur luminanceThreshold={.6} luminanceSmoothing={.3} intensity={.62} radius={.72} levels={7} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <BrightnessContrast brightness={.0} contrast={.09} />
      <Vignette offset={.22} darkness={.62} />
      <Noise premultiply blendFunction={BlendFunction.ADD} opacity={.05} />
      {quality.msaa ? <></> : <SMAA />}
    </EffectComposer>
  );
}

export default function Experience() {
  const ready = useStore((s) => s.ready), entered = useStore((s) => s.entered);
  const top = Math.min(quality.dpr, window.devicePixelRatio || 1);
  const [step, setStep] = useState(0), [dpr, setDpr] = useState(top);
  useEffect(() => {
    const move = (e) => { if (e.pointerType === "touch") return; rig.px = e.clientX / innerWidth * 2 - 1; rig.py = e.clientY / innerHeight * 2 - 1; };
    addEventListener("pointermove", move, { passive: true }); return () => removeEventListener("pointermove", move);
  }, []);
  return (
    <div className="fixed inset-0 z-0" aria-hidden="true">
      <Canvas flat frameloop={ready ? "always" : "never"} shadows={{ type: THREE.PCFShadowMap }} dpr={dpr} camera={{ position: [-500, 200, 640], fov: 33, near: 1, far: 4200 }}
        gl={{ antialias: false, powerPreference: "high-performance", stencil: false }}
        onCreated={(s) => { if (import.meta.env.DEV) window.__nex = { ...s, rig, quality, store: getState };
          s.gl.domElement.addEventListener("webglcontextlost", () => setState({ failed: true, ready: true })); }}>
        {entered && <PerformanceMonitor bounds={() => [38, 55]} flipflops={4} onDecline={() => setDpr((d) => Math.max(top * .75, d - .1))} onIncline={() => setDpr((d) => Math.min(top, d + .1))} />}
        <fogExp2 attach="fog" args={["#1a1c26", .00056]} />
        <Lights /><Sky /><CameraRig />
        {step > 3 && <Weather />}
        {step > 0 && <City />}
        {step > 1 && <Headquarters />}
        {step > 2 && <Street />}
        {step > 2 && <Metro />}
        {step > 2 && <Life />}
        {step > 3 && <Ground />}
        {step > 3 && quality.reflect > 0 && <PlanarReflection />}
        <Boot step={step} setStep={setStep} />
        {step > 3 && !(import.meta.env.DEV && location.search.includes("fx=0")) && <Effects />}
      </Canvas>
    </div>
  );
}
