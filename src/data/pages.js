/* Copy for the plain pages: one per service, the case study, questions and legal pages. */
import { site } from "./site.js";

/* Keyed by service id. `about` explains each item of site.services[].items, in the same order. */
export const servicePages = {
  web: {
    title: "Web Development Company in Mumbai", description: "Business websites, e-commerce stores, custom web applications and marketplace platforms, designed and built by Nex IT in Andheri West, Mumbai.",
    intro: "Websites and web platforms that explain what you do, bring in enquiries and keep working as your business grows.",
    about: ["A clear, fast site that presents your company well on every screen and makes it easy to get in touch.", "Online stores with product pages, a cart and checkout, set up so your own team can manage products and orders.", "Browser-based tools such as portals, dashboards and booking systems, built around the way you work.", "Platforms where many businesses or people list themselves and customers search, compare and enquire. Ink Convention is one we built."],
  },
  apps: {
    title: "Software and Mobile App Development in Mumbai", description: "Android and iOS apps, custom software, CRM and ERP solutions and SaaS platforms from Nex IT, a Mumbai-based software development company.",
    intro: "Apps and business software shaped around your process, so your team stops working around the tool.",
    about: ["Mobile apps for the phones your customers and staff already use, from first screens to store release.", "Software for the jobs that ready-made products do not cover, or do not cover well.", "One place for customers, sales, stock, billing and operations, connected to the steps your team follows.", "Subscription products with accounts, plans and admin tools, ready to take on more customers over time."],
  },
  ai: {
    title: "AI Development and Business Automation in Mumbai", description: "AI-powered applications, chatbots and agents, business process automation and AI integration for companies in Mumbai, across India and internationally.",
    intro: "Practical AI that answers, sorts, drafts and moves work along, so people can spend time on what needs a person.",
    about: ["Products with AI at the centre, for tasks such as search, recommendations, documents and content.", "Assistants that answer customer questions or help your team, using the information you give them.", "Repeated steps like data entry, follow-ups and reports, handled automatically from start to finish.", "AI added to the software you already use, with clear points where a person checks and approves."],
  },
  marketing: {
    title: "Digital Marketing Agency in Mumbai", description: "Social media marketing, SEO, paid advertising, lead generation and content marketing from Nex IT, based in Andheri West, Mumbai.",
    intro: "Be found, be remembered and turn attention into enquiries, with the website and the marketing planned together.",
    about: ["Planned posts and campaigns for the platforms where your customers spend their time.", "Improvements to your site's structure, speed and content so people can find you on search engines.", "Search and social ads with a clear goal, a set budget and reporting you can follow.", "Landing pages, forms and follow-up that turn interest into conversations with real prospects.", "Articles, pages and videos that answer the questions customers ask before they buy."],
  },
  branding: {
    title: "Branding, Logo and UI/UX Design in Mumbai", description: "Brand identity and logo design, UI/UX design, graphic design and advertising creatives from the Nex IT design team in Mumbai.",
    intro: "A look and a voice that people recognise, carried through your logo, your product and your advertising.",
    about: ["A logo, colours, type and simple rules that keep your brand consistent wherever it appears.", "Screens and flows that are easy to understand, tested as prototypes before they are built.", "Brochures, presentations, packaging and other everyday material in one consistent style.", "Images and short videos sized and written for the platforms where your ads will run."],
  },
  consulting: {
    title: "Business and Technology Consulting in Mumbai", description: "Startup development, digital transformation, technology consulting and business strategy from Nex IT, for startups, small businesses and enterprises.",
    intro: "Decide what to build, what to change and in which order, before you spend on it.",
    about: ["Help with shaping an idea into a first version you can launch, show and learn from.", "Moving paper, spreadsheets and disconnected tools into systems that share the same information.", "Independent advice on platforms, suppliers, architecture and cost for the decision in front of you.", "A plan for growth that joins business goals with the technology needed to reach them."],
  },
  support: {
    title: "IT Support, Maintenance and Dedicated Developers", description: "Website and software maintenance, dedicated developer hiring, technical support and long-term technology partnerships from Nex IT, Mumbai.",
    intro: "Someone to call when something breaks, and a team that keeps it from breaking in the first place.",
    about: ["Updates, fixes, backups and small improvements that keep your site or software healthy.", "Developers who work on your project as part of your team, for as long as you need them.", "Help with problems and questions from people who understand the system you are using.", "One team that knows your business and looks after your technology year after year."],
  },
};

export const caseStudy = {
  title: "Ink Convention case study: a tattoo directory and events platform", description: "How Nex IT brought a tattoo artist directory, events, competition entry, memberships and a gallery together in one platform, Ink Convention.",
  lead: site.project.text,
  need: ["Tattoo artists are easy to follow on social media and hard to find when someone nearby wants to book. Studios, events and competitions each sit in a different place.", "Ink Convention needed one home for all of it: somewhere customers can search for an artist, and artists can be listed, join events and be recognised for their work."],
  features: [
    ["Artist and studio directory", "Visitors search by name and filter by city. Artists join by creating their own listing."],
    ["Events and entry passes", "Each stop of the 2026 tour has its own city, date, venue and pass options, with stall enquiries for exhibitors."],
    ["Competition entry", "A five-step entry form takes artists from choosing a package to details, categories, uploads and review."],
    ["Memberships", "Three plan lengths, shown side by side, with a request linked to the artist's profile."],
    ["Verified profiles", "Members with an active Verified Spotlight plan appear on their own page and stay in the main directory."],
    ["Photo and video gallery", "One gallery for artwork and event moments, with filters for photos and videos."],
  ],
  shots: [["ink-home.webp", "Ink Convention home page with the next event and links to find artists, get a pass or join", "Home page"], ["ink-events.webp", "Ink Convention events page showing the five-city 2026 tour", "Events and city tour"], ["ink-competition.webp", "Ink Convention competition entry form with three packages", "Competition entry form"]],
  phone: ["ink-phone.webp", "Ink Convention home page on a phone"],
};

export const faqs = [
  ["What does Nex IT do?", `Nex IT is a technology and digital solutions company based in Andheri West, Mumbai. We offer ${site.services.map((s) => s.title).join(", ").replace(/, ([^,]*)$/, " and $1")}.`],
  ["Who do you work with?", "Startups, entrepreneurs, small businesses and enterprises, across India and internationally."],
  ["How much does a project cost?", "It depends on what you need, so we do not publish one price. Tell us about the project in the enquiry form and we will discuss the scope with you before quoting."],
  ["Which engagement models do you offer?", `${site.engagement.models.join(", ").replace(/, ([^,]*)$/, " and $1")}.`],
  ["How does a project run?", "In four steps. We learn your business and goals, agree the plan and design, build in small steps while showing you progress, then launch and stay on for support."],
  ["Can you look after a website or software that someone else built?", "Yes, maintenance is one of our services. We will need to look at the existing system first so we can tell you what it needs."],
  ["Can I hire a developer for my own team?", "Yes. Dedicated developer hiring is one of our engagement models."],
  ["Do you offer support after launch?", "Yes. You can choose monthly service packages, an annual maintenance contract or a longer technology partnership."],
  ["Is the first consultation free?", "Yes. Send the consultation form or message us on WhatsApp, and we will arrange a time to talk."],
  ["Where is your office?", `${site.address}.`],
];

const UPDATED = "25 December 2026", mail = `<a href="mailto:${site.email}">${site.email}</a>`;
export const legal = {
  "privacy-policy": { title: "Privacy Policy", description: "What personal information Nex IT collects through this website, why we use it and how to ask us to change or delete it.", body: `
<p>Last updated: ${UPDATED}</p>
<p>This policy explains what ${site.name} ("we") does with personal information collected through ${site.url.replace("https://", "")}.</p>
<h2>What we collect</h2>
<ul><li>What you type in our enquiry form: your name, contact number, email address, the service you need and your project details.</li><li>The date and time of the enquiry and a reference number.</li><li>For a short time, a scrambled form of your internet address, used only to block repeated automated messages.</li><li>Anything you choose to send us by phone, email or WhatsApp.</li></ul>
<h2>Why we use it</h2>
<p>We use it to reply to you, prepare a consultation or quotation, and keep a record of enquiries. We do not sell your personal information.</p>
<h2>Who else handles it</h2>
<p>Our website and email hosting providers store information on our behalf. If you contact us on WhatsApp or open our address in Google Maps, those companies handle your information under their own policies.</p>
<h2>Cookies and analytics</h2>
<p>${site.googleAnalytics ? "We use Google Analytics to see which pages are useful, and only if you allow it. Your choice is saved in your browser. Google Analytics sets cookies once you agree. To change your choice, clear this site's data in your browser." : "This website does not set advertising or analytics cookies. If that changes, we will ask for your permission first and update this policy."}</p>
<h2>How long we keep it</h2>
<p>We keep enquiries for as long as we need them to respond, to work with you and to meet legal duties. You can ask us to delete yours sooner.</p>
<h2>Your choices</h2>
<p>You can ask to see, correct or delete your personal information, withdraw your permission, or raise a complaint. Write to ${mail} or call <a href="tel:+919769069786">${site.phones[0]}</a>.</p>
<h2>Contact</h2>
<p>${site.name}, ${site.address}.</p>` },
  "terms-and-conditions": { title: "Terms and Conditions", description: "The terms for using the Nex IT website, including enquiries, ownership of content, outside links and governing law.", body: `
<p>Last updated: ${UPDATED}</p>
<p>These terms apply when you use ${site.url.replace("https://", "")}, run by ${site.name}. By using the website you agree to them.</p>
<h2>Information on this website</h2>
<p>We describe our services in general terms and try to keep everything correct and up to date. It is not a binding offer, and details may change.</p>
<h2>Enquiries and projects</h2>
<p>Sending an enquiry does not create a contract. Scope, price, timing, ownership and support for any project are set out in a separate written agreement. If that agreement differs from these terms, the agreement applies.</p>
<h2>Using the website fairly</h2>
<p>Do not misuse the website, try to break its security, send harmful or false content, or use it for anything unlawful.</p>
<h2>Ownership</h2>
<p>The name, logo, text, graphics and code on this website belong to ${site.name} or are used with permission. Please ask before you copy or reuse them. Names and images of other brands belong to their owners.</p>
<h2>Links to other websites</h2>
<p>We link to websites we do not control and are not responsible for their content or policies.</p>
<h2>Availability and responsibility</h2>
<p>We cannot promise that the website will always be available or free from errors. As far as the law allows, we are not responsible for losses caused by relying only on the general information here.</p>
<h2>Governing law</h2>
<p>These terms are governed by the laws of India, and the courts of Mumbai, Maharashtra have jurisdiction.</p>
<h2>Contact</h2>
<p>Questions about these terms: ${mail}, or ${site.name}, ${site.address}.</p>` },
};
