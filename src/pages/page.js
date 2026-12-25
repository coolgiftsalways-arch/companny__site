import { site, whatsapp } from "../data/site.js";
import { startAnalytics, track } from "../lib/analytics.js";

startAnalytics();

/* The bar at the top stays, and darkens once the page moves under it */
const bar = document.querySelector(".page-bar"), shade = () => bar.classList.toggle("is-solid", scrollY > 24); shade(); addEventListener("scroll", shade, { passive: true });

/* Same smooth scrolling and cursor as the home page */
if (matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) import("./feel.js").catch(() => {});

/* A service page shows a picture of its 3D object straight away. On larger screens the live object
   replaces it once everything else has loaded. If that fails, the picture simply stays. */
const spot = document.querySelector("[data-object3d]");
if (spot && matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)").matches) {
  const go = () => import("./object.jsx").then((m) => m.mount(spot)).catch(() => {});
  if (document.readyState === "complete") setTimeout(go, 200); else addEventListener("load", () => setTimeout(go, 200));
}

if (document.querySelector("[data-symbol]") && matchMedia("(prefers-reduced-motion: no-preference)").matches) import("./team.js").catch(() => {});

const menu = document.querySelector(".menu");
document.addEventListener("click", (e) => { if (menu?.open && !menu.contains(e.target)) menu.open = false; });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu?.open) { menu.open = false; menu.querySelector("summary").focus(); } });

/* Enquiry form. If the server cannot take the message, the visitor gets it ready to send by WhatsApp or email. */
const form = document.getElementById("enquiry");
if (form) {
  const slug = new URLSearchParams(location.search).get("service"), pick = [...form.service.options].find((o) => o.dataset.slug === slug); if (pick) pick.selected = true;
  const status = form.querySelector("[role=status]"), button = form.querySelector("button");
  const say = (text, links = []) => { const p = document.createElement("p"); p.textContent = text; const row = document.createElement("div"); row.className = "mt-4 flex flex-wrap gap-3 empty:hidden";
    links.forEach(([label, href]) => { const a = document.createElement("a"); a.className = "btn btn-line"; a.href = href; a.textContent = label; if (href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener noreferrer"; } row.append(a); }); status.replaceChildren(p, row); };
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(form)); button.disabled = true; say("Sending your enquiry");
    try {
      const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
      const r = await fetch(form.action, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form), signal: stop.signal }).finally(() => clearTimeout(timer)), j = await r.json();
      if (r.status === 422 || r.status === 429) { say(j.message); return; }
      if (!r.ok || !j.ok) throw new Error();
      form.reset(); say(`Thank you, ${d.name}. We have your enquiry. Your reference is ${j.reference}.`); track("generate_lead", { service: d.service, enquiry_type: d.type });
    } catch {
      const text = `${d.type}\n\nName: ${d.name}\nContact: ${d.phone}\nEmail: ${d.email}\nService: ${d.service}\n\n${d.details}`;
      say("The form could not be sent just now. Your message is ready, so you can send it one of these ways instead.", [["Send on WhatsApp", whatsapp(text)], ["Send by email", `mailto:${site.email}?subject=${encodeURIComponent(`${d.type}: ${d.service}`)}&body=${encodeURIComponent(text)}`]]);
    } finally { button.disabled = false; }
  });
}
