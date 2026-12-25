import { site } from "../data/site.js";

/* Google Analytics, only when an ID is set in site.js and only after the visitor agrees. */
const KEY = "nexit-analytics", id = site.googleAnalytics;
function load() {
  const s = document.createElement("script"); s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`; document.head.append(s);
  window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); }; window.gtag("js", new Date()); window.gtag("config", id);
}
export const track = (name, data) => window.gtag?.("event", name, data);
export function startAnalytics() {
  if (!id) return;
  let choice; try { choice = localStorage.getItem(KEY); } catch { /* storage blocked: ask each time */ }
  if (choice === "yes") return load(); if (choice === "no") return;
  const box = document.createElement("div"); box.className = "consent panel"; box.setAttribute("role", "region"); box.setAttribute("aria-label", "Analytics choice");
  box.innerHTML = `<p>May we use Google Analytics to see which pages are useful? <a href="/privacy-policy/">Privacy Policy</a></p><div><button class="btn btn-line" data-v="no">No thanks</button><button class="btn btn-line" data-v="yes">Allow</button></div>`;
  box.addEventListener("click", (e) => { const v = e.target.dataset.v; if (!v) return; try { localStorage.setItem(KEY, v); } catch { /* fine */ } box.remove(); if (v === "yes") load(); });
  document.body.append(box);
}
/* Counts the clicks that matter: WhatsApp, phone and email. */
document.addEventListener("click", (e) => { const h = e.target.closest?.("a[href]")?.href || ""; if (h.includes("wa.me/")) track("whatsapp_click"); else if (h.startsWith("tel:")) track("phone_click"); else if (h.startsWith("mailto:")) track("email_click"); });
