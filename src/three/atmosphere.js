import * as THREE from "three";

/* One sky function shared by the dome, the fog and the reflections, so distant towers
   dissolve into exactly the colour of the sky behind them. */
export const SUN = new THREE.Vector3(0.66, 0.128, -0.75).normalize();
const v = (n) => n.toFixed(5);

export const SKY_GLSL = /* glsl */ `
  const vec3 SUN_DIR = vec3(${v(SUN.x)}, ${v(SUN.y)}, ${v(SUN.z)});
  // mood = (night, rain, snow); night below zero means full daylight
  vec3 skyBase(vec3 d, vec3 mood) {
    float h = max(d.y, 0.0);
    float az = clamp(0.5 + 0.5 * dot(normalize(d.xz + 1e-5), normalize(SUN_DIR.xz)), 0.0, 1.0);
    vec3 warm = mix(vec3(0.050, 0.060, 0.098), vec3(0.80, 0.235, 0.050), pow(az, 8.0));
    vec3 band = mix(vec3(0.026, 0.040, 0.078), vec3(0.200, 0.092, 0.088), pow(az, 7.0));
    vec3 zenith = vec3(0.0045, 0.0105, 0.026);
    vec3 c = mix(warm, band, smoothstep(0.0, 0.17, h));
    c = mix(c, vec3(0.012, 0.026, 0.058), smoothstep(0.09, 0.40, h));
    c = mix(c, zenith, smoothstep(0.30, 0.85, h));
    vec3 night = mix(vec3(0.040, 0.036, 0.052) + vec3(0.030, 0.014, 0.004) * pow(az, 3.0), vec3(0.0035, 0.0070, 0.0190), smoothstep(0.0, 0.42, h));
    c = mix(c, night, max(mood.x, 0.0));
    vec3 blue = mix(vec3(0.170, 0.390, 0.760), vec3(0.030, 0.190, 0.680), smoothstep(0.0, 0.16, h));
    blue = mix(blue, vec3(0.024, 0.105, 0.400), smoothstep(0.18, 0.80, h)) + vec3(0.03, 0.03, 0.02) * pow(az, 6.0) * (1.0 - smoothstep(0.0, 0.35, h));
    c = mix(c, blue * 1.25, smoothstep(0.0, 1.0, -mood.x));
    c = mix(c, mix(vec3(0.047, 0.053, 0.064), vec3(0.011, 0.015, 0.022), smoothstep(0.0, 0.5, h)), mood.y);
    return mix(c, mix(vec3(0.098, 0.115, 0.150), vec3(0.034, 0.046, 0.072), smoothstep(0.0, 0.55, h)), mood.z);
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
    vec3 fogTint = skyBase(vec3(fdir.x, max(fdir.y, 0.0) * 0.6 + 0.05, fdir.z), fogColor) * mix(0.34, 0.80, max(max(fogColor.y, fogColor.z), -fogColor.x)) + vec3(0.0065, 0.0125, 0.0260) * (1.0 - 0.55 * max(fogColor.x, 0.0));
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
/* (night, rain, snow), each 0 to 1; night goes down to -1 for full daylight. Fogged materials read the same values from fogColor. */
export const uMood = { value: new THREE.Vector3() };

/* Materials that want the captured city as their reflection, each at its own strength. */
const envMats = new Map();
let envTex = null;
export function reflective(mat, intensity) { envMats.set(mat, intensity); mat.envMapIntensity = intensity; mat.envMap = envTex; return mat; }
/* Captured reflection maps for sunset, night and noon. They swap while reflections are faded low. */
const envs = { sunset: null, night: null, noon: null };
let shown = null, level = -1;
export function setEnvironments(maps) { Object.assign(envs, maps); shown = null; }
export const hasEnvironment = (name) => !!envs[name];
export function blendEnvironment(scene, night) {
  if (!envs.sunset) return;
  const tex = (night > .5 ? envs.night : night < -.5 ? envs.noon : envs.sunset) || envs.sunset, k = .3 + .7 * Math.abs(Math.abs(night) - .5) * 2;
  if (tex !== shown) { shown = tex; applyEnvironment(tex); scene.environment = tex; level = -1; }
  if (Math.abs(k - level) > .002) { level = k; envMats.forEach((i, m) => { m.envMapIntensity = i * k; }); scene.environmentIntensity = .6 * k; }
}
/* Lets snow settle on upward faces, outdoors only. */
export function snowy(mat) {
  mat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", `
    { float up = smoothstep(.55, .9, dot(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz));
      float indoors = step(abs(vFogWorld.x), 47.) * step(-36., vFogWorld.z) * step(vFogWorld.z, 45.) * step(vFogWorld.y, 14.);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.50, .56, .66), up * fogColor.z * .85 * (1. - indoors)); }`); };
  return mat;
}
export function applyEnvironment(tex) {
  envTex = tex;
  envMats.forEach((i, m) => { m.envMap = tex; m.envMapIntensity = i; });
}
