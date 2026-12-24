import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { HASH_GLSL, reflective, uTime } from "./atmosphere.js";
import { quality } from "./quality.js";

export const ground = { uReflect: { value: null }, uReflOn: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, mesh: null };

/* Streets, plaza, pools and lobby floor in one surface. The road grid matches City.jsx and
   the lamp pools match StreetFurniture.jsx: roads at 90 + 100k, lamps every 50 m. */
function createGround() {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .8, metalness: 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uReflect: ground.uReflect, uReflOn: ground.uReflOn, uRes: ground.uRes, uTime });
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 vW;`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz;`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vW; uniform sampler2D uReflect; uniform float uReflOn, uTime; uniform vec2 uRes;
      ${HASH_GLSL}
      float gWet, gRough; vec3 gEmis;
      float roadD(float a){ a = abs(a); return a < 40. ? 999. : abs(mod(a - 40., 100.) - 50.); }
      float lampD(float a){ return abs(mod(abs(a) - 65. + 25., 50.) - 25.); }
      float band(float x, float a, float b, float w){ return smoothstep(a - w, a + w, x) * (1. - smoothstep(b - w, b + w, x)); }
      float box2(vec2 p, vec2 c, vec2 h, float w){ vec2 d = abs(p - c) - h; return 1. - smoothstep(-w, w, max(d.x, d.y)); }
      float tiles(vec2 p, vec2 s, float t){ vec2 f = abs(fract(p / s) - .5) * s, w = fwidth(p) * .8 + .001; vec2 l = smoothstep(s * .5 - t - w, s * .5 - t + w, f);
        return max(l.x, l.y) * (1. - smoothstep(.15, .6, max(w.x / s.x, w.y / s.y) * 2.)); }`)
      .replace("#include <color_fragment>", `
      {
        vec2 p = vW.xz; float w = max(length(fwidth(p)) * .6, .01);
        float dx = roadD(p.x), dz = roadD(p.y), dr = min(dx, dz);
        float road = 1. - smoothstep(10. - w, 10. + w, dr);
        float n = fbm(p * .09), fine = vnoise(p * 2.3);
        vec3 asphalt = vec3(.022, .023, .026) * (.7 + .7 * n + .25 * fine);
        gRough = .62; gWet = smoothstep(.38, .66, n) * .75 + .16;
        // Lane paint
        float inter = step(dx, 13.) * step(dz, 13.);
        float along = dx < dz ? p.y : p.x, across = dx < dz ? dx : dz;
        float dash = step(fract(along / 9.), .42);
        float paint = band(across, .12, .30, w) + band(across, 4.9, 5.1, w) * dash + band(across, 9.15, 9.35, w);
        float cross2 = dx < dz ? dz : dx, bars = step(fract((dx < dz ? p.x : p.y) / 1.3), .5);
        paint = paint * step(15., cross2) + band(cross2, 11., 14., w) * bars * step(across, 9.) + band(cross2, 15., 15.5, w);
        paint *= (1. - inter) * (1. - smoothstep(.5, 3., w)) * (.55 + .45 * fine);
        asphalt = mix(asphalt, vec3(.36, .34, .30), clamp(paint, 0., 1.) * .8);
        // Pavements and block interiors
        float curb = band(dr, 10., 10.45, w);
        vec3 pave = vec3(.075, .076, .080) * (.75 + .5 * n) * (1. - .45 * tiles(p, vec2(1.5), .03));
        pave = mix(pave, vec3(.17), curb);
        vec3 col = mix(pave, asphalt, road);
        gWet = mix(.10, gWet, road);
        // Headquarters plaza
        vec2 q = vec2(abs(p.x), p.y);
        float plaza = box2(p, vec2(0.), vec2(76.), w);
        vec3 slab = vec3(.068, .066, .066) * (.65 + .5 * h21(floor(p / vec2(3., 1.5))) + .25 * n) * (1. - .6 * tiles(p, vec2(3., 1.5), .03));
        float walk = box2(q, vec2(0., 60.), vec2(9., 18.), w);
        slab = mix(slab, vec3(.115, .108, .10) * (.85 + .3 * fine) * (1. - .5 * tiles(p, vec2(1.5, 3.), .025)), walk);
        col = mix(col, slab, plaza); gWet = mix(gWet, .30 + .28 * n, plaza);
        gRough = mix(gRough, .42, plaza);
        // Reflecting pools
        float pool = box2(q, vec2(21., 61.), vec2(8., 13.), w);
        col = mix(col, vec3(.006, .010, .015), pool); gWet = mix(gWet, 1.5, pool); gRough = mix(gRough, .03, pool);
        // Lobby stone
        float lobby = box2(p, vec2(0., 4.), vec2(43., 37.), w);
        vec3 stone = vec3(.030, .029, .030) * (.75 + .6 * fbm(p * .5 + 2. * fbm(p * .3))) * (1. - .5 * tiles(p, vec2(3.), .015));
        col = mix(col, stone, lobby); gWet = mix(gWet, 1.05, lobby); gRough = mix(gRough, .12, lobby);

        // Baked light: street lamps, plaza spill, in-ground strips
        float lx = lampD(p.y), lz = lampD(p.x);
        float pools = exp(-(pow(dx - 8.6, 2.) + lx * lx) / 75.) + exp(-(pow(dz - 8.6, 2.) + lz * lz) / 75.);
        gEmis = col * vec3(1., .58, .27) * pools * 9. * (1. - plaza);
        float spill = exp(-max(p.y - 41., 0.) / 13.) * exp(-pow(p.x / 38., 2.)) * step(41., p.y) * plaza;
        gEmis += col * vec3(1., .62, .33) * spill * 5.;
        gEmis += col * vec3(1., .66, .38) * lobby * 1.5;
        float strip = band(q.x, 8.9, 9.1, w) * step(42., p.y) * step(p.y, 76.) * (.09 / max(.09, w));
        gEmis += vec3(1., .34, .05) * strip * 2.2 + col * vec3(1., .36, .06) * exp(-abs(q.x - 9.) / 1.1) * step(42., p.y) * step(p.y, 77.) * 1.6;
        gEmis *= 1. - .9 * max(-fogColor.x, 0.);
        // Weather: rain fills the streets with reflections, snow settles off the road first
        float open = 1. - lobby, rain = fogColor.y * open, snow = fogColor.z * open;
        gWet = mix(gWet, max(gWet, 1.05 + .5 * n), rain * .9); gRough = mix(gRough, min(gRough, .16), rain); col *= 1. - .3 * rain;
        float settle = snow * mix(1., .30 + .45 * smoothstep(.45, .7, n), road) * (1. - pool) * (1. - .55 * walk);
        col = mix(col, vec3(.40, .45, .54) * (.82 + .3 * n), clamp(settle, 0., 1.) * .88); gWet *= 1. - .75 * settle;
        gEmis += vec3(1., .60, .30) * settle * pools * .32 * (1. - plaza);
        diffuseColor.rgb = col;
      }`)
      .replace("#include <roughnessmap_fragment>", `float roughnessFactor = gRough;`)
      .replace("#include <emissivemap_fragment>", `
        totalEmissiveRadiance += gEmis;
        if (uReflOn > .5) {
          vec3 V = normalize(cameraPosition - vW);
          float F = .035 + .965 * pow(1. - clamp(V.y, 0., 1.), 5.);
          vec2 suv = gl_FragCoord.xy / uRes; suv.x = 1. - suv.x;
          float ripple = gRough < .05 ? .0035 : .012 * gRough;
          ripple += fogColor.y * .006;
          suv += (vec2(vnoise(vW.xz * 1.4 + uTime * .35), vnoise(vW.zx * 1.4 - uTime * .3)) - .5) * ripple;
          float lod = gRough < .05 ? .4 : gRough < .2 ? 1.1 : 2.6;
          vec3 rf = textureLod(uReflect, suv, lod).rgb * .5 + textureLod(uReflect, suv + vec2(0., .006 * gRough), lod + 1.).rgb * .5;
          totalEmissiveRadiance += min(rf, 6.) * clamp(F * gWet * 1.7, 0., .85);
        }`);
  };
  return reflective(m, .32);
}

/* Planar reflection: the scene once more from a camera mirrored below the street. */
export function PlanarReflection() {
  const { gl, scene, size } = useThree();
  const { rt, cam } = useMemo(() => ({
    rt: new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }),
    cam: new THREE.PerspectiveCamera(),
  }), []);
  const v = useMemo(() => ({ d: new THREE.Vector3(), u: new THREE.Vector3(), t: new THREE.Vector3(), b: new THREE.Vector2() }), []);
  useEffect(() => { ground.uReflect.value = rt.texture; return () => { ground.uReflOn.value = 0; rt.dispose(); }; }, [rt]);
  useFrame(({ camera }) => {
    if (!ground.mesh) return;
    gl.getDrawingBufferSize(v.b); ground.uRes.value.copy(v.b);
    const w = Math.max(2, Math.floor(v.b.x * quality.reflect)), h = Math.max(2, Math.floor(v.b.y * quality.reflect));
    if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
    // From high up the street reflections are lost, so skip the extra pass.
    if (camera.position.y > 60 && camera.position.z < 60 && camera.position.y > 100) { ground.uReflOn.value = 0; return; }
    camera.updateMatrixWorld(); camera.getWorldDirection(v.d); v.u.set(0, 1, 0).applyQuaternion(camera.quaternion);
    cam.position.copy(camera.position); cam.position.y *= -1; v.d.y *= -1; v.u.y *= -1;
    cam.up.copy(v.u); cam.lookAt(v.t.copy(cam.position).add(v.d)); cam.updateMatrixWorld();
    cam.near = camera.near; cam.far = camera.far;
    cam.projectionMatrix.copy(camera.projectionMatrix); cam.projectionMatrix.elements[8] *= -1;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    ground.mesh.visible = false;
    const prev = gl.getRenderTarget(), auto = gl.autoClear; gl.autoClear = true;
    gl.setRenderTarget(rt); gl.render(scene, cam); gl.setRenderTarget(prev); gl.autoClear = auto;
    ground.mesh.visible = true; ground.uReflOn.value = 1;
  }, -1);
  return null;
}

export default function Ground() {
  const mat = useMemo(createGround, []);
  return (
    <mesh name="ground" ref={(m) => { ground.mesh = m; }} rotation-x={-Math.PI / 2} material={mat} receiveShadow>
      <planeGeometry args={[7000, 7000]} />
    </mesh>
  );
}
