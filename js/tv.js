/* Samiksha·TV: the whole portfolio is an old TV you flip through by channel. */
(() => {
  const P = window.PORTFOLIO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad2 = n => String(n).padStart(2, "0");
  const shot = (c, s) => `img/${c.id}/${s.file}${s.dark ? "-dark" : ""}.jpg`;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- channel line-up ---------- */
  const CH = [
    { key: "home", name: "Hello", short: "HELLO" },
    { key: "guide", name: "TV Guide", short: "GUIDE" },
    ...P.cases.map(c => ({ key: c.id, name: c.name, short: c.name.toUpperCase(), c })),
    { key: "about", name: "About", short: "ABOUT" },
    { key: "contact", name: "Contact", short: "CONTACT" }
  ];
  CH.forEach((ch, i) => ch.n = i + 1);
  const byKey = k => CH.find(ch => ch.key === k);
  const N = CH.length;

  /* ---------- pieces ---------- */
  const figure = (src, cap, title) => `<figure class="shot"><button class="shot-img" data-zoom="${esc(src)}" data-cap="${esc(title ? title + ". " + (cap || "") : cap || "")}" aria-label="View ${esc(title || "screenshot")} larger"><img src="${esc(src)}" alt="${esc(title || cap || "")}" loading="lazy"></button>${title || cap ? `<figcaption>${title ? `<b>${esc(title)}</b> ` : ""}${esc(cap || "")}</figcaption>` : ""}</figure>`;
  const sec = (label, body) => body ? `<section class="seg"><h3 class="tt-label"><span>${esc(label)}</span></h3>${body}</section>` : "";
  const goBtn = (key, text, cls = "") => `<button class="tv-btn ${cls}" data-go="${key}">${text}</button>`;

  /* ---------- programmes ---------- */
  const R = {};

  R.home = () => {
    const p = P.person;
    return `<div class="home">
      <div class="home-copy">
        <p class="onair"><i></i>On air now</p>
        <h1 class="big">${esc(p.first)}<br>${esc(p.name.split(" ").slice(1).join(" "))}</h1>
        <p class="kicker">${esc(p.role)} · ${esc(p.city.split(",")[0])}</p>
        <p class="lede">${esc(p.intro.split(". ")[0])}. ${esc(p.since)}</p>
        <div class="row">${goBtn("guide", "Watch my work <span>CH 02</span>", "pri")}${goBtn("about", "About me <span>CH " + pad2(byKey("about").n) + "</span>")}</div>
      </div>
      <figure class="home-pic"><img src="${esc(P.media.portrait)}" alt="Portrait of ${esc(p.name)}"><figcaption><b>${esc(p.name)}</b>${esc(p.role)}</figcaption><span class="bug">LIVE</span></figure>
    </div>`;
  };

  R.guide = () => {
    const rows = CH.filter(ch => ch.c).map(ch => {
      const c = ch.c;
      return `<li><button class="g-row" data-go="${ch.key}" data-prev="${esc(c.hero?.img || "")}" data-tag="${esc(c.tagline || "")}" data-name="${esc(c.name)}">
        <span class="g-ch">${pad2(ch.n)}</span><b>${esc(c.name)}</b><em>${esc((c.kind || "").split("·").pop().trim())}</em><span class="g-yr">${esc(c.year || "")}</span></button></li>`;
    }).join("");
    const first = P.cases[0];
    return `<div class="guide">
      <div class="g-list">
        <h2 class="tt-title"><span>What's on</span> ${P.cases.length} programmes</h2>
        <ol>${rows}</ol>
        <p class="also">Also on: ${["home","about","contact"].map(k => { const c = byKey(k); return `<button data-go="${k}"><b>${pad2(c.n)}</b> ${esc(c.name)}</button>`; }).join("")}</p>
        <p class="hint">Pick a programme, or type its channel number.</p>
      </div>
      <aside class="g-prev" aria-hidden="true">
        <div class="g-thumb"><img src="${esc(first.hero?.img || "")}" alt=""></div>
        <p class="g-name">${esc(first.name)}</p>
        <p class="g-tag">${esc(first.tagline)}</p>
      </aside>
    </div>`;
  };

  R.case = c => {
    const ch = byKey(c.id);
    const prev = CH[(ch.n - 2 + N) % N], next = CH[ch.n % N];
    const facts = [["Role", c.role], ["Client", c.client], ["Platform", c.platform], ["Year", c.year], ["Time", c.duration]].filter(f => f[1]);
    const list = a => a?.length ? `<ul class="ticks">${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
    let h = `<article class="prog">
      <header class="prog-head">
        <p class="genre"><span>${esc(c.kind)}</span>${c.tag ? `<em>${esc(c.tag)}</em>` : ""}</p>
        <h1>${esc(c.name)}</h1>
        <p class="tagline">${esc(c.tagline)}</p>
        ${c.live ? `<a class="tv-btn pri" href="${esc(c.live)}" target="_blank" rel="noopener">Visit ${esc(c.live.replace(/^https?:\/\//, ""))} ↗</a>` : ""}
      </header>
      <dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}${c.services ? `<div class="wide"><dt>Services</dt><dd>${c.services.map(s => `<span class="chip">${esc(s)}</span>`).join("")}</dd></div>` : ""}</dl>
      ${c.hero?.img ? figure(c.hero.img, c.hero.caption) : ""}
      ${sec("The brief", `<p class="lede">${esc(c.summary)}</p><p>${esc(c.overview)}</p>${c.challenge ? `<p class="callout"><b>The challenge</b> ${esc(c.challenge)}</p>` : ""}`)}
      ${sec("My role", `<p>${esc(c.myRole)}</p>${list(c.scope)}`)}
      ${c.flow?.length ? sec("The flow", `<ol class="flow">${c.flow.map((f, i) => `<li><span>${pad2(i + 1)}</span>${esc(f)}</li>`).join("")}</ol>`) : ""}
      ${c.approach?.length ? sec("Approach", `<div class="approach">${c.approach.map((a, i) => `<div><span>${pad2(i + 1)}</span><b>${esc(a.t)}</b><p>${esc(a.d)}</p></div>`).join("")}</div>`) : ""}`;
    if (c.onboarding) {
      const o = c.onboarding;
      h += sec(o.title, `<p>${esc(o.intro)}</p><ol class="steps">${o.steps.map(([l, t], i) => `<li><span>${pad2(i + 1)}</span><b>${esc(l)}</b> ${esc(t)}</li>`).join("")}</ol>${o.shots?.length ? `<div class="grid">${o.shots.map(s => figure(s.src, s.text, s.title)).join("")}</div>` : ""}`);
    }
    if (c.screens?.length) h += sec("On screen", `<div class="grid">${c.screens.map(s => figure(shot(c, s), s.text, s.title)).join("")}</div>`);
    if (c.website) h += sec(c.website.title, `<p>${esc(c.website.intro)}</p><div class="grid">${c.website.shots.map(s => figure(s.src, s.text, s.title)).join("")}</div>`);
    if (c.facts?.length) h += sec("In numbers", `<div class="nums">${c.facts.map(([n, l]) => `<div><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join("")}</div>`);
    if (c.problems?.length) h += sec("Problems and fixes", `<div class="pf">${c.problems.map(([p, f]) => `<div><p class="p">${esc(p)}</p><p class="f">${esc(f)}</p></div>`).join("")}</div>`);
    if (c.palette) h += sec(c.palette.title, `<div class="swatches">${c.palette.swatches.map(([n, v]) => `<div><i style="background:${esc(v)}"></i><b>${esc(n)}</b><code>${esc(v)}</code></div>`).join("")}</div>`);
    if (c.ui || c.states) h += sec("Details", `${c.ui ? `<p><b>Interface.</b> ${esc(c.ui)}</p>` : ""}${c.states ? `<p><b>States.</b> ${esc(c.states)}</p>` : ""}`);
    if (c.outcome) h += sec("Outcome", `<p class="lede">${esc(c.outcome)}</p>`);
    if (c.note) h += `<p class="note">${esc(c.note)}</p>`;
    h += `<nav class="prog-nav">${goBtn(prev.key, `◂ CH ${pad2(prev.n)} ${esc(prev.name)}`)}${goBtn("guide", "TV Guide")}${goBtn(next.key, `CH ${pad2(next.n)} ${esc(next.name)} ▸`)}</nav></article>`;
    return h;
  };

  R.about = () => {
    const p = P.person, e = P.education;
    return `<article class="prog about">
      <header class="prog-head about-head">
        <img class="about-pic" src="${esc(P.media.portrait)}" alt="">
        <div><p class="genre"><span>Profile</span></p><h1>About me</h1><p class="tagline">${esc(p.headline)}</p></div>
      </header>
      ${sec("Hello", p.about.map(t => `<p>${esc(t)}</p>`).join(""))}
      ${sec("Experience", P.experience.map(x => `<div class="job"><p class="job-top"><b>${esc(x.role)}, ${esc(x.org)}</b><span>${esc(x.when)}</span></p><p>${esc(x.detail)}</p><ul class="ticks">${x.points.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>`).join(""))}
      ${sec("Skills", P.skills.map(g => `<div class="skill"><b>${esc(g.group)}</b><p>${g.items.map(i => `<span class="chip">${esc(i)}</span>`).join("")}</p></div>`).join(""))}
      ${sec("Tools", `<div class="tools">${P.tools.map(t => `<div><b>${esc(t.name)}</b><span>${esc(t.use)}</span></div>`).join("")}</div>`)}
      ${sec("How I work", `<ol class="flow">${P.process.map((f, i) => `<li><span>${pad2(i + 1)}</span>${esc(f)}</li>`).join("")}</ol>`)}
      ${sec("Education", `<p><b>${esc(e.degree)}</b><br>${esc(e.school)} · ${esc(e.when)} · ${esc(e.grade)}</p>`)}
      ${P.qa?.length ? sec("Questions", `<div class="qa">${P.qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>`) : ""}
      <nav class="prog-nav">${goBtn("guide", "◂ TV Guide")}${goBtn("contact", "Get in touch ▸", "pri")}</nav>
    </article>`;
  };

  R.contact = () => {
    const p = P.person;
    return `<div class="contact">
      <p class="onair pink"><i></i>Call now</p>
      <h1 class="big">Let's make<br>something.</h1>
      <p class="lede">${esc(p.availability)}. The fastest way to reach me is email.</p>
      <div class="mail"><a href="mailto:${esc(p.email)}">${esc(p.email)}</a><button class="tv-btn" data-copy="${esc(p.email)}">Copy</button></div>
      <div class="row">
        <a class="tv-btn pri" href="${esc(P.media.resumePdf)}" target="_blank" rel="noopener">Download résumé ↓</a>
        ${p.links.map(l => `<a class="tv-btn" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join("")}
      </div>
      <p class="small">${esc(p.city)} · ${esc(p.role)}</p>
    </div>`;
  };

  const render = ch => ch.c ? R.case(ch.c) : R[ch.key]();

  /* ---------- the set ---------- */
  const screen = $("#screen"), pic = $("#picture"), osd = $("#osd"), head = $("#tt-page"), clock = $("#tt-clock"), knob = $("#knob");
  let cur = null, on = false, osdT, tuneT;

  const showOSD = ch => {
    osd.innerHTML = `<b>CH ${pad2(ch.n)}</b><span>${esc(ch.short)}</span>`;
    osd.classList.remove("on"); void osd.offsetWidth; osd.classList.add("on");
    clearTimeout(osdT); osdT = setTimeout(() => osd.classList.remove("on"), 2600);
  };

  const tune = (ch, { push = true, quiet = false } = {}) => {
    if (!ch) return;
    if (!on) { power(true, ch); return; }
    const same = cur === ch;
    cur = ch;
    if (!quiet && !reduce) { screen.classList.remove("tuning"); void screen.offsetWidth; screen.classList.add("tuning"); clearTimeout(tuneT); tuneT = setTimeout(() => screen.classList.remove("tuning"), 420); }
    const paint = () => {
      pic.innerHTML = render(ch);
      pic.scrollTop = 0;
      head.textContent = "P" + (100 + ch.n);
      screen.dataset.ch = ch.key;
      document.title = ch.key === "home" ? `${P.person.name} · ${P.person.role}` : `${ch.name} · ${P.person.name}`;
      $$("[data-ch-btn]").forEach(b => b.classList.toggle("on", +b.dataset.chBtn === ch.n));
      knob.style.setProperty("--rot", (ch.n - 1) * (300 / (N - 1)) - 150 + "deg");
      wireGuide();
    };
    if (quiet || reduce) paint(); else setTimeout(paint, 140);
    if (!same || !quiet) showOSD(ch);
    if (push) history.replaceState(null, "", ch.key === "home" ? location.pathname : "#" + ch.key);
  };

  const step = d => tune(CH[((cur ? cur.n - 1 : 0) + d + N) % N]);

  const power = (want, ch) => {
    on = want ?? !on;
    document.documentElement.classList.toggle("tv-on", on);
    screen.classList.toggle("off", !on);
    $("#led").classList.toggle("on", on);
    if (on) {
      sessionStorage.setItem("sm-tv-on", "1");
      if (!reduce) { screen.classList.remove("booting"); void screen.offsetWidth; screen.classList.add("booting"); setTimeout(() => screen.classList.remove("booting"), 900); }
      tune(ch || cur || CH[0], { quiet: true });
      setTimeout(() => cur && showOSD(cur), reduce ? 0 : 650);
      pic.focus({ preventScroll: true });
    } else {
      sessionStorage.removeItem("sm-tv-on");
      osd.classList.remove("on");
    }
  };

  /* guide preview */
  function wireGuide() {
    const prev = $(".g-prev", pic); if (!prev) return;
    const img = $("img", prev), nm = $(".g-name", prev), tg = $(".g-tag", prev);
    const set = b => { img.src = b.dataset.prev; nm.textContent = b.dataset.name; tg.textContent = b.dataset.tag; $$(".g-row", pic).forEach(x => x.classList.toggle("hl", x === b)); };
    $$(".g-row", pic).forEach(b => { b.addEventListener("mouseenter", () => set(b)); b.addEventListener("focus", () => set(b)); });
    const f = $(".g-row", pic); if (f) f.classList.add("hl");
  }

  /* news ticker on the home channel */
  { const p = P.person; const t = [p.availability, `${p.role} at Continum`, "Based in " + p.city, p.since, ...P.stats.map(s => `${s.n} ${s.label.toLowerCase()}`), "Press G for the TV guide"].map(esc).join(" <i>✦</i> ");
    $("#ticker").innerHTML = `<div><span>${t} <i>✦</i> </span><span>${t} <i>✦</i> </span></div>`; }

  /* clock */
  const tick = () => { const d = new Date(); clock.innerHTML = `<span class="d">${d.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short" })} </span>${d.toLocaleTimeString("en-GB", { hour12: false })}`; };
  tick(); setInterval(tick, 1000);

  /* lightbox */
  const lb = $("#lightbox");
  const openLB = (src, cap) => { $("img", lb).src = src; $("p", lb).textContent = cap || ""; lb.hidden = false; $("button", lb).focus(); };
  const closeLB = () => { lb.hidden = true; $("img", lb).src = ""; };
  lb.addEventListener("click", e => { if (e.target === lb || e.target.closest("button")) closeLB(); });

  /* clicks */
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-go],[data-ch-btn],[data-act],[data-zoom],[data-copy]");
    if (!t) { if (!on && e.target.closest("#screen")) power(true); return; }
    if (t.dataset.go) tune(byKey(t.dataset.go));
    else if (t.dataset.chBtn) tune(CH[+t.dataset.chBtn - 1]);
    else if (t.dataset.zoom) openLB(t.dataset.zoom, t.dataset.cap);
    else if (t.dataset.copy) { navigator.clipboard?.writeText(t.dataset.copy); t.textContent = "Copied"; setTimeout(() => t.textContent = "Copy", 1500); }
    else {
      const a = t.dataset.act;
      if (a === "power") power();
      else if (a === "up") step(1);
      else if (a === "down") step(-1);
      else tune(byKey(a));
    }
  });

  /* number keys on the remote: type 1 then 0 for channel 10 */
  let digits = "", digT;
  const dial = d => {
    digits = (digits + d).slice(-2); clearTimeout(digT);
    if (on) { osd.innerHTML = `<b>CH ${digits.padEnd(2, "-")}</b>`; osd.classList.add("on"); }
    const n = +digits;
    const go = () => { const ch = CH[n - 1]; digits = ""; if (ch) tune(ch); else if (on && cur) showOSD(cur); };
    if (digits.length === 2 || n * 10 > N) go(); else digT = setTimeout(go, 900);
  };
  $$("[data-num]").forEach(b => b.addEventListener("click", () => dial(b.dataset.num)));

  document.addEventListener("keydown", e => {
    if (!lb.hidden) { if (e.key === "Escape") closeLB(); return; }
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest("input,textarea")) return;
    if (/^[0-9]$/.test(e.key)) { dial(e.key); return; }
    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); step(1); }
    else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); step(-1); }
    else if (e.key.toLowerCase() === "g") tune(byKey("guide"));
    else if (e.key.toLowerCase() === "p") power();
    else if (!on && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); power(true); }
  });

  /* swipe on the screen to change channel (phones) */
  let sx = 0, sy = 0;
  screen.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  screen.addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (on && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6 && !e.target.closest(".grid,.swatches")) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  /* remote number pad */
  if ($("#pad")) $("#pad").innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, ""].map(n => n === "" ? "<span></span>" : `<button data-num="${n}" aria-label="Number ${n}">${n}</button>`).join("");
  $$("#pad [data-num]").forEach(b => b.addEventListener("click", () => dial(b.dataset.num)));

  /* start: a link to a channel turns the TV straight on */
  const fromHash = () => byKey(decodeURIComponent(location.hash.slice(1)).replace(/^ch-?/, "")) || CH[+location.hash.replace(/\D/g, "") - 1];
  addEventListener("hashchange", () => { const ch = fromHash(); if (ch && ch !== cur) tune(ch, { push: false }); });
  const start = fromHash();
  if (start || sessionStorage.getItem("sm-tv-on")) power(true, start || CH[0]);
  else { cur = CH[0]; knob.style.setProperty("--rot", "-150deg"); }
})();
