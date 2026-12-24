import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { uTime, uMood, blendEnvironment } from "./atmosphere.js";
import { quality } from "./quality.js";
import { getState, reducedMotion } from "../lib/store.js";

/* The city's day: each scene holds, then melts into the next one.
   mood = [night, rain, snow]. Add ?weather=night (or rain, snow, sunset) to the address to lock one. */
const SCENES = [
  { name: "sunset", mood: [0, 0, 0],    hold: 32 },
  { name: "night",  mood: [1, 0, 0],    hold: 24 },
  { name: "rain",   mood: [.92, 1, 0],  hold: 28 },
  { name: "snow",   mood: [.72, 0, 1],  hold: 30 },
];
const CHANGE = 9;                                           // seconds to move from one scene to the next
const locked = SCENES.find((s) => s.name === new URLSearchParams(location.search).get("weather"));

const mix = (a, b, k) => a + (b - a) * k, DAY = new THREE.Color("#ff9450"), MOON = new THREE.Color("#8fb0e6");
/* Pushes a mood into the haze, sky, lights and reflections. */
export function applyMood(scene, [night, rain, snow]) {
  uMood.value.set(night, rain, snow);
  if (scene.fog) { scene.fog.color.setRGB(night, rain, snow); scene.fog.density = .00056 * (1 + rain * 1.5 + snow * 1.7); }
  const sun = scene.getObjectByName("sun"), fill = scene.getObjectByName("fill");
  if (sun) { sun.intensity = mix(4.2, .75, night) * (1 - rain * .6); sun.color.copy(DAY).lerp(MOON, night); }
  if (fill) fill.intensity = mix(.55, .42, night) + snow * 1.9 + rain * .15;
}

/* Rain streaks and snowflakes in a box that travels with the camera; never inside the lobby. */
function Precipitation({ kind }) {
  const ref = useRef(), rain = kind === "rain";
  const { geo, mat } = useMemo(() => {
    const n = { low: 1300, medium: 4200, high: 6000 }[quality.name], plane = new THREE.PlaneGeometry(1, 1), geo = new THREE.InstancedBufferGeometry();
    geo.index = plane.index; geo.setAttribute("position", plane.attributes.position); geo.setAttribute("uv", plane.attributes.uv); geo.instanceCount = n;
    geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, () => Math.random()), 4));
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime, uMood },
      vertexShader: /* glsl */ `
        attribute vec4 aSeed; uniform float uTime; uniform vec3 uMood; varying vec2 vUv; varying float vA;
        void main(){
          vUv = uv; vec3 box = ${rain ? "vec3(52., 34., 52.)" : "vec3(44., 26., 44.)"};
          vec3 p = aSeed.xyz * box;
          ${rain ? "p.y -= uTime * (26. + aSeed.w * 9.); p.x += uTime * 3.;"
                 : "p.y -= uTime * (1.3 + aSeed.w * 1.1); p.x += uTime * .8 + sin(uTime * .8 + aSeed.w * 40.) * .9; p.z += cos(uTime * .6 + aSeed.x * 40.) * .8;"}
          p = mod(p - cameraPosition, box) - box * .5 + cameraPosition;
          float inside = step(abs(p.x), 48.) * step(-37., p.z) * step(p.z, 46.) * step(p.y, 14.9);
          float amount = ${rain ? "uMood.y" : "uMood.z"};
          float on = step(aSeed.w * .98, amount) * (1. - inside) * step(.02, p.y);
          vec3 toCam = normalize(cameraPosition - p); float d = distance(cameraPosition, p);
          ${rain ? "vec3 up = normalize(vec3(-.1, 1., 0.)); vec3 side = normalize(cross(up, toCam)); vec3 w = p + side * position.x * (.012 + d * .0009) + up * position.y * (.75 + aSeed.w * .7);"
                 : "vec3 side = normalize(cross(vec3(0., 1., 0.), toCam)); vec3 up = cross(toCam, side); float s = .05 + aSeed.w * .07; w0 vec3 w = p + (side * position.x + up * position.y) * s;".replace("w0 ", "")}
          vA = on * smoothstep(.8, 3., d) * (1. - smoothstep(box.x * .34, box.x * .5, d));
          gl_Position = on > .5 ? projectionMatrix * viewMatrix * vec4(w, 1.) : vec4(2., 2., 2., 1.);
        }`,
      fragmentShader: /* glsl */ `varying vec2 vUv; varying float vA;
        void main(){ ${rain ? "float a = smoothstep(0., .5, vUv.x) * smoothstep(1., .5, vUv.x) * smoothstep(0., .35, vUv.y) * smoothstep(1., .8, vUv.y); gl_FragColor = vec4(vec3(.50, .60, .74), a * vA * .5);"
          : "float a = smoothstep(.5, .12, distance(vUv, vec2(.5))); gl_FragColor = vec4(vec3(.72, .79, .90), a * vA * .85);"} }` });
    return { geo, mat };
  }, [rain]);
  useFrame(() => { ref.current.visible = (rain ? uMood.value.y : uMood.value.z) > .01; });
  return <mesh ref={ref} geometry={geo} material={mat} frustumCulled={false} renderOrder={5} />;
}

export default function Weather() {
  const scene = useThree((s) => s.scene), clock = useRef(0), mood = useRef([0, 0, 0]);
  const fixed = useMemo(() => locked || (reducedMotion() ? SCENES[0] : null), []);
  useFrame((_, dt) => {
    if (fixed) mood.current = fixed.mood;
    else {
      if (getState().entered) clock.current += Math.min(dt, .1);
      let t = clock.current % SCENES.reduce((a, s) => a + s.hold + CHANGE, 0), i = 0;
      while (t > SCENES[i].hold + CHANGE) { t -= SCENES[i].hold + CHANGE; i++; }
      const a = SCENES[i].mood, b = SCENES[(i + 1) % SCENES.length].mood, k = THREE.MathUtils.smoothstep(t, SCENES[i].hold, SCENES[i].hold + CHANGE);
      mood.current = a.map((v, c) => mix(v, b[c], k));
    }
    applyMood(scene, mood.current); blendEnvironment(scene, mood.current[0]);
  }, -3);
  return <><Precipitation kind="rain" /><Precipitation kind="snow" /></>;
}
