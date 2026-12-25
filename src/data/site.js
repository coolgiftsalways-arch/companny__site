/* All website copy lives here. Edit this file, not the components. */
export const site = {
  name: "Nex IT",
  established: "19th May 2025",
  url: "https://mynexit.in",
  email: "info@mynexit.in",
  phones: ["+91 97690 69786", "+91 98199 66688"],     // first one is the main number
  whatsapp: "+91 97690 69786",          // every WhatsApp button opens a chat with this number
  teamPhoto: "/team/nex-it-team.webp",  // the group picture
  // Single portraits on /our-team/, shown only when someone is listed. Photos go in public/team/ (4:5). Example:
  // { name: "Full name", role: "Job title", photo: "/team/name.jpg", linkedin: "https://www.linkedin.com/in/..." },
  team: [],
  social: [],                           // e.g. { name: "Instagram", url: "https://www.instagram.com/yourname" }. Shown in the footer once filled in
  googleAnalytics: "",                  // e.g. "G-XXXXXXXXXX". Visitors are asked first; nothing loads while this is empty
  googleVerification: "",               // the code from Google Search Console (HTML tag method)
  address: "1001, Royal Heritage Commercial Spaces, Juhu Circle, DN Nagar, Andheri West, Mumbai, Maharashtra, India",

  nav: [
    { label: "About", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Work", href: "#work" },
    { label: "Process", href: "#process" },
    { label: "Our Team", href: "#team" },
    { label: "Contact", href: "#contact" },
  ],

  links: [
    { label: "Our team", href: "/our-team/" },
    { label: "Free consultation", href: "/free-consultation/" },
    { label: "Ink Convention case study", href: "/work/ink-convention/" },
    { label: "Questions and answers", href: "/faq/" },
    { label: "Privacy Policy", href: "/privacy-policy/" },
    { label: "Terms and Conditions", href: "/terms-and-conditions/" },
  ],

  hero: {
    label: "WEB • SOFTWARE • AI • MARKETING",
    tagline: "Build Smarter. Grow Faster.",
    text: "Technology and digital solutions from Mumbai, for startups, small businesses and enterprises across India and internationally.",
  },

  about: {
    title: "Technology, AI, creativity and strategy in one team.",
    text: "Nex IT is a Mumbai-based technology and digital solutions company offering end-to-end services. We combine technology, artificial intelligence, creativity and business strategy to help businesses build, automate, transform and scale their operations.",
    facts: [
      { title: "Established", text: "19th May 2025" },
      { title: "Based in", text: "Andheri West, Mumbai" },
      { title: "We work with", text: "Startups, entrepreneurs, small businesses and enterprises across India and internationally" },
    ],
    mission: "To make innovative technology accessible to businesses of every size and help them achieve sustainable growth through intelligent digital solutions.",
    vision: "To become a trusted global technology partner recognised for innovation, creativity, reliability and business transformation.",
    why: ["End-to-end digital solutions", "Customised business strategies", "AI-first approach", "Flexible engagement models", "Scalable technology solutions", "Startup-friendly services", "Long-term technical support"],
  },

  servicesIntro: { title: "Everything you need to build, automate and grow.", text: "End-to-end services for startups, entrepreneurs, small businesses and enterprises. Take one, or let them work together." },
  services: [
    { id: "web", slug: "web-development", title: "Web Development", items: ["Corporate and business websites", "E-commerce platforms", "Custom web applications", "Marketplace and directory platforms"] },
    { id: "apps", slug: "software-application-development", title: "Software & Application Development", items: ["Android and iOS applications", "Custom software development", "CRM and ERP solutions", "SaaS platform development"] },
    { id: "ai", slug: "ai-automation", title: "Artificial Intelligence & Automation", items: ["AI-powered applications", "AI chatbots and agents", "Business process automation", "AI integration and intelligent workflows"] },
    { id: "marketing", slug: "digital-marketing", title: "Digital Marketing", items: ["Social media marketing", "Search engine optimisation (SEO)", "Paid advertising", "Lead generation", "Content marketing"] },
    { id: "branding", slug: "branding-creative", title: "Branding & Creative Solutions", items: ["Brand identity and logo design", "UI/UX design", "Graphic design", "Digital advertising creatives"] },
    { id: "consulting", slug: "business-technology-consulting", title: "Business & Technology Consulting", items: ["Startup development", "Digital transformation", "Technology consulting", "Business strategy and scalability"] },
    { id: "support", slug: "it-support-outsourcing", title: "IT Support & Outsourcing", items: ["Website and software maintenance", "Dedicated developer hiring", "Technical support", "Long-term technology partnerships"] },
  ],

  project: {
    id: "ink", title: "Ink Convention", website: "inkconvention.com", url: "https://inkconvention.com",
    text: "A digital platform designed to connect tattoo artists, studios and customers while helping the tattoo industry strengthen its online presence, discover business opportunities and generate enquiries.",
    facts: [{ title: "Industry", text: "Tattoo & Lifestyle" }, { title: "Platform type", text: "Online directory and marketplace" }],
  },

  engagement: {
    title: "Choose how you work with us.",
    models: ["Fixed-price project development", "Monthly service packages", "Dedicated developer hiring", "Annual maintenance contracts", "Technology partnerships", "Selective revenue-sharing collaborations", "Custom enterprise solutions"],
  },

  process: [
    { title: "Discover", text: "We learn your business, your goals and the people who will use what we build." },
    { title: "Design", text: "We agree the plan and shape the design, so you can see it before we build it." },
    { title: "Build", text: "We build in small steps and show you the progress along the way." },
    { title: "Launch and support", text: "We put it live, then stay on to maintain it and help it grow." },
  ],
};

/* Link that opens WhatsApp with a message already typed. */
export const whatsapp = (text) => `https://wa.me/${site.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
