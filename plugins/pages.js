/* Turns the copy in src/data into real HTML pages that search engines can read without running
   any code. In development the pages are served on the fly; a build writes them into dist/. */
import fs from "node:fs";
import path from "node:path";
import { site, whatsapp } from "../src/data/site.js";
import { servicePages, caseStudy, faqs, legal } from "../src/data/pages.js";
import { WA } from "../src/lib/whatsappIcon.js";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const tel = (n) => `tel:+${n.replace(/\D/g, "")}`, full = (p) => site.url + p;
const json = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
const arrow = `<svg class="go w-[1em]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M13.5 4.5 21 12l-7.5 7.5M21 12H3"/></svg>`;
const mark = (c) => `<span class="flex items-center gap-2.5 ${c}"><img src="/images/logo-mark-small.webp" width="132" height="129" alt="" class="h-full w-auto"><img src="/images/logo-word-small.webp" width="360" height="93" alt="" class="h-[52%] w-auto"></span>`;

export const company = {
  "@context": "https://schema.org", "@type": "ProfessionalService", "@id": full("/#company"), name: site.name, url: full("/"), logo: full("/images/icon-512.png"), slogan: site.hero.tagline, description: site.about.text,
  foundingDate: "2025-05-19", email: site.email, telephone: site.phones[0], image: full("/images/nex-it-share.jpg"), areaServed: ["IN", "Worldwide"],
  address: { "@type": "PostalAddress", streetAddress: "1001, Royal Heritage Commercial Spaces, Juhu Circle, DN Nagar, Andheri West", addressLocality: "Mumbai", addressRegion: "Maharashtra", addressCountry: "IN" },
  contactPoint: site.phones.map((p) => ({ "@type": "ContactPoint", telephone: p, contactType: "sales" })), ...(site.social.length && { sameAs: site.social.map((s) => s.url) }),
};
const crumbs = (list) => json({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: list.map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: full(p) })) });

export function head({ path: p, title, description, extra = "", image = "/images/nex-it-share.jpg" }) {
  return `<title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    ${p === "/404.html" ? "" : `<link rel="canonical" href="${full(p)}" />`}
    <meta property="og:type" content="website" /><meta property="og:site_name" content="${site.name}" /><meta property="og:locale" content="en_IN" />
    <meta property="og:title" content="${esc(title)}" /><meta property="og:description" content="${esc(description)}" /><meta property="og:url" content="${full(p)}" />
    <meta property="og:image" content="${full(image)}" /><meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" /><meta property="og:image:alt" content="Nex IT logo" />
    <meta name="twitter:card" content="summary_large_image" />
    ${site.googleVerification ? `<meta name="google-site-verification" content="${esc(site.googleVerification)}" />` : ""}${extra}`;
}

const nav = site.nav.map((n) => [n.label, n.href[0] === "#" ? `/${n.href}` : n.href]);
const section = (p) => p.startsWith("/services/") ? "/#services" : p.startsWith("/work/") ? "/#work" : p === "/our-team/" ? "/#team" : p;   // which menu item a page belongs to
const header = (now) => `<header class="page-bar fixed inset-x-0 top-0 z-40"><div class="gutter flex h-20 items-center justify-between gap-6">
  <a href="/" class="py-3" aria-label="Nex IT home">${mark("h-12")}</a>
  <nav aria-label="Main" class="hidden gap-10 text-[.97rem] lg:flex">${nav.map(([t, h]) => `<a class="navlink" href="${h}"${h === now ? ' aria-current="true"' : ""}>${t}</a>`).join("")}</nav>
  <a href="/free-consultation/" class="btn btn-primary !hidden !min-h-11 !px-5 text-[.95rem] lg:!inline-flex">Start a Project</a>
  <details class="menu lg:hidden"><summary class="grid min-h-11 cursor-pointer list-none place-items-center px-2 font-semibold [&::-webkit-details-marker]:hidden">Menu</summary><nav aria-label="Mobile" class="absolute inset-x-4 top-20 z-20 grid border border-white/15 bg-charcoal p-5">${[...nav, ["Free consultation", "/free-consultation/"]].map(([t, h]) => `<a class="wide border-b border-white/10 py-3.5 text-lg last:border-0" href="${h}">${t}</a>`).join("")}</nav></details>
</div></header>`;
const footer = () => `<footer class="text-[.97rem] text-[#c9d1dc]"><div class="gutter grid gap-10 border-t border-white/10 py-14 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.6fr_1fr]">
  <div><a href="/" class="inline-block py-2" aria-label="Nex IT home">${mark("h-14")}</a><p class="mt-3 max-w-[20rem]">${esc(site.address)}</p><p class="mt-4">${site.phones.map((n) => `<a class="foot" href="${tel(n)}">${n}</a>`).join("<br>")}<br><a class="foot" href="mailto:${site.email}">${site.email}</a></p></div>
  <nav aria-label="Services"><h2 class="font-semibold text-white">Services</h2><ul class="mt-3 grid gap-x-8 lg:grid-cols-2">${site.services.map((s) => `<li><a class="foot" href="/services/${s.slug}/">${esc(s.title)}</a></li>`).join("")}</ul></nav>
  <nav aria-label="Company"><h2 class="font-semibold text-white">Company</h2><ul class="mt-3">${site.links.map((l) => `<li><a class="foot" href="${l.href}">${esc(l.label)}</a></li>`).join("")}${site.social.map((l) => `<li><a class="foot" href="${l.url}" target="_blank" rel="noopener noreferrer me">${esc(l.name)}</a></li>`).join("")}</ul></nav>
</div><p class="gutter border-t border-white/10 py-6 pr-24 text-[.9rem]">© ${new Date().getFullYear()} ${site.name}. Established ${site.established}.</p></footer>
<a href="${whatsapp("Hello Nex IT, I would like to know more about your services.")}" target="_blank" rel="noopener noreferrer" aria-label="Chat with Nex IT on WhatsApp" class="wa-float"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${WA}"/></svg></a>`;
const trail = (list) => `<nav aria-label="Breadcrumb" class="text-[.95rem] text-mist">${list.map(([t, h]) => h ? `<a class="underline-offset-4 hover:text-white hover:underline" href="${h}">${esc(t)}</a><span class="px-2.5" aria-hidden="true">/</span>` : `<span aria-current="page">${esc(t)}</span>`).join("")}</nav>`;
const cta = (title, href = "/free-consultation/") => `<section class="gutter py-24 md:py-32"><div class="flex flex-col items-start justify-between gap-8 border-t border-white/20 pt-12 md:flex-row md:items-end"><h2 class="h2 max-w-[13em]">${title}</h2><a class="btn btn-primary" href="${href}">Book a free consultation ${arrow}</a></div></section>`;

function service(s) {
  const d = servicePages[s.id], p = `/services/${s.slug}/`, others = site.services.filter((o) => o !== s);
  return { path: p, title: `${d.title} | Nex IT`, description: d.description,
    extra: json({ "@context": "https://schema.org", "@type": "Service", name: s.title, serviceType: s.title, description: d.description, url: full(p), areaServed: ["IN", "Worldwide"], provider: { "@id": full("/#company"), "@type": "ProfessionalService", name: site.name, url: full("/"), telephone: site.phones[0] }, hasOfferCatalog: { "@type": "OfferCatalog", name: s.title, itemListElement: s.items.map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })) } }) + crumbs([["Home", "/"], [s.title, p]]),
    body: `<section class="page-glow gutter grid min-h-[88svh] items-center gap-6 pb-14 pt-32 lg:grid-cols-[1.15fr_1fr]">
  <div>${trail([["Home", "/"], ["Services", "/#services"], [s.title]])}<h1 class="wide mt-7 text-[clamp(1.75rem,4vw,3.9rem)] leading-[1.12] text-balance">${esc(s.title)}</h1><p class="body mt-6 max-w-[35rem] text-lg md:text-xl">${d.intro}</p>
  <div class="mt-9 flex flex-wrap gap-3"><a class="btn btn-primary" href="/free-consultation/?service=${s.slug}">Book a free consultation ${arrow}</a><a class="btn btn-line" href="${whatsapp(`Hello Nex IT, I would like to know more about ${s.title}.`)}" target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a></div></div>
  <div class="relative mx-auto aspect-square w-full max-w-[36rem] max-lg:max-w-[21rem]" data-object3d="${s.id}"><img src="/images/${s.id}.webp" width="900" height="900" alt="" class="size-full object-contain" fetchpriority="high" /></div>
</section>
<section class="gutter py-20 md:py-28"><h2 class="h2">What we do</h2><dl class="mt-12 border-t border-white/20">${s.items.map((t, i) => `<div class="grid gap-x-14 gap-y-2 border-b border-white/20 py-7 md:grid-cols-2 md:py-9"><dt class="wide text-lg leading-snug md:text-2xl">${esc(t)}</dt><dd class="body max-w-[36rem] md:text-lg">${d.about[i]}</dd></div>`).join("")}</dl></section>
<section class="gutter grid gap-10 py-16 lg:grid-cols-[1fr_1.4fr]"><h2 class="h2 max-w-[9em]">${site.engagement.title}</h2><ul class="grid gap-x-10 border-t border-white/20 sm:grid-cols-2">${site.engagement.models.map((m) => `<li class="border-b border-white/15 py-3.5">${esc(m)}</li>`).join("")}</ul></section>
${cta("Tell us what you want to build.", `/free-consultation/?service=${s.slug}`)}
<section class="gutter pb-24"><h2 class="wide text-xl">Our other services</h2><ul class="mt-6 grid gap-x-10 border-t border-white/20 md:grid-cols-2">${others.map((o) => `<li class="border-b border-white/15"><a class="foot !flex w-full items-center justify-between gap-4 !py-4" href="/services/${o.slug}/">${esc(o.title)} ${arrow}</a></li>`).join("")}</ul></section>` };
}
function study() {
  const c = caseStudy, p = "/work/ink-convention/", img = ([f, alt, cap], cls = "") => `<figure class="${cls}"><img src="/images/${f}" width="1440" height="900" alt="${esc(alt)}" loading="lazy" class="w-full rounded-[3px] border border-white/15" /><figcaption class="mt-3 text-mist">${cap}</figcaption></figure>`;
  return { path: p, title: "Ink Convention Case Study | Nex IT", description: c.description,
    extra: json({ "@context": "https://schema.org", "@type": "Article", headline: c.title, description: c.description, image: full("/images/ink-home.webp"), url: full(p), author: { "@type": "Organization", name: site.name, url: full("/") }, publisher: { "@type": "Organization", name: site.name, url: full("/") }, about: { "@type": "WebSite", name: site.project.title, url: site.project.url } }) + crumbs([["Home", "/"], ["Ink Convention case study", p]]),
    body: `<section class="page-glow gutter pb-16 pt-32 md:pt-40">${trail([["Home", "/"], ["Work", "/#work"], ["Ink Convention"]])}
  <div class="mt-7 grid items-end gap-10 lg:grid-cols-[1.4fr_1fr]"><div><h1 class="wide text-[clamp(2rem,5.2vw,5rem)] leading-[1.06]">Ink Convention</h1><p class="body mt-6 max-w-[40rem] text-lg md:text-xl">${esc(c.lead)}</p></div>
  <dl class="border-t border-white/20">${site.project.facts.map((f) => `<div class="grid gap-x-6 border-b border-white/15 py-3.5 sm:grid-cols-[9rem_1fr]"><dt class="text-mist">${f.title}</dt><dd>${esc(f.text)}</dd></div>`).join("")}<div class="grid gap-x-6 border-b border-white/15 py-3.5 sm:grid-cols-[9rem_1fr]"><dt class="text-mist">Website</dt><dd><a class="underline underline-offset-4 hover:text-orange" href="${site.project.url}" target="_blank" rel="noopener noreferrer">${site.project.website}</a></dd></div></dl></div></section>
<section class="gutter">${img(c.shots[0])}</section>
<section class="gutter grid gap-8 py-20 md:py-28 lg:grid-cols-[1fr_1.4fr]"><h2 class="h2">What was needed</h2><div class="body grid max-w-[42rem] gap-5 text-lg md:text-xl">${c.need.map((t) => `<p>${t}</p>`).join("")}</div></section>
<section class="gutter pb-20 md:pb-28"><h2 class="h2">What it does</h2><dl class="mt-12 border-t border-white/20">${c.features.map(([t, d]) => `<div class="grid gap-x-14 gap-y-2 border-b border-white/20 py-7 md:grid-cols-2"><dt class="wide text-lg leading-snug md:text-2xl">${t}</dt><dd class="body max-w-[36rem] md:text-lg">${d}</dd></div>`).join("")}</dl></section>
<section class="gutter grid items-start gap-8 lg:grid-cols-[1fr_1fr_.52fr]">${img(c.shots[1])}${img(c.shots[2])}<figure class="max-lg:max-w-[16rem]"><img src="/images/${c.phone[0]}" width="390" height="844" alt="${esc(c.phone[1])}" loading="lazy" class="w-full rounded-[3px] border border-white/15" /><figcaption class="mt-3 text-mist">On a phone</figcaption></figure></section>
${cta("Planning a directory or marketplace?", "/free-consultation/?service=web-development")}` };
}
/* The people come from site.team, the group picture from site.teamPhoto. */
function team() {
  const p = "/our-team/", people = site.team, named = people.filter((m) => m.name);
  return { path: p, title: "Our Team | Nex IT", description: "Meet the Nex IT team in Mumbai: web, software, AI, marketing, design, consulting and support, working together on one project.",
    extra: json({ "@context": "https://schema.org", "@type": "AboutPage", name: "Our Team", url: full(p), about: { "@id": full("/#company"), "@type": "ProfessionalService", name: site.name, url: full("/"), ...(named.length && { employee: named.map((m) => ({ "@type": "Person", name: m.name, jobTitle: m.role, ...(m.photo && { image: full(m.photo) }), ...(m.linkedin && { sameAs: m.linkedin }) })) }) } }) + crumbs([["Home", "/"], ["Our Team", p]]),
    body: `<section class="team-hero gutter">
  <div class="team-symbol" data-symbol aria-hidden="true"><div data-turn>${Array.from({ length: 9 }, (_, i) => `<img src="/images/logo-mark.webp" width="720" height="702" alt="" style="--z:${i}"${i ? "" : ' fetchpriority="high"'}>`).join("")}</div></div>
  <h1 class="team-title wide"><span class="mask"><span data-rise>One team,</span></span><span class="mask"><span data-rise>start to finish</span></span></h1>
  <p class="body team-lead text-lg md:text-xl" data-rise>The people who plan your project also design it, build it and look after it. You talk to one team in Mumbai, whatever you need.</p>
</section>
${site.teamPhoto ? `<section class="team-photo" data-photo><img src="${esc(site.teamPhoto)}" width="1672" height="941" alt="The Nex IT team standing together"></section>` : ""}
${people.length ? `<section class="gutter py-20 md:py-32" id="people"><h2 class="h2 text-center">The people</h2><ul class="passports mt-14">${people.map((m) => `<li data-person><div class="passport"><img src="${esc(m.photo || "/images/logo-mark.webp")}" width="640" height="800" alt="${esc(m.name ? [m.name, m.role].filter(Boolean).join(", ") : "Nex IT team member")}" loading="lazy"></div>${m.name ? `<h3 class="wide mt-4 text-lg">${esc(m.name)}</h3>` : ""}${m.role ? `<p class="mt-1 text-mist">${esc(m.role)}</p>` : ""}${m.linkedin ? `<a class="foot underline underline-offset-4" href="${esc(m.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>` : ""}</li>`).join("")}</ul></section>` : ""}
<section class="gutter py-20 md:py-32"><h2 class="h2 max-w-[12em]">Seven skills, one team</h2>
  <ul class="skills rows mt-12 border-t border-white/20" data-skills>${site.services.map((s) => `<li class="border-b border-white/20" data-image="/images/${s.id}.webp"><a class="row wide" href="/services/${s.slug}/"><span class="row-text"><span>${esc(s.title)}</span><span aria-hidden="true">${esc(s.title)}</span></span><img src="/images/${s.id}.webp" width="576" height="576" alt="" loading="lazy" class="size-16 lg:hidden"></a></li>`).join("")}</ul>
  <div class="skill-view" data-view aria-hidden="true"><img src="/images/web.webp" alt="" width="576" height="576"></div></section>
<section class="gutter py-20 md:py-32"><h2 class="h2 max-w-[12em]">How we work with you</h2><ol class="stack mt-12">${site.process.map((s, i) => `<li style="--i:${i}"><h3 class="wide text-[clamp(1.6rem,4.4vw,4rem)] leading-[1.1]">${esc(s.title)}</h3><p class="body max-w-[26rem] text-lg md:text-xl">${esc(s.text)}</p></li>`).join("")}</ol></section>
${cta("Meet us and talk it through.")}` };
}
function questions() {
  return { path: "/faq/", title: "Frequently Asked Questions | Nex IT", description: "Answers about Nex IT services, pricing, engagement models, support after launch and how a project runs.",
    extra: json({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }) + crumbs([["Home", "/"], ["Questions", "/faq/"]]),
    body: `<section class="page-glow gutter grid gap-12 pb-10 pt-32 md:pt-40 lg:grid-cols-[1fr_1.5fr]"><div>${trail([["Home", "/"], ["Questions"]])}<h1 class="wide mt-7 text-[clamp(1.9rem,4vw,3.8rem)] leading-[1.1]">Frequently asked questions</h1></div><div class="faq border-t border-white/20">${faqs.map(([q, a], i) => `<details class="border-b border-white/20"${i ? "" : " open"}><summary>${esc(q)}</summary><p class="body max-w-[42rem] pb-6">${esc(a)}</p></details>`).join("")}</div></section>${cta("Have a different question?")}` };
}
function consultation() {
  const input = (name, label, attrs, cls = "") => `<label class="field ${cls}"><span>${label}</span><input name="${name}" ${attrs} /></label>`;
  return { path: "/free-consultation/", title: "Free Consultation and Project Enquiry | Nex IT", description: "Book a free consultation or send a project enquiry to Nex IT, a technology and digital solutions company in Mumbai.", extra: crumbs([["Home", "/"], ["Free consultation", "/free-consultation/"]]),
    body: `<section class="page-glow gutter grid gap-14 pb-24 pt-32 md:pt-40 lg:grid-cols-[1fr_1.15fr]"><div>${trail([["Home", "/"], ["Free consultation"]])}<h1 class="wide mt-7 text-[clamp(1.9rem,4vw,3.8rem)] leading-[1.1] text-balance">Book a free consultation</h1><p class="body mt-6 max-w-[32rem] text-lg">Tell us about your project and how to reach you. We will get back to you to talk it through.</p>
  <ul class="mt-10 max-w-[30rem] border-t border-white/20">${site.phones.map((n) => `<li class="border-b border-white/15"><a class="foot w-full !py-3.5" href="${tel(n)}">${n}</a></li>`).join("")}<li class="border-b border-white/15"><a class="foot w-full !py-3.5" href="mailto:${site.email}">${site.email}</a></li></ul></div>
  <form id="enquiry" action="/api/enquiry.php" method="post" class="panel grid content-start gap-5 p-5 sm:grid-cols-2 sm:p-8">
    <fieldset class="grid gap-3 sm:col-span-2 sm:grid-cols-2"><legend class="mb-2 text-[.95rem] text-[#dfe4ea]">What would you like?</legend><label class="pick"><input type="radio" name="type" value="Free consultation" checked /> Free consultation</label><label class="pick"><input type="radio" name="type" value="Project enquiry" /> Project enquiry</label></fieldset>
    ${input("name", "Name", 'required minlength="2" maxlength="80" autocomplete="name"')}${input("phone", "Contact number", 'type="tel" required minlength="7" maxlength="24" pattern="[0-9+\\-\\s\\(\\)]{7,24}" title="Numbers, spaces and + only" autocomplete="tel" inputmode="tel"')}
    ${input("email", "Email", 'type="email" required maxlength="120" autocomplete="email"')}
    <label class="field"><span>Service required</span><select name="service" required><option value="">Choose a service</option>${site.services.map((s) => `<option data-slug="${s.slug}">${esc(s.title)}</option>`).join("")}<option>Not sure yet</option></select></label>
    <label class="field sm:col-span-2"><span>Project details</span><textarea name="details" required minlength="10" maxlength="3000" rows="5"></textarea></label>
    <input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="absolute -left-[9999px]" />
    <p class="text-[.92rem] text-mist sm:col-span-2">We use these details only to reply to your enquiry. See our <a class="underline underline-offset-4 hover:text-white" href="/privacy-policy/">Privacy Policy</a>.</p>
    <div class="sm:col-span-2"><button class="btn btn-primary">Send enquiry ${arrow}</button><div role="status" class="mt-5 empty:hidden"></div></div>
  </form></section>` };
}
const policy = ([slug, d]) => ({ path: `/${slug}/`, title: `${d.title} | Nex IT`, description: d.description, extra: crumbs([["Home", "/"], [d.title, `/${slug}/`]]), body: `<article class="prose gutter pb-28 pt-32 md:pt-40">${trail([["Home", "/"], [d.title]])}<h1 class="wide mb-8 mt-7 text-[clamp(1.9rem,4vw,3.4rem)] leading-[1.1]">${d.title}</h1>${d.body}</article>` });
const missing = () => ({ path: "/404.html", title: "Page not found | Nex IT", description: "This page does not exist.", extra: '<meta name="robots" content="noindex" />', body: `<section class="page-glow gutter grid min-h-[80svh] content-center pt-24"><h1 class="wide text-[clamp(1.9rem,4.6vw,4rem)]">We can't find that page</h1><p class="body mt-5 text-lg">It may have moved. Start again from the home page.</p><div class="mt-9"><a class="btn btn-primary" href="/">Go to the home page ${arrow}</a></div></section>` });

export const pages = (dev) => [team(dev), ...site.services.map(service), study(), questions(), consultation(), ...Object.entries(legal).map(policy), missing()];
const fill = (tpl, p) => tpl.replace("<!--head-->", () => head(p)).replace("<!--body-->", () => `${header(section(p.path))}<main>${p.body}</main>${footer()}`);

/* Search engines and visitors without JavaScript get the main facts and links on the home page too. */
const homeText = () => `<noscript><main class="gutter prose py-16"><h1>${site.name}. ${site.hero.tagline}</h1><p>${esc(site.about.text)}</p><h2>Services</h2><ul>${site.services.map((s) => `<li><a href="/services/${s.slug}/">${esc(s.title)}</a></li>`).join("")}</ul><h2>Contact</h2><p>${site.phones.join(", ")}, ${site.email}</p><p>${esc(site.address)}</p><ul>${site.links.map((l) => `<li><a href="${l.href}">${l.label}</a></li>`).join("")}</ul></main></noscript>`;

export default function sitePages() {
  let out;
  return {
    name: "nex-it-pages",
    config: () => ({ build: { rollupOptions: { input: { index: "index.html", page: "page.html" } } } }),
    configResolved: (c) => { out = path.resolve(c.root, c.build.outDir); },
    transformIndexHtml: { order: "pre", handler: (html, ctx) => ctx.path === "/index.html" ? html.replace("<!--head-->", () => head({ path: "/", title: "Nex IT | Web, Software, AI and Digital Marketing in Mumbai", description: "Nex IT is a Mumbai-based technology and digital solutions company: web and app development, AI and automation, digital marketing, branding, consulting and IT support.", extra: json(company) + json({ "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: full("/") }) })).replace("<!--noscript-->", homeText) : html },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = decodeURI(req.url.split("?")[0]), hit = pages(true).find((p) => p.path === url || p.path === `${url}/`);
        if (!hit) return next();
        try { res.setHeader("Content-Type", "text/html"); res.end(await server.transformIndexHtml(url + "page", fill(fs.readFileSync(path.join(server.config.root, "page.html"), "utf8"), hit))); } catch (e) { next(e); }
      });
    },
    closeBundle() {
      const tplFile = path.join(out, "page.html"); if (!fs.existsSync(tplFile)) return;
      const tpl = fs.readFileSync(tplFile, "utf8"), all = pages(); fs.rmSync(tplFile);
      for (const p of all) { const f = path.join(out, p.path.endsWith("/") ? `${p.path}index.html` : p.path); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, fill(tpl, p)); }
      const list = ["/", ...all.map((p) => p.path).filter((p) => p.endsWith("/"))], day = new Date().toISOString().slice(0, 10);
      fs.writeFileSync(path.join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map((p) => `  <url><loc>${full(p)}</loc><lastmod>${day}</lastmod></url>`).join("\n")}\n</urlset>\n`);
      fs.writeFileSync(path.join(out, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${full("/sitemap.xml")}\n`);
    },
  };
}
