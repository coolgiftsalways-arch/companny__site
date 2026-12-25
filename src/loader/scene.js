import * as THREE from "three";
import { gsap } from "gsap";
import { CELLS } from "./logoCells.js";

/* The loading page: a dark field of small city blocks that rises, left to right, into the
   Nex IT logo, in its own colours, as the real city loads. At 100% it splits open and the camera drops through
   the gap. Runs in a worker (see worker.js), or on the page itself in older browsers. */
const PACE = { build: 4.6, hold: .7, open: 2.4 };          // seconds: shortest build to 100, pause on the full name, opening
const CELL = .4, NAVY = new THREE.Color("#07111f");
const mix = (a, b, k) => a + (b - a) * k;

function layout(tall) {                                    // wide screens: symbol then name; phones: symbol above name
  return tall
    ? { stamps: [{ ...CELLS.markTall, x: -12, z: -14 }, { ...CELLS.wordTall, x: -18, z: 10.8 }], halfX: 20.8, back: -36, front: 34, width: 44, height: 42, deep: 17, centreZ: 3, cut: [0, 10.2], alongZ: true }
    : { stamps: [{ ...CELLS.mark, x: -31.2, z: -7.2 }, { ...CELLS.word, x: -10.8, z: -3.6 }], halfX: 42, back: -34, front: 24, width: 66, height: 22, deep: 9, centreZ: 1.8, cut: [-11.8, 0], alongZ: false };
}
function blocks(L) {
  const nx = Math.round(L.halfX * 2 / CELL), nz = Math.round((L.front - L.back) / CELL), cell = [], info = [], tint = [], c = new THREE.Color();
  let s = 7; const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
    const x = -L.halfX + (i + .5) * CELL, z = L.back + (k + .5) * CELL; let ink = 0, near = 0;
    c.setRGB(0, 0, 0);
    for (const g of L.stamps) {
      const gx = Math.floor((x - g.x) / CELL), gz = Math.floor((z - g.z) / CELL);
      if (gx >= 0 && gz >= 0 && gx < g.w && gz < g.h) { const hex = g.s.substr((gz * g.w + gx) * 3, 3); if (hex !== "...") { ink = 1; c.set("#" + hex); } }
      if (gx > -4 && gz > -4 && gx < g.w + 3 && gz < g.h + 3) near = 1;
    }
    const r = rand(), block = i % 9 === 0 || k % 9 === 0;   // empty rows read as streets
    const h = ink ? 2.5 + rand() * .22 : near ? .06 + r * .12 : block ? .03 : .12 + r ** 7 * 5.5 + r * .3;
    cell.push(x, z, h, ink); info.push(rand(), rand()); tint.push(c.r, c.g, c.b);
  }
  const box = new THREE.BoxGeometry(CELL * .86, 1, CELL * .86).translate(0, .5, 0), geo = new THREE.InstancedBufferGeometry();
  geo.index = box.index; for (const n of ["position", "normal"]) geo.setAttribute(n, box.attributes[n]);
  geo.setAttribute("aCell", new THREE.InstancedBufferAttribute(new Float32Array(cell), 4)); geo.setAttribute("aRand", new THREE.InstancedBufferAttribute(new Float32Array(info), 2));
  geo.setAttribute("aTint", new THREE.InstancedBufferAttribute(new Float32Array(tint), 3));
  geo.instanceCount = cell.length / 4; return geo;
}
const VERT = /* glsl */ `
  attribute vec4 aCell; attribute vec2 aRand; attribute vec3 aTint; varying vec3 vTint; uniform float uP, uTime, uSplit, uHalf, uAlongZ; uniform vec2 uCut;
  varying vec3 vN, vW; varying float vInk, vUp, vFront, vSeed, vH;
  float back(float t){ t -= 1.; return 1. + 2.2 * t * t * t + 1.2 * t * t; }
  void main(){
    float across = (aCell.x + uHalf) / (2. * uHalf), wave = uP * 1.30 + .02;
    float t = clamp((wave - across - aRand.x * .07) / .2, 0., 1.);
    float grow = t <= 0. ? 0. : back(t);
    vH = max(.03, aCell.z * grow + .035 * sin(uTime * 1.3 + aCell.x * .55 + aCell.y * .4) * step(aCell.w, .5));
    vFront = exp(-pow((wave - across - .06) / .045, 2.)) * step(.001, uP);
    vec3 p = position; p.y *= vH;
    vec3 c = vec3(aCell.x, 0., aCell.y);
    // Opening: both halves slide apart and sink, nearest blocks first
    float along = uAlongZ > .5 ? aCell.y - uCut.y : aCell.x - uCut.x, dist = abs(along);
    float k = clamp(uSplit * 1.7 - dist * .022 - aRand.y * .18, 0., 1.); k = k * k * (3. - 2. * k);
    float push = sign(along) * k * (15. + aRand.x * 9.);
    if (uAlongZ > .5) c.z += push; else c.x += push;
    c.y -= k * (3. + aRand.y * 7.);
    vW = p + c; vN = normal; vInk = aCell.w; vTint = aTint; vUp = position.y; vSeed = aRand.x;
    gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
  }`;
const FRAG = /* glsl */ `
  varying vec3 vN, vW, vTint; varying float vInk, vUp, vFront, vSeed, vH; uniform float uFade, uP, uDeep; uniform vec3 uNavy, uCam; uniform vec2 uFog, uReach; uniform float uFar;
  void main(){
    float top = step(.5, vN.y), right = step(.5, vN.x), front = step(.5, vN.z), lit = smoothstep(.35, 1.9, vH) * step(.5, vInk);
    vec3 ink = vTint * 1.55 + .012, glow = vec3(.26, .036, .002);
    vec3 roof = mix(vec3(.0032, .0085, .018), vec3(.011, .021, .038), vSeed * vSeed);
    vec3 wall = vec3(.002, .005, .010) + right * glow * smoothstep(.1, 1., vUp) * smoothstep(.1, 1.2, vH) + front * vec3(.006, .012, .022);
    vec3 col = mix(wall, roof, top);
    vec3 inkWall = ink * (front * .17 + right * .10 + .02) * mix(.12, 1., vUp) + right * ink * .55 * mix(.1, 1., vUp);
    col = mix(col, mix(inkWall, ink, top), lit);
    // A few lit windows on the taller blocks
    float win = step(.5, fract(vW.y * 3.2)) * (1. - top) * step(.95, fract(vSeed * 57.3 + floor(vW.y * 3.2) * .37)) * smoothstep(.7, 1.4, vH) * (1. - lit);
    col += win * vec3(1., .36, .08) * .75;
    // Light falling off the letters onto the blocks around them
    vec2 q = max(abs(vW.xz - vec2(0., uReach.x)) - vec2(uReach.y, uDeep), 0.); col += (1. - lit) * top * vec3(.020, .030, .046) * exp(-dot(q, q) * .05) * smoothstep(.55, 1., uP);
    col += vFront * vec3(1., .105, .0) * (top * .85 + .5 * vUp * vUp);          // the construction line sweeping through
    col = mix(col, uNavy, (1. - lit) * smoothstep(.55, .98, uP) * (1. - vFront) * clamp(length(q) * .075, 0., .82));   // the finished name stands alone
    float d = distance(vW, uCam); col = mix(col, uNavy, smoothstep(uFog.x, uFog.y, d));
    vec2 e = smoothstep(vec2(.62), vec2(.98), abs(vW.xz - vec2(0., uReach.x)) / vec2(uFar, max(uFar * .62 + uReach.y * .22, uDeep * 1.95))); col = mix(col, uNavy, clamp(max(e.x, e.y), 0., 1.));
    gl_FragColor = vec4(col, 1.);
    #include <colorspace_fragment>
    gl_FragColor *= uFade;
  }`;

/* Rolling digits, like an odometer. */
function counter(canvas, dpr) {
  if (!canvas) return () => {};
  const c = canvas.getContext("2d");
  return (value) => {
    const h = canvas.height, size = h * .72, w = size * .86; c.clearRect(0, 0, canvas.width, h);
    c.font = `500 ${size}px "${globalThis.loaderFont || "Unbounded Variable"}", sans-serif`;   // the worker names its font only once it has loaded; asking earlier makes the browser keep the fallback
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#f5f5f5";
    const v = Math.min(100, value * 100);
    [100, 10, 1].forEach((unit, i) => {
      const raw = v / unit, base = Math.floor(raw + 1e-6), below = unit === 1 ? raw - base : Math.max(0, v % unit - (unit - 1)),
        turn = Math.min(1, Math.max(0, (below - .65) / .35)), roll = v >= 100 ? 0 : turn * turn * (3 - 2 * turn), x = (i + .5) * w;
      for (const [digit, y] of [[base % 10, h * (.52 - roll)], [(base + 1) % 10, h * (1.52 - roll)]]) { c.globalAlpha = (base === 0 && digit === 0 && unit > 1 && roll === 0) ? .28 : 1; c.fillText(digit, x, y); }
    });
    c.globalAlpha = 1;
  };
}

export function createLoader({ canvas, digits, width, height, dpr, hold, frame, post }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(dpr); renderer.setSize(width, height, false); renderer.setClearColor(NAVY, 1);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, width / height, .5, 400), tall = width / height < .85, L = layout(tall);
  const uniforms = { uP: { value: 0 }, uTime: { value: 0 }, uSplit: { value: 0 }, uHalf: { value: L.halfX }, uAlongZ: { value: L.alongZ ? 1 : 0 }, uCut: { value: new THREE.Vector2(...L.cut) },
    uFade: { value: 1 }, uNavy: { value: NAVY }, uCam: { value: cam.position }, uFog: { value: new THREE.Vector2(40, 90) }, uReach: { value: new THREE.Vector2(L.centreZ - 2, L.width / 2 - 5) }, uFar: { value: L.halfX }, uDeep: { value: L.deep } };
  const field = new THREE.Mesh(blocks(L), new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG })); field.frustumCulled = false; scene.add(field);
  const drawDigits = counter(digits, dpr);
  const view = { rise: 0, dive: 0, sky: 1 }, pointer = { x: 0, y: 0, sx: 0, sy: 0 }, look = new THREE.Vector3();
  let goal = 0, since = 0, shown = 0, done = false, leaving = false, last = 0, alive = true, first = true, slow = [];

  function fit() { const fov = Math.tan(cam.fov * Math.PI / 360), asp = cam.aspect; return Math.max(L.width / 2 / (fov * asp), L.height / fov); }
  function place(time) {
    const k = gsap.parseEase("power2.inOut")(Math.min(1, view.rise)), d = view.dive, far = fit();
    const yaw = mix(-.95, 0, k) + Math.sin(time * .35) * .02 + pointer.sx * .07, pitch = mix(mix(.2, tall ? .98 : .86, k), .5, d) + pointer.sy * .04, dist = mix(mix(far * .4, far, k), 5, d);
    look.set(mix(mix(-L.width * .36, 0, k), L.cut[0], d), mix(mix(1.6, 0, k), -7, d), mix(mix(L.alongZ ? -7 : -1, L.centreZ, k), L.cut[1] - 4, d));
    cam.position.set(look.x + Math.sin(yaw) * Math.cos(pitch) * dist, look.y + Math.sin(pitch) * dist, look.z + Math.cos(yaw) * Math.cos(pitch) * dist);
    cam.lookAt(look); uniforms.uFog.value.set(dist * mix(1.1, 1.12, k) + 4, dist * mix(2.6, 1.7, k) + 16);
  }
  function leave() {
    gsap.timeline({ onComplete: () => post({ type: "gone" }) }).timeScale(1.97 / PACE.open)
      .to(uniforms.uSplit, { value: 1, duration: 1.75, ease: "power2.inOut" }, .22)
      .to(view, { dive: 1, duration: 1.75, ease: "power3.in" }, .1)
      .to(view, { sky: 0, duration: .9, ease: "power1.inOut" }, .75)
      .to(uniforms.uFade, { value: 0, duration: .55, ease: "power1.in" }, 1.3)
      .add(() => post({ type: "open" }), .7);
  }
  function tick(now) {
    if (!alive) return; frame(tick);
    const dt = Math.min(.1, (now - (last || now)) / 1000); if (last && now - last > 50) slow.push(Math.round(now - last)); last = now;
    // Ease towards the real progress; between steps keep creeping so it never looks stuck.
    since += dt; const aim = hold ?? (done ? 1 : Math.min(.97, goal + .1 * (1 - Math.exp(-since / 5))));
    shown += Math.min((aim - shown) * (1 - Math.exp(-dt * (done ? 5 : 2.4))), dt / PACE.build); if (aim - shown < .003) shown = aim;
    view.rise = Math.min(1, shown / .82); uniforms.uP.value = shown; uniforms.uTime.value += dt;
    pointer.sx += (pointer.x - pointer.sx) * .05; pointer.sy += (pointer.y - pointer.sy) * .05;
    place(uniforms.uTime.value); renderer.setClearAlpha(view.sky); renderer.render(scene, cam); drawDigits(shown);
    if (first) { first = false; post({ type: "live" }); }
    if (done && shown >= 1 && !leaving && hold == null) { leaving = true; gsap.delayedCall(PACE.hold, () => { post({ type: "full", slow }); leave(); }); }
  }
  frame(tick);
  return {
    progress(v) { if (v > goal) { goal = v; since = 0; } }, finish() { done = true; }, pointer(x, y) { pointer.x = x; pointer.y = y; },
    resize(w, h) { cam.aspect = w / h; cam.updateProjectionMatrix(); renderer.setSize(w, h, false); },
    destroy() { alive = false; field.geometry.dispose(); field.material.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
}
