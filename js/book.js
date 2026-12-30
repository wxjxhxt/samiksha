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
  const add = (sec, html, kind = "text") => pages.push({ sec, html, kind });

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

  P.cases.forEach(c => {
    const name = c.name, sub = [kindOf(c), c.year].filter(Boolean).join(", ");
    const imgs = [];
    if (c.hero?.img) imgs.push({ src: c.hero.img, title: "", text: c.hero.caption });
    (c.screens || []).forEach(s => imgs.push({ src: `img/${c.id}/${s.file}.jpg`, title: s.title, text: s.text }));
    (c.onboarding?.shots || []).forEach(s => imgs.push(s));
    (c.website?.shots || []).forEach(s => imgs.push(s));
    const start = pages.length;
    sections.push({ id: c.id, name, start });
    const H = head(name, sub);
    let k = 0; const next = () => imgs[k++];

    add(c.id, `<div class="pg">${H}<div class="open"><h2>${esc(c.tagline)}</h2><p class="lead">${esc(c.summary)}</p></div>
      ${dl([["Client", esc(c.client)], ["Role", esc(c.role)], ["Platform", esc(c.platform)], ["Time", esc(c.duration)], ["Services", esc((c.services || []).join(", "))]])}</div>`);
    const full = im => add(c.id, `<div class="pg full"><button class="zoom bleed" data-zoom="${esc(im.src)}" data-cap="${esc([name, im.title, im.text].filter(Boolean).join(". "))}" aria-label="${esc((im.title || name) + ", see it large")}"><img src="${esc(im.src)}" alt="${esc(im.title || name)}"></button><p class="cap"><b>${esc(name)}</b> ${esc(im.title ? im.title + ". " + (im.text || "") : im.text || "")}</p></div>`, "image");
    if (imgs.length) full(next());
    add(c.id, `<div class="pg">${H}<div class="cols"><section><h3>The brief</h3><p>${esc(c.overview)}</p></section>${c.challenge ? `<section><h3>The challenge</h3><p>${esc(c.challenge)}</p></section>` : ""}</div></div>`);
    if (k < imgs.length) full(next());
    add(c.id, `<div class="pg">${H}<section><h3>My role</h3><p>${esc(c.myRole)}</p></section>
      ${c.approach?.length ? `<section><h3>The idea</h3><ol class="steps">${c.approach.slice(0, 4).map(a => `<li><span><b>${esc(a.t)}</b>${esc(a.d)}</span></li>`).join("")}</ol></section>` : ""}</div>`);
    if (c.onboarding) {
      const o = c.onboarding;
      add(c.id, `<div class="pg">${H}<section><h3>${esc(o.title)}</h3><p>${esc(o.intro)}</p></section><ol class="mini">${o.steps.map(([l, t]) => `<li><b>${esc(l)}</b><span>${esc(t)}</span></li>`).join("")}</ol></div>`);
    }
    if (c.flow?.length) add(c.id, `<div class="pg">${H}<section><h3>The flow</h3><ol class="flow">${c.flow.map((f, i) => `<li><em>${pad2(i + 1)}</em>${esc(f)}</li>`).join("")}</ol></section>${c.scope?.length ? `<section><h3>Scope</h3><p class="scope">${c.scope.map(esc).join(" · ")}</p></section>` : ""}</div>`);
    while (k < imgs.length) full(next());
    const stats = c.facts?.length ? `<div class="stats">${c.facts.slice(0, 3).map(([n, l]) => `<div><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join("")}</div>` : "";
    const pf = !stats && c.problems?.length ? `<ul class="pf">${c.problems.slice(0, 3).map(([p, f]) => `<li><span>${esc(p)}</span>${esc(f)}</li>`).join("")}</ul>` : "";
    add(c.id, `<div class="pg">${H}<section><h3>The result</h3><p class="lead sm">${esc(c.outcome || c.myRole)}</p></section>${stats}${pf}
      ${dl([["Platform", esc(c.platform)], ["Services", esc((c.services || []).join(", "))], ["Live", c.live ? `<a href="${esc(c.live)}" target="_blank" rel="noopener">${esc(c.live.replace(/^https?:\/\//, ""))} ↗</a>` : ""]])}</div>`);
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
  add("about", `<div class="pg">${head("About", "Skills and tools")}<section><h3>How I work</h3><p>${esc(me.about[1])}</p><ol class="flow inline">${P.process.map((f, i) => `<li><em>${pad2(i + 1)}</em>${esc(f)}</li>`).join("")}</ol></section>
    <div class="skills">${P.skills.map(g => `<div><h4>${esc(g.group)}</h4><p>${g.items.map(esc).join(", ")}</p></div>`).join("")}</div>
    ${dl(P.tools.map(t => [t.name, esc(t.use)]))}</div>`);
  const contactAt = pages.length;
  add("about", `<div class="pg contact">${head("Contact", "Say hello")}<div class="open"><h2>Let’s make something together.</h2><p class="lead sm">${esc(me.availability)}. Email is the quickest way to reach me.</p></div>
    <a class="mail" href="mailto:${esc(me.email)}">${esc(me.email)}</a>
    <div class="links">${me.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join("")}</div>
    <a class="btn" href="${esc(P.media.resumePdf)}" target="_blank" rel="noopener">Download résumé</a>
    ${dl([["Based in", esc(me.city)], ["Time zone", "India Standard Time, UTC+5:30"]])}</div>`);
  add("about", `<div class="pg full closing"><img src="${esc(P.media.portrait)}" alt="${esc(me.name)}"><div class="closing-txt">${dl([["Now", `${esc(me.role)}, Continum`], ["Before", "Contract designer, Continum"], ["Open to", `<i class="dot"></i>${esc(me.availability.replace(/^Open to /i, ""))}`]])}</div></div>`, "image");
  if (pages.length % 2) add("about", `<div class="pg blank"></div>`);

  // contents page, now that page numbers are known
  pages[contentsAt].html = `<div class="pg">${head("Contents", span)}<h2 class="big">Selected<br>work</h2>
    <ol class="toc">${sections.map(s => { const c = P.cases.find(x => x.id === s.id); return `<li><button data-page="${s.start}"><b>${esc(s.name)}</b><span>${c ? esc([kindOf(c), c.year].filter(Boolean).join(", ")) : "CV and contact"}</span><em>${s.start}</em></button></li>`; }).join("")}</ol>
    <p class="hint">Pick a tab, or turn the page.</p></div>`;

  /* ---------- the guide beside the binder ---------- */
  const guideLook = () => matchMedia("(max-width: 760px)").matches
    ? { stand: "center", look: "up", size: "tiny", framing: "compact" }
    : { stand: "center", look: "left", size: "tiny", framing: "wide" };
  let guide = null, said = "";
  try {
    if (window.SoftCharacter) guide = SoftCharacter.mount($("#stage"), Object.assign({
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
    if (i >= contactAt) return "She’s open to global opportunities. Say hello, she reads every email.";
    if (i >= aboutAt) return "That’s Samiksha. She designs SaaS products, web apps and websites.";
    const c = P.cases.find(x => x.id === secOf(i)?.id);
    return c ? `${c.name}. ${c.tagline}` : "";
  };

  /* ---------- the binder ---------- */
  const book = $("#book"), L = $("#L"), R = $("#R"), tabs = $("#tabs"), where = $("#where"), cover = $("#cover");
  const single = () => matchMedia("(max-width: 760px)").matches;
  let cur = 0, open = false, busy = false; // cur = page index (left page of spread on desktop)

  const pageHTML = i => {
    if (i < 0 || i >= pages.length) return "";
    const p = pages[i], side = i % 2 ? "r" : "l";
    return `<article class="page ${side} ${p.kind}" data-i="${i}">${p.html}${i > 0 && p.kind !== "image" ? `<span class="no">${i}</span>` : p.kind === "image" && i > 0 ? `<span class="no on-img">${i}</span>` : ""}</article>`;
  };
  const secOf = i => [...sections].reverse().find(s => i >= s.start);
  const label = i => {
    const s = secOf(i); if (!s || i < (sections[0]?.start ?? 2)) return "Contents";
    const all = pages.map((p, k) => k).filter(k => secOf(k) === s), n = all.indexOf(i) + 1;
    return `${s.name}, ${Math.ceil(n / (single() ? 1 : 2))} of ${Math.ceil(all.length / (single() ? 1 : 2))}`;
  };

  const paint = () => {
    if (single()) { L.innerHTML = ""; R.innerHTML = pageHTML(cur); }
    else { const l = cur - (cur % 2); L.innerHTML = pageHTML(l); R.innerHTML = pageHTML(l + 1); }
    const right = single() ? cur : cur - (cur % 2) + 1;
    tabs.innerHTML = sections.map((s, k) => `<button class="tab ${s.start <= right - (single() ? 0 : 1) ? "left" : "right"} ${secOf(cur) === s ? "on" : ""}" style="--k:${k};--n:${sections.length}" data-page="${s.start}"><span>${esc(s.name)}</span></button>`).join("");
    where.textContent = open ? label(cur) : "Open the cover";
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
  const step = d => { if (!open) return openCover(); flip(single() ? cur + d : cur - (cur % 2) + d * 2, d); };

  const openCover = (to = 0) => {
    if (open) return flip(to);
    open = true; cur = Math.max(0, to); if (!single()) cur -= cur % 2;
    document.documentElement.classList.add("opened");
    paint();
    if (!reduce) { cover.classList.add("opening"); setTimeout(() => cover.hidden = true, 1000); } else cover.hidden = true;
    sync();
  };

  /* ---------- events ---------- */
  document.addEventListener("click", ev => {
    const t = ev.target.closest("[data-page],[data-go],[data-zoom],#prev,#next,#cover");
    if (!t) {
      const pg = ev.target.closest(".page"); if (!pg || ev.target.closest("a,button") || single()) return;
      step(pg.classList.contains("r") ? 1 : -1); return;
    }
    if (t.id === "cover") openCover();
    else if (t.id === "prev") step(-1);
    else if (t.id === "next") step(1);
    else if (t.dataset.zoom) zoom(t.dataset.zoom, t.dataset.cap);
    else if (t.dataset.go) { ev.preventDefault(); const to = { work: contentsAt, about: aboutAt, contact: contactAt }[t.dataset.go] ?? 0; open ? flip(to) : openCover(to); }
    else openCover(+t.dataset.page);
  });
  document.addEventListener("keydown", ev => {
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

  /* zoom */
  const lb = $("#lightbox");
  const zoom = (src, cap) => { $("img", lb).src = src; $("p", lb).textContent = cap || ""; lb.hidden = false; $("button", lb).focus(); };
  const closeZoom = () => { lb.hidden = true; $("img", lb).src = ""; };
  lb.addEventListener("click", e => { if (e.target === lb || e.target.closest("button")) closeZoom(); });

  /* start */
  $("#cover-name").textContent = me.name;
  $("#cover-sub").textContent = `Selected work, ${span}`;
  const h = location.hash.slice(1), byId = sections.find(s => s.id === h);
  const startAt = byId ? byId.start : /^p\d+$/.test(h) ? +h.slice(1) : h === "about" ? aboutAt : h === "contact" ? contactAt : h === "work" ? contentsAt : null;
  paint();
  if (startAt !== null) { cover.hidden = true; openCover(startAt); }
})();
