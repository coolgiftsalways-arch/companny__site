import { useMemo } from "react";
import * as THREE from "three";
import { SKY_GLSL, HASH_GLSL, uTime } from "./atmosphere.js";

/* Sunset dome: the shared sky function plus moving cloud decks lit from below by the sun. */
export default function Sky() {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uTime },
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */ `
      varying vec3 vD; uniform float uTime;
      ${SKY_GLSL} ${HASH_GLSL}
      void main(){
        vec3 d = normalize(vD);
        vec3 c = skyBase(d);
        float s = max(dot(d, SUN_DIR), 0.);
        float az = pow(clamp(.5 + .5 * dot(normalize(d.xz + 1e-5), normalize(SUN_DIR.xz)), 0., 1.), 5.);
        if (d.y > .0) {
          vec2 uv = d.xz / (d.y + .16);
          uv += uTime * .0016;
          float big = fbm(uv * vec2(.85, 1.25) + 3.1);
          float streak = fbm(uv * vec2(.55, 2.9) + 11.);
          float m = smoothstep(.46, .78, big * .62 + streak * .46) * smoothstep(.015, .13, d.y) * (1. - .45 * smoothstep(.45, .95, d.y));
          float edge = smoothstep(.75, .38, big);
          vec3 dark = mix(vec3(.012, .019, .036), vec3(.060, .034, .038), az);
          vec3 lit = mix(vec3(.045, .048, .074), vec3(.78, .235, .070), az);
          c = mix(c, mix(dark, lit, edge * (1. - smoothstep(.10, .55, d.y) * .75)), m * .82);
        }
        c += vec3(1., .42, .12) * (pow(s, 10.) * .07 + pow(s, 90.) * .42) + vec3(1., .66, .34) * smoothstep(.99981, .99990, s) * 9.;
        gl_FragColor = vec4(c, 1.);
      }`,
  }), []);
  return <mesh name="sky" material={mat} frustumCulled={false} renderOrder={-10}><sphereGeometry args={[100, 48, 32]} /></mesh>;
}
