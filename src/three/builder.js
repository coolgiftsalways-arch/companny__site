import * as THREE from "three";

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* Footprints: arrays of [x, z] or [x, z, nx, nz] when the corner should shade smoothly. */
export const rect = (w, d, cx = 0, cz = 0) => [[cx-w/2,cz-d/2],[cx+w/2,cz-d/2],[cx+w/2,cz+d/2],[cx-w/2,cz+d/2]];
export const chamfer = (w, d, c, cx = 0, cz = 0) => {
  const x = w/2, z = d/2;
  return [[-x+c,-z],[x-c,-z],[x,-z+c],[x,z-c],[x-c,z],[-x+c,z],[-x,z-c],[-x,-z+c]].map(([a,b]) => [a+cx,b+cz]);
};
export const rounded = (w, d, r, cx = 0, cz = 0, seg = 6) => {
  const out = [];
  [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]].forEach(([sx,sz,q]) => {
    for (let i = 0; i <= seg; i++) {
      const a = (q + i/seg) * Math.PI/2, nx = Math.cos(a), nz = Math.sin(a);
      out.push([cx + sx*(w/2-r) + nx*r, cz + sz*(d/2-r) + nz*r, nx, nz]);
    }
  });
  return out;
};
export const ngon = (n, r, cx = 0, cz = 0, rot = 0, smooth = false) =>
  Array.from({ length: n }, (_, i) => { const a = rot + i/n*Math.PI*2, x = Math.cos(a), z = Math.sin(a);
    return smooth ? [cx+x*r, cz+z*r, x, z] : [cx+x*r, cz+z*r]; });

const area = (p) => p.reduce((s, a, i) => { const b = p[(i+1)%p.length]; return s + a[0]*b[1] - b[0]*a[1]; }, 0);

/* Accumulates whole city sectors into one buffer: one draw call per sector. */
export class Builder {
  constructor() { this.pos=[]; this.nor=[]; this.fac=[]; this.cell=[]; this.sty=[]; this.col=[]; this.idx=[]; this.n=0; }
  vert(x,y,z,nx,ny,nz,u,v,s) {
    this.pos.push(x,y,z); this.nor.push(nx,ny,nz); this.fac.push(u,v);
    this.cell.push(s.w,s.h); this.sty.push(s.seed,s.lit,s.mull,s.span); this.col.push(...s.color);
    return this.n++;
  }
  style(o = {}) {
    return { w: 3, h: 3.8, seed: 0, lit: .4, mull: .05, span: .2, color: [.05,.055,.065], roof: [.035,.037,.042], ...o };
  }
  /* A footprint extruded from y0 to y1, optionally tapered and twisted. */
  prism(poly, y0, y1, opts, { taper = 1, twist = 0, steps = 1, roof = true, solid = false } = {}) {
    const s = this.style(opts);
    if (solid) s.mull = 2;
    let P = area(poly) > 0 ? poly : [...poly].reverse();
    const c = P.reduce((a, p) => [a[0]+p[0]/P.length, a[1]+p[1]/P.length], [0,0]);
    const smooth = P[0].length > 2, rows = Math.max(1, Math.round((y1-y0)/s.h));
    const at = (p, k) => { const sc = 1+(taper-1)*k, a = twist*k, co = Math.cos(a)*sc, si = Math.sin(a)*sc;
      const x = p[0]-c[0], z = p[1]-c[1]; return [c[0]+x*co-z*si, c[1]+x*si+z*co]; };
    const lens = P.map((p,i) => { const q = P[(i+1)%P.length]; return Math.hypot(q[0]-p[0], q[1]-p[1]); });
    const total = lens.reduce((a,b)=>a+b,0), scale = smooth ? Math.max(1,Math.round(total/s.w))/total : 0;
    for (let k = 0; k < steps; k++) {
      const a = k/steps, b = (k+1)/steps, ya = y0+(y1-y0)*a, yb = y0+(y1-y0)*b;
      let run = 0;
      P.forEach((p, i) => {
        const q = P[(i+1)%P.length]; if (lens[i] < 1e-4) return;
        const p0 = at(p,a), q0 = at(q,a), p1 = at(p,b), q1 = at(q,b);
        const dx = q0[0]-p0[0], dz = q0[1]-p0[1], l = Math.hypot(dx,dz) || 1;
        const n = [dz/l, 0, -dx/l];
        const nA = smooth ? [p[2],0,p[3]] : n, nB = smooth ? [q[2],0,q[3]] : n;
        const u0 = smooth ? run*scale : i*37, u1 = smooth ? (run+lens[i])*scale : i*37 + Math.max(1,Math.round(lens[i]/s.w));
        run += lens[i];
        const A = this.vert(p0[0],ya,p0[1],...nA,u0,rows*a,s), B = this.vert(q0[0],ya,q0[1],...nB,u1,rows*a,s);
        const C = this.vert(q1[0],yb,q1[1],...nB,u1,rows*b,s), D = this.vert(p1[0],yb,p1[1],...nA,u0,rows*b,s);
        this.idx.push(A,D,B, B,D,C);
      });
    }
    if (roof) this.cap(P.map((p) => at(p,1)), y1, { ...s, mull: 2, color: solid ? s.color : s.roof });
    return this;
  }
  cap(P, y, s) {
    const ids = P.map((p) => this.vert(p[0],y,p[1],0,1,0,0,0,s));
    for (let i = 1; i < ids.length-1; i++) this.idx.push(ids[0],ids[i+1],ids[i]);
  }
  box(w, h, d, x, y, z, color) { return this.prism(rect(w,d,x,z), y, y+h, { color }, { solid: true }); }
  build() {
    const g = new THREE.BufferGeometry(), f = (a,n) => new THREE.Float32BufferAttribute(a,n);
    g.setAttribute("position", f(this.pos,3)); g.setAttribute("normal", f(this.nor,3));
    g.setAttribute("aFac", f(this.fac,2)); g.setAttribute("aCell", f(this.cell,2));
    g.setAttribute("aSty", f(this.sty,4)); g.setAttribute("aCol", f(this.col,3));
    g.setIndex(this.idx); g.computeBoundingSphere();
    return g;
  }
}
