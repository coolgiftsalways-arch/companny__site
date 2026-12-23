/* All website copy lives here. Edit this file, not the components.
   Contact details and project summaries are placeholders to replace with real ones. */
export const site = {
  email: "hello@yourdomain.com",
  phone: "+00 000 000 0000",
  address: "Your address, City",

  nav: [
    { label: "About", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Work", href: "#work" },
    { label: "Process", href: "#process" },
    { label: "Contact", href: "#contact" },
  ],

  hero: {
    label: "SOFTWARE • CLOUD • SECURITY • AI",
    tagline: "We build what's next.",
    text: "Innovative software, scalable cloud, rock-solid security and AI-powered solutions for a smarter tomorrow.",
  },

  about: {
    title: "One team to build it, run it and keep it safe.",
    text: "NEX IT is a full-service IT company. We design software, run the cloud it lives on, defend it from threats and put AI to work on real problems, for two-person startups and established companies alike.",
    vision: "Our vision is technology that people stop noticing, because it simply works.",
    values: [
      { title: "Build it right", text: "Clean code, real tests and documentation your team can read." },
      { title: "Secure by default", text: "Security is designed in from day one, not added at the end." },
      { title: "Stay with you", text: "We support what we ship, long after launch day." },
    ],
  },

  services: [
    { id: "software", title: "Software Development", text: "Web apps, mobile apps and internal tools built around how your team actually works.", tags: ["Web platforms", "Mobile apps", "Internal tools"] },
    { id: "cloud", title: "Cloud Solutions", text: "Move to the cloud, cut hosting costs and ship updates safely every day.", tags: ["Migration", "Kubernetes", "CI/CD"] },
    { id: "security", title: "Cybersecurity", text: "Audits, penetration testing and monitoring that find the gaps before anyone else does.", tags: ["Security audits", "Pen testing", "Monitoring"] },
    { id: "ai", title: "Artificial Intelligence", text: "Assistants, automation and dashboards that turn your data into decisions.", tags: ["AI assistants", "Automation", "Analytics"] },
  ],

  work: [
    { id: "payments", sector: "FinTech", title: "Payments platform", text: "A payments backend rebuilt for speed, clear audit trails and room to grow.", service: "Software Development" },
    { id: "clinic", sector: "Healthcare", title: "Clinic management app", text: "Appointments, records and billing together in one secure app.", service: "Cybersecurity" },
    { id: "migration", sector: "Retail", title: "Cloud migration", text: "A retailer's systems moved to the cloud without closing the shop.", service: "Cloud Solutions" },
  ],

  process: [
    { title: "Discover", text: "We learn your business, your goals and the people who will use what we build." },
    { title: "Design", text: "Architecture, plan and clickable prototypes, so you can see it before we build it." },
    { title: "Build", text: "Short sprints with a working demo every two weeks. You always know where things stand." },
    { title: "Launch and support", text: "We go live safely, then stay on to keep it running and improving." },
  ],
};
