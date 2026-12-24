import * as THREE from "three";
import { HASH_GLSL, reflective } from "./atmosphere.js";

/* Curtain-wall material. Up close each window opens onto a ray-traced room behind the glass
   (interior mapping); far away it fades to a filtered average so towers never shimmer.
   aSty = (seed, share of lit rooms, mullion width, spandrel height). mullion > 1 means solid wall.
   aCol above 1.0 is treated as light: used for beacons and crown lines. */
export function createFacade({ glow = 1, env = 1.15 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0.5 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uGlow = { value: glow };
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
        attribute vec2 aFac, aCell; attribute vec4 aSty; attribute vec3 aCol;
        varying vec2 vFac, vCell; varying vec4 vSty; varying vec3 vCol2, vW, vWN;`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vFac = aFac; vCell = aCell; vSty = aSty; vCol2 = aCol;
        vW = (modelMatrix * vec4(position, 1.0)).xyz; vWN = mat3(modelMatrix) * normal;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform float uGlow;
        varying vec2 vFac, vCell; varying vec4 vSty; varying vec3 vCol2, vW, vWN;
        ${HASH_GLSL}
        float fGlass, fNear; vec3 fEmis, fTilt;`)
      .replace("#include <color_fragment>", `
        {
          vec2 g = vFac, id = floor(g), f = g - id, fw = clamp(fwidth(g), 1e-4, 4.0);
          float solid = step(1.0, vSty.z), seed = floor(vSty.x + .5);
          float mx = vSty.z * .5, sp = vSty.w;
          float gx = smoothstep(mx - fw.x, mx + fw.x, f.x) * (1. - smoothstep(1. - mx - fw.x, 1. - mx + fw.x, f.x));
          float gy = smoothstep(sp - fw.y, sp + fw.y, f.y) * (1. - smoothstep(1. - fw.y, 1.0, f.y));
          float farK = smoothstep(.30, .95, max(fw.x, fw.y));
          float glass = mix(gx * gy, clamp((1. - vSty.z) * (1. - sp), 0., 1.), farK) * (1. - solid);
          fGlass = glass; fNear = 1. - farK;

          // Whole floors and tenant bays switch on together, the way real offices do.
          float rf = h21(vec2(id.y, seed)), bay = floor(id.x / 3.);
          float rb = h21(vec2(bay + seed * 7.13, id.y * 1.7)), r1 = h21(id + seed * 3.7);
          float p = vSty.y * (.35 + 1.3 * rf);
          float on = step(rb * .7 + r1 * .3, p) * (.35 + .65 * h21(vec2(r1 * 91., rb * 57.)));
          vec3 tone = mix(vec3(1.0, .42, .12), vec3(1.0, .64, .33), h21(vec2(rb * 33., rf * 71.)));
          tone = mix(tone, vec3(.55, .74, 1.0), step(.95, h21(vec2(rf * 13., rb * 29.))) * .7);

          vec3 N = normalize(vWN), T = normalize(vec3(-N.z, 0., N.x) + 1e-5);
          vec3 V = normalize(vW - cameraPosition);
          vec3 room = vec3(.30);
          if (farK < .99 && glass > .01 && on > 0.) {
            float RW = vCell.x * 3., RH = vCell.y, RD = 6.5;
            float side = dot(T, normalize(dFdx(vW) * dFdx(g.x) + dFdy(vW) * dFdy(g.x) + 1e-6)) < 0. ? -1. : 1.;
            vec3 d = vec3(dot(V, T) * side, V.y, max(-dot(V, N), .02));
            vec2 q = vec2(fract(g.x / 3.) * RW, f.y * RH);
            float tx = d.x > 0. ? (RW - q.x) / max(d.x, 1e-3) : q.x / max(-d.x, 1e-3);
            float ty = d.y > 0. ? (RH - q.y) / max(d.y, 1e-3) : q.y / max(-d.y, 1e-3);
            float tz = RD / d.z, t = min(tx, min(ty, tz));
            vec3 hit = vec3(q, 0.) + d * t;
            float fall = 1. - .55 * hit.z / RD;
            if (t == ty && d.y > 0.) {
              float lamp = step(.36, fract(hit.x / 1.9)) * step(fract(hit.x / 1.9), .64) * step(.25, fract(hit.z / 2.4));
              room = vec3(.34 + 2.4 * lamp) * fall;
            } else if (t == ty) room = vec3(.13) * fall;
            else if (t == tz) {
              float desk = step(hit.y, .75 + 1.1 * step(.55, h21(vec2(floor(hit.x / .8), rb * 40.))));
              room = mix(vec3(.62), vec3(.12), desk * .85) * (.8 + .4 * h21(vec2(floor(hit.x / 1.7), rf * 90.)));
            } else room = vec3(.44) * fall;
            float blind = h21(vec2(r1 * 17., seed)) ;
            if (blind > .72 && f.y > 1. - (blind - .72) * 2.4) room = vec3(.52);
          }
          vec3 near = tone * on * room * 1.2;
          vec3 far = mix(tone, vec3(1.0, .55, .24), .5) * vSty.y * (.55 + .9 * vnoise(vec2(g.x * .16 + seed, g.y * .22))) * .56;
          float fres = pow(1. - clamp(dot(-V, N), 0., 1.), 4.);
          fEmis = mix(near, far, farK) * glass * (1. - .75 * fres) * uGlow;
          fEmis *= .10;                                   // office lights barely show in daylight
          fEmis += max(vCol2 - 1., 0.) * .55;

          // Weathering: soft patches, rain streaks under ledges and fine grain, so walls are never one flat colour.
          float across = dot(vW, T), streak = vnoise(vec2(across * 1.7, vW.y * .06)), patches = vnoise(vec2(across, vW.y) * .11 + seed);
          float grain = (.74 + .18 * streak + .20 * patches) * mix(1., .93 + .14 * vnoise(vec2(across, vW.y) * 6.), fNear);
          vec3 wall = min(vCol2, 1.) * grain;
          vec3 tint = mix(vec3(.20, .30, .40), vec3(.34, .38, .40), h11(seed + 3.));
          diffuseColor.rgb = mix(wall, tint, glass);
          diffuseColor.rgb *= mix(.62, 1., smoothstep(0., 18., vW.y)); // street-level occlusion
          vec2 rnd = vec2(h21(id + seed), h21(id * 1.3 + seed + 9.)) - .5;
          fTilt = (T * rnd.x + vec3(0., 1., 0.) * rnd.y) * .022 * fNear * glass;
        }`)
      .replace("#include <roughnessmap_fragment>", `float roughnessFactor = mix(.62, mix(.13, .06, fNear), fGlass);`)
      .replace("#include <metalnessmap_fragment>", `float metalnessFactor = mix(.15, .92, fGlass);`)
      .replace("#include <normal_fragment_maps>", `normal = normalize(normal + (viewMatrix * vec4(fTilt, 0.)).xyz);`)
      .replace("#include <emissivemap_fragment>", `totalEmissiveRadiance += fEmis;`);
  };
  return reflective(m, env);
}
