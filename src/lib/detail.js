/* What the services 3D layer is showing. GSAP animates these numbers, ServiceStage.jsx draws them.
   x, y are screen pixels, size is pixels per unit, everything else runs 0 to 1. */
export const view = {
  i: -1, x: 0, y: 0, size: 90, spin: 0, spinV: 0,
  solid: 0,      // the finished object
  cubes: 0,      // size of the small cubes
  form: 0,       // 0 scattered across the screen, 1 gathered into the object
  morph: 0,      // travels from one object's shape to the next
  shape: () => {}, wake: () => {},      // filled in by ServiceStage once it is ready
};

/* The angle each object looks best from. */
export const POSE = { web: -.3, apps: .3, ai: 0, marketing: .25, branding: -.25, consulting: .3, support: -.35 };
