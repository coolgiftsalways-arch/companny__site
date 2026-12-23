import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { rig, reducedMotion } from "../lib/store.js";
import { uTime } from "./atmosphere.js";

/* Camera stops. yaw 0 looks along -z, positive turns right. shift moves the subject sideways in
   frame like an architectural shift lens, so verticals stay vertical and text gets its own space.
   Each section's t is listed in STOPS and driven by ScrollTrigger. */
const KEYS = [
  //  t     x     y    z     yaw   pitch fov shift
  [0.00, -180,  84,  358,   26.5,  3.6, 34.5,  .29],   // hero: whole city
  [0.55, -140,  52,  262,   27,    5,   36,  .32],   // down over the rooftops
  [1.00, -112,  30,  196,   28,    9,   41,  .34],   // about: street level, tower rising
  [1.55,  -40,  13,  128,   17,   13,   47,  .14],
  [2.00,   -4,   4,   81,    3,   13,   52,  .00],   // services: the plaza
  [2.45,    0,   4,   58,    0,    7,   52,  .00],   // the portal
  [3.00,    0,   4,   39,    0,    3,   56,  .00],   // work: inside the lobby
  [3.35,    0,   5,   26,    0,   38,   58,  .00],   // look up through the skylight
  [3.62,    0,  24,   24.5, -30,  48,   58,  .00],
  [4.00,   -2,  58,   27,  -118,   2,   54, -.10],   // process: riding up the facade
  [5.00,   -8, 128,   32,  -164,  -9,   52, -.10],
  [5.45,  -70, 160,   84,  -262,  -4,   46,  .05],
  [6.00, -128, 176,  134,  -319,   0,   38, -.26],   // contact: the crown at sunset
  [7.00, -168, 188,  172,  -318,  -1,   36, -.20],
];
export const STOPS = { hero: 0, about: 1, services: 2, work: 3, process: 4, processEnd: 5, contact: 6, end: 7 };

/* "Watch intro": one continuous 24 second take. */
const FILM = [
  [0.00, -520, 210,  640,   36,   -9,  30, 0],
  [0.22, -190,  70,  330,   27,    2,  34, 0],
  [0.40,  -30,   7,  150,    9,   15,  46, 0],
  [0.52,    0,   4,   70,    0,   10,  52, 0],
  [0.62,    0,   4,   37,    0,    4,  56, 0],
  [0.69,    0,   6,   25,  -10,   42,  58, 0],
  [0.78,   -4,  80,   30, -130,    2,  54, 0],
  [0.89,  -92, 172,  104, -314,    0,  42, 0],
  [1.00, -230, 150,  330, -329,   -3,  34, 0],
];

/* Monotone cubic interpolation: smooth, and it never overshoots into a wall. */
function sampler(keys) {
  const n = keys.length, chans = keys[0].length - 1, xs = keys.map((k) => k[0]);
  const m = Array.from({ length: chans }, (_, c) => {
    const y = keys.map((k) => k[c + 1]), d = [], t = [];
    for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (xs[i + 1] - xs[i]));
    for (let i = 0; i < n; i++) t.push(i === 0 ? d[0] * .5 : i === n - 1 ? d[n - 2] * .5 : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
    return t;
  });
  return (t, out) => {
    t = Math.min(xs[n - 1], Math.max(xs[0], t)); let i = 0; while (i < n - 2 && t > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], s = (t - xs[i]) / h, s2 = s * s, s3 = s2 * s;
    for (let c = 0; c < chans; c++) out[c] = keys[i][c + 1] * (2 * s3 - 3 * s2 + 1) + m[c][i] * h * (s3 - 2 * s2 + s) + keys[i + 1][c + 1] * (3 * s2 - 2 * s3) + m[c][i + 1] * h * (s3 - s2);
    return out;
  };
}
const scrollPath = sampler(KEYS), filmPath = sampler(FILM), RAD = Math.PI / 180;
const a = [], b = [], dir = new THREE.Vector3(), look = new THREE.Vector3();
const ease = { x: 0, y: 0 };

export default function CameraRig() {
  const size = useThree((s) => s.size);
  const still = reducedMotion();
  useFrame(({ camera }, dt) => {
    dt = Math.min(dt, .05); uTime.value += dt; const T = uTime.value;
    scrollPath(rig.t, a);
    const i = 1 - rig.intro;                                           // opening move: from far out over the city
    if (i > 0) { a[0] -= 330 * i; a[1] += 128 * i; a[2] += 290 * i; a[3] += 9 * i; a[4] -= 9.5 * i; a[5] -= 2 * i; a[6] *= 1 - i; }
    if (rig.film > 0) { filmPath(rig.filmT, b); for (let c = 0; c < 7; c++) {
      let to = b[c]; if (c === 3) to += Math.round((a[3] - to) / 360) * 360; a[c] += (to - a[c]) * rig.film; } }
    let [x, y, z, yaw, pitch, fov, shift] = a;
    const portrait = size.width / size.height < .85, reach = Math.min(1, y / 60);
    if (!still) {                                                      // breathing drift plus a little pointer parallax
      ease.x += (rig.px - ease.x) * dt * 2.2; ease.y += (rig.py - ease.y) * dt * 2.2;
      x += Math.sin(T * .11) * 3.2 * reach; y += Math.sin(T * .16 + 1) * 1.3 * reach;
      yaw += Math.sin(T * .09 + 2) * .35 + ease.x * 1.5; pitch += Math.sin(T * .13) * .16 - ease.y * .8;
    }
    let lift = 0;
    if (portrait) { fov = Math.min(68, fov * (y > 26 ? 1.42 : 1.2)); shift *= .08; lift = rig.t < 1.4 && rig.film < .5 ? .30 : .05; }
    const ya = yaw * RAD, pi = pitch * RAD;
    dir.set(Math.sin(ya) * Math.cos(pi), Math.sin(pi), -Math.cos(ya) * Math.cos(pi));
    camera.position.set(x, y, z); camera.up.set(0, 1, 0); camera.lookAt(look.copy(camera.position).add(dir));
    camera.fov = fov; camera.near = y < 45 ? .3 : 2; camera.far = 4200; camera.aspect = size.width / size.height;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] -= shift; camera.projectionMatrix.elements[9] -= lift;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); camera.updateMatrixWorld();
  }, -2);
  return null;
}
