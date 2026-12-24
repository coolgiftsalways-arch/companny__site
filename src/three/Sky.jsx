import { useMemo } from "react";
import * as THREE from "three";
import { SKY_GLSL, HASH_GLSL, uTime, uMood } from "./atmosphere.js";

/* Sky dome: the shared sky function, moving cloud decks, and a sun and moon that rise and set. */
export default function Sky() {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uTime, uMood },
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */ `
      varying vec3 vD; uniform float uTime; uniform vec3 uMood;
      ${SKY_GLSL} ${HASH_GLSL}
      void main(){
        vec3 d = normalize(vD);
        float night = max(uMood.x, 0.), day = smoothstep(0., 1., -uMood.x);
        vec3 c = skyBase(d, uMood);
        // As night falls the sun sinks behind the city, then the moon climbs. At dawn it runs backwards.
        float set = clamp(night / .8, 0., 1.), rise = clamp((night - .2) / .8, 0., 1.);
        float s = max(dot(d, normalize(SUN_DIR + vec3(0., .15 * day - .16 * set, 0.))), 0.);
        float az = pow(clamp(.5 + .5 * dot(normalize(d.xz + 1e-5), normalize(SUN_DIR.xz)), 0., 1.), 5.);
        if (d.y > .0) {
          vec2 uv = d.xz / (d.y + .16);
          uv += uTime * .0016;
          float big = fbm(uv * vec2(.85, 1.25) + 3.1);
          float streak = fbm(uv * vec2(.55, 2.9) + 11.);
          float m = smoothstep(.46, .78, big * .62 + streak * .46) * smoothstep(.015, .13, d.y) * (1. - .45 * smoothstep(.45, .95, d.y));
          float edge = smoothstep(.75, .38, big);
          vec3 dark = mix(vec3(.012, .019, .036), vec3(.060, .034, .038), az);
          float grey = max(uMood.y, uMood.z), calm = 1. - max(night, grey);
          vec3 lit = mix(vec3(.045, .048, .074), vec3(.78, .235, .070), az);
          vec3 dim = mix(vec3(1.), vec3(.20, .26, .40), night) + grey * .5;
          dark *= dim; lit = mix(vec3(.030, .036, .052), lit, calm) * mix(1., .8, night);
          dark = mix(dark, vec3(.36, .44, .56), day); lit = mix(lit, vec3(.74, .77, .80), day);   // white daytime clouds
          m *= 1. - .65 * day;
          m *= 1. - .35 * night * (1. - grey);
          c = mix(c, mix(dark, lit, edge * (1. - smoothstep(.10, .55, d.y) * .75)), m * .82);
        }
        float clear = 1. - max(uMood.y, uMood.z);
        if (night > .01 && d.y > .02) {                    // stars and a moon on clear nights
          vec3 q = d * 210.; vec3 cell = floor(q); float r = h21(cell.xy + cell.z * 17.3);
          float star = step(.9915, r) * smoothstep(.42, .05, length(fract(q) - .5)) * (.5 + .5 * sin(uTime * (1. + r * 3.) + r * 900.) * .6);
          c += vec3(.75, .85, 1.) * star * .55 * smoothstep(.05, .35, d.y) * night * clear;
          vec3 md = normalize(vec3(.02, mix(-.01, .285, rise), -.96)); float mo = max(dot(d, md), 0.);
          float disc = smoothstep(.99982, .99987, mo);
          vec3 low = mix(vec3(1.25, .72, .42), vec3(1.), smoothstep(.05, .22, md.y));   // warm while near the horizon
          c += smoothstep(.2, .4, night) * smoothstep(-.004, .008, d.y) * clear * low * (disc * vec3(1.15, 1.2, 1.3) * (.75 + .35 * vnoise(d.xy * 260.)) + vec3(.30, .40, .60) * (pow(mo, 900.) * .30 + pow(mo, 60.) * .06));
        }
        float glow = clear * (1. - .85 * set), face = clear * (1. - smoothstep(.70, .85, night)) * smoothstep(-.004, .008, d.y);
        vec3 sunCol = mix(mix(vec3(1., .42, .12), vec3(1., .24, .07), set), vec3(1., .92, .66), day);
        c += glow * sunCol * (pow(s, 10.) * .07 * (1. - .8 * day) + pow(s, 90.) * .42) + face * mix(mix(vec3(1., .66, .34), vec3(1., .30, .10), set), vec3(1., .90, .66), day) * smoothstep(.99981, .99990, s) * 9.;
        gl_FragColor = vec4(c, 1.);
      }`,
  }), []);
  return <mesh name="sky" material={mat} frustumCulled={false} renderOrder={-10}><sphereGeometry args={[100, 48, 32]} /></mesh>;
}
