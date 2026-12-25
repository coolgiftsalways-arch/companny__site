# NEX IT website

React, Vite, Three.js (React Three Fiber, drei, postprocessing), GSAP ScrollTrigger, Lenis and Tailwind CSS.
Every building, tree, car and sign is generated in code.

    npm install
    npm run dev        # development. Open the "Network" link on a phone on the same Wi-Fi
    npm run build      # production files in dist/

## Before launch
- Create the mailbox info@mynexit.in in Hostinger. The form cannot deliver email until it exists.
- Upload everything inside `dist/` (including the hidden `.htaccess`) to `public_html`, then send one test enquiry. The form needs PHP 8.0 or newer.
- Every enquiry is also saved in `nexit-enquiries/enquiries.csv`, one folder above `public_html`. Open it with Hostinger's File Manager. The Status column is for your own tracking.
- `src/data/site.js` holds the contact details, services, social links, Google Analytics ID and Search Console code.
- `teamPhoto` in `src/data/site.js` is the group picture. `team` can list single people for /our-team/; it is empty now, so only the group picture shows.
- `src/data/pages.js` holds the service pages, case study, questions, Privacy Policy and Terms. Have a lawyer read the last two.

## Where things are
- `src/components/Services.jsx`, `src/three/ServiceStage.jsx`  the service list and its full-screen 3D opening
- `src/three/CameraRig.jsx`  camera stops for each section, and the Watch Intro film
- `src/lib/scroll.js`        GSAP ScrollTrigger timeline linking sections to camera stops
- `src/three/Headquarters.jsx`, `City.jsx`, `Ground.jsx`, `Street.jsx`  the world
- `src/three/facade.js`      window and glass shader
- `src/three/atmosphere.js`  sun, sky and haze colours
- `src/three/quality.js`     low / medium / high budgets. Add `?quality=high` to the address to force one.
- `plugins/pages.js`         builds the service, case study, FAQ, form and legal pages, plus sitemap.xml and robots.txt
- `public/api/enquiry.php`   receives the enquiry form. It runs on the hosting, not in `npm run dev`
- `brand/`                   the logo as transparent PNG: full, symbol only and name only
- `src/pages/team.js`        movement on the Our Team page
- `src/loader/logoCells.js`  the logo as coloured blocks for the loading page
- `public/images/`           share image, page pictures and the still city shown when 3D cannot run
