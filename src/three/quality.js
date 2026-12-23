/* Picks a rendering budget once at start-up. ?quality=low|medium|high overrides it. */
const PRESETS = {
  low:    { name: "low",    dpr: 1,    shadow: 1024, reflect: 0,    msaa: 0, cars: 90,  trees: 0.5, blocks: 12, env: 128 },
  medium: { name: "medium", dpr: 1.25, shadow: 2048, reflect: 0.4,  msaa: 4, cars: 200, trees: 1,   blocks: 12, env: 256 },
  high:   { name: "high",   dpr: 1.75, shadow: 4096, reflect: 0.5,  msaa: 4, cars: 280, trees: 1,   blocks: 13, env: 256 },
};
function detect() {
  const forced = new URLSearchParams(location.search).get("quality");
  if (PRESETS[forced]) return forced;
  const touch = matchMedia("(pointer: coarse)").matches;
  if (touch || innerWidth < 768 || (navigator.hardwareConcurrency || 4) <= 4) return "low";
  let gpu = "";
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    gpu = gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch { return "low"; }
  if (/swiftshader|llvmpipe|basic render/i.test(gpu)) return "low";
  if (/nvidia|geforce|rtx|radeon (rx|pro)|apple m\d|arc/i.test(gpu)) return "high";
  return "medium";
}
export const quality = PRESETS[detect()];
