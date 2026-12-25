/* Samiksha's portfolio: a small Mac-style desktop.
   Content comes from content.js (window.PORTFOLIO), icons from icons.js. */
{
const P = window.PORTFOLIO, I = window.ICONS, root = document.documentElement;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const isPhone = () => matchMedia("(max-width:760px)").matches;
const reduced = () => root.classList.contains("reduce") || matchMedia("(prefers-reduced-motion:reduce)").matches;
const store = {
  get(k, d) { try { const v = localStorage.getItem("sm-" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("sm-" + k, JSON.stringify(v)); } catch {} }
};
const L = I.line;
const draftOn = !!P.showDraftNotes;
const draft = t => draftOn ? `<p class="draft">${esc(t)}</p>` : "";
const caseById = id => P.cases.find(c => c.id === id);

/* ---------- Toast ---------- */
let toastT;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2200); }
async function copy(text, done) {
  try { await navigator.clipboard.writeText(text); toast(done); }
  catch { toast("Copy didn’t work here. The text is: " + text); }
}

/* ---------- Preferences: theme, accent, motion, widgets ---------- */
const prefs = { theme: store.get("theme", "auto"), accent: store.get("accent", "#0a7aff"), reduce: store.get("reduce", false), widgets: store.get("widgets", true) };
const mqDark = matchMedia("(prefers-color-scheme:dark)");
function isDark() {
  if (prefs.theme !== "auto") return prefs.theme === "dark";
  const host = root.dataset.theme; // a host page may set data-theme
  if (host === "dark") return true; if (host === "light") return false;
  return mqDark.matches;
}
function applyPrefs() {
  root.classList.toggle("dark", isDark());
  root.classList.toggle("reduce", !!prefs.reduce);
  root.classList.toggle("nowidgets", !prefs.widgets);
  root.style.setProperty("--accent", prefs.accent);
  $$("img[data-light]").forEach(setThemeSrc);
  $$("[data-pref-theme]").forEach(b => b.setAttribute("aria-pressed", b.dataset.prefTheme === prefs.theme));
  $$("[data-pref-accent]").forEach(b => b.setAttribute("aria-pressed", b.dataset.prefAccent === prefs.accent));
}
function setPref(k, v) { prefs[k] = v; store.set(k, v); applyPrefs(); }
mqDark.addEventListener?.("change", applyPrefs);
new MutationObserver(applyPrefs).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

/* Theme-aware screenshots: <img data-light data-dark>, with a slot if the file is missing */
function setThemeSrc(img) { const s = isDark() && img.dataset.dark ? img.dataset.dark : img.dataset.light; if (img.getAttribute("src") !== s) img.src = s; }
function shotImg(file, alt, extra = "") {
  return `<img data-light="img/fullbound/${file}.jpg" data-dark="img/fullbound/${file}-dark.jpg" alt="${esc(alt)}" loading="lazy" ${extra}>`;
}
document.addEventListener("error", e => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.dataset.light || img.dataset.failed) return;
  img.dataset.failed = 1;
  const slot = document.createElement("div");
  slot.className = "missing";
  slot.style.cssText = "position:absolute;inset:0;display:grid;place-content:center;text-align:center;padding:12px;font-size:12.5px;color:var(--mut);background:var(--win2)";
  slot.textContent = draftOn ? `Screen to add: ${img.alt}` : img.alt;
  const host = img.parentElement; if (getComputedStyle(host).position === "static") host.style.position = "relative";
  if (!host.style.minHeight && !host.offsetHeight) host.style.minHeight = "160px";
  img.style.visibility = "hidden"; host.append(slot);
}, true);

/* ---------- Portrait ---------- */
function portrait() {
  const m = P.media;
  return `<div class="portrait">${m.portrait ? `<img src="${esc(m.portrait)}" alt="Portrait of ${esc(P.person.name)}">` : `<span class="mono" aria-hidden="true">${esc(P.person.initials)}</span><span class="sr">${esc(P.person.name)}</span>${draftOn ? '<span class="slot-note">Portrait goes here</span>' : ""}`}</div>`;
}

/* ---------- Illustrations ---------- */
function wire(t) {
  const r = (x, y, w, h, f = "#e3e7ee") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${f}"/>`, A = "#6674d9", n = a => [...Array(a).keys()];
  const b = {
    form: r(24, 40, 80, 10) + n(3).map(i => r(24, 62 + i * 32, 120, 22)).join("") + r(24, 160, 120, 22, A) + r(166, 40, 136, 142, "#f0f2f7") + n(12).map(i => r(178 + i % 4 * 30, 66 + Math.floor(i / 4) * 34, 24, 24, i == 6 ? A : "#d9deea")).join(""),
    site: r(14, 38, 40, 10, A) + n(4).map(i => r(172 + i * 34, 40, 26, 6)).join("") + r(14, 58, 292, 62, "#d9deea") + r(30, 74, 120, 10, "#fff") + r(30, 94, 56, 14, A) + n(3).map(i => r(14 + i * 100, 132, 92, 50)).join(""),
    table: n(3).map(i => r(14 + i * 100, 38, 92, 36) + r(22 + i * 100, 50, 46, 8, A)).join("") + n(5).map(i => r(14, 86 + i * 20, 292, 15, i ? "#f0f2f7" : "#d9deea") + r(22, 90 + i * 20, 60, 6, "#c3c9d8") + r(240, 90 + i * 20, 50, 6, i % 2 ? "#4bae7d" : A)).join("")
  };
  return `<svg class="wire" viewBox="0 0 320 196" role="img" aria-label="Illustrative wireframe">${r(0, 0, 320, 196, "#fff")}${["#ff5f57", "#febc2e", "#28c840"].map((f, i) => `<circle cx="${14 + i * 11}" cy="15" r="3.5" fill="${f}"/>`).join("")}${b[t] || b.form}</svg>`;
}
const thumbs = {
  clientx: () => `<div class="thumb th-clientx"><div class="mini" aria-hidden="true"><aside><b>ClientX</b><span class="on">Leads</span><span>Companies</span><span>Deals</span><span>Automations</span></aside><section><h5>Leads</h5><div class="kpis"><div><small>Qualified</small><strong>128</strong><em>+12%</em></div><div><small>In progress</small><strong>64</strong></div><div><small>Converted</small><strong>32</strong></div></div></section></div><span class="tagchip">Illustrative</span></div>`,
  fullbound: () => `<div class="thumb th-shot">${shotImg("reports-1", "Fullbound reports screen", 'style="width:170%;left:-22%;top:-52%"')}</div>`,
  skit: () => `<div class="thumb th-skit"><svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sk1" x1="0" x2="1"><stop stop-color="#f4f6f8"/><stop offset="1" stop-color="#b9c1c9"/></linearGradient><linearGradient id="sk2" x1="0" x2="1"><stop stop-color="#9aa4ae"/><stop offset="1" stop-color="#e5e9ed"/></linearGradient></defs><path d="M58 100L96 8l64 30v62z" fill="url(#sk1)"/><path d="M20 100L58 34l38-26-38 92z" fill="url(#sk2)"/>${[...Array(9)].map((_, i) => `<path d="M${100 + i * 7} ${10 + i * 3.2}V100" stroke="#8d97a1" stroke-width=".8" opacity=".55"/>`).join("")}${[...Array(6)].map((_, i) => `<path d="M${62 + i * 6} ${88 - i * 13}L${100} ${18 + i * 14}" stroke="#ffffff" stroke-width=".8" opacity=".5"/>`).join("")}</svg></div>`,
  profitedge: () => `<div class="thumb th-pe"><svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="pe1" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#5fd39a"/><stop offset="1" stop-color="#0d3a29"/></linearGradient></defs>${[0, 1, 2, 3, 4].map(i => `<path d="M${-40 + i * 46} 110L${30 + i * 46} -10h${22 - i * 2}L${-18 + i * 46} 110z" fill="url(#pe1)" opacity="${0.85 - i * 0.12}"/>`).join("")}</svg></div>`
};
const thumb = c => (thumbs[c.id] || (() => `<div class="thumb" style="background:linear-gradient(135deg,${c.colors[0]},${c.colors[1]})"></div>`))();

/* ============ Window manager ============ */
const wins = new Map(); let Z = 20, cascade = 0;
const deskEl = $("#desktop"), winLayer = $("#windows");
const area = () => { const h = deskEl.clientHeight, w = deskEl.clientWidth; return { w, h: h - (isPhone() ? 0 : 100) }; };
const tlHTML = `<div class="tl"><button class="c" aria-label="Close"><svg viewBox="0 0 10 10"><path d="M2.5 2.5l5 5M7.5 2.5l-5 5"/></svg></button><button class="m" aria-label="Minimise"><svg viewBox="0 0 10 10"><path d="M2 5h6"/></svg></button><button class="z" aria-label="Full screen"><svg viewBox="0 0 10 10"><path d="M2.5 6.5V2.5h4M7.5 3.5v4h-4"/></svg></button></div>`;

function front() { let best = null; wins.forEach(w => { if (!w.min && (!best || +w.el.style.zIndex > +best.el.style.zIndex)) best = w; }); return best; }
function focusWin(w, takeFocus) {
  if (!w) return;
  w.el.style.zIndex = ++Z;
  wins.forEach(o => o.el.classList.toggle("front", o === w));
  $(".mb-app").textContent = w.appName || "Portfolio";
  if (w.route) setHash(w.route());
  if (takeFocus) w.el.focus({ preventScroll: true });
}
function openWin(id, def) {
  let w = wins.get(id);
  if (w) { if (w.min) restore(w); focusWin(w, true); def.onReopen?.(w); return w; }
  const el = document.createElement("section");
  el.className = "win" + (def.cls ? " " + def.cls : "");
  el.setAttribute("role", "dialog"); el.setAttribute("aria-label", def.title); el.tabIndex = -1;
  if (id === "finder") el.id = "main-window";
  el.innerHTML = def.chrome === false ? `<div class="wbody"></div><div class="grip" aria-hidden="true"></div>` :
    `<div class="titlebar">${tlHTML}<div class="ttl">${esc(def.title)}</div></div><div class="wbody"></div><div class="grip" aria-hidden="true"></div>`;
  const a = area(), ww = Math.min((typeof def.w === "function" ? def.w(a) : def.w) || 760, a.w - 40), hh = Math.min(def.h || 560, a.h - 24);
  const off = (cascade++ % 6) * 26;
  const x = def.x != null ? def.x(a, ww) : Math.max(12, (a.w - ww) / 2 + (id === "finder" ? 0 : off));
  const y = def.y != null ? def.y(a, hh) : Math.max(10, Math.min(a.h - hh, (a.h - hh) / 2 - 10 + (id === "finder" ? 0 : off)));
  Object.assign(el.style, { left: x + "px", top: y + "px", width: ww + "px", height: hh + "px" });
  winLayer.append(el);
  w = { id, el, def, appName: def.appName, dock: def.dock, route: def.route };
  wins.set(id, w);
  def.render($(".wbody", el), w);
  wireChrome(w);
  $$("img[data-light]", el).forEach(setThemeSrc);
  focusWin(w, true);
  updateDock(); bounce(def.dock);
  return w;
}
function wireChrome(w) {
  const el = w.el;
  $$(".tl", el).forEach(tl => {
    $(".c", tl).onclick = e => { e.stopPropagation(); closeWin(w); };
    $(".m", tl).onclick = e => { e.stopPropagation(); minimize(w); };
    $(".z", tl).onclick = e => { e.stopPropagation(); zoom(w); };
  });
  el.addEventListener("pointerdown", () => { if (front() !== w) focusWin(w); }, true);
  $$(".titlebar,.f-tools,.f-side>.tl", el).forEach(h => {
    h.addEventListener("pointerdown", e => startDrag(e, w));
    h.addEventListener("dblclick", e => { if (!e.target.closest("button,input,a")) zoom(w); });
  });
  $(".grip", el).addEventListener("pointerdown", e => startResize(e, w));
}
function startDrag(e, w) {
  if (e.button || isPhone() || w.el.classList.contains("max") || e.target.closest("button,input,a,textarea,select,.f-search")) return;
  const el = w.el, sx = e.clientX - el.offsetLeft, sy = e.clientY - el.offsetTop, h = e.currentTarget;
  h.setPointerCapture(e.pointerId);
  const move = v => {
    const a = area();
    el.style.left = Math.max(80 - el.offsetWidth, Math.min(a.w - 80, v.clientX - sx)) + "px";
    el.style.top = Math.max(0, Math.min(deskEl.clientHeight - 60, v.clientY - sy)) + "px";
  };
  const up = () => { h.removeEventListener("pointermove", move); h.removeEventListener("pointerup", up); h.removeEventListener("pointercancel", up); };
  h.addEventListener("pointermove", move); h.addEventListener("pointerup", up); h.addEventListener("pointercancel", up);
}
function startResize(e, w) {
  if (isPhone()) return;
  e.preventDefault(); e.stopPropagation();
  const el = w.el, g = e.currentTarget, sx = e.clientX, sy = e.clientY, sw = el.offsetWidth, sh = el.offsetHeight;
  g.setPointerCapture(e.pointerId);
  const move = v => { el.style.width = Math.max(340, sw + v.clientX - sx) + "px"; el.style.height = Math.max(260, sh + v.clientY - sy) + "px"; };
  const up = () => { g.removeEventListener("pointermove", move); g.removeEventListener("pointerup", up); };
  g.addEventListener("pointermove", move); g.addEventListener("pointerup", up);
}
function zoom(w) {
  if (isPhone()) return;
  const el = w.el;
  if (el.classList.toggle("max")) {
    w.prev = { l: el.style.left, t: el.style.top, w: el.style.width, h: el.style.height };
    const a = area();
    Object.assign(el.style, { left: "6px", top: "6px", width: (a.w - 12) + "px", height: (a.h - 2) + "px" });
  } else if (w.prev) Object.assign(el.style, { left: w.prev.l, top: w.prev.t, width: w.prev.w, height: w.prev.h });
}
function closeWin(w) {
  const el = w.el; wins.delete(w.id);
  w.def.onClose?.(w);
  const done = () => { el.remove(); updateDock(); const f = front(); if (f) focusWin(f, true); else { $(".mb-app").textContent = "Portfolio"; setHash(""); } };
  if (reduced()) done(); else { el.classList.add("closing"); el.addEventListener("animationend", done, { once: true }); setTimeout(() => el.isConnected && done(), 400); }
}
function minimize(w) {
  if (isPhone()) { closeWin(w); return; }
  const el = w.el;
  w.min = true; updateDock();
  const target = $(`.ditem[data-min="${w.id}"]`) || $(`.ditem[data-dock="${w.dock}"]`) || $(".dock");
  const r = el.getBoundingClientRect(), t = target.getBoundingClientRect();
  const dx = t.left + t.width / 2 - (r.left + r.width / 2), dy = t.top + t.height / 2 - (r.top + r.height / 2);
  if (reduced()) el.style.display = "none";
  else {
    el.classList.add("minimizing");
    el.style.transform = `translate(${dx}px,${dy}px) scale(${Math.max(.05, t.width / r.width)})`;
    setTimeout(() => { if (w.min) { el.style.display = "none"; el.classList.remove("minimizing"); el.style.transform = ""; } }, 400);
  }
  const f = front(); if (f) focusWin(f, true);
}
function restore(w) {
  w.min = false; const el = w.el; el.style.display = ""; el.classList.remove("minimizing"); el.style.transform = "";
  if (!reduced()) { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; }
  updateDock();
}

/* ============ Dock ============ */
const DOCK = [
  { k: "portfolio", label: "Portfolio", act: "app:finder" },
  { k: "links", label: "Links", act: "app:links", extra: 1 },
  { k: "mail", label: "Mail", act: "app:mail" },
  { k: "messages", label: "Messages", act: "app:messages" },
  { k: "intro", label: "Intro video", act: "app:intro" },
  { k: "archive", label: "Design Archive", act: "go:archive", extra: 1 },
  { k: "notes", label: "Notes", act: "app:notes", extra: 1 },
  { k: "maps", label: "Maps", act: "go:maps", extra: 1 },
  { k: "settings", label: "Settings", act: "app:settings", extra: 1 },
  "sep",
  { k: "resume", label: "Resume", act: "app:resume", extra: 1 },
  { k: "trash", label: "Trash", act: "app:trash", extra: 1 }
];
const dockInner = $(".dock-inner");
function buildDock() {
  dockInner.innerHTML = DOCK.map(d => d === "sep" ? '<span class="dsep" aria-hidden="true"></span><span id="dock-min" style="display:contents"></span>' :
    `<button class="ditem${d.extra ? " extra" : ""}" data-act="${d.act}" data-dock="${d.k}" aria-label="${esc(d.label)}">${I.app(d.k)}<span class="tip" aria-hidden="true">${esc(d.label)}</span></button>`).join("");
}
function updateDock() {
  const open = new Set([...wins.values()].map(w => w.dock));
  document.body.classList.toggle("sheet-open", [...wins.values()].some(w => !w.min));
  $$(".ditem[data-dock]").forEach(b => b.classList.toggle("run", open.has(b.dataset.dock)));
  $("#dock-min").innerHTML = [...wins.values()].filter(w => w.min).map(w =>
    `<button class="ditem mini" data-min="${w.id}" aria-label="Restore ${esc(w.def.title)}"><b></b>${esc(w.def.short || w.def.title)}<span class="tip" aria-hidden="true">${esc(w.def.title)}</span></button>`).join("");
  $$(".ditem.mini").forEach(b => b.onclick = e => { e.stopPropagation(); const w = wins.get(b.dataset.min); if (w) { restore(w); focusWin(w, true); } });
}
function bounce(k) {
  if (!k || reduced()) return;
  const b = $(`.ditem[data-dock="${k}"]`); if (!b) return;
  b.classList.remove("bounce"); void b.offsetWidth; b.classList.add("bounce");
  setTimeout(() => b.classList.remove("bounce"), 750);
}
dockInner.addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse" || reduced() || isPhone()) return;
  $$(".ditem", dockInner).forEach(b => {
    const r = b.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width / 2));
    const s = 1 + Math.max(0, 1 - d / 150) * 0.55;
    b.style.transform = `scale(${s})`; b.style.margin = `0 ${(s - 1) * 22}px 4px`;
  });
});
dockInner.addEventListener("pointerleave", () => $$(".ditem", dockInner).forEach(b => { b.style.transform = ""; b.style.margin = ""; }));

/* ============ Routing ============ */
const SECTIONS = [
  { id: "overview", label: "Overview", icon: "home" },
  { id: "case-studies", label: "Case Studies", icon: "folder" },
  { id: "archive", label: "Design Archive", icon: "dot" },
  { id: "experience", label: "Experience", icon: "briefcase" },
  { id: "skills", label: "Skills & Tools", icon: "gear" },
  { id: "about", label: "About Me", icon: "person" },
  { id: "contact", label: "Contact", icon: "mail" }
];
const LOCATIONS = [{ id: "maps", label: "Maps", icon: "nav" }];
const ALL_SECTIONS = [...SECTIONS, ...LOCATIONS];
function setHash(h) { try { history.replaceState(null, "", h ? "#" + h : location.pathname + location.search); } catch {} }
function route(h) {
  h = (h || "").replace(/^#/, "");
  if (!h) return;
  if (ALL_SECTIONS.some(s => s.id === h)) return go(h);
  if (caseById(h)) { if (!wins.has("finder")) openFinder("case-studies"); return openCase(h); }
  if (APPS[h]) return openApp(h);
}
addEventListener("hashchange", () => route(location.hash));

/* ============ My Day ============ */
const DAY = [["explore", "Explore my work", "go:overview"], ["case", "Read a case study", "case:fullbound"], ["know", "Get to know me", "go:about"], ["hello", "Say hello", "go:contact"]];
let done = store.get("myday", {});
function mark(k) { if (done[k]) return; done[k] = 1; store.set("myday", done); renderDay(); }
function renderDay() {
  const n = DAY.filter(d => done[d[0]]).length;
  $("#w-day").innerHTML = `<h3>My Day <small>${n} of ${DAY.length}</small></h3>` + DAY.map(([k, t, a]) =>
    `<label><input type="checkbox" data-day="${k}" ${done[k] ? "checked" : ""} aria-label="${esc(t)}"><span><button data-act="${a}">${esc(t)}</button></span></label>`).join("");
  $$("[data-day]").forEach(c => c.onchange = () => { done[c.dataset.day] = c.checked ? 1 : 0; store.set("myday", done); renderDay(); });
}

/* ============ Finder ============ */
function openFinder(section) {
  const w = openWin("finder", {
    title: "Samiksha’s Portfolio", short: "Portfolio", appName: "Portfolio", dock: "portfolio", chrome: false,
    w: a => a.w > 1240 ? Math.min(1120, a.w - 470) : 1120, h: 760,
    x: (a, ww) => Math.max(12, (a.w - ww) / 2 + (a.w > 1240 ? 18 : 0)),
    y: (a, hh) => Math.max(10, Math.min(30, (a.h - hh) / 2)),
    route: () => wins.get("finder")?.section || "overview",
    render: renderFinder
  });
  if (section) showSection(w, section);
  return w;
}
function renderFinder(body, w) {
  w.hist = []; w.idx = -1; w.view = store.get("view", "grid");
  const nav = list => list.map(s => `<button data-sec="${s.id}">${s.icon === "dot" ? '<span class="dot" aria-hidden="true"></span>' : L(s.icon)}<span>${esc(s.label)}</span></button>`).join("");
  body.innerHTML = `<div class="finder">
    <div class="f-side">${tlHTML}<nav class="f-nav" aria-label="Portfolio sections"><h4>Favourites</h4>${nav(SECTIONS)}<h4>Locations</h4>${nav(LOCATIONS)}</nav></div>
    <div class="f-main">
      <div class="f-tools">
        <button class="tbtn" data-nav="-1" aria-label="Back">${L("back")}</button>
        <button class="tbtn" data-nav="1" aria-label="Forward">${L("fwd")}</button>
        <div class="f-path">${I.folder()}<span></span></div>
        <button class="tbtn" data-view="grid" aria-label="View as icons">${L("grid")}</button>
        <button class="tbtn" data-view="list" aria-label="View as list">${L("list")}</button>
        <button class="tbtn" data-act="copy:link" aria-label="Copy link to this page">${L("share")}</button>
        <button class="tbtn" data-act="spot" aria-label="More: search everything">${L("more")}</button>
        <label class="f-search">${L("search")}<input type="search" placeholder="Search portfolio…" aria-label="Search portfolio"></label>
      </div>
      <div class="f-content" tabindex="-1"></div>
    </div></div>`;
  const navEl = $(".f-nav", body);
  navEl.onclick = e => { const b = e.target.closest("[data-sec]"); if (b) showSection(w, b.dataset.sec); };
  navEl.onkeydown = e => {
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const bs = $$("[data-sec]", navEl), i = bs.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault(); const n = bs[(i + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1) + bs.length) % bs.length]; n.focus(); showSection(w, n.dataset.sec);
  };
  $$("[data-nav]", body).forEach(b => b.onclick = () => { const i = w.idx + +b.dataset.nav; if (w.hist[i]) { w.idx = i; showSection(w, w.hist[i], true); } });
  $$("[data-view]", body).forEach(b => b.onclick = () => { w.view = b.dataset.view; store.set("view", w.view); showSection(w, w.section, true); });
  const s = $(".f-search input", body);
  s.addEventListener("keydown", e => { if (e.key === "Enter" || e.key.length === 1) { e.preventDefault(); openSpot(s.value + (e.key.length === 1 ? e.key : "")); s.value = ""; } });
  s.addEventListener("focus", () => { if (isPhone()) { s.blur(); openSpot(""); } });
}
function showSection(w, id, fromHistory) {
  const sec = ALL_SECTIONS.find(s => s.id === id) || SECTIONS[0];
  w.section = sec.id;
  if (!fromHistory) { w.hist = w.hist.slice(0, w.idx + 1); if (w.hist[w.idx] !== sec.id) w.hist.push(sec.id); w.idx = w.hist.length - 1; }
  const el = w.el;
  $$("[data-sec]", el).forEach(b => b.dataset.sec === sec.id ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  $(".f-path span", el).textContent = sec.id === "overview" ? "Samiksha’s Portfolio" : sec.label;
  $('[data-nav="-1"]', el).disabled = w.idx <= 0;
  $('[data-nav="1"]', el).disabled = w.idx >= w.hist.length - 1;
  const viewable = ["case-studies", "archive"].includes(sec.id);
  $$("[data-view]", el).forEach(b => { b.disabled = !viewable; b.setAttribute("aria-pressed", viewable && b.dataset.view === w.view); });
  const c = $(".f-content", el);
  c.innerHTML = `<div class="pane">${PANES[sec.id](w)}</div>`;
  c.scrollTop = 0;
  $$("img[data-light]", c).forEach(setThemeSrc);
  PANES_AFTER[sec.id]?.(c);
  ({ overview: "explore", about: "know", contact: "hello" })[sec.id] && mark(({ overview: "explore", about: "know", contact: "hello" })[sec.id]);
  if (front() === w) setHash(sec.id);
  $(".f-nav [aria-current]", el)?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
}
function go(id) { const w = openFinder(); showSection(w, id); focusWin(w, true); }

const card = (c, row) => `<button class="card${row ? " row" : ""}" data-act="case:${c.id}" aria-label="${esc(c.name)} case study: ${esc(c.tag)}"><span class="thumbwrap" aria-hidden="true">${thumb(c)}</span><span class="meta"><span class="txt"><strong class="nm">${esc(c.name)}</strong><span>${esc(c.tag)}</span></span><span class="go" aria-hidden="true">${L("arrow")}</span></span></button>`;
const tile = (n, c) => `<span class="tg" style="background:${c}">${esc(n)}</span>`;
const TOOLCOL = ["#a259ff", "#0055ff", "#00c4cc", "#5e8e3e", "#ff7a59"];
const LINKCOL = { LinkedIn: "#0a66c2", Dribbble: "#ea4c89", Medium: "#1d1d1f" };

const PANES = {
  overview: () => {
    const p = P.person, [cx, fb, sk, pe] = ["clientx", "fullbound", "skit", "profitedge"].map(caseById);
    return `<div class="hero">${portrait()}<div>
      <p class="eyebrow">${esc(p.role)}</p>
      <h1>Hi, I’m ${esc(p.first)}.</h1>
      <p class="lead">${esc(p.intro)}</p>
      <div class="actions">
        <button class="btn dark" data-act="app:intro">${L("play")}Watch intro (1 min)</button>
        <button class="btn" data-act="app:resume">${L("doc")}View resume</button>
        <button class="btn" data-act="go:contact">${L("mail")}Get in touch</button>
      </div></div></div>
      <div class="sec-h"><h2>Featured case studies</h2><button class="linkbtn" data-act="go:case-studies">View all ${L("arrow")}</button></div>
      <div class="cards">${card(cx)}${card(fb)}${card(sk, 1)}${card(pe, 1)}</div>
      <div class="stats">${P.stats.map(s => `<div><div class="row1">${L(s.icon)}${esc(s.n)}</div><p>${esc(s.label)}</p></div>`).join("")}
        <div class="loc"><div class="row1">${L("pin")}${esc(p.city)}</div><p>${esc(p.availability)}</p></div></div>`;
  },
  "case-studies": w => `<h2>Case studies</h2><p class="intro">Product and website work for SaaS, education and trading. Open one to read the full story.</p>` +
    (w.view === "list"
      ? `<div class="list-cases" role="list"><button class="list-head" tabindex="-1" aria-hidden="true"><span></span><span>Name</span><span>Focus</span><span>Role</span><span></span></button>${P.cases.map(c => `<button data-act="case:${c.id}"><span class="sw" style="background:linear-gradient(135deg,${c.colors[0]},${c.colors[1]})"></span><strong>${esc(c.name)}</strong><small>${esc(c.tag)}</small><small>${esc(c.role)}</small>${L("fwd")}</button>`).join("")}</div>`
      : `<div class="grid-cases">${P.cases.map(c => card(c)).join("")}</div>`),
  archive: w => {
    const fb = caseById("fullbound");
    const shots = fb.screens.map((s, i) => ({ html: `<button class="shot" data-act="lb:fullbound:${i}" aria-label="Open ${esc(s.title)} full size">${shotImg(s.file, "Fullbound " + s.title)}</button>`, title: s.title, sub: "Fullbound" }));
    const extra = P.archive.filter(a => a.src || draftOn).map(a => ({ html: a.src ? `<div class="shot"><img src="${esc(a.src)}" alt="${esc(a.title)}" loading="lazy"></div>` : `<div class="shot empty">Add this shot in content.js</div>`, title: a.title, sub: a.src ? "" : "Placeholder" }));
    const all = [...shots, ...extra];
    const body = w.view === "list"
      ? `<div class="list-cases">${all.map(s => `<div style="display:grid;grid-template-columns:120px 1fr;gap:14px;align-items:center;padding:10px 14px;border-top:1px solid var(--line)">${s.html.replace('class="shot', 'style="aspect-ratio:16/10;border-radius:6px;overflow:hidden;position:relative;display:block;width:100%" class="shot')}<div><strong>${esc(s.title)}</strong><small style="display:block;color:var(--mut)">${esc(s.sub)}</small></div></div>`).join("")}</div>`
      : `<div class="gallery">${all.map(s => `<figure>${s.html}<figcaption>${esc(s.title)}<small>${esc(s.sub)}</small></figcaption></figure>`).join("")}</div>`;
    return `<h2>Design archive</h2><p class="intro">Screens from product work. The Fullbound screens show the product with its sample workspace data.</p>${draft("Confirm which Fullbound screens you designed, and that you can show them, before making this public.")}${body}<div class="actions"><a class="btn" href="${esc(P.person.links.find(l => l.label === "Dribbble")?.url || "#")}" target="_blank" rel="noopener">More on Dribbble ${L("ext")}</a></div>`;
  },
  experience: () => `<h2>Experience</h2><p class="intro">${esc(P.person.since)}</p><ol class="timeline">${P.experience.map(x => `<li><span class="node">${L("briefcase")}</span><h3>${esc(x.role)}, ${esc(x.org)}</h3><p class="when">${esc(x.when)}</p><p>${esc(x.detail)}</p><ul>${x.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul></li>`).join("")}
    <li><span class="node">${L("cap")}</span><h3>${esc(P.education.degree)}</h3><p class="when">${esc(P.education.school)} · ${esc(P.education.when)}</p><p>${esc(P.education.grade)}</p></li></ol>
    <div class="actions"><button class="btn" data-act="app:resume">${L("doc")}Open resume</button></div>`,
  skills: () => `<h2>Skills and tools</h2><div class="skillgrid">${P.skills.map(s => `<div class="box"><h3>${esc(s.group)}</h3><div class="chips">${s.items.map(i => `<span class="chip">${esc(i)}</span>`).join("")}</div></div>`).join("")}</div>
    <div class="sec-h"><h2>Tools</h2></div><div class="tools">${P.tools.map((t, i) => `<div class="tool">${tile(t.name === "AI tools" ? "AI" : t.name[0], TOOLCOL[i % 5])}<div><strong>${esc(t.name)}</strong><small>${esc(t.use)}</small></div></div>`).join("")}</div>
    <div class="sec-h"><h2>How I work</h2></div><ol class="process">${P.process.map(s => `<li>${esc(s)}</li>`).join("")}</ol>`,
  about: () => `<h2 class="sr">About me</h2><div class="about">${portrait()}<div><p class="eyebrow">About me</p><h2 style="font-size:28px;letter-spacing:-.03em;margin:4px 0 12px">${esc(P.person.name)}</h2>${P.person.about.map(p => `<p>${esc(p)}</p>`).join("")}
    <div class="facts"><div class="fact"><small>Based in</small><strong>${esc(P.person.city)}</strong></div><div class="fact"><small>Role</small><strong>${esc(P.person.role)} at Continum</strong></div><div class="fact"><small>Education</small><strong>B.E. CSE, ${esc(P.education.grade)}</strong></div><div class="fact"><small>Open to</small><strong>Saudi Arabia and global roles</strong></div></div>
    <div class="actions"><button class="btn blue" data-act="go:contact">${L("mail")}Get in touch</button><button class="btn" data-act="app:messages">${L("msg")}Quick questions</button></div></div></div>`,
  contact: () => `<h2>Get in touch</h2><p class="intro">${esc(P.person.availability)}. Email is the fastest way to reach me.</p>
    <div class="contact"><div class="mailcard"><h3>Say hello</h3><p class="addr">${esc(P.person.email)}</p><div class="actions"><button class="btn" data-act="copy:email">${L("copy")}Copy email</button><button class="btn ghost" data-act="app:mail">${L("mail")}Write a message</button></div></div>
    <div class="linklist">${P.person.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${tile(l.label[0], LINKCOL[l.label] || "#555")}<div><strong>${esc(l.label)}</strong><small>${esc(l.note)}</small></div>${L("ext")}</a>`).join("")}</div></div>`,
  maps: () => `<h2>Maps</h2><p class="intro">Where I’m based, and where I’d like to work next.</p><div class="map">
    <svg viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="water" d="M0 330q120-40 230 10t240-10 330 30v70H0z"/><path class="park" d="M90 60q60-30 120 10t20 90-110 20-30-120z"/><path class="park" d="M560 90q70-20 110 30t-30 80-100-20 20-90z"/><path class="water" d="M330 120q30-20 60 0t0 40-60 0 0-40z"/>
    ${["M-20 200Q200 170 400 190T820 160", "M380 -20Q400 150 410 220T460 440", "M-20 80Q300 120 520 60T820 40", "M150 440Q200 300 330 240T620 120 820 110", "M600 440Q560 300 620 220T820 260"].map((d, i) => `<path class="road" d="${d}" stroke-width="${i < 2 ? 14 : 8}"/>`).join("")}
    ${[...Array(14)].map((_, i) => `<path class="road" d="M${i * 60} 0V420" stroke-width="2" opacity=".5"/>`).join("")}</svg>
    <span class="pulse" aria-hidden="true"></span><div class="pin"><i></i><span>Bengaluru</span></div>
    <div class="mapcard"><h3>${esc(P.person.city)}</h3><p>Local time <strong id="map-time"></strong> (IST, UTC+5:30)</p><p style="margin-top:6px">${esc(P.person.availability)}.</p></div></div>`
};
const PANES_AFTER = {
  maps: c => { const t = $("#map-time", c); if (t) t.textContent = timeIn(P.person.timezone); }
};

/* ============ Case study window ============ */
function openCase(id) {
  const c = caseById(id); if (!c) return;
  mark("case");
  const w = openWin("case-" + id, {
    title: `${c.name}: case study`, short: c.name, appName: "Preview", dock: "portfolio", w: 1060, h: 780,
    route: () => id,
    render: body => renderCase(body, c)
  });
  setHash(id);
  return w;
}
function renderCase(body, c) {
  const i = P.cases.indexOf(c), next = P.cases[(i + 1) % P.cases.length];
  const hasShots = c.screens && c.screens.length;
  const sections = [["overview", "Overview"], ["users", "Users"], ["flow", "User flow"], ["solutions", "Problems and solutions"], ["screens", "Screens"], ["ui", "UI and states"], ["canvas", "Lean UX canvas"]];
  const [bp, out, ben, feat, risk, test] = c.lean;
  const box = (t, v) => `<div><strong>${esc(t)}</strong><p>${esc(v)}</p></div>`;
  const screensHTML = hasShots
    ? `<div class="screens"><figure><button class="big" data-act="lb:${c.id}:0" aria-label="Open ${esc(c.screens[0].title)} full size">${shotImg(c.screens[0].file, c.name + " " + c.screens[0].title)}</button><figcaption><b>${esc(c.screens[0].title)}</b><span>${esc(c.screens[0].text)}</span></figcaption></figure></div>
       <div class="screens two" style="margin-top:22px">${c.screens.slice(1).map((s, k) => `<figure><button class="big" data-act="lb:${c.id}:${k + 1}" aria-label="Open ${esc(s.title)} full size">${shotImg(s.file, c.name + " " + s.title)}</button><figcaption><b>${esc(s.title)}</b><span>${esc(s.text)}</span></figcaption></figure>`).join("")}</div>
       <p class="note">Screens from the ${esc(c.name)} product, shown with its sample workspace data. Select any screen to see it full size.</p>`
    : `<figure style="margin:16px 0 0;padding:28px;border-radius:16px;background:linear-gradient(135deg,${c.colors[0]},${c.colors[1]})">${wire(c.wire).replace('class="wire"', 'class="wire" style="max-width:560px;margin:auto;display:block;border-radius:10px;box-shadow:0 14px 40px rgba(0,0,0,.25)"')}</figure><p class="note">Illustrative wireframe, not the shipped screen.</p>${draftOn ? `<div class="gallery" style="margin-top:14px"><figure><div class="shot empty">Add real ${esc(c.name)} screens in content.js</div></figure></div>` : ""}`;
  body.innerHTML = `<article class="case">
    <header class="case-cover" style="background:linear-gradient(125deg,${c.colors[0]},${c.colors[1]})">
      <div><p class="eyebrow">${esc(c.role)} · ${esc(c.where)}</p><h1>${esc(c.name)}</h1><p>${esc(c.short)}. ${esc(c.brief)}</p></div>
      <div class="hero-shot">${hasShots ? shotImg(c.screens[0].file, c.name + " " + c.screens[0].title) : wire(c.wire)}</div>
    </header>
    <nav class="case-tabs" aria-label="Sections">${sections.map(([k, t], n) => `<a href="#cs-${c.id}-${k}" data-scroll="cs-${c.id}-${k}" class="${n ? "" : "on"}">${esc(t)}</a>`).join("")}</nav>
    <div class="case-body">
      ${c.draft ? draft("Check every point against the real project before sharing.") : ""}
      <section id="cs-${c.id}-overview"><h2>Overview</h2><p class="lead">${esc(c.overview)}</p>
        <div class="kv"><div><small>My role</small><strong>${esc(c.role)}</strong></div><div><small>Where</small><strong>${esc(c.where)}</strong></div><div><small>Platform</small><strong>${esc(c.platform)}</strong></div><div><small>Focus</small><strong>${esc(c.tag.split("·").pop().trim())}</strong></div></div>
        <div class="skillgrid"><div class="box"><h3>The brief</h3><p>${esc(c.brief)}</p></div><div class="box"><h3>What I did</h3><p>${esc(c.did)}</p></div></div></section>
      <section id="cs-${c.id}-users"><h2>Users</h2><p>${esc(c.users)}</p></section>
      <section id="cs-${c.id}-flow"><h2>User flow</h2><ol class="steps">${c.flow.map(s => `<li>${esc(s)}</li>`).join("")}</ol></section>
      <section id="cs-${c.id}-solutions"><h2>Problems and solutions</h2><div class="pairs">${c.problems.map(([p, s]) => `<div class="pair"><div>${L("warn")}<div><small>Problem</small><p>${esc(p)}</p></div></div><div>${L("check")}<div><small>Solution</small><p>${esc(s)}</p></div></div></div>`).join("")}</div></section>
      <section id="cs-${c.id}-screens"><h2>Screens</h2>${hasShots ? draft("Confirm which of these screens you designed, and that you can show them publicly.") : ""}${screensHTML}</section>
      <section id="cs-${c.id}-ui"><h2>UI decisions</h2><p>${esc(c.ui)}</p><h2 style="margin-top:22px">States and edge cases</h2><p>${esc(c.states)}</p></section>
      <section id="cs-${c.id}-canvas"><h2>Lean UX canvas</h2><p>Framework by Jeff Gothelf.</p><div class="canvas">${box("Business problem", bp)}${box("Business outcome", out + ".")}${box("Users", c.users)}${box("User benefit", "They can " + ben + ".")}${box("Hypothesis", `We believe we will see ${out.toLowerCase()} if users can ${ben} with ${feat}.`)}${box("Learn first", risk)}${box("Smallest test", test)}</div></section>
      <section><button class="nextcase" data-act="case:${next.id}" style="background:linear-gradient(125deg,${next.colors[0]},${next.colors[1]})"><span><small>Next case study</small><strong>${esc(next.name)}</strong></span>${L("arrow")}</button></section>
    </div></article>`;
  const tabs = $(".case-tabs", body);
  tabs.onclick = e => { const a = e.target.closest("[data-scroll]"); if (!a) return; e.preventDefault(); $("#" + a.dataset.scroll, body)?.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" }); };
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) $$("a", tabs).forEach(a => a.classList.toggle("on", a.dataset.scroll === x.target.id)); }), { root: body, rootMargin: "-20% 0px -70% 0px" });
  $$(".case-body section[id]", body).forEach(s => io.observe(s));
}

/* ============ Lightbox ============ */
let lb = null;
function openLightbox(caseId, i) {
  const c = caseById(caseId); if (!c?.screens?.length) return;
  lb = { c, i: +i, back: document.activeElement };
  drawLightbox(); $("#lightbox").hidden = false; $("#lightbox .lbtn[data-lb=x]").focus();
}
function drawLightbox() {
  const { c, i } = lb, s = c.screens[i], box = $("#lightbox");
  box.innerHTML = `<header><strong>${esc(c.name)} · ${esc(s.title)}</strong><button class="lbtn" data-lb="x" aria-label="Close">${L("close")}</button></header>
    ${shotImg(s.file, `${c.name} ${s.title}`)}
    <footer><button class="lbtn" data-lb="-1" aria-label="Previous screen">${L("back")}</button><span>${i + 1} of ${c.screens.length} · ${esc(s.text)}</span><button class="lbtn" data-lb="1" aria-label="Next screen">${L("fwd")}</button></footer>`;
  box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", `${c.name} screens`);
  $$("img[data-light]", box).forEach(img => { img.loading = "eager"; setThemeSrc(img); });
}
function closeLightbox() { $("#lightbox").hidden = true; lb?.back?.focus?.(); lb = null; }
$("#lightbox").addEventListener("click", e => {
  const b = e.target.closest("[data-lb]");
  if (!b) { if (e.target.id === "lightbox") closeLightbox(); return; }
  if (b.dataset.lb === "x") return closeLightbox();
  lb.i = (lb.i + +b.dataset.lb + lb.c.screens.length) % lb.c.screens.length; drawLightbox(); $(`#lightbox [data-lb="${b.dataset.lb}"]`).focus();
});

/* ============ Other apps ============ */
const APPS = {
  finder: () => openFinder(),
  resume: () => openWin("resume", {
    title: "Resume.pdf", appName: "Preview", dock: "resume", w: 860, h: 780,
    route: () => "resume",
    render: b => {
      const p = P.person;
      b.innerHTML = `<div class="resume">
        <div style="max-width:760px;margin:0 auto 12px;display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap">${P.media.resumePdf ? `<a class="btn" href="${esc(P.media.resumePdf)}" target="_blank" rel="noopener">${L("doc")}Open PDF</a>` : draft("Add your PDF to /media and set resumePdf in content.js to offer a download.")}</div>
        <div class="paper"><h1>${esc(p.name)}</h1><p class="sub">${esc(p.role)} · ${esc(p.city)} · <a href="mailto:${esc(p.email)}">${esc(p.email)}</a></p>
        <p style="margin-top:10px">${esc(p.about.join(" "))}</p>
        <h2>Experience</h2>${P.experience.map(x => `<div style="margin-bottom:12px"><div class="row"><h3>${esc(x.role)}, ${esc(x.org)}</h3><span>${esc(x.when)}</span></div><p class="sub">${esc(x.detail)}</p><ul>${x.points.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>`).join("")}
        <h2>Selected projects</h2><ul>${P.cases.map(c => `<li><strong>${esc(c.name)}</strong>: ${esc(c.did)}</li>`).join("")}</ul>
        <h2>Education</h2><div class="row"><h3>${esc(P.education.degree)}</h3><span>${esc(P.education.when)}</span></div><p class="sub">${esc(P.education.school)} · ${esc(P.education.grade)}</p>
        <h2>Skills</h2>${P.skills.map(s => `<p><strong>${esc(s.group)}:</strong> ${esc(s.items.join(", "))}</p>`).join("")}
        <h2>Tools</h2><p>${esc(P.tools.map(t => t.name).join(", "))}</p>
        <h2>Links</h2><p>${P.person.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join(" · ")}</p></div></div>`;
    }
  }),
  intro: () => openWin("intro", {
    title: "Intro: Samiksha in a minute", short: "Intro", appName: "Intro", dock: "intro", w: 800, h: 520,
    route: () => "intro",
    render: b => {
      const m = P.media;
      b.style.background = "#111";
      b.innerHTML = m.introVideo
        ? `<div class="video" style="padding:0"><video src="${esc(m.introVideo)}" ${m.introPoster ? `poster="${esc(m.introPoster)}"` : ""} controls playsinline preload="metadata" aria-label="Intro video"></video></div>`
        : `<div class="video"><span class="mono">${esc(P.person.initials)}</span><h2 style="font-size:22px">My intro video is coming soon</h2><p>Until then, the overview and case studies tell the story.</p>${draftOn ? '<p class="draft" style="margin:0">Add intro.mp4 to /media and set introVideo in content.js.</p>' : ""}<button class="btn" data-act="go:about">About me</button></div>`;
    }
  }),
  mail: () => openWin("mail", {
    title: "New message", appName: "Mail", dock: "mail", w: 640, h: 560,
    route: () => "mail",
    render: b => {
      b.innerHTML = `<form class="pad" style="display:grid;gap:12px" novalidate>
        <div class="field"><span>To</span><input id="mail-to" value="${esc(P.person.name)} <${esc(P.person.email)}>" readonly></div>
        <label class="field"><span>Your name</span><input id="mail-name" autocomplete="name"></label>
        <label class="field"><span>Subject</span><input id="mail-subject" value="Hello from your portfolio"></label>
        <label class="field"><span>Message</span><textarea id="mail-body" rows="7"></textarea></label>
        <div class="actions" style="margin-top:4px"><button class="btn blue" type="submit">${L("mail")}Open in my email app</button><button class="btn" type="button" data-act="copy:email">${L("copy")}Copy address</button></div>
        <p class="note">This opens your own email app with the message filled in. If nothing opens, write to ${esc(P.person.email)}.</p></form>`;
      $("form", b).onsubmit = e => {
        e.preventDefault(); mark("hello");
        const name = $("#mail-name", b).value.trim(), body = $("#mail-body", b).value.trim() + (name ? `\n\n${name}` : "");
        location.href = `mailto:${P.person.email}?subject=${encodeURIComponent($("#mail-subject", b).value)}&body=${encodeURIComponent(body)}`;
      };
      mark("hello");
    }
  }),
  messages: () => openWin("messages", {
    title: "Messages", appName: "Messages", dock: "messages", w: 520, h: 560,
    route: () => "messages",
    render: b => {
      b.innerHTML = `<div class="chat"><div class="log" aria-live="polite"><p class="bubble">Hi! I’m ${esc(P.person.first)}. What would you like to know?</p></div><div class="ask">${P.qa.map((q, i) => `<button class="chip" data-q="${i}">${esc(q[0])}</button>`).join("")}</div></div>`;
      const log = $(".log", b);
      $(".ask", b).onclick = e => {
        const q = e.target.closest("[data-q]"); if (!q) return;
        const [ask, ans] = P.qa[+q.dataset.q];
        log.insertAdjacentHTML("beforeend", `<p class="bubble me">${esc(ask)}</p>`);
        setTimeout(() => { log.insertAdjacentHTML("beforeend", `<p class="bubble">${esc(ans)}</p>`); log.scrollTop = log.scrollHeight; }, reduced() ? 0 : 450);
        log.scrollTop = log.scrollHeight;
      };
    }
  }),
  links: () => openWin("links", {
    title: "Favourites", appName: "Links", dock: "links", w: 720, h: 460,
    route: () => "links",
    render: b => {
      b.innerHTML = `<div class="browserbar"><div class="addr">${L("search")}Favourites</div></div>
        <div class="pad"><h2 style="font-size:19px">Find me elsewhere</h2><div class="linksgrid">${P.person.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${tile(l.label[0], LINKCOL[l.label] || "#555")}${esc(l.label)}</a>`).join("")}<button data-act="copy:email">${tile("@", "#0a7aff")}Copy email</button></div></div>`;
    }
  }),
  notes: (which) => openWin("notes", {
    title: "Notes", appName: "Notes", dock: "notes", w: 760, h: 520,
    route: () => "notes",
    render: b => {
      const NOTES = [
        ["readme", "Read me", "How this portfolio works", `<h2>Welcome</h2><p>This portfolio works like a little Mac. Everything opens in windows you can move, resize, minimise or make full screen with the coloured buttons.</p><ul><li>Use the sidebar to move between sections.</li><li>Double-click a desktop icon to open it.</li><li>Press <kbd>Ctrl</kbd> or <kbd>⌘</kbd> with <kbd>K</kbd> to search everything.</li><li>Press <kbd>Esc</kbd> to close a search, a menu or the front window.</li><li>Switch light or dark mode in the menu bar, or in Settings.</li></ul><p>On a phone it becomes a home screen: tap an app to open it, and use the close button to go back.</p>`],
        ["now", "Now", "What I’m doing", `<h2>Now</h2><p>${esc(P.person.role)} at Continum in ${esc(P.person.city)}.</p><p>${esc(P.person.availability)}.</p><p><button class="btn" data-act="go:contact">${L("mail")}Get in touch</button></p>`]
      ];
      b.innerHTML = `<div class="notes"><aside>${NOTES.map(n => `<button data-note="${n[0]}"><strong>${esc(n[1])}</strong><small>${esc(n[2])}</small></button>`).join("")}</aside><article></article></div>`;
      const show = k => { const n = NOTES.find(x => x[0] === k) || NOTES[0]; $("article", b).innerHTML = n[3]; $$("[data-note]", b).forEach(x => x.dataset.note === n[0] ? x.setAttribute("aria-current", "page") : x.removeAttribute("aria-current")); };
      $("aside", b).onclick = e => { const n = e.target.closest("[data-note]"); if (n) show(n.dataset.note); };
      show(which || "readme");
    }
  }),
  settings: () => openWin("settings", {
    title: "Settings", appName: "Settings", dock: "settings", w: 720, h: 500,
    route: () => "settings",
    render: b => {
      b.innerHTML = `<div class="settings"><aside><button aria-current="page"><i style="background:#1d1d1f">${L("sun")}</i>Appearance</button></aside><section>
        <h2>Appearance</h2>
        <div class="group"><div><span>Appearance</span><div class="looks">${[["light", "Light", "l"], ["dark", "Dark", "d"], ["auto", "Auto", "a"]].map(([v, t, c]) => `<button data-pref-theme="${v}" aria-pressed="false"><i class="${c}"></i>${t}</button>`).join("")}</div></div>
        <div><span>Accent colour</span><div class="swatches">${ACCENTS.map(([c, n]) => `<button data-pref-accent="${c}" style="background:${c}" aria-label="${n}" aria-pressed="false"></button>`).join("")}</div></div></div>
        <div class="group"><div><span>Desktop widgets<small>Weather, calendar and My Day</small></span><input type="checkbox" class="switch" id="set-widgets" ${prefs.widgets ? "checked" : ""}></div>
        <div><span>Reduce motion<small>Turns off window and dock animation</small></span><input type="checkbox" class="switch" id="set-reduce" ${prefs.reduce ? "checked" : ""}></div></div>
        <p class="note">These settings stay in this browser only.</p></section></div>`;
      $("#set-widgets", b).onchange = e => setPref("widgets", e.target.checked);
      $("#set-reduce", b).onchange = e => setPref("reduce", e.target.checked);
      applyPrefs();
    }
  }),
  trash: () => openWin("trash", {
    title: "Trash", appName: "Portfolio", dock: "trash", w: 480, h: 340, route: () => "trash",
    render: b => { b.innerHTML = `<div class="empty-state">${I.app("trash")}<strong>Trash is empty</strong><span>Only good ideas made it this far.</span></div>`; }
  })
};
const ACCENTS = [["#0a7aff", "Blue"], ["#8e5cf7", "Purple"], ["#e84393", "Pink"], ["#ff6b00", "Orange"], ["#1f9d55", "Green"], ["#6e6e73", "Graphite"]];
function openApp(k, arg) { return APPS[k]?.(arg); }

/* ============ Actions (one delegated click handler) ============ */
function act(a, el) {
  const [k, v, x] = a.split(":");
  closeMenus();
  if (k === "go") return go(v);
  if (k === "case") return openCase(v);
  if (k === "app") return openApp(v, x);
  if (k === "lb") return openLightbox(v, x);
  if (k === "copy") return v === "email" ? copy(P.person.email, "Email address copied") : copy(location.href.split("#")[0] + (location.hash || ""), "Link copied");
  if (k === "theme") return setPref("theme", v);
  if (k === "spot") return openSpot("");
  if (k === "win") { const w = front(); if (!w) return; if (v === "close") closeWin(w); if (v === "min") minimize(w); if (v === "zoom") zoom(w); if (v === "all") wins.forEach(o => { if (o.min) restore(o); }); return; }
  if (k === "focus") { const w = wins.get(v); if (w) { if (w.min) restore(w); focusWin(w, true); } return; }
  if (k === "view") { const w = openFinder(); w.view = v; store.set("view", v); showSection(w, ["case-studies", "archive"].includes(w.section) ? w.section : "case-studies"); return; }
  if (k === "nav") { const w = wins.get("finder"); if (w) $(`[data-nav="${v}"]`, w.el)?.click(); return; }
  if (k === "restart") return boot(true);
}
document.addEventListener("click", e => {
  const t = e.target.closest("[data-act]");
  if (t && !t.closest(".dicon")) { e.preventDefault(); act(t.dataset.act, t); return; }
  if (!e.target.closest(".menu,.menubar,.cc")) closeMenus();
  if (!e.target.closest(".dicon")) $$(".dicon.sel").forEach(d => d.classList.remove("sel"));
});

/* ============ Desktop icons and phone home screen ============ */
const DESK = [
  { label: "Case Studies", icon: I.folder(), act: "go:case-studies" },
  { label: "Design Archive", icon: I.folder("#4aa8f5"), act: "go:archive" },
  { label: "Resume.pdf", icon: I.pdf(), act: "app:resume" }
];
$("#desk-icons").innerHTML = DESK.map(d => `<button class="dicon" data-act="${d.act}" aria-label="Open ${esc(d.label)}">${d.icon}<span>${esc(d.label)}</span></button>`).join("");
$$(".dicon").forEach(d => {
  d.addEventListener("click", e => {
    if (e.detail === 0 || e.pointerType === "touch" || isPhone()) return act(d.dataset.act); // keyboard Enter or touch
    $$(".dicon.sel").forEach(x => x.classList.remove("sel")); d.classList.add("sel");
  });
  d.addEventListener("dblclick", () => act(d.dataset.act));
});
const HOME = [["Portfolio", I.app("portfolio"), "app:finder"], ["Case Studies", I.folder(), "go:case-studies"], ["Archive", I.folder("#4aa8f5"), "go:archive"], ["Resume", I.app("resume"), "app:resume"],
  ["Messages", I.app("messages"), "app:messages"], ["Maps", I.app("maps"), "go:maps"], ["Notes", I.app("notes"), "app:notes"], ["Settings", I.app("settings"), "app:settings"]];
$("#home-apps").innerHTML = HOME.map(([t, ic, a]) => `<button class="happ" data-act="${a}">${ic}<span>${esc(t)}</span></button>`).join("");

/* ============ Widgets ============ */
const timeIn = (tz, opt = { hour: "numeric", minute: "2-digit" }) => { try { return new Date().toLocaleTimeString(undefined, { ...opt, timeZone: tz }); } catch { return new Date().toLocaleTimeString(); } };
let weather = null;
function renderWeather() {
  const el = $("#w-weather"), city = `<p class="w-city">Bengaluru, IN <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4L3 11l7 2.5L12.5 21z"/></svg></p>`;
  const sun = `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="30" cy="18" r="9" fill="#ffd34d"/><path d="M14 36a8 8 0 010-16 11 11 0 0121 3 6.5 6.5 0 01-1 13z" fill="#fff"/></svg>`;
  if (weather) {
    el.innerHTML = `${city}<div class="w-big">${Math.round(weather.t)}°${sun}</div><p class="w-sub">${esc(weather.label)}<small>H:${Math.round(weather.hi)}° L:${Math.round(weather.lo)}° · ${esc(timeIn(P.person.timezone))}</small></p>`;
    el.setAttribute("aria-label", `Weather in Bengaluru: ${Math.round(weather.t)} degrees, ${weather.label}`);
  } else {
    el.innerHTML = `${city}<div class="w-big time">${esc(timeIn(P.person.timezone))}${sun}</div><p class="w-sub">Samiksha’s local time<small>India Standard Time</small></p>`;
    el.setAttribute("aria-label", `Local time in Bengaluru: ${timeIn(P.person.timezone)}`);
  }
}
async function loadWeather() {
  const codes = { 0: "Clear", 1: "Mostly clear", 2: "Partly cloudy", 3: "Cloudy", 45: "Fog", 48: "Fog", 51: "Drizzle", 53: "Drizzle", 55: "Drizzle", 61: "Rain", 63: "Rain", 65: "Heavy rain", 80: "Showers", 81: "Showers", 82: "Heavy showers", 95: "Thunderstorm" };
  try {
    const ctl = new AbortController(); setTimeout(() => ctl.abort(), 5000);
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=12.97&longitude=77.59&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=Asia%2FKolkata&forecast_days=1", { signal: ctl.signal });
    if (!r.ok) throw 0;
    const d = await r.json();
    weather = { t: d.current.temperature_2m, label: codes[d.current.weather_code] || "Weather", hi: d.daily.temperature_2m_max[0], lo: d.daily.temperature_2m_min[0] };
  } catch { weather = null; }
  renderWeather();
}
function renderCal() {
  const now = new Date(), y = now.getFullYear(), m = now.getMonth(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
  const cells = [...Array(first).fill(""), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push("");
  const rows = []; for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  $("#w-cal").innerHTML = `<h3>${now.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</h3><table><thead><tr>${["S", "M", "T", "W", "T", "F", "S"].map(d => `<th scope="col">${d}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(d => `<td class="${d === now.getDate() ? "today" : ""}">${d ? `<span>${d}</span>` : ""}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
function tick() {
  $("#clock").textContent = isPhone() ? new Date().toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) : new Date().toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  if (!weather) renderWeather(); else if (new Date().getSeconds() < 20) renderWeather();
  const mt = $("#map-time"); if (mt) mt.textContent = timeIn(P.person.timezone);
}

/* ============ Menu bar ============ */
const MENUS = {
  system: () => [["About this portfolio", "app:notes:readme"], ["Settings…", "app:settings"], "-", ["Restart…", "restart"]],
  app: () => [["About Samiksha", "go:about"], ["Contact Samiksha", "go:contact"], "-", ["Settings…", "app:settings"]],
  file: () => [["Open Portfolio", "app:finder"], ["Open Resume", "app:resume"], ["New Message", "app:mail"], "-", ["Close Window", "win:close", "esc", !front()]],
  edit: () => [["Copy Email Address", "copy:email"], ["Copy Link to This Page", "copy:link"]],
  view: () => { const v = store.get("view", "grid"); return [["as Icons", "view:grid", "", false, v === "grid"], ["as List", "view:list", "", false, v === "list"], "-", ["Light", "theme:light", "", false, prefs.theme === "light"], ["Dark", "theme:dark", "", false, prefs.theme === "dark"], ["Match System", "theme:auto", "", false, prefs.theme === "auto"]]; },
  go: () => { const f = wins.get("finder"); return [["Back", "nav:-1", "", !f || f.idx <= 0], ["Forward", "nav:1", "", !f || f.idx >= f.hist.length - 1], "-", ...ALL_SECTIONS.map(s => [s.label, "go:" + s.id]), "-", ...P.cases.map(c => [c.name + " case study", "case:" + c.id])]; },
  window: () => [["Minimise", "win:min", "", !front()], ["Zoom", "win:zoom", "", !front() || isPhone()], "-", ["Bring All to Front", "win:all", "", !wins.size], ...(wins.size ? ["-"] : []), ...[...wins.values()].map(w => [w.def.title, "focus:" + w.id, "", false, w === front()])],
  help: () => [["Search Portfolio", "spot", navigator.platform?.includes("Mac") ? "⌘K" : "Ctrl K"], ["Keyboard Shortcuts", "app:notes:readme"], ["Contact Samiksha", "go:contact"]],
  clock: () => [["Your time: " + new Date().toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }), "", "", true], ["Samiksha (Bengaluru): " + timeIn(P.person.timezone), "go:maps"]]
};
const menu = $("#menu"), cc = $("#cc");
let openMenuBtn = null;
function closeMenus() {
  menu.hidden = true; cc.hidden = true;
  $$('.menubar [aria-expanded="true"]').forEach(b => b.setAttribute("aria-expanded", "false"));
  openMenuBtn = null;
}
function showMenu(btn, focusFirst) {
  closeMenus();
  const items = MENUS[btn.dataset.menu]();
  menu.innerHTML = items.map(it => it === "-" ? "<hr>" : `<button role="menuitem" data-act="${esc(it[1])}" ${it[3] ? "disabled" : ""} class="${it[4] ? "on" : ""}">${esc(it[0])}${it[2] ? `<kbd>${esc(it[2])}</kbd>` : ""}</button>`).join("");
  const r = btn.getBoundingClientRect();
  menu.hidden = false;
  menu.style.left = Math.min(r.left, innerWidth - menu.offsetWidth - 8) + "px"; menu.style.right = "auto";
  btn.setAttribute("aria-expanded", "true"); openMenuBtn = btn;
  if (focusFirst) $("button:not([disabled])", menu)?.focus();
}
$$(".menubar [data-menu]").forEach(b => {
  b.addEventListener("click", e => { e.stopPropagation(); openMenuBtn === b ? closeMenus() : showMenu(b, e.detail === 0); });
  b.addEventListener("pointerenter", () => { if (openMenuBtn && openMenuBtn !== b && !menu.hidden) showMenu(b); });
});
$("#clock").dataset.menu = "clock";
$("#clock").setAttribute("aria-haspopup", "true");
$("#clock").addEventListener("click", e => { e.stopPropagation(); openMenuBtn === e.currentTarget ? closeMenus() : showMenu(e.currentTarget, e.detail === 0); });
menu.addEventListener("keydown", e => {
  const bs = $$("button:not([disabled])", menu), i = bs.indexOf(document.activeElement);
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); bs[(i + (e.key === "ArrowDown" ? 1 : -1) + bs.length) % bs.length]?.focus(); }
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    const tops = $$(".mb-left [data-menu]"), j = tops.indexOf(openMenuBtn);
    if (j >= 0) { e.preventDefault(); const n = tops[(j + (e.key === "ArrowRight" ? 1 : -1) + tops.length) % tops.length]; showMenu(n, true); }
  }
  if (e.key === "Tab") closeMenus();
});
/* Control Centre */
$("#mb-cc").addEventListener("click", e => {
  e.stopPropagation();
  if (!cc.hidden) return closeMenus();
  closeMenus();
  cc.innerHTML = `<h4>Appearance</h4><div class="seg">${[["light", "Light", "sun"], ["dark", "Dark", "moon"], ["auto", "Auto", "toggles"]].map(([v, t, ic]) => `<button data-pref-theme="${v}" aria-pressed="false">${L(ic, "")}${t}</button>`).join("")}</div>
    <h4>Accent colour</h4><div class="swatches">${ACCENTS.map(([c, n]) => `<button data-pref-accent="${c}" style="background:${c}" aria-label="${n}" aria-pressed="false"></button>`).join("")}</div>
    <button class="btn" data-act="app:settings" style="justify-content:center">More in Settings</button>`;
  cc.hidden = false; $("#mb-cc").setAttribute("aria-expanded", "true"); openMenuBtn = $("#mb-cc");
  applyPrefs(); $("button", cc).focus();
});
document.addEventListener("click", e => {
  const t = e.target.closest("[data-pref-theme]"); if (t) { e.stopPropagation(); setPref("theme", t.dataset.prefTheme); }
  const a = e.target.closest("[data-pref-accent]"); if (a) { e.stopPropagation(); setPref("accent", a.dataset.prefAccent); }
}, true);
$("#mb-search").addEventListener("click", e => { e.stopPropagation(); openSpot(""); });

/* ============ Spotlight ============ */
const SPOT = [
  ...ALL_SECTIONS.map(s => ({ t: s.label, s: "Portfolio section", k: s.label + " " + s.id, a: "go:" + s.id, ic: s.id === "maps" ? "maps" : s.id === "archive" ? "archive" : "portfolio", g: "Sections" })),
  ...P.cases.map(c => ({ t: c.name, s: c.tag, k: [c.name, c.tag, c.short, c.overview, c.platform].join(" "), a: "case:" + c.id, ic: "notes", g: "Case studies" })),
  { t: "Resume", s: "Experience, education, skills", k: "resume cv pdf", a: "app:resume", ic: "resume", g: "Apps" },
  { t: "Intro video", s: "Watch a one minute intro", k: "intro video watch hello", a: "app:intro", ic: "intro", g: "Apps" },
  { t: "Messages", s: "Quick questions and answers", k: "messages questions faq open to work", a: "app:messages", ic: "messages", g: "Apps" },
  { t: "New message", s: "Email Samiksha", k: "mail email contact hire write", a: "app:mail", ic: "mail", g: "Apps" },
  { t: "Copy email address", s: P.person.email, k: "copy email address", a: "copy:email", ic: "mail", g: "Apps" },
  { t: "Settings", s: "Light or dark, accent colour", k: "settings dark light theme appearance accent", a: "app:settings", ic: "settings", g: "Apps" },
  ...P.experience.map(x => ({ t: `${x.role}, ${x.org}`, s: x.when, k: [x.role, x.org, x.detail, ...x.points].join(" "), a: "go:experience", ic: "portfolio", g: "Experience" })),
  { t: P.education.degree, s: P.education.school, k: [P.education.degree, P.education.school, "education college degree cgpa"].join(" "), a: "go:experience", ic: "portfolio", g: "Experience" },
  ...P.skills.flatMap(s => s.items.map(i => ({ t: i, s: s.group, k: i + " " + s.group + " skill", a: "go:skills", ic: "settings", g: "Skills and tools" }))),
  ...P.tools.map(t => ({ t: t.name, s: t.use, k: t.name + " " + t.use + " tool", a: "go:skills", ic: "settings", g: "Skills and tools" }))
];
const spot = $("#spotlight"), spIn = $("#sp-input"), spRes = $("#sp-results");
$(".sp-ic").innerHTML = L("search", "");
let spSel = 0, spList = [], spBack = null;
function openSpot(q) {
  spBack = document.activeElement; closeMenus();
  spot.hidden = false; spIn.value = q || ""; runSpot(); spIn.focus();
  const end = spIn.value.length; try { spIn.setSelectionRange(end, end); } catch {}
}
function closeSpot() { spot.hidden = true; spBack?.focus?.(); }
function runSpot() {
  const q = spIn.value.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean);
  spList = !words.length ? [SPOT.find(x => x.a === "case:fullbound"), SPOT.find(x => x.a === "app:resume"), SPOT.find(x => x.a === "go:skills"), SPOT.find(x => x.a === "go:contact")]
    : SPOT.map(x => { const t = x.t.toLowerCase(), k = x.k.toLowerCase(); let s = 0; for (const w of words) { if (t.startsWith(w)) s += 3; else if (t.includes(w)) s += 2; else if (k.includes(w)) s += 1; else return null; } return { x, s }; })
      .filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 9).map(r => r.x);
  spSel = 0;
  let last = "";
  spRes.innerHTML = spList.length ? spList.map((x, i) => { const g = words.length && x.g !== last ? `<li class="grp" role="presentation">${esc(x.g)}</li>` : ""; last = x.g; return `${g}<li role="option" id="sp-${i}" data-i="${i}" aria-selected="${i === 0}">${I.app(x.ic)}<div><strong>${esc(x.t)}</strong><small>${esc(x.s)}</small></div></li>`; }).join("")
    : `<li class="grp" role="presentation">No results. Try “Figma”, “Fullbound” or “resume”.</li>`;
  spIn.setAttribute("aria-activedescendant", spList.length ? "sp-0" : "");
}
function spMove(d) { if (!spList.length) return; spSel = (spSel + d + spList.length) % spList.length; $$("#sp-results [data-i]").forEach(li => li.setAttribute("aria-selected", +li.dataset.i === spSel)); spIn.setAttribute("aria-activedescendant", "sp-" + spSel); $(`#sp-${spSel}`)?.scrollIntoView({ block: "nearest" }); }
function spGo(i) { const x = spList[i]; if (!x) return; spot.hidden = true; act(x.a); }
spIn.addEventListener("input", runSpot);
spIn.addEventListener("keydown", e => {
  if (e.key === "ArrowDown") { e.preventDefault(); spMove(1); }
  if (e.key === "ArrowUp") { e.preventDefault(); spMove(-1); }
  if (e.key === "Enter") { e.preventDefault(); spGo(spSel); }
});
spRes.addEventListener("click", e => { const li = e.target.closest("[data-i]"); if (li) spGo(+li.dataset.i); });
spot.addEventListener("click", e => { if (e.target === spot) closeSpot(); });

/* ============ Keyboard ============ */
addEventListener("keydown", e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); spot.hidden ? openSpot("") : closeSpot(); return; }
  if (e.key !== "Escape") return;
  if (!spot.hidden) return closeSpot();
  if (!$("#lightbox").hidden) return closeLightbox();
  if (!menu.hidden || !cc.hidden) { const b = openMenuBtn; closeMenus(); b?.focus(); return; }
  if (e.target.closest?.("input,textarea")) return;
  const w = front(); if (w && (w.id !== "finder" || isPhone())) closeWin(w);
});
/* keep focus inside the lightbox */
$("#lightbox").addEventListener("keydown", e => {
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); $(`#lightbox [data-lb="${e.key === "ArrowRight" ? 1 : -1}"]`).click(); }
  if (e.key === "Tab") { const bs = $$("#lightbox button"), i = bs.indexOf(document.activeElement); e.preventDefault(); bs[(i + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus(); }
});

/* ============ Boot ============ */
function boot(force) {
  const b = $("#boot"); let seen = false; try { seen = sessionStorage.getItem("sm-booted"); } catch {}
  if (!force && (seen || reduced())) { b.remove(); return; }
  if (force && !b.isConnected) { location.reload(); return; }
  try { sessionStorage.setItem("sm-booted", 1); } catch {}
  const out = () => { b.classList.add("out"); setTimeout(() => b.remove(), 520); };
  b.addEventListener("click", out, { once: true });
  setTimeout(out, 1350);
}

/* ============ Start ============ */
$("#mb-search").innerHTML = L("search", "");
$("#mb-cc").innerHTML = L("toggles", "");
$(".mb-wifi").innerHTML = L("wifi", "");
buildDock(); applyPrefs(); renderCal(); renderWeather(); renderDay(); tick(); setInterval(tick, 10000); loadWeather();
const startHash = location.hash.replace("#", "");
openFinder(ALL_SECTIONS.some(s => s.id === startHash) ? startHash : "overview");
if (startHash && !ALL_SECTIONS.some(s => s.id === startHash)) route(startHash);
boot();
addEventListener("resize", () => { wins.forEach(w => { if (w.el.classList.contains("max")) { w.el.classList.remove("max"); zoom(w); } }); });
}
