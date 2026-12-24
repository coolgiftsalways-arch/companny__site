import * as THREE from "three";

/* One sky function shared by the dome, the fog and the reflections, so distant towers
   dissolve into exactly the colour of the sky behind them. */
export const SUN = new THREE.Vector3(-0.34, 0.64, 0.69).normalize();
const v = (n) => n.toFixed(5);

export const SKY_GLSL = /* glsl */ `
  const vec3 SUN_DIR = vec3(${v(SUN.x)}, ${v(SUN.y)}, ${v(SUN.z)});
  // Clear daytime sky: pale at the horizon, deep blue overhead, slightly warmer towards the sun.
  vec3 skyBase(vec3 d) {
    float h = max(d.y, 0.0), toSun = max(dot(d, SUN_DIR), 0.0);
    vec3 c = mix(vec3(0.440, 0.610, 0.800), vec3(0.150, 0.360, 0.760), smoothstep(0.0, 0.20, h));
    c = mix(c, vec3(0.032, 0.150, 0.520), smoothstep(0.12, 0.75, h));
    return c + vec3(0.20, 0.17, 0.11) * pow(toSun, 6.0);
  }
`;

const FOG_FRAG = /* glsl */ `
#ifdef USE_FOG
  {
    vec3 fv = vFogWorld - cameraPosition;
    float fd = length(fv);
    vec3 fdir = fv / max(fd, 1e-3);
    // Analytic height fog: thick at street level, thin at the crowns.
    float k = 0.0062;
    float dy = fdir.y;
    float integral = abs(dy) > 1e-3 ? (1.0 - exp(-k * dy * fd)) / (k * dy) : fd;
    float amount = 1.0 - exp(-fogDensity * exp(-k * max(cameraPosition.y, 0.0)) * integral);
    vec3 fogTint = skyBase(normalize(vec3(fdir.x, max(fdir.y, 0.0) * 0.6 + 0.03, fdir.z))) * 0.92;
    gl_FragColor.rgb = mix(gl_FragColor.rgb, fogTint, clamp(amount, 0.0, 1.0));
  }
#endif`;

THREE.ShaderChunk.fog_pars_vertex = `#ifdef USE_FOG\n varying vec3 vFogWorld;\n#endif`;
THREE.ShaderChunk.fog_vertex = `#ifdef USE_FOG\n vFogWorld = (inverse(viewMatrix) * mvPosition).xyz;\n#endif`;
THREE.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG\n varying vec3 vFogWorld;\n uniform vec3 fogColor;\n uniform float fogDensity;\n ${SKY_GLSL}\n#endif`;
THREE.ShaderChunk.fog_fragment = FOG_FRAG;

export const HASH_GLSL = /* glsl */ `
  float h11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
  float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<5;i++){ s += a*vnoise(p); p = mat2(1.6,1.2,-1.2,1.6)*p; a *= .5; } return s; }
`;

/* Shared clock for every animated material. */
export const uTime = { value: 0 };

/* Materials that want the captured city as their reflection, each at its own strength. */
const envMats = new Map();
let envTex = null;
export function reflective(mat, intensity) { envMats.set(mat, intensity); mat.envMapIntensity = intensity; mat.envMap = envTex; return mat; }
export function applyEnvironment(tex) {
  envTex = tex;
  envMats.forEach((i, m) => { m.envMap = tex; m.envMapIntensity = i; });
}
