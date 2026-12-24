import { useMemo } from "react";
import { Builder, rng, rect, chamfer, rounded, ngon } from "./builder.js";
import { createFacade } from "./facade.js";
import { quality } from "./quality.js";

const WALLS = [[.055,.06,.07],[.085,.09,.10],[.17,.145,.12],[.20,.20,.205],[.11,.085,.065],[.13,.135,.15]];
const BEACON = [9, 1.35, 1.2];

/* Rooftop plant, parapets and masts: the small stuff that sells the scale. */
function roofKit(b, r, w, d, x, z, y, tall) {
  const c = [.045,.047,.052];
  b.box(w*.45, 3.2, d*.38, x+(r()-.5)*w*.25, y, z+(r()-.5)*d*.25, c);
  for (let i = 0, n = 2+r()*4; i < n; i++) b.box(1.4+r()*2.2, 1.1+r()*1.6, 1.4+r()*2.2, x+(r()-.5)*w*.75, y, z+(r()-.5)*d*.75, [.09,.09,.095]);
  if (tall && r() > .45) {
    const h = 12+r()*22; b.box(.55, h, .55, x, y+3, z, [.05,.05,.055]); b.box(.9, .9, .9, x, y+3+h, z, BEACON);
  }
}
function parapet(b, w, d, x, z, y, color, h = 1.3) {
  const t = .5;
  b.box(w, h, t, x, y, z-d/2+t/2, color); b.box(w, h, t, x, y, z+d/2-t/2, color);
  b.box(t, h, d, x-w/2+t/2, y, z, color); b.box(t, h, d, x+w/2-t/2, y, z, color);
}

function tower(b, r, x, z, w, d, h) {
  const color = WALLS[Math.floor(r()*WALLS.length)];
  const base = { seed: Math.floor(r()*900)+1, color, lit: .16+r()*.34 };
  const glass = { ...base, w: 1.8+r()*1.4, h: 3.8, mull: .05+r()*.05, span: .14+r()*.12 };
  const ribbon = { ...base, w: 4.5, h: 3.7, mull: .02, span: .42+r()*.12, color: WALLS[2+Math.floor(r()*4)] };
  const punched = { ...base, w: 2.9, h: 3.5, mull: .42+r()*.12, span: .40, color: WALLS[2+Math.floor(r()*3)] };
  const piers = { ...base, w: 2.2, h: 3.9, mull: .34, span: .12 };
  const pick = [glass, glass, ribbon, punched, piers][Math.floor(r()*5)];

  if (h < 38) {                                             // mid-rise block, sometimes with a courtyard wing
    const st = r() > .5 ? ribbon : punched;
    b.prism(rect(w,d,x,z), 0, h, st); parapet(b,w,d,x,z,h,st.color);
    if (r() > .5) { const h2 = h+7+r()*9; b.prism(rect(w*.5,d*.6,x-w*.18,z), h, h2, st); roofKit(b,r,w*.5,d*.6,x-w*.18,z,h2); }
    else roofKit(b,r,w,d,x,z,h);
    return;
  }
  const podium = 9+r()*9;
  b.prism(rect(w,d,x,z), 0, podium, { ...glass, lit: .7, w: 3.4, h: 4.5 }); parapet(b,w,d,x,z,podium,color,1);
  const kind = Math.floor(r()*7), tw = w*.72, td = d*.72;
  if (kind === 0) {                                         // stepped deco tower
    const a = h*.52, c = h*.8;
    b.prism(rect(tw,td,x,z), podium, a, piers); b.prism(rect(tw*.78,td*.78,x,z), a, c, piers);
    b.prism(rect(tw*.52,td*.52,x,z), c, h, piers); b.prism(rect(tw*.3,td*.3,x,z), h, h+9, { color }, { solid: true, taper: .25 });
    b.box(.5, 16, .5, x, h+8, z, color); b.box(.9,.9,.9,x,h+24,z,BEACON);
  } else if (kind === 1) {                                  // round glass tower
    b.prism(ngon(28, Math.min(tw,td)*.56, x, z, 0, true), podium, h, glass); roofKit(b,r,tw*.6,td*.6,x,z,h,true);
  } else if (kind === 2 && h > 90) {                        // twisting tower
    b.prism(rounded(tw,td,5,x,z,3), podium, h, glass, { twist: .75, taper: .86, steps: 18 });
  } else if (kind === 3) {                                  // chamfered, with a lit crown line
    b.prism(chamfer(tw,td,tw*.16,x,z), podium, h, pick);
    b.prism(chamfer(tw+.6,td+.6,tw*.16,x,z), h-.9, h-.2, { color: [1.9,1.55,1.28] }, { solid: true, roof: false });
    roofKit(b,r,tw*.8,td*.8,x,z,h,true);
  } else if (kind === 4) {                                  // slipped twin slabs
    b.prism(rect(tw*.48,td,x-tw*.26,z-td*.06), podium, h, glass); b.prism(rect(tw*.48,td,x+tw*.26,z+td*.06), podium, h*.84, glass);
    b.prism(rect(tw*.1,td*.7,x,z), podium, h*.82, { color }, { solid: true }); roofKit(b,r,tw*.4,td*.7,x-tw*.26,z-td*.06,h,true);
  } else if (kind === 5) {                                  // tapering tower
    b.prism(rect(tw,td,x,z), podium, h, pick, { taper: .66, steps: 1 }); roofKit(b,r,tw*.5,td*.5,x,z,h,true);
  } else {
    b.prism(rounded(tw,td,4,x,z,4), podium, h, pick); roofKit(b,r,tw*.8,td*.8,x,z,h,true);
  }
}

const axis = (n) => { const a = [{ c: 0, s: 160 }]; for (let i = 0; i < n; i++) a.push({ c: 140+100*i, s: 80 }, { c: -140-100*i, s: 80 }); return a; };

function distSeg(px, pz, ax, az, bx, bz) {
  const dx = bx-ax, dz = bz-az, t = Math.min(1, Math.max(0, ((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(px-ax-dx*t, pz-az-dz*t);
}

export function buildCity() {
  const r = rng(2035), near = new Builder(), far = [0,1,2,3].map(() => new Builder());
  for (const bx of axis(quality.blocks)) for (const bz of axis(quality.blocks)) {
    if (!bx.c && !bz.c) continue;
    const R = Math.hypot(bx.c, bz.c); if (R > 100*quality.blocks+60) continue;
    const lots = [];
    const cols = bx.s > 100 ? 3 : r() > .62 ? 1 : 2, rows = bz.s > 100 ? 3 : r() > .62 ? 1 : 2;
    const iw = bx.s-12, id = bz.s-12;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++)
      lots.push([bx.c+(i+.5)/cols*iw-iw/2, bz.c+(j+.5)/rows*id-id/2, iw/cols-5, id/rows-5]);
    const cluster = .5+.5*Math.sin(bx.c*.006+1.4)*Math.cos(bz.c*.0052-.6);
    for (const [x,z,w,d] of lots) {
      let h = 26+Math.pow(r(),1.7)*85+cluster*58;
      if (z < -100) h *= 1.12;
      if (R < 330) h = Math.min(h, 104);                    // neighbours never compete with the headquarters
      if (R > 620) h *= 1.28;
      // Keep the camera's approach to the headquarters open.
      if (z > 60 && distSeg(x,z,-300,640,0,20) < 118) h = 9+r()*10;
      if (z > 60 && Math.abs(x) < 95 && z < 420) h = Math.min(h, 24+r()*22);
      if (x < -60 && x > -260 && z > -20 && z < 260) h = Math.min(h, 20+r()*22);
      // The block facing the entrance is a park. It is still generated, then discarded, so the rest of the skyline never shifts.
      const b = !bx.c && bz.c === 140 ? new Builder() : R < 520 ? near : far[(x > 0 ? 1 : 0) + (z > 0 ? 2 : 0)];
      tower(b, r, x, z, Math.min(w, 58), Math.min(d, 58), h);
    }
  }
  return { near: near.build(), far: far.map((b) => b.build()) };
}

export default function City() {
  const { near, far, mat } = useMemo(() => ({ ...buildCity(), mat: createFacade() }), []);
  return (
    <group name="city">
      <mesh geometry={near} material={mat} castShadow receiveShadow />
      {far.map((g, i) => <mesh key={i} geometry={g} material={mat} />)}
    </group>
  );
}
