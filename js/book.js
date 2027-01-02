/* Samiksha's portfolio as a ring binder: spreads on desktop, single pages on phones. */
(() => {
  const P = window.PORTFOLIO, me = P.person;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad2 = n => String(n).padStart(2, "0");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const years = P.cases.map(c => +c.year).filter(Boolean);
  const span = `${Math.min(2023, ...years)} to ${Math.max(...years)}`;
  const kindOf = c => (c.kind || "").split("·").pop().trim();

  /* ---------- page pieces ---------- */
  const head = (a, b) => `<div class="ph"><span>${esc(a)}</span><span>${esc(b)}</span></div>`;
  const fig = (im, cls = "") => im ? `<figure class="fg ${cls}"><button class="zoom" data-zoom="${esc(im.src)}" data-cap="${esc([im.title, im.text].filter(Boolean).join(". "))}" aria-label="${esc((im.title || "Screen") + ", see it large")}"><img src="${esc(im.src)}" alt="${esc(im.title || "")}" loading="lazy"></button>${im.title || im.text ? `<figcaption>${im.title ? `<b>${esc(im.title)}</b> ` : ""}${esc(im.text || "")}</figcaption>` : ""}</figure>` : "";
  const dl = rows => `<dl class="meta">${rows.filter(r => r[1]).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join("")}</dl>`;

  /* ---------- the pages ---------- */
  const pages = [];   // { sec, html, kind }
  const sections = []; // { id, name, start }
  let curSub = null;
  const add = (sec, html, kind = "text") => pages.push({ sec, html, kind, sub: curSub });

  // 0, inside cover: who she is
  add("contents", `<div class="pg intro">
    <p class="kick">Selected work, ${span}</p>
    <h1>${esc(me.name)}</h1>
    <div class="intro-mid"><p class="lead">${esc(me.role)} in ${esc(me.city.split(",")[0])}. ${esc(me.intro.split(". ")[0])}.</p>
      <figure class="portrait"><img src="${esc(P.media.portrait)}" alt="${esc(me.name)}"></figure></div>
    ${dl([["Now", `${esc(me.role)}, Continum`], ["Based in", esc(me.city)], ["Open to", `<i class="dot"></i>${esc(me.availability.replace(/^Open to /i, ""))}`]])}
  </div>`);

  // 1, contents
  const contentsAt = pages.length;
  add("contents", "");

  const detailed = c => {
    curSub = c.id;
    const name = c.name, sub = [kindOf(c), c.year].filter(Boolean).join(", ");
    const imgs = [];
    const fb = c.id === "fullbound";
    const scr = (c.screens || []).map(x => ({ src: `img/${c.id}/${x.file}${x.dark ? "-dark" : ""}.jpg`, title: x.title, text: x.text, tag: fb ? "Earlier UI" : "" }));
    let ba = null;
    if (fb && c.hero?.img) {
      const home = scr.findIndex(x => /sales-3/.test(x.src));
      ba = { before: home >= 0 ? scr.splice(home, 1)[0] : null, after: { src: c.hero.img, title: "My day", text: c.hero.caption, tag: "New UI" } };
    } else if (c.hero?.img) imgs.push({ src: c.hero.img, title: "", text: c.hero.caption });
    scr.forEach(x => imgs.push(x));
    (c.onboarding?.shots || []).forEach(x => imgs.push(Object.assign({}, x, fb ? { tag: "New UI" } : {})));
    (c.website?.shots || []).forEach(x => imgs.push(Object.assign({ tag: "Website" }, x)));
    const H = head(name, sub);
    let k = 0; const next = () => imgs[k++];
    const shotFig = im => `<figure class="sf"><button class="zoom" data-zoom="${esc(im.src)}" data-cap="${esc([name, im.title, im.text].filter(Boolean).join(". "))}" aria-label="${esc((im.title || name) + ", see it large")}"><img src="${esc(im.src)}" alt="${esc(im.title || name)}" loading="lazy"></button><figcaption>${im.tag ? `<em class="tagx ${im.tag === "New UI" || im.tag === "After" ? "new" : ""}">${esc(im.tag)}</em>` : ""}${im.title ? `<b>${esc(im.title)}</b>` : ""}<span>${esc(im.text || "")}</span></figcaption></figure>`;

    const inl = im => im ? shotFig(im).replace('class="sf"', 'class="sf inl"') : "";
    add(c.id, `<div class="pg">${H}<div class="open"><h2>${esc(c.tagline)}</h2><p class="lead">${esc(c.summary)}</p></div>${inl(next())}
      ${dl([["Client", esc(c.client)], ["Role", esc(c.role)], ["Platform", esc(c.platform)], ["Time", esc(c.duration)], ["Services", esc((c.services || []).join(", "))]])}</div>`);
    const shots = (list, title) => add(c.id, `<div class="pg shots n${list.length}">${H}${title ? `<h3>${esc(title)}</h3>` : ""}<div class="shots-in">${list.map(shotFig).join("")}</div></div>`, "shots");
    const full = im => shots([im]);
    const rest = () => {
      while (imgs.length - k >= 2) shots([next(), next()]);
      if (k < imgs.length) {
        const im = next(), sc = "";
        add(c.id, `<div class="pg shots n1">${H}<div class="shots-in">${shotFig(im)}</div>${sc}</div>`, "shots");
      }
    };
    if (ba) shots([Object.assign({}, ba.before, { tag: "Before", title: "Home, earlier UI" }), Object.assign({}, ba.after, { tag: "After", title: "My day, new UI" })].filter(x => x.src), "Before and after");
    add(c.id, `<div class="pg">${H}<p class="kick sm">Discover</p><div class="cols"><section><h3>The brief</h3><p>${esc(c.overview)}</p></section>${c.challenge ? `<section><h3>The challenge</h3><p>${esc(c.challenge)}</p></section>` : ""}</div>${inl(next())}</div>`);
    const resultImg = imgs.length - k >= 1 ? imgs.pop() : null;
    {
      const r = c.research || {};
      const sparse = (r.users ? 1 : 0) + Math.min((c.problems || []).length, 4) < 3;
      const resImg = sparse && (imgs.length - k) % 2 === 1 ? next() : null;
      const pains = (c.problems || []).length ? c.problems : (c.challenge ? [[c.challenge, ""]] : []);
      add(c.id, `<div class="pg ux">${H}<p class="kick sm">Define · UX research</p>
        ${r.users ? `<section><h3>Who it’s for</h3><p>${esc(r.users)}</p></section>` : ""}
        ${pains.length ? `<section><h3>Pain points</h3><ul class="pains">${pains.slice(0, 4).map(([pp, f]) => `<li><b>${esc(pp)}</b>${f ? `<span>${esc(f)}</span>` : ""}</li>`).join("")}</ul></section>` : ""}
        ${c.flow?.length ? `<section><h3>The journey</h3><ol class="journey">${c.flow.map((f, i) => `<li><em>${pad2(i + 1)}</em>${esc(f)}</li>`).join("")}</ol></section>` : ""}
        ${r.methods ? `<section><h3>How I learned this</h3><p>${esc(r.methods)}</p></section>` : ""}
        ${c.scope?.length && !c.onboarding ? `<section class="scope-sec"><h3>Scope</h3><ul class="journey">${c.scope.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>` : ""}${inl(resImg)}</div>`);
    }
    if (c.brand?.colors?.length) {
      const b = c.brand, gf = ["Schibsted Grotesk", "Hanken Grotesk", "Fraunces"];
      const dark = hx => { const n = parseInt(hx.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 140; };
      add(c.id, `<div class="pg brand">${H}<p class="kick sm">Deliver · Brand guidelines</p><h3>Colour</h3>
        <ul class="sw">${b.colors.map(([n, hx]) => `<li style="background:${esc(hx)};color:${dark(hx) ? "#fff" : "#1d1f24"}"><b>${esc(n)}</b><span>${esc(hx)}</span></li>`).join("")}</ul>
        ${b.type?.length ? `<h3>Type</h3><ul class="ty">${b.type.map(([r, f]) => `<li><em style="${gf.includes(f) ? `font-family:'${f}',serif` : /serif/i.test(f) && !/sans/i.test(f) ? "font-family:Georgia,serif" : ""}">Aa</em><span><b>${esc(f)}</b>${esc(r)}</span></li>`).join("")}</ul>` : ""}
        <p class="src">${esc(b.source)}</p></div>`);
    }
    add(c.id, `<div class="pg">${H}<p class="kick sm">Develop</p><section><h3>My role</h3><p>${esc(c.myRole)}</p></section>
      ${c.approach?.length ? `<section><h3>The idea</h3><ol class="steps">${c.approach.slice(0, 4).map(a => `<li><span><b>${esc(a.t)}</b>${esc(a.d)}</span></li>`).join("")}</ol></section>` : ""}
</div>`);
    const extraImg = (imgs.length - k) % 2 === 1 ? next() : null;
    if (c.onboarding) {
      const o = c.onboarding;
      add(c.id, `<div class="pg">${H}<p class="kick sm">Develop</p><section><h3>${esc(o.title)}</h3><p>${esc(o.intro)}</p></section><ol class="mini">${o.steps.map(([l, t]) => `<li><b>${esc(l)}</b><span>${esc(t)}</span></li>`).join("")}</ol>
        ${c.scope?.length ? `<section class="scope-sec"><h3>Scope</h3><p class="scope-line">${c.scope.map(esc).join(" · ")}</p></section>` : ""}</div>`);
    }
    rest();
    const stats = c.facts?.length ? `<div class="stats">${c.facts.slice(0, 3).map(([n, l]) => `<div><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join("")}</div>` : "";
    const pf = !stats && c.problems?.length ? `<ul class="pf">${c.problems.slice(0, 3).map(([p, f]) => `<li><span>${esc(p)}</span>${esc(f)}</li>`).join("")}</ul>` : "";
    add(c.id, `<div class="pg">${H}<p class="kick sm">Deliver</p><section><h3>The result</h3><p class="lead sm">${esc(c.outcome || c.myRole)}</p></section>${stats}${extraImg && resultImg ? `<div class="duo">${[extraImg, resultImg].map(shotFig).join("")}</div>` : resultImg ? inl(resultImg) : pf}
      ${dl([["Platform", esc(c.platform)], ["Services", esc((c.services || []).join(", "))], ["Live", c.live ? `<a href="${esc(c.live)}" target="_blank" rel="noopener">${esc(c.live.replace(/^https?:\/\//, ""))} ↗</a>` : ""]])}</div>`);
    curSub = null;
  };


  /* short entry for a project outside the two case studies */
  const short = (c, nx) => {
    curSub = c.id;
    const name = c.name, sub = [kindOf(c), c.year].filter(Boolean).join(", "), H = head(name, sub);
    const imgs = [];
    if (c.hero?.img) imgs.push({ src: c.hero.img, title: "", text: c.hero.caption });
    (c.screens || []).forEach(x => imgs.push({ src: `img/${c.id}/${x.file}${x.dark ? "-dark" : ""}.jpg`, title: x.title, text: x.text }));
    (c.website?.shots || []).forEach(x => imgs.push(Object.assign({}, x)));
    let k = 0; const next = () => imgs[k++];
    const fig = im => im ? `<figure class="sf inl"><button class="zoom" data-zoom="${esc(im.src)}" data-cap="${esc([name, im.title, im.text].filter(Boolean).join(". "))}" aria-label="${esc((im.title || name) + ", see it large")}"><img src="${esc(im.src)}" alt="${esc(im.title || name)}" loading="lazy"></button><figcaption>${im.title ? `<b>${esc(im.title)}</b>` : ""}<span>${esc(im.text || "")}</span></figcaption></figure>` : "";
    add(c.id, `<div class="pg">${H}<div class="open"><h2>${esc(c.tagline)}</h2><p class="lead">${esc(c.summary)}</p></div>${fig(next())}
      ${dl([["Client", esc(c.client)], ["Role", esc(c.role)], ["Services", esc((c.services || []).join(", "))], ["Live", c.live ? `<a href="${esc(c.live)}" target="_blank" rel="noopener">${esc(c.live.replace(/^https?:\/\//, ""))} ↗</a>` : ""]])}</div>`);
    const chips = c.brand?.colors?.length ? `<div class="chips">${c.brand.colors.map(([n, hx]) => `<span title="${esc(n)} ${esc(hx)}" style="background:${esc(hx)}"></span>`).join("")}<em>Brand colours</em></div>` : "";
    add(c.id, `<div class="pg wk">${H}<section><h3>What I did</h3><p>${esc(c.myRole)}</p></section>
      ${c.approach?.length ? `<section><h3>The idea</h3><ol class="steps two">${c.approach.slice(0, 4).map(a => `<li><span><b>${esc(a.t)}</b>${esc(a.d)}</span></li>`).join("")}</ol></section>` : ""}
      <div class="duo">${imgs.slice(k, k + 2).map(im => fig(im).replace('class="sf inl"', 'class="sf"')).join("")}</div>
      <div class="foot">${chips}${nx ? `<button class="nextp" data-proj="${esc(nx.id)}">Next: ${esc(nx.name)} →</button>` : `<button class="nextp" data-go="cases">Next: the case studies →</button>`}</div></div>`);
    curSub = null;
  };

  const isCase = c => ["fullbound", "skit"].includes(c.id);
  const works = P.cases.filter(c => !isCase(c)), studies = ["fullbound", "skit"].map(id => P.cases.find(c => c.id === id)).filter(Boolean);
  const subStart = {};

  // work: an index of the six shorter projects, then one spread each
  const worksAt = pages.length, projectsAt = worksAt;
  sections.push({ id: "works", name: "Work", start: worksAt });
  const thumb = c => c.hero?.img || `img/${c.id}/${(c.screens || [])[0]?.file}.jpg`;
  const wIndex = pages.length;
  add("works", "");
  add("works", `<div class="pg projects">${head("Work", "Six projects")}<ul class="grid g3">${works.map(c => `<li><button data-proj="${esc(c.id)}"><img src="${esc(thumb(c))}" alt="" loading="lazy"><b>${esc(c.name)}</b><span>${esc([kindOf(c), c.year].filter(Boolean).join(", "))}</span></button></li>`).join("")}</ul></div>`);
  works.forEach((c, n) => { subStart[c.id] = pages.length; short(c, works[n + 1]); });
  pages[wIndex].html = `<div class="pg">${head("Work", "Six projects")}<div class="open"><h2>Work</h2><p class="lead">Six shorter projects, one spread each: what it is, what I did and the screens. The two deep dives live under Case studies.</p></div>
    <ol class="toc sm">${works.map(c => `<li><button data-proj="${esc(c.id)}"><b>${esc(c.name)}</b><span>${esc(kindOf(c))}</span><em>${subStart[c.id]}</em></button></li>`).join("")}</ol></div>`;
  if (pages.length % 2) add("works", `<div class="pg blank"></div>`);

  // case studies, each closing on a page that points to the next one
  const casesAt = pages.length;
  sections.push({ id: "cases", name: "Case studies", start: casesAt });
  add("cases", `<div class="pg">${head("Case studies", "Two deep dives")}<div class="open"><h2>Case studies</h2><p class="lead">Two projects from the first question to the shipped product: research, structure, design and what came of it.</p></div>
    <ul class="csl">${studies.map(c => `<li><button data-proj="${esc(c.id)}"><img src="${esc(thumb(c))}" alt="" loading="lazy"><span><b>${esc(c.name)}</b>${esc(c.tagline)}</span></button></li>`).join("")}</ul></div>`);
  studies.forEach((c, n) => {
    subStart[c.id] = pages.length; detailed(c);
    const nx = studies[n + 1];
    curSub = c.id;
    const card = nx
      ? `<button class="upnext" data-proj="${esc(nx.id)}"><img src="${esc(thumb(nx))}" alt=""><span><em>Next case study</em><b>${esc(nx.name)}</b>${esc(nx.tagline)}<i>Read it →</i></span></button>`
      : `<button class="upnext" data-go="about"><img src="${esc(P.media.portrait)}" alt=""><span><em>Up next</em><b>About me</b>Who I am and how I design.<i>Meet Samiksha →</i></span></button>`;
    add(c.id, `<div class="pg endcase">${head(c.name, "End of case study")}<p class="kick sm">The end</p><h2>That’s the ${esc(c.name)} case study.</h2>
      <p class="lead sm">Thanks for reading. ${nx ? "There’s one more." : "Next, a little about me."}</p>${card}
      <div class="foot"><button class="nextp ghost" data-proj="${esc(c.id)}">← Back to the start</button><button class="nextp ghost" data-go="works">All work</button></div></div>`);
    curSub = null;
  });

  // about
  const aboutAt = pages.length;
  sections.push({ id: "about", name: "About", start: aboutAt });
  const clients = [...new Set(P.cases.map(c => c.client.replace(/\s*\(.*\)/, "").split(",")[0]))].join(", ");
  const e = P.education;
  add("about", `<div class="pg">${head("About", "CV and contact")}<div class="open"><h2>${esc(me.headline)}</h2><p class="lead sm">${esc(me.about[0])}</p></div>
    <dl class="meta cv">${P.experience.map(x => `<div><dt>${esc(x.when)}</dt><dd><b>${esc(x.org)}</b><span>${esc(x.role)}</span></dd></div>`).join("")}
      <div><dt>2023 to 2025</dt><dd><b>Continum</b><span>Product Designer, contract</span></dd></div>
      <div><dt>${esc(e.when)}</dt><dd><b>${esc(e.school.split(",")[0])}</b><span>${esc(e.degree)}, ${esc(e.grade)}</span></dd></div></dl>
    <p class="clients"><b>Clients</b> ${esc(clients)}.</p></div>`);
  add("about", `<div class="pg fill">${head("About", "Skills and tools")}<section><h3>How I work</h3><p class="lead sm">${esc(me.about[1])}</p></section>
    <div class="skills big">${P.skills.map(g => `<div><h4>${esc(g.group)}</h4><p>${g.items.map(esc).join(", ")}</p></div>`).join("")}</div>
    <section class="tools-sec"><h3>Tools</h3>${dl(P.tools.map(t => [t.name, esc(t.use)]))}</section></div>`);
  // how she designs
  const steps = [
    ["Understand the problem", "Requirements, goals and constraints, worked out with founders, clients and developers."],
    ["Map users and flows", "Who uses it, what they come to do and where they get stuck, as user flows and journeys."],
    ["Wireframe", "Structure and information hierarchy before any visual design."],
    ["Prototype", "Clickable flows in Figma, or a real build in Framer for websites."],
    ["Test", "Check the flows with the people involved and fix what slows them down."],
    ["Design system and handoff", "Reusable components, states and specs, so the build matches the design."]
  ];
  add("process", `<div class="pg">${head("Process", "How I design")}<div class="open"><h2>How I design</h2><p class="lead sm">${esc(me.intro.split(". ").slice(1).join(". "))}</p></div>
    <ol class="steps proc">${steps.slice(0, 3).map(([t, d]) => `<li><span><b>${esc(t)}</b>${esc(d)}</span></li>`).join("")}</ol></div>`);
  add("process", `<div class="pg fill">${head("Process", "How I design")}<ol class="steps proc" start="4">${steps.slice(3).map(([t, d]) => `<li><span><b>${esc(t)}</b>${esc(d)}</span></li>`).join("")}</ol>
    <section class="tools-sec"><h3>Tools</h3>${dl(P.tools.map(t => [t.name, esc(t.use)]))}</section></div>`);

  const contactAt = pages.length;
  sections.push({ id: "contact", name: "Contact", start: contactAt });
  add("about", `<div class="pg contact">${head("Contact", "Say hello")}<div class="open"><h2>Let’s make something together.</h2><p class="lead sm">${esc(me.availability)}. Email is the quickest way to reach me.</p></div>
    <a class="mail" href="mailto:${esc(me.email)}">${esc(me.email)}</a>
    <div class="links">${me.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join("")}</div>
    <a class="btn" href="${esc(P.media.resumePdf)}" target="_blank" rel="noopener">Download resume</a>
    ${dl([["Based in", esc(me.city)], ["Time zone", "India Standard Time, UTC+5:30"]])}</div>`);
  add("contact", `<div class="pg full closing"><img src="${esc(P.media.portrait)}" alt="${esc(me.name)}"><div class="closing-txt">${dl([["Now", `${esc(me.role)}, Continum`], ["Open to", `<i class="dot"></i>${esc(me.availability.replace(/^Open to /i, ""))}`]])}</div></div>`, "image");
  const resumeAt = pages.length;
  sections.push({ id: "resume", name: "Resume", start: resumeAt });
  const ex = P.experience[0];
  add("resume", `<div class="pg resume">${head("Resume", "Product Designer")}<div class="open"><h2>Resume</h2><p class="lead sm">${esc(me.intro)}</p></div>
    <dl class="meta cv"><div><dt>${esc(ex.when)}</dt><dd><b>${esc(ex.org)}</b><span>${esc(ex.role)}, full-time</span></dd></div>
      <div><dt>2023 to 2025</dt><dd><b>Continum</b><span>Product Designer, contract</span></dd></div>
      <div><dt>${esc(P.education.when)}</dt><dd><b>${esc(P.education.school.split(",")[0])}</b><span>${esc(P.education.degree)}, ${esc(P.education.grade)}</span></dd></div></dl>
    <ul class="pains">${ex.points.map(x => `<li><b>${esc(x)}</b></li>`).join("")}</ul>
    </div>`);
  add("resume", `<div class="pg resume">${head("Resume", "One page, PDF")}<a class="doc" href="${esc(P.media.resumePdf)}" target="_blank" rel="noopener" aria-label="Open the resume PDF"><img src="media/resume-preview.jpg" alt="The one-page resume"></a>
    <div class="foot"><span class="src">One page, PDF</span><a class="btn" href="${esc(P.media.resumePdf)}" target="_blank" rel="noopener">Download resume</a></div></div>`);
  if (pages.length % 2) add("resume", `<div class="pg blank"></div>`);

  // contents page, now that page numbers are known
  pages[contentsAt].html = `<div class="pg">${head("Contents", span)}<h2 class="big">Contents</h2>
    <ol class="toc">${sections.map(x => `<li><button data-page="${x.start}"><b>${esc(x.name)}</b><span>${esc(({ works: "Six shorter projects", cases: "Fullbound and SKIT in depth", about: "Who I am and how I design", contact: "Say hello", resume: "Experience and download" })[x.id] || "")}</span><em>${x.start}</em></button></li>`).join("")}</ol>
    <div class="feat"><p class="kick sm">Start with the case studies</p><ul>${studies.map(c => `<li><button data-proj="${esc(c.id)}"><img src="${esc(thumb(c))}" alt=""><b>${esc(c.name)}</b><span>${esc(kindOf(c))}</span></button></li>`).join("")}</ul></div></div>`;

  /* ---------- the guide beside the binder ---------- */
  const guideLook = () => matchMedia("(max-width: 760px)").matches
    ? { stand: "center", look: "up", size: "tiny", framing: "compact" }
    : { stand: "center", look: "left", size: "tiny", framing: "wide" };
  let guide = null, said = "";
  try {
    if (window.SoftCharacter && !matchMedia("(max-width: 760px)").matches) guide = SoftCharacter.mount($("#stage"), Object.assign({
      says: "", followCues: false, bubbleLayer: true, thoughts: "drift", smile: false,
      sky: "#EBCDE8", skyWarm: "#E6D3F4", thoughtColors: ["#9FE0AC", "#FADB79", "#9DB6FF", "#FFB489", "#D9ADF2"],
      character: { eyes: true, eyeColor: "#1F1A2B", body: "#A3AEF2", bodyLight: "#ECDDF4", glow: "#F26A4F", glowHalo: "#F3A0BE", softness: 25 },
      bubble: { show: true, color: "#1F1A2B", fill: "rgba(255,255,255,0.8)", stay: "always", topInset: 80 },
      motion: { followCursor: true, grain: 55, quality: "auto" }
    }, guideLook()));
  } catch (err) { guide = null; }
  const say = t => { if (guide && t !== said) { said = t; guide.say(t); } };
  const lineFor = i => {
    if (!open) return "Hi! I’m Samiksha’s little guide. Tap the binder to open her work.";
    if (i < (sections[0]?.start ?? 2)) return "This is everything she’s worked on. Pick a tab, or turn the page.";
    if (i >= resumeAt) return "Her resume, with a download if you want to keep it.";
    if (i >= contactAt) return "She’s open to global opportunities. Say hello, she reads every email.";
    if (i >= aboutAt) return /Process/.test(pages[i]?.html.slice(0, 80)) ? "This is how she works, from the first question to the handoff." : "That’s Samiksha. She designs SaaS products, web apps and websites.";
    if (i < worksAt + 2) return "Six shorter projects. Tap one to jump straight to it.";
    if (pages[i]?.html.includes("endcase")) return "That’s the end of this one. The next is right there.";
    const c = P.cases.find(x => x.id === pages[i]?.sub);
    return c ? `${c.name}. ${c.tagline}` : "";
  };

  /* ---------- the binder ---------- */
  const book = $("#book"), L = $("#L"), R = $("#R"), tabs = $("#tabs"), where = $("#where"), cover = $("#cover"), back = $("#backcover"), sheet = $("#sheet"), menuBtn = $("#menu");
  const single = () => matchMedia("(max-width: 760px)").matches;
  let cur = 0, open = false, busy = false, atBack = false; // cur = page index (left page of spread on desktop)

  const pageHTML = i => {
    if (i < 0 || i >= pages.length) return "";
    const p = pages[i], side = i % 2 ? "r" : "l";
    return `<article class="page ${side} ${p.kind}" data-i="${i}">${p.html}${i > 0 && p.kind !== "image" ? `<span class="no">${i}</span>` : p.kind === "image" && i > 0 ? `<span class="no on-img">${i}</span>` : ""}</article>`;
  };
  const secOf = i => [...sections].reverse().find(s => i >= s.start);
  const label = i => {
    const s = secOf(i); if (!s || i < (sections[0]?.start ?? 2)) return "Contents";
    const sb = pages[i]?.sub || (single() ? null : pages[i + 1 - 2 * (i % 2)]?.sub);
    const c = sb && P.cases.find(x => x.id === sb);
    const all = pages.map((p, k) => k).filter(k => c ? pages[k].sub === sb : secOf(k) === s && !pages[k].sub), n = all.indexOf(i) + 1;
    const d = single() ? 1 : 2;
    const tot = Math.ceil(all.length / d), at = Math.max(1, Math.ceil(n / d));
    return `${c ? `${s.name} · ${c.name}` : s.name}${tot > 1 ? `, ${at} of ${tot}` : ""}`;
  };

  const paint = () => {
    if (single()) { L.innerHTML = ""; R.innerHTML = pageHTML(cur); }
    else { const l = cur - (cur % 2); L.innerHTML = pageHTML(l); R.innerHTML = pageHTML(l + 1); }
    const right = single() ? cur : cur - (cur % 2) + 1;
    tabs.innerHTML = sections.map((s, k) => `<button class="tab ${s.start <= right - (single() ? 0 : 1) ? "left" : "right"} ${secOf(cur) === s ? "on" : ""}" style="--k:${k};--n:${sections.length}" data-page="${s.start}"><span>${esc(s.name)}</span></button>`).join("");
    where.textContent = atBack ? "The end" : open ? label(cur) : "Open the cover";
    say(lineFor(cur));
    document.title = open && secOf(cur) ? `${secOf(cur).name} · ${me.name}` : `${me.name} · ${me.role}`;
  };

  const flip = (to, dir) => {
    if (busy) return;
    to = Math.max(0, Math.min(pages.length - 1, to));
    if (!single()) to -= to % 2;
    const from = single() ? cur : cur - (cur % 2);
    if (to === from) return;
    dir = dir || (to > from ? 1 : -1);
    if (reduce) { cur = to; paint(); sync(); return; }
    busy = true;
    if (single()) {
      const old = R.firstElementChild?.cloneNode(true);
      cur = to; paint();
      if (old) {
        const leaf = document.createElement("div"); leaf.className = "leaf one " + (dir > 0 ? "fwd" : "back");
        leaf.append(old); book.append(leaf);
        const done = () => { if (!leaf.isConnected) return; leaf.remove(); busy = false; }; leaf.addEventListener("animationend", done, { once: true }); setTimeout(done, 900);
      } else busy = false;
      sync(); return;
    }
    const leaf = document.createElement("div");
    leaf.className = "leaf " + (dir > 0 ? "fwd" : "back");
    if (dir > 0) {
      leaf.innerHTML = `<div class="face front">${pageHTML(from + 1)}</div><div class="face backf">${pageHTML(to)}</div>`;
      R.innerHTML = pageHTML(to + 1);
    } else {
      leaf.innerHTML = `<div class="face front">${pageHTML(from)}</div><div class="face backf">${pageHTML(to + 1)}</div>`;
      L.innerHTML = pageHTML(to);
    }
    book.append(leaf);
    const done = () => { if (!leaf.isConnected) return; cur = to; paint(); leaf.remove(); busy = false; }; leaf.addEventListener("animationend", done, { once: true }); setTimeout(done, 1100);
    cur = to; where.textContent = label(to); say(lineFor(to)); sync();
  };
  const sync = () => history.replaceState(null, "", cur === 0 ? location.pathname : "#p" + cur);
  const lastStart = () => single() ? pages.length - 1 : (pages.length - 1) - ((pages.length - 1) % 2);
  const step = d => {
    if (busy) return;
    if (atBack) { if (d < 0) openBack(); return; }
    if (!open) { if (d > 0) openCover(); return; }
    const from = single() ? cur : cur - (cur % 2);
    if (d < 0 && from === 0) return closeCover();
    if (d > 0 && from >= lastStart()) return closeBack();
    flip(single() ? cur + d : cur - (cur % 2) + d * 2, d);
  };
  // close to the front cover (from page 1) or the back cover (after the last page)
  const closeCover = () => {
    open = false; busy = true;
    cover.hidden = false; cover.classList.remove("opening");
    document.documentElement.classList.remove("opened");
    if (!reduce) { cover.classList.add("closing"); setTimeout(() => { cover.classList.remove("closing"); busy = false; }, 900); } else busy = false;
    cur = 0; paint(); history.replaceState(null, "", location.pathname);
  };
  const closeBack = () => {
    atBack = true; busy = true;
    back.hidden = false; back.classList.remove("opening");
    document.documentElement.classList.add("atback");
    if (!reduce) { back.classList.add("closing"); setTimeout(() => { back.classList.remove("closing"); busy = false; }, 900); } else busy = false;
    paint(); history.replaceState(null, "", "#end");
  };
  const openBack = () => {
    atBack = false; document.documentElement.classList.remove("atback");
    if (!reduce) { back.classList.add("opening"); busy = true; setTimeout(() => { back.hidden = true; back.classList.remove("opening"); busy = false; }, 900); } else back.hidden = true;
    paint(); sync();
  };

  const openCover = (to = 0) => {
    if (atBack) { atBack = false; document.documentElement.classList.remove("atback"); back.hidden = true; }
    if (open) return flip(to);
    open = true; cur = Math.max(0, to); if (!single()) cur -= cur % 2;
    document.documentElement.classList.add("opened");
    paint();
    cover.classList.remove("closing"); if (!reduce) { cover.classList.add("opening"); setTimeout(() => { if (open) cover.hidden = true; }, 1000); } else cover.hidden = true;
    sync();
  };

  /* ---------- events ---------- */
  document.addEventListener("click", ev => {
    if (ev.target.closest("#menu")) { toggleMenu(); return; }
    if (!sheet.hidden && !ev.target.closest("#sheet")) toggleMenu(false);
    const t = ev.target.closest("[data-page],[data-go],[data-proj],[data-zoom],#prev,#next,#cover,#backcover");
    if (t && t.closest("#sheet")) toggleMenu(false);
    if (!t) {
      const pg = ev.target.closest(".page"); if (!pg || ev.target.closest("a,button") || single()) return;
      step(pg.classList.contains("r") ? 1 : -1); return;
    }
    if (t.id === "cover") openCover();
    else if (t.id === "backcover") openBack();
    else if (t.id === "prev") step(-1);
    else if (t.id === "next") step(1);
    else if (t.dataset.zoom) zoom(t.dataset.zoom, t.dataset.cap);
    else if (t.dataset.proj) { const to = subStart[t.dataset.proj] ?? projectsAt; open ? flip(to) : openCover(to); }
    else if (t.dataset.go) { ev.preventDefault(); if (t.dataset.go === "home") { if (atBack) { atBack = false; document.documentElement.classList.remove("atback"); back.hidden = true; } if (open) closeCover(); return; }
      const to = { projects: worksAt, works: worksAt, work: worksAt, cases: casesAt, about: aboutAt, contact: contactAt, resume: resumeAt }[t.dataset.go] ?? 0; open ? flip(to) : openCover(to); }
    else openCover(+t.dataset.page);
  });
  document.addEventListener("keydown", ev => {
    if (!sheet.hidden && ev.key === "Escape") { toggleMenu(false); menuBtn.focus(); return; }
    if (!lb.hidden) { if (ev.key === "Escape") closeZoom(); return; }
    if (ev.key === "ArrowRight") step(1);
    else if (ev.key === "ArrowLeft") step(-1);
    else if (!open && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); openCover(); }
  });
  let sx = 0, sy = 0;
  book.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  book.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1); }, { passive: true });
  let wasSingle = single();
  addEventListener("resize", () => { if (single() !== wasSingle) { wasSingle = single(); if (!wasSingle) cur -= cur % 2; guide?.set(guideLook()); paint(); } });

  /* phone menu: a sheet of sections just above the page-turn pill */
  const toggleMenu = on => {
    on = on ?? sheet.hidden; sheet.hidden = !on; menuBtn.setAttribute("aria-expanded", on);
    if (on) { const s = secOf(cur); sheet.querySelectorAll("a").forEach(a => a.classList.toggle("on", open && !!s && a.dataset.go === ({ works: "works", cases: "cases", about: "about", contact: "contact", resume: "resume" })[s.id])); sheet.querySelector("a")?.focus(); }
  };

  /* zoom */
  const lb = $("#lightbox");
  const zoom = (src, cap) => { $("img", lb).src = src; $("p", lb).textContent = cap || ""; lb.hidden = false; $("button", lb).focus(); };
  const closeZoom = () => { lb.hidden = true; $("img", lb).src = ""; };
  lb.addEventListener("click", e => { if (e.target === lb || e.target.closest("button")) closeZoom(); });

  /* start */
  $("#cover-name").textContent = me.name;
  $("#cover-sub").textContent = `Selected work, ${span}`;
  { // cover art: "meadow" (her own artwork) or "dream" (soft blurred blooms)
    const art = new URLSearchParams(location.search).get("cover") || "dream";
    $("#cover").classList.add("art", "art-" + art);
    $("#cover-photo").src = art === "dream" ? "img/cover-dream.svg" : "img/cover-meadow.jpg";
    $("#cover-photo").alt = art === "dream" ? "" : "Hey, I’m Samiksha, a product designer!";
    if (art === "dream") { $("#cover-name").textContent = me.first; $("#cover-sub").textContent = "a product designer!"; }
  }
  const h = location.hash.slice(1), byId = sections.find(s => s.id === h);
  const startAt = byId ? byId.start : h in subStart ? subStart[h] : /^p\d+$/.test(h) ? +h.slice(1) : h === "case-studies" ? casesAt : h === "work" ? worksAt : null;
  paint();
  if (startAt !== null) { cover.hidden = true; openCover(startAt); }
})();
