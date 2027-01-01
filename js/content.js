/*
  Everything a visitor reads lives in this file. Layout and the Mac behaviour live in app.js.

  MEDIA: drop files into /media and set their paths below (see README.md).
  DRAFT NOTES: while `showDraftNotes` is true, small "Draft" notes and empty screenshot slots show.
  Set it to false once every case study has been checked against the real project.
*/
window.PORTFOLIO = {
  showDraftNotes: false,

  media: {
    portrait: "media/portrait.jpg",
    introVideo: "",    // "media/intro.mp4" (about 1 minute)
    introPoster: "",   // "media/intro-poster.jpg"
    resumePdf: "media/Samiksha-Malge-Resume.pdf"
  },

  person: {
    name: "Samiksha Malge",
    first: "Samiksha",
    initials: "SM",
    role: "Product Designer",
    city: "Bengaluru, India",
    timezone: "Asia/Kolkata",
    availability: "Open to global opportunities",
    headline: "Making digital products feel a little more human.",
    since: "Designing interfaces since August 2023.",
    intro: "I design products around how people think, work and interact. I’m a Product Designer focused on UX, product workflows and web applications, from understanding the problem to structuring journeys and designing intuitive experiences.",
    about: [
      "I’m a product designer in Bengaluru working on SaaS products, web apps and responsive websites. I like turning complex ideas into clear digital experiences across UX, product thinking and visual design.",
      "I’m comfortable taking work from requirements to final handoff, working closely with founders, clients and developers along the way."
    ],
    email: "samiksha.malge27@gmail.com",
    links: [
      { label: "LinkedIn", url: "https://www.linkedin.com/in/samikshamalge", note: "Work history and updates", color: "#0a66c2" },
      { label: "Dribbble", url: "https://dribbble.com/imsamiksha", note: "Shots and explorations", color: "#ea4c89" },
      { label: "Medium", url: "https://medium.com/@samiksha.malge27", note: "Writing about design", color: "#1d1d1f" },
      { label: "Instagram", url: "https://www.instagram.com/samiksha.designer", note: "Design, day to day", color: "#c13584" }
    ]
  },

  stats: [
    { n: "9", label: "Projects contributed to", icon: "briefcase" },
    { n: "6", label: "Projects shipped", icon: "layers" },
    { n: "50+", label: "Screens and pages", icon: "screen" }
  ],

  experience: [
    { role: "Product Designer", org: "Continum", when: "Oct 2025 to now",
      detail: "Full-time Product Designer since October 2025, after working with the studio from 2023.",
      points: ["9 projects: 5 for clients, 4 internal. Contributed to 6 shipped.", "More than 50 screens and pages.", "Worked with founders, clients and developers from requirements to delivery."] }
  ],
  education: { degree: "B.E. Computer Science and Engineering", school: "Sri Krishna Institute of Technology, Bengaluru", when: "2021 to 2025", grade: "CGPA 9.01/10" },

  skills: [
    { group: "Product design", items: ["UI/UX", "User flows", "Journey mapping", "Information architecture", "Interaction design"] },
    { group: "Process", items: ["User research", "Wireframing", "Prototyping", "Usability testing", "Design systems", "Handoff"] },
    { group: "Web", items: ["Responsive design", "Landing pages", "CRO", "Typography", "Visual design", "CMS"] }
  ],
  tools: [
    { name: "Figma", use: "Product design, prototyping, components", color: "#a259ff" },
    { name: "Framer", use: "Websites, CMS and responsive builds", color: "#0055ff" },
    { name: "Canva", use: "Visual assets", color: "#00c4cc" },
    { name: "Shopify", use: "Store pages", color: "#5e8e3e" },
    { name: "AI tools", use: "Research, ideation, content, rapid prototyping and automation", color: "#ff7a59", short: "AI" }
  ],
  process: ["Understand the problem", "Map users and flows", "Wireframe", "Prototype", "Test", "Design system and handoff"],

  /*
    Case studies. Each opens in its own window. Fields left out are not shown.
    Images live in img/<id>/. `dark: 1` on a screen means a <file>-dark.jpg twin exists.
  */
  // research.methods is a DRAFT field: add how you learned each project's user needs (interviews, usability tests, analytics, reviews). Empty fields stay hidden.
  cases: [
    {
      id: "fullbound",
      brand: {"colors": [["Page", "#F3F2EE"], ["Text", "#171717"], ["Muted", "#66635C"], ["Panel line", "#E5E3DE"], ["Blue", "#2563EB"], ["Felt", "#1F3D2C"]], "source": "The new look's product tokens."},
      research: { users: "Agency owners and sales teams running leads, pipeline, follow-up and reporting.", methods: "" },
      name: "Fullbound", year: "2026", live: "https://gofullbound.com",
      kind: "Product design · SaaS", tag: "Customer acquisition · Product UX",
      tagline: "One place to win, run and grow an agency’s clients.",
      summary: "A CRM and growth platform for agencies and sales teams: leads, pipeline, follow-up, content, proposals, invoices and reports in one product, plus the website that explains it.",
      role: "Product Designer (product), Web Designer and Framer Developer (website)", client: "Continum (in-house product)", platform: "Web app and website",
      services: ["Product design", "UX flows", "Design system", "Website design", "CRO"],
      myRole: "I worked on the product’s interface design and user workflows, and on the website’s experience, visual design and Framer build.",
      scope: ["Lead management experience", "Dashboard and information hierarchy", "User flows and interface layouts", "Product interaction design", "Website information architecture", "Service positioning and content presentation", "Conversion-focused page layouts", "Responsive design and Framer implementation"],
      outcome: "A structured CRM experience that makes lead management and acquisition workflows easier to navigate, and a B2B website that explains Fullbound’s offering and guides visitors towards booking a call.",
      website: {
        title: "The website",
        intro: "Fullbound is Continum’s customer acquisition platform and growth partner. The site had to explain several acquisition services without overwhelming visitors, so each section answers one question: what Fullbound does, how it works, and what results look like, with one action, booking a call, repeated throughout.",
        shots: [
          { src: "img/fullbound/site-home.jpg", title: "Home", text: "One audience, one promise and one action above the fold." },
          { src: "img/fullbound/site-services.jpg", title: "Services as one system", text: "Each acquisition service as its own card, framed as parts of one system." },
          { src: "img/fullbound/site-results.jpg", title: "Results", text: "Proof in plain figures, right after the services." }
        ]
      },
      colors: { a: "#0f2a1d", b: "#2f6b45", accent: "#7bd88f" },
      hero: { img: "img/fullbound/new-look-my-day.jpg", caption: "The new look: My day, with calls as paper cards and the open pipeline on a metal card." },
      overview: "Outbound sales, paid acquisition and conversion tracking needed to work as one product. I designed the product interfaces and the website: page layouts, user flows and the patterns that hold leads, campaigns and results together.",
      challenge: "Several channels can feel like separate tools. People needed one structure for campaigns, leads and results, and a first run that gets an agency working on day one.",
      approach: [
        { t: "One structure", d: "Shared navigation and patterns for leads, pipeline, follow-up and reports." },
        { t: "Status first", d: "Lead with what needs attention, then let people open the detail." },
        { t: "Steps, not forms", d: "Setup as ordered questions, with a review before anything goes live." },
        { t: "A real desk", d: "The new look turns the day into objects: paper call cards, a metal pipeline card and a dock of apps." }
      ],
      onboarding: {
        title: "Welcome and onboarding, in the new look",
        intro: "Agency setup runs as a short conversation. In dark mode each question sits on one frosted card over the app’s photo backdrop, with one blue button under the answers. It opens with a hello, greets the new owner by name, and closes with a handwritten letter from the team.",
        steps: [
          ["Hello", "Run your agency in one place."],
          ["You", "Let’s start with you."],
          ["Sign in", "Enter the code."],
          ["Agency", "Your agency."],
          ["Team size", "How big is your team?"],
          ["AI setup", "Now let your AI set it up."],
          ["First client", "Add your first client."],
          ["Team", "Bring your team."],
          ["Hello", "A hello, by name."],
          ["Letter", "Dear Priya. Take the 2-minute tour."]
        ],
        shots: [
          { src: "img/fullbound/onboarding-hello.jpg", title: "Hello", text: "The first screen, over a wall of the product’s own cards." },
          { src: "img/fullbound/onboarding-you.jpg", title: "Let’s start with you", text: "One frosted card, three fields and one blue button. No passwords." },
          { src: "img/fullbound/onboarding-team-size.jpg", title: "How big is your team", text: "One tap answers it." },
          { src: "img/fullbound/onboarding-ai-setup.jpg", title: "Now let your AI set it up", text: "One prompt for the owner’s own AI, and each change shows up here with Undo." },
          { src: "img/fullbound/onboarding-hello-name.jpg", title: "A hello, by name", text: "Written out by hand before the app opens." },
          { src: "img/fullbound/onboarding-letter.jpg", title: "The letter", text: "From the team, with the agency’s own name in it." }
        ],
        slots: ["Welcome screen", "Let’s start with you", "Why agencies run on Fullbound", "The letter from the team"]
      },
      palette: {
        title: "New look tokens, light",
        swatches: [["Page", "#F3F2EE"], ["Panel line", "#E5E3DE"], ["Text", "#171717"], ["Muted", "#66635C"], ["Blue", "#2563EB"], ["Felt", "#1F3D2C"]]
      },
      flow: ["Lead comes in", "Qualify", "Book the call", "Follow up", "Propose and bill", "Report"],
      problems: [
        ["Several channels can feel like separate tools.", "One navigation structure and shared patterns for campaigns, leads and results."],
        ["Setup asks for many decisions at once.", "Ordered steps with a review before launch."],
        ["Raw numbers don’t say what to do next.", "Lead with status and call out what stands out, in words."],
        ["Visitors need to understand a broad product quickly.", "Website pages organised by use: outbound, paid acquisition and conversion."]
      ],
      screens: [
        { file: "sales-3", dark: 1, title: "Home", text: "The day at a glance: the next call, today’s to-dos and the pipeline." },
        { file: "sales-2", dark: 1, title: "Leads board", text: "Leads as cards, one column per stage, with value and owner." },
        { file: "sales-1", dark: 1, title: "Leads list", text: "A dense table with saved views, filters and stage chips." },
        { file: "outreach-2", dark: 1, title: "Forms", text: "A form builder with a live preview of what a lead sees." },
        { file: "outreach-1", dark: 1, title: "Sequences", text: "Email follow-up steps, enrolment and a preview as a chosen lead." },
        { file: "content-calendar-1", dark: 1, title: "Content calendar", text: "Posts planned across channels on a month view." },
        { file: "documents-1", dark: 1, title: "Proposals and invoices", text: "Proposals, invoices and their status in one place." },
        { file: "reports-1", dark: 1, title: "Reports", text: "Leads, bookings, show rate and wins, with what stands out in words." },
        { file: "client-reports-1", dark: 1, title: "Client reports", text: "A period report written for a client, ready to share." }
      ],
      ui: "Reusable tables, filters, status labels and cards. A clear type hierarchy and one primary action per screen.",
      states: "No campaigns yet, loading data, a disconnected account and a failed send.",
      note: "Screens show the product with its sample workspace data. The onboarding was run with sample names.",
      draft: true
    },
    {
      id: "clientx",
      brand: {"colors": [["Paper", "#E9E6DD"], ["Card", "#FCFBF6"], ["Ink", "#262420"], ["Muted", "#8B8678"], ["Line", "#DAD5C9"], ["Accent", "#3A5BC8"]], "type": [["Headings", "Schibsted Grotesk"], ["Text", "Hanken Grotesk"], ["Serif moments", "Fraunces"]], "source": "The product's design tokens."},
      research: { users: "Sales and growth teams, and the website visitors they want to turn into meetings.", methods: "" },
      name: "ClientX",
      kind: "Product design · B2B SaaS", tag: "B2B SaaS · Lead qualification and sales workflows",
      tagline: "Talk to people already interested in your product.",
      summary: "An inbound conversion engine: an embeddable AI chat widget qualifies website visitors and books meetings, and a dashboard holds the people, pipeline, conversations and results.",
      role: "Product Designer", client: "Continum (in-house tool)", platform: "Web app, website widget and browser extension",
      services: ["Product design", "Workflows", "Dashboard UI", "Widget UI"],
      myRole: "I designed product workflows and interfaces for lead qualification, demo booking and lead management, across the dashboard and the website chat widget.",
      scope: ["Lead qualification flow", "Demo booking", "Lead management and the lead view", "Pipeline and conversations", "Analytics", "Dashboard information hierarchy", "Widget UI"],
      colors: { a: "#e9e6dd", b: "#d6cfbd", accent: "#3A5BC8", light: 1 },
      hero: { img: "img/clientx/overview.jpg", caption: "Overview: visitors, pipeline, conversations and leads at a glance." },
      overview: "Teams needed to qualify leads, book demos and manage what came in. I designed product workflows and interfaces for lead qualification, demo booking and lead management.",
      challenge: "Qualified leads can be lost between the chat, the booking and the follow-up. Everything a team needs about a lead had to sit in one place, and the numbers had to agree on every screen.",
      approach: [
        { t: "Short qualification", d: "Ask only what affects routing, in short steps." },
        { t: "Book while warm", d: "Move qualified visitors straight to available times." },
        { t: "One lead view", d: "Answers, bookings and history together." },
        { t: "Numbers that agree", d: "Conversations, leads and meetings reconcile across the app." }
      ],
      palette: {
        title: "Product tokens",
        swatches: [["Paper", "#E9E6DD"], ["Card", "#FCFBF6"], ["Ink", "#262420"], ["Muted", "#8B8678"], ["Line", "#DAD5C9"], ["Accent", "#3A5BC8"]],
        type: "Schibsted Grotesk for headings, Hanken Grotesk for text and Fraunces for serif moments."
      },
      flow: ["Visitor arrives", "AI chat qualifies", "Book a meeting", "Assign owner", "Follow up"],
      problems: [
        ["Long qualification forms lose people.", "A conversation that asks only what affects routing."],
        ["Booking can feel disconnected from qualification.", "Qualified leads go straight to available slots."],
        ["Teams miss which lead needs attention.", "Intent, owner and next action on every row, with filters."],
        ["Details get scattered.", "One lead view holding answers, bookings and history."]
      ],
      screens: [
        { file: "people", title: "People", text: "Every lead with source, intent and fit, plus enrichment and export." },
        { file: "conversations", title: "Conversations", text: "Real chats scored by buying intent, with visitor details beside them." },
        { file: "pipeline", title: "Pipeline", text: "Deals across stages that update from conversations and calls." },
        { file: "analytics", title: "Analytics", text: "Conversion rate, deal size, time to lead and leads by source." }
      ],
      ui: "Warm paper surfaces, status colours backed by text labels, compact rows for scanning and clear form errors.",
      states: "Unqualified lead, no available slots, a rescheduled demo, no visitors right now and an empty pipeline.",
      note: "Names and emails in these screens are replaced with sample ones.",
      draft: true
    },
    {
      id: "skit",
      brand: {"colors": [["Background", "#FFFFFF"], ["Green", "#426A61"], ["Sage", "#568581"], ["Mist", "#B5C3BF"], ["Ink", "#21211D"]], "source": "Sampled from the site's screens."},
      research: { users: "Prospective students, parents, current students and staff.", methods: "" },
      name: "SKIT", year: "2025", live: "https://skit.org.in",
      kind: "Website design · Education", tag: "Education · Website UX",
      tagline: "A redesign that makes institutional information easier to find.",
      summary: "The website for Sri Krishna Institute of Technology, Bengaluru: admissions, departments, placements, events and news, designed and built in Framer with a CMS the institute updates itself.",
      role: "UX/UI Designer and Framer Developer", client: "Sri Krishna Institute of Technology, Bengaluru", platform: "Responsive website",
      services: ["Information architecture", "Website design", "Framer build", "CMS"],
      myRole: "I worked on the UX, the website design and the Framer build, including the CMS the institute uses to update its own pages.",
      scope: ["Information architecture", "Website navigation and page structure", "Responsive layouts", "CMS-driven pages", "Framer implementation"],
      outcome: "A live institutional website spanning more than 50 pages, designed to make information easier to discover and navigate.",
      colors: { a: "#0f3b2a", b: "#2c7a57", accent: "#9ee6b8" },
      hero: { img: "img/skit/home.jpg", caption: "The home page, with admissions and courses one tap away." },
      overview: "The institute needed a responsive site it could update itself. I designed and built it in Framer: page layouts, navigation, responsive design and the CMS.",
      challenge: "An institute holds a lot of information for very different visitors: prospective students, parents, current students and staff. It was spread out and hard to read on phones.",
      approach: [
        { t: "Navigation by task", d: "Grouped around what visitors come to do: apply, explore courses, check placements." },
        { t: "Phone first", d: "Single column layouts, short sections and a simple menu." },
        { t: "CMS templates", d: "Collections for departments, events and news that repeat without a redesign." },
        { t: "Proof up front", d: "Placements and recruiters on the home page, where families look first." }
      ],
      facts: [["50+", "website pages"], ["7", "programs, each with its own page"], ["1", "CMS the institute updates itself"]],
      flow: ["Land", "Choose a section", "Find programme or notice", "Act or contact"],
      problems: [
        ["Institutes hold a lot of information for different audiences.", "Navigation grouped around what visitors come to do."],
        ["Dense pages are hard to read on phones.", "Single column layouts, short sections and a simple menu."],
        ["Updates shouldn’t need a redesign.", "CMS collections and templates for content that repeats."]
      ],
      screens: [
        { file: "placements", title: "Placements", text: "Outcomes and recruiters, where families look first." },
        { file: "programs", title: "Programs", text: "Each department as a large image card leading to its own page." },
        { file: "programs-2", title: "Programs, continued", text: "A grid that keeps seven programs easy to scan." }
      ],
      ui: "A consistent grid, readable body text, strong contrast and repeatable page sections.",
      states: "Long titles, missing images, empty notice lists and small screens.",
      draft: true
    },
    {
      id: "continum",
      brand: {"colors": [["Black", "#000000"], ["Red", "#A31614"], ["Deep red", "#6B1618"], ["White", "#FCFCFB"], ["Grey", "#999896"]], "source": "Sampled from the site's screens."},
      research: { users: "", methods: "" },
      name: "Continum", year: "2026", live: "https://continum.in",
      kind: "Web design · Studio", tag: "Brand-led website · Responsive",
      tagline: "A digital home for a studio with three ways to work.",
      summary: "The website for Continum, a martech company working across growth, digital products and customer acquisition: its services, selected work, its own tool ClientX and the tools it builds with.",
      role: "Brand and Web Designer", client: "Continum", platform: "Responsive website",
      services: ["Website design", "Visual direction", "Responsive design"],
      myRole: "I worked on the website’s visual direction, its structure and the Framer build.",
      scope: ["Website structure and information hierarchy", "Page layouts and visual design", "Responsive experiences", "Framer development"],
      outcome: "A unified digital presence that brings Continum’s offerings together under one brand.",
      colors: { a: "#0a0a0a", b: "#5a0b0b", accent: "#ff453a" },
      hero: { img: "img/continum/home.jpg", caption: "“We build it, then we make it grow.”" },
      overview: "Continum runs design, AI development and growth as one studio, and builds its own products. The site had to explain three services without feeling like three agencies.",
      challenge: "Three disciplines, shipped work and an in-house tool all compete for the first screen. The site needed one clear story and a confident, brand-led feel.",
      approach: [
        { t: "One story", d: "A single headline, then services, proof and the tool, in that order." },
        { t: "Services as a system", d: "Design, AI development and Fullbound side by side, each with its own proof." },
        { t: "Work as proof", d: "Shipped sites shown large, right after the services." },
        { t: "Bold and dark", d: "A red glow on black that stays readable at every size." }
      ],
      flow: ["Land", "Understand the studio", "See the work", "Start a project"],
      screens: [
        { file: "services", title: "Services", text: "One studio, three ways to work, each with its own process and proof." },
        { file: "work", title: "Selected work", text: "Shipped products and sites as large cards." },
        { file: "tool", title: "Our tool", text: "ClientX introduced inside the studio’s story." }
      ],
      draft: true
    },
    {
      id: "sailtech",
      brand: {"colors": [["Background", "#FFFFFF"], ["Navy", "#004175"], ["Sky", "#B0D6E1"], ["Teal", "#1B8782"], ["Ink", "#253132"]], "source": "Sampled from the site's screens."},
      research: { users: "Independent hoteliers and restaurant owners.", methods: "" },
      name: "Sail", year: "2026", live: "https://sailtech.ai",
      kind: "Website design · AI SaaS", tag: "Hospitality AI · SaaS website",
      tagline: "Turning a complex AI offering into a clear, approachable story.",
      summary: "The website for Sail (Sailtech AI), a New York company that grows direct bookings for independent hotels and local visibility for restaurants.",
      role: "UX/UI design", client: "Sailtech AI, New York", platform: "SaaS website", duration: "2 weeks",
      services: ["UX/UI design", "Website design", "Responsive design"],
      myRole: "I designed the site’s UX and UI over two weeks, from the structure of the two audience paths to the final responsive layouts.",
      scope: ["Messaging structure", "Audience paths for hotels and restaurants", "Product presentation", "Page layouts and visual design", "Responsive design"],
      outcome: "A live site at sailtech.ai that explains the product to two audiences and leads each one to booking a call.",
      colors: { a: "#062a4f", b: "#0b4a86", accent: "#7cc4ff" },
      hero: { img: "img/sailtech/home.jpg", caption: "“De-risk your direct channel.”" },
      overview: "The client needed a site that could explain its technology without overwhelming visitors, and guide them from the first scroll to booking a call.",
      challenge: "The product was highly technical, and many visitors left before understanding what it did or who it was for.",
      approach: [
        { t: "Two audiences", d: "Separate paths for hoteliers and restaurateurs, each with the detail it needs." },
        { t: "Simpler messaging", d: "Lead with the outcome, then explain how it works." },
        { t: "Clear products", d: "Three products as three plain cards." },
        { t: "One next step", d: "A clear call to action on every section." }
      ],
      flow: ["Land", "Pick hotel or restaurant", "Understand the product", "Book a call"],
      screens: [
        { file: "audiences", title: "Two audiences", text: "Hoteliers and restaurateurs each get their own path." },
        { file: "products", title: "Products", text: "Pay per Stay, Reach and Maps as three plain cards." },
        { file: "markets", title: "Live in multiple markets", text: "A map that makes reach tangible." }
      ],
      draft: true
    },
    {
      id: "stagejoy",
      brand: {"colors": [["Linen", "#EEEDE9"], ["Taupe", "#87735E"], ["Walnut", "#5D442B"], ["Espresso", "#22170D"], ["Stone", "#B7AFA4"]], "type": [["Headings", "An elegant serif"], ["Text", "A clean sans"]], "source": "Sampled from the site's screens."},
      research: { users: "Real estate agents and home sellers.", methods: "" },
      name: "StageJoy", year: "2026", live: "https://stagejoy.com",
      kind: "Website design · Real estate", tag: "Website design · Premium visual direction",
      tagline: "A website designed to let the spaces do the talking.",
      summary: "A multi-page website for StageJoy, a San Diego home staging company, presenting its services, packages and recent work.",
      role: "UX/UI Designer and Framer Developer", client: "StageJoy, San Diego", platform: "Multi-page website",
      services: ["Website structure", "Page layouts", "Visual direction", "Responsive design", "Framer build"],
      myRole: "I worked on the website design and the Framer build, from the site structure to the final responsive pages.",
      scope: ["Website structure and page layouts", "Visual direction", "Responsive design", "Framer implementation"],
      outcome: "A cohesive multi-page website presenting the brand, its packages and its recent work, live at stagejoy.com.",
      colors: { a: "#2a221b", b: "#8a6a45", accent: "#e8c79b" },
      hero: { img: "img/stagejoy/home.jpg", caption: "“We create the feeling that sells a home.”" },
      overview: "StageJoy is a home staging brand. The site needed to present its services through a polished digital experience while staying easy to explore.",
      challenge: "Showcase the brand and its work while keeping the site easy to explore for agents and sellers.",
      approach: [
        { t: "Photography first", d: "Large, calm imagery so the rooms sell the service." },
        { t: "Clear packages", d: "Three tiers with what’s included, so pricing never surprises." },
        { t: "Before and after", d: "A slider that shows the change in one gesture." },
        { t: "Premium type", d: "An elegant serif for feeling, a clean sans for facts." }
      ],
      flow: ["Land", "See the work", "Compare packages", "Request a quote"],
      screens: [
        { file: "gallery", title: "Recent work", text: "A wall of staged rooms right under the hero." },
        { file: "services", title: "Services", text: "Full, partial and vacation rental staging as an accordion." },
        { file: "before-after", title: "Before and after", text: "A slider that shows the transformation in one gesture." }
      ],
      draft: true
    },
    {
      id: "marcadot",
      brand: {"colors": [["Black", "#080808"], ["Yellow", "#D9CB3A"], ["Off-white", "#F2F2F1"], ["Graphite", "#4E4D4C"]], "type": [["Headings", "An editorial serif"]], "source": "Sampled from the site's screens."},
      research: { users: "", methods: "" },
      name: "Marcadot", year: "2025",
      kind: "Website design · Marketing agency", tag: "Brand website · Visual direction",
      tagline: "A bold, expressive site for a youth and experiential marketing agency.",
      summary: "A brand website for Marcadot, a youth and experiential marketing agency in Canada. The site isn’t live yet.",
      role: "Website design", client: "Marcadot, Canada", platform: "Responsive website", duration: "7 days",
      services: ["UX/UI design", "Website design", "Visual direction", "Responsive design"],
      myRole: "I designed the website in seven days: the visual direction, the UX structure, the interface system and the responsive layouts.",
      scope: ["Visual direction", "UX structure", "Interface system", "Responsive design"],
      outcome: "A complete website design, ready to build. The site isn’t live yet, so the screens here come from its case study on continum.in.",
      colors: { a: "#0b0b0b", b: "#2b2b16", accent: "#ffd60a" },
      hero: { img: "img/marcadot/home.jpg", caption: "“We build experiences that stick.”" },
      overview: "Marcadot needed a website that presents its offering professionally while establishing a distinctive digital identity, as energetic and creative as the campaigns it runs.",
      challenge: "Balance brand expression with usability, so visitors understand the offering quickly.",
      approach: [
        { t: "Visual direction", d: "A consistent visual language: editorial serif, black and a yellow accent." },
        { t: "UX structure", d: "Information organised around the visitor journey." },
        { t: "Interface system", d: "Typography, spacing and content blocks that repeat." },
        { t: "Responsive", d: "A consistent experience across screen sizes." }
      ],
      flow: ["Land", "Feel the brand", "See what they offer", "Book a call"],
      screens: [
        { file: "cover", title: "Campaign wall", text: "Real activations as the backdrop for the brand." },
        { file: "own-attention", title: "Own attention", text: "A full-bleed statement that closes the story." }
      ],
      draft: true
    },
    {
      id: "ukgroups",
      brand: {"colors": [["Background", "#F0F0F0"], ["Maroon", "#541F11"], ["Clay", "#744A37"], ["Night", "#150809"], ["Steel", "#607894"]], "source": "Sampled from the site's screens."},
      research: { users: "Home buyers and investors in Hubballi and Dharwad.", methods: "" },
      name: "UK Groups",
      kind: "Website design · Real estate", tag: "Real estate · Website design",
      tagline: "Build your legacy in the heart of Hubballi-Dharwad.",
      summary: "The website for UK Groups, a real estate developer in Hubballi and Dharwad: residential plots, gated farmlands and an integrated township.",
      role: "Website design", client: "UK Groups, Hubballi-Dharwad", platform: "Responsive website",
      services: ["Website design", "Visual direction", "Responsive design"],
      myRole: "I designed the website: its structure, visual direction and responsive layouts.",
      scope: ["Website structure", "Visual direction", "Project and offer presentation", "Responsive design"],
      colors: { a: "#1a0d08", b: "#6b2a12", accent: "#ff9a5a" },
      hero: { img: "img/ukgroups/home.jpg", caption: "A night view of the city sets the tone for a local developer." },
      overview: "UK Groups sells plots, farmland and a township to home buyers and investors. The site had to build trust fast and make projects easy to compare.",
      challenge: "A lot of project detail (plot sizes, approvals, locations, amenities) had to stay readable, and trust had to come before any sales message.",
      approach: [
        { t: "Trust first", d: "Recognition and plain numbers right after the hero." },
        { t: "Offer by intent", d: "Plots, farmland and township as three clear paths." },
        { t: "Projects as cards", d: "Location, plot count and type on every card." },
        { t: "One next step", d: "Site visits and enquiries always within reach." }
      ],
      flow: ["Land", "Trust the developer", "Pick a project", "Book a site visit"],
      screens: [
        { file: "recognition", title: "Recognition", text: "Awards shown as tilted photo cards." },
        { file: "numbers", title: "In numbers", text: "Key figures in four calm tiles." },
        { file: "township", title: "The township", text: "A full-width film of the flagship project." }
      ],
      draft: true
    }
  ],

  /* Messages app: quick questions and answers, in Samiksha's words. */
  qa: [
    ["Are you open to work?", "I’m a Product Designer at Continum, and I’m open to opportunities worldwide. Email me if you have a role in mind."],
    ["What do you design?", "SaaS products, web apps, websites and landing pages."],
    ["What tools do you use?", "Figma and Framer most days, plus Canva and Shopify, and AI tools for research, ideation and rapid prototyping."],
    ["How can I reach you?", "Email or LinkedIn work best. Both are in Contact."]
  ]
};
