# NEX IT website

React, Vite, Three.js (React Three Fiber, drei, postprocessing), GSAP ScrollTrigger, Lenis and Tailwind CSS.
Every building, tree, car and sign is generated in code. There are no image or model downloads.

    npm install
    npm run dev        # development. Open the "Network" link on a phone on the same Wi-Fi
    npm run build      # production files in dist/

## Before launch
- `src/data/site.js` holds all copy: services, project, engagement models, phone numbers and address.
- WhatsApp buttons open a chat with the `whatsapp` number in `site.js`. Check that number is on WhatsApp.

## Where things are
- `src/components/Services.jsx`, `src/three/ServiceStage.jsx`  the service list and its full-screen 3D opening
- `src/three/CameraRig.jsx`  camera stops for each section, and the Watch Intro film
- `src/lib/scroll.js`        GSAP ScrollTrigger timeline linking sections to camera stops
- `src/three/Headquarters.jsx`, `City.jsx`, `Ground.jsx`, `Street.jsx`  the world
- `src/three/facade.js`      window and glass shader
- `src/three/atmosphere.js`  sun, sky and haze colours
- `src/three/quality.js`     low / medium / high budgets. Add `?quality=high` to the address to force one.
