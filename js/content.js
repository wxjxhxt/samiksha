/*
  Everything a visitor reads lives in this file.
  Edit the text here; the layout and the "Mac" behaviour live in app.js.

  MEDIA: drop files into /media and put their paths below (see README.md).
  DRAFT NOTES: while `showDraftNotes` is true, yellow "draft" notes and empty
  placeholder slots are shown. Set it to false once every case study has been
  checked against the real project.
*/
window.PORTFOLIO = {
  showDraftNotes: true,

  media: {
    portrait: "",        // e.g. "media/portrait.jpg"  (square, at least 600x600)
    introVideo: "",      // e.g. "media/intro.mp4"     (about 1 minute)
    introPoster: "",     // e.g. "media/intro-poster.jpg"
    resumePdf: ""        // e.g. "media/Samiksha-Malge-Resume.pdf"
  },

  person: {
    name: "Samiksha Malge",
    first: "Samiksha",
    initials: "SM",
    role: "Product Designer",
    city: "Bengaluru, India",
    timezone: "Asia/Kolkata",
    availability: "Open to Saudi Arabia and global opportunities",
    since: "Designing interfaces since August 2023.",
    intro: "I design products around how people think, work and interact. I’m a Product Designer focused on UX, product workflows and web applications, from understanding the problem to structuring journeys and designing intuitive experiences.",
    about: [
      "I’m a product designer in Bengaluru working on SaaS products, web apps and responsive websites.",
      "I’m comfortable taking work from requirements to final handoff, working closely with founders, clients and developers along the way."
    ],
    email: "samiksha.malge27@gmail.com",
    links: [
      { label: "LinkedIn", url: "https://www.linkedin.com/in/samikshamalge", note: "Work history and updates" },
      { label: "Dribbble", url: "https://dribbble.com/imsamiksha", note: "Selected screens and shots" },
      { label: "Medium", url: "https://medium.com/@samiksha.malge27", note: "Writing about design" }
    ]
  },

  stats: [
    { n: "9", label: "Projects contributed to", icon: "briefcase" },
    { n: "6", label: "Projects shipped", icon: "layers" },
    { n: "50+", label: "Screens and pages", icon: "screen" }
  ],

  experience: [
    {
      role: "Product Designer", org: "Continum", when: "Oct 2025 to now",
      detail: "Full-time since October 2025. Contract from 2023 to mid-2025.",
      points: [
        "9 projects: 5 for clients, 4 internal. Contributed to 6 shipped.",
        "More than 50 screens and pages.",
        "Worked with founders, clients and developers from requirements to delivery."
      ]
    },
    {
      role: "UI/UX Designer", org: "ProfitEdge", when: "Aug to Dec 2023",
      detail: "Trading platform, now SharkFunded.",
      points: ["Organised financial data into structured layouts, with wireframes, screen variations, components and interface states."]
    }
  ],

  education: {
    degree: "B.E. Computer Science and Engineering",
    school: "Sri Krishna Institute of Technology, Bengaluru",
    when: "2021 to 2025",
    grade: "CGPA 9.01/10"
  },

  skills: [
    { group: "Product design", items: ["UI/UX", "User flows", "Journey mapping", "Information architecture", "Interaction design"] },
    { group: "Process", items: ["User research", "Wireframing", "Prototyping", "Usability testing", "Design systems", "Handoff"] },
    { group: "Web", items: ["Responsive design", "Landing pages", "Typography", "Visual design", "CMS"] }
  ],
  tools: [
    { name: "Figma", use: "Product design, prototyping, components" },
    { name: "Framer", use: "Websites, CMS and responsive builds" },
    { name: "Canva", use: "Visual assets" },
    { name: "Shopify", use: "Store pages" },
    { name: "AI tools", use: "Research, ideation, content, rapid prototyping and automation" }
  ],
  process: ["Understand the problem", "Map users and flows", "Wireframe", "Prototype", "Test", "Design system and handoff"],

  /* Case studies. `draft: true` shows the yellow note while showDraftNotes is on. */
  cases: [
    {
      id: "fullbound", name: "Fullbound", tag: "Customer acquisition · Product UX",
      short: "Customer acquisition platform, at Continum",
      role: "Product Designer", platform: "Web app and website", where: "Continum",
      colors: ["#1f5135", "#5fae6e"], featured: "wide",
      brief: "Outbound sales, paid acquisition and conversion tracking needed to work as one product with a website that explains it.",
      did: "Designed the website and product interfaces for lead generation, LinkedIn outreach, paid advertising and conversion tracking, including page layouts and user flows.",
      overview: "A customer acquisition platform covering lead generation, LinkedIn outreach, paid advertising and conversion tracking. I worked on the website and the product interfaces.",
      users: "Sales and marketing teams running outbound and paid campaigns.",
      flow: ["Set up campaign", "Find leads", "Run outreach and ads", "Track conversions", "Adjust"],
      problems: [
        ["Several channels can feel like separate tools.", "One navigation structure and shared patterns for campaigns, leads and results."],
        ["Campaign setup asks for many decisions at once.", "Break setup into ordered steps with a review before launch."],
        ["Raw numbers do not tell a user what to do next.", "Lead with conversion status, then let people open the detail."],
        ["Visitors need to understand a broad product quickly.", "Organise website pages by use: outbound sales, paid acquisition and conversion."]
      ],
      ui: "Reusable tables, filters, status labels and cards. A clear type hierarchy and one primary action per screen.",
      states: "No campaigns yet, loading data, a disconnected account and a failed send.",
      lean: ["Outbound and paid work is hard to follow across channels.", "More campaigns launched and reviewed in one place", "see what is working without switching tools", "a shared campaign and conversion view", "Users want one place for all channels.", "Five user interviews and a clickable prototype."],
      /* Screens from the Fullbound product, shown with its sample workspace data. */
      screens: [
        { file: "sales-3", title: "Home", text: "The day at a glance: the next call, today's to-dos and the pipeline." },
        { file: "sales-2", title: "Leads pipeline", text: "Leads as cards on a board, one column per stage, with value and owner." },
        { file: "sales-1", title: "Leads list", text: "The same leads as a dense table with saved views, filters and stage chips." },
        { file: "outreach-2", title: "Forms", text: "A form builder with a live preview of what a lead sees." },
        { file: "outreach-1", title: "Sequences", text: "Email follow-up steps, enrolment and a preview as a chosen lead." },
        { file: "content-calendar-1", title: "Content calendar", text: "Posts planned across channels on a month view." },
        { file: "documents-1", title: "Proposals and invoices", text: "Proposals, invoices and their status in one place." },
        { file: "reports-1", title: "Reports", text: "Lead, booking, show and win figures, with what stands out called out in words." },
        { file: "client-reports-1", title: "Client reports", text: "A period report written for a client, ready to share." }
      ],
      draft: true
    },
    {
      id: "clientx", name: "ClientX", tag: "B2B SaaS · Lead qualification and sales workflows",
      short: "B2B SaaS, at Continum",
      role: "Product Designer", platform: "Web app", where: "Continum",
      colors: ["#4b3fd6", "#8b7cf6"], featured: "wide",
      brief: "Teams needed to qualify leads, book demos and manage what came in.",
      did: "Designed product workflows and interfaces for lead qualification, demo booking and lead management.",
      overview: "Product interfaces for a B2B SaaS covering lead qualification, demo booking and lead management.",
      users: "Sales teams handling inbound leads, and prospects booking a demo.",
      flow: ["Lead arrives", "Qualify", "Book demo", "Assign owner", "Follow up"],
      problems: [
        ["Long qualification forms lose people.", "Ask only what affects routing and group the questions in short steps."],
        ["Booking can feel disconnected from qualification.", "Move qualified leads straight to available time slots."],
        ["Teams can miss which lead needs attention.", "A lead list with status, owner and next action, plus filters."],
        ["Details get scattered.", "One lead view holding answers, bookings and history."]
      ],
      ui: "Consistent status colours backed by text labels, compact rows for scanning and clear form errors.",
      states: "Unqualified lead, no available slots, rescheduled demo and empty pipeline.",
      lean: ["Qualified leads can be lost between forms, booking and follow up.", "More qualified visitors booking a demo", "book a time as soon as they qualify", "scheduling inside the qualification flow", "People will answer questions before seeing time slots.", "Compare a short and a long form prototype with users."],
      wire: "form", screens: [], draft: true
    },
    {
      id: "skit", name: "SKIT", tag: "Education · Website UX",
      short: "Institutional website",
      role: "Product Designer, design and Framer build", platform: "Responsive website", where: "Client project",
      colors: ["#7a6a5c", "#c9b8a6"], featured: "row",
      brief: "The institute needed a responsive site it could update itself.",
      did: "Designed and built it in Framer: page layouts, navigation, responsive design and CMS.",
      overview: "The institutional website, designed and developed in Framer with page layouts, navigation, responsive design and CMS.",
      users: "Prospective students, parents, current students and staff.",
      flow: ["Land", "Choose a section", "Find programme or notice", "Act or contact"],
      problems: [
        ["Institutes hold a lot of information for different audiences.", "Group navigation around what visitors come to do."],
        ["Dense pages are hard to read on phones.", "Single column layouts, short sections and a simple menu."],
        ["Updates should not require a redesign.", "CMS collections and templates for content that repeats."]
      ],
      ui: "A consistent grid, readable body text, strong contrast and repeatable page sections.",
      states: "Long titles, missing images, empty notice lists and small screens.",
      lean: ["Visitors struggle when institute information is spread out.", "More visitors finding information without calling the office", "find what they need on a phone", "task based navigation", "Our menu labels match how visitors think.", "A tree test with students and parents."],
      wire: "site", screens: [], draft: true
    },
    {
      id: "profitedge", name: "ProfitEdge", tag: "Trading · Product UX",
      short: "Trading platform, Aug to Dec 2023 (now SharkFunded)",
      role: "UI/UX Designer", platform: "Trading platform", where: "ProfitEdge",
      colors: ["#0f3d2e", "#2f8f68"], featured: "row",
      brief: "Financial information had to be easy to read and move through.",
      did: "Organised data into structured layouts, and made wireframes, screen variations, components and interface states.",
      overview: "Interfaces for a trading platform, now SharkFunded. I organised financial information, made wireframes and variations, and designed components and states.",
      users: "Traders checking their accounts and activity.",
      flow: ["Sign in", "View account", "Read performance", "Inspect detail", "Take action"],
      problems: [
        ["Financial screens carry many values at once.", "Group related figures and place the most used ones first."],
        ["Gains and losses must not rely on colour alone.", "Pair colour with signs and labels."],
        ["People compare numbers quickly.", "Right aligned figures, equal width digits and consistent units."],
        ["Actions can behave differently by context.", "Design default, hover, disabled, loading and error states."]
      ],
      ui: "Structured tables, summary cards, consistent spacing and reusable components.",
      states: "New account, delayed data, rejected action and very large values.",
      lean: ["Dense financial data slows people down.", "Fewer errors and support questions about account data", "understand their position quickly", "a summary view with detail on demand", "Traders agree on which figures matter most.", "Ask traders to rank figures, then test a prototype."],
      wire: "table", screens: [], draft: true
    }
  ],

  /* Extra shots for the Design Archive. Add { title, src } items; empty src shows a slot while drafts are on. */
  archive: [
    { title: "Fullbound website", src: "" },
    { title: "ClientX lead management", src: "" },
    { title: "ClientX demo booking", src: "" },
    { title: "SKIT website", src: "" },
    { title: "ProfitEdge trading screens", src: "" }
  ],

  /* Messages app: quick questions and answers, all in Samiksha's words. */
  qa: [
    ["Are you open to work?", "I’m a Product Designer at Continum, and I’m open to opportunities in Saudi Arabia and globally. Email me if you have a role in mind."],
    ["What do you design?", "SaaS products, web apps, websites and landing pages."],
    ["What tools do you use?", "Figma and Framer most days, plus Canva and Shopify, and AI tools for research, ideation and rapid prototyping."],
    ["How can I reach you?", "Email or LinkedIn work best. Both are in Contact."]
  ]
};
