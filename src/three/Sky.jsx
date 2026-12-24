import { useMemo } from "react";
import * as THREE from "three";
import { SKY_GLSL, uTime } from "./atmosphere.js";

/* Seamless fractal noise, worked out once. Reading it is far cheaper than computing clouds per pixel. */
function cloudNoise(size = 512) {
  const out = new Float32Array(size * size); let amp = .5;
  for (let oct = 0, cells = 4; oct < 7; oct++, cells *= 2, amp *= .5) {
    let s = 9301 + oct * 7919; const grid = Float32Array.from({ length: cells * cells }, () => { s = (s * 16807) % 2147483647; return s / 2147483647; });
    for (let y = 0; y < size; y++) { const v = y / size * cells, iy = Math.floor(v), fy = v - iy, wy = fy * fy * (3 - 2 * fy), r0 = iy * cells, r1 = ((iy + 1) % cells) * cells;
      for (let x = 0; x < size; x++) { const u = x / size * cells, ix = Math.floor(u), fx = u - ix, wx = fx * fx * (3 - 2 * fx), jx = (ix + 1) % cells;
        const a = grid[r0 + ix] + (grid[r0 + jx] - grid[r0 + ix]) * wx, b = grid[r1 + ix] + (grid[r1 + jx] - grid[r1 + ix]) * wx; out[y * size + x] += (a + (b - a) * wy) * amp; } }
  }
  const t = new THREE.DataTexture(Uint16Array.from(out, (n) => THREE.DataUtils.toHalfFloat(n)), size, size, THREE.RedFormat, THREE.HalfFloatType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

/* Daytime sky dome: the shared sky function, the sun, drifting cumulus and a little high cirrus. */
export default function Sky() {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uTime, uNoise: { value: cloudNoise() } },
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */ `
      varying vec3 vD; uniform float uTime; uniform sampler2D uNoise;
      ${SKY_GLSL}
      float tn(vec2 p){ return texture2D(uNoise, p).r; }
      float puffs(vec2 p){ float big = tn(p * .155 + .17), small = tn(p.yx * .65 + .33), wisp = tn(p * 2.25 + .71); return big * .66 + small * .30 + wisp * .12; }
      void main(){
        vec3 d = normalize(vD), c = skyBase(d);
        if (d.y > .0) {
          vec2 uv = d.xz / (d.y + .12) + uTime * vec2(.0035, .0012);
          float cirrus = smoothstep(.50, .86, tn(uv * vec2(.125, .6) + .25)) * smoothstep(.05, .30, d.y);
          c = mix(c, vec3(.80, .86, .93), cirrus * .30);
          float n = puffs(uv), body = smoothstep(.565, .635, n) * smoothstep(.02, .10, d.y);
          if (body > .001) {
            float lit = clamp((n - puffs(uv + normalize(SUN_DIR.xz) * .16)) * 5. + .62, 0., 1.);     // brighter on the side facing the sun
            vec3 cloud = mix(vec3(.50, .59, .72), vec3(1.25, 1.24, 1.21), lit) * mix(1., .86, smoothstep(.70, .92, n));
            c = mix(c, mix(cloud, skyBase(d), .38 * (1. - smoothstep(.03, .30, d.y))), body * .94);
          }
        }
        float s = max(dot(d, SUN_DIR), 0.);
        c += vec3(1., .93, .78) * (pow(s, 260.) * .7 + smoothstep(.99985, .99993, s) * 12.);
        gl_FragColor = vec4(c, 1.);
      }`,
  }), []);
  return <mesh name="sky" material={mat} frustumCulled={false} renderOrder={10}><sphereGeometry args={[100, 48, 32]} /></mesh>;
}
