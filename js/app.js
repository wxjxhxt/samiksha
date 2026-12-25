/* Samiksha's portfolio: a macOS-style desktop.
   Content comes from content.js (window.PORTFOLIO), icons from icons.js. */
{
const P = window.PORTFOLIO, I = window.ICONS, root = document.documentElement;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const isPhone = () => matchMedia("(max-width:760px) and (pointer:coarse),(max-width:480px)").matches;
const reduced = () => root.classList.contains("reduce") || matchMedia("(prefers-reduced-motion:reduce)").matches;
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
const CMD = isMac ? "⌘" : "Ctrl ";
const store = {
  get(k, d) { try { const v = localStorage.getItem("sm-" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("sm-" + k, JSON.stringify(v)); } catch {} }
};
const L = I.line;
const draftOn = !!P.showDraftNotes;
const draft = t => draftOn ? `<p class="draft">${esc(t)}</p>` : "";
const caseById = id => P.cases.find(c => c.id === id);
const caseVars = c => `--a:${c.colors.a};--b:${c.colors.b};--ac:${c.colors.accent}`;
const pad2 = n => String(n).padStart(2, "0");
const timeIn = tz => { try { return new Date().toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", timeZone: tz }); } catch { return ""; } };

/* ---------- Toast ---------- */
let toastT;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2400); }
async function copy(text, done) {
  try { await navigator.clipboard.writeText(text); toast(done); }
  catch { toast("Copy didn’t work here. The text is: " + text); }
}

/* ---------- Preferences ---------- */
const ACCENTS = [["Blue", "#007aff"], ["Purple", "#a550a7"], ["Pink", "#f74f9e"], ["Red", "#ff5257"], ["Orange", "#f7821b"], ["Yellow", "#e6b800"], ["Green", "#62ba46"], ["Graphite", "#8c8c8c"]];
const prefs = { theme: store.get("theme", "auto"), accent: store.get("accent", "#007aff"), reduce: store.get("reduce", false), widgets: store.get("widgets", true), view: store.get("view", "icons") };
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
  $$("[data-pref-toggle]").forEach(b => { const on = !!prefs[b.dataset.prefToggle]; b.setAttribute(b.classList.contains("toggle") ? "aria-checked" : "aria-pressed", on); });
}
function setPref(k, v) { prefs[k] = v; store.set(k, v); applyPrefs(); }
mqDark.addEventListener?.("change", applyPrefs);
new MutationObserver(applyPrefs).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

/* ---------- Images ---------- */
/* Theme-aware screenshots: <img data-light data-dark>. A case window can force one look with data-look. */
function setThemeSrc(img) {
  const host = img.closest("[data-look]"), look = host?.dataset.look;
  const dark = look ? look === "dark" : isDark();
  const s = dark && img.dataset.dark ? img.dataset.dark : img.dataset.light;
  if (img.getAttribute("src") !== s) img.src = s;
}
const shotPath = (c, file) => `img/${c.id}/${file}.jpg`;
function shotImg(c, s, extra = "") {
  const light = shotPath(c, s.file), dark = s.dark ? shotPath(c, s.file + "-dark") : "";
  return `<img data-light="${light}"${dark ? ` data-dark="${dark}"` : ""} alt="${esc(c.name + ": " + s.title)}" loading="lazy" decoding="async" ${extra}>`;
}
function coverImg(c, extra = "") {
  if (c.hero?.img) return `<img src="${esc(c.hero.img)}" alt="" loading="lazy" decoding="async" ${extra}>`;
  if (c.wire) return wire(c.wire);
  return "";
}
document.addEventListener("error", e => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || img.dataset.failed) return;
  img.dataset.failed = 1;
  const host = img.parentElement; if (!host) return;
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  if (!host.offsetHeight) host.style.minHeight = "140px";
  const slot = document.createElement("div"); slot.className = "missing";
  slot.textContent = draftOn ? `Image to add: ${img.alt || img.getAttribute("src")}` : (img.alt || "");
  img.style.visibility = "hidden"; host.append(slot);
}, true);

/* ---------- Portrait and illustrations ---------- */
function portrait() {
  const m = P.media;
  return `<div class="portrait">${m.portrait ? `<img src="${esc(m.portrait)}" alt="Portrait of ${esc(P.person.name)}">` : `<span class="mono" aria-hidden="true">${esc(P.person.initials)}</span><span class="sr">${esc(P.person.name)}</span>${draftOn ? '<span class="slot-note">Portrait to add</span>' : ""}`}</div>`;
}
function wire(t) {
  const r = (x, y, w, h, f = "#e3e7ee") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${f}"/>`, A = "#2fbf7d", n = a => [...Array(a).keys()];
  const bars = n(18).map(i => { const h = 18 + Math.round(Math.abs(Math.sin(i * 1.7)) * 34); return r(176 + i * 7, 150 - h, 4.5, h, i % 3 ? "#bfe9d3" : A); }).join("");
  const b = {
    table: r(12, 30, 96, 10, "#c8cfdb") + n(3).map(i => r(12 + i * 52, 50, 46, 36, "#f0f2f7") + r(18 + i * 52, 58, 26, 6, "#c3c9d8") + r(18 + i * 52, 70, 30, 9, i ? "#9aa5ba" : A)).join("") +
      n(5).map(i => r(12, 96 + i * 18, 150, 13, i ? "#f4f6f9" : "#e3e7ee") + r(18, 100 + i * 18, 40, 5, "#c3c9d8") + r(128, 100 + i * 18, 28, 5, i % 2 ? "#ff6b6b" : A)).join("") +
      r(170, 50, 138, 136, "#f4f6f9") + bars + `<path d="M176 128 Q200 96 222 110 T268 84 T304 70" fill="none" stroke="${A}" stroke-width="2"/>`
  };
  return `<svg class="wire" viewBox="0 0 320 196" role="img" aria-label="Illustrative wireframe"><rect width="320" height="196" fill="#fff"/>${r(0, 0, 320, 20, "#f1f3f6")}${["#ff5f57", "#febc2e", "#28c840"].map((f, i) => `<circle cx="${10 + i * 10}" cy="10" r="3.2" fill="${f}"/>`).join("")}${b[t] || b.table}</svg>`;
}

/* ---------- Sections and apps ---------- */
const SECTIONS = [
  { id: "overview", label: "Overview", icon: "home" },
  { id: "work", label: "Case Studies", icon: "folder" },
  { id: "screens", label: "Screens", icon: "photo" },
  { id: "experience", label: "Experience", icon: "briefcase" },
  { id: "skills", label: "Skills & Tools", icon: "gear" },
  { id: "about", label: "About Me", icon: "person" },
  { id: "contact", label: "Contact", icon: "mail" },
  { id: "location", label: "Location", icon: "pin" }
];
const secById = id => SECTIONS.find(s => s.id === id);
const APPS = {
  finder: { name: "Portfolio", art: "portfolio" },
  messages: { name: "Messages", art: "messages" },
  mail: { name: "Mail", art: "mail" },
  photos: { name: "Screens", art: "archive" },
  notes: { name: "Notes", art: "notes" },
  maps: { name: "Maps", art: "maps" },
  resume: { name: "Résumé", art: "resume" },
  intro: { name: "Intro", art: "intro" },
  links: { name: "Links", art: "links" },
  settings: { name: "Settings", art: "settings" },
  trash: { name: "Trash", art: "trash" }
};
const DOCK = ["finder", "messages", "mail", "photos", "notes", "maps", "intro", "links", "settings", "|", "resume", "trash"];

/* ---------- My Day (a small to-do list that ticks itself) ---------- */
const DAY = [["case", "Open a case study"], ["spot", `Search with ${CMD}K`], ["msg", "Ask Samiksha a question"], ["hello", "Say hello"]];
const dayDone = new Set(store.get("day", []));
function did(k) {
  if (dayDone.has(k)) return;
  dayDone.add(k); store.set("day", [...dayDone]); renderDay();
}
function renderDay() {
  const el = $("#w-day"); if (!el) return;
  const left = DAY.filter(([k]) => !dayDone.has(k)).length;
  el.innerHTML = `<h3>Your visit <small>${left ? left + " left" : "All done"}</small></h3><ul>${DAY.map(([k, t]) => `<li class="${dayDone.has(k) ? "done" : ""}"><button data-day="${k}"><i aria-hidden="true"></i><span>${esc(t)}</span></button></li>`).join("")}</ul>`;
  $$("[data-day]", el).forEach(b => b.onclick = () => {
    const k = b.dataset.day;
    if (k === "case") openCase(P.cases[0].id);
    else if (k === "spot") openSpot();
    else if (k === "msg") openApp("messages");
    else openApp("mail");
  });
}

/* ---------- Widgets ---------- */
let weather = null;
const sunSVG = `<svg class="w-ic" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="10" fill="#ffd34d"/>${[...Array(8)].map((_, i) => `<path d="M24 5v6" stroke="#ffd34d" stroke-width="3" stroke-linecap="round" transform="rotate(${i * 45} 24 24)"/>`).join("")}</svg>`;
const cloudSVG = `<svg class="w-ic" viewBox="0 0 48 48" aria-hidden="true"><circle cx="30" cy="18" r="8" fill="#ffd34d"/><path d="M14 38a8 8 0 010-16 11 11 0 0121 3 6.5 6.5 0 01-1 13z" fill="#fff"/></svg>`;
function renderWeather() { ["#w-weather", "#w-weather-ph"].forEach(id => { const el = $(id); if (el) weatherInto(el); }); }
function weatherInto(el) {
  const city = `<p class="w-city">Bengaluru <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4L3 11l7 2.5L12.5 21z"/></svg></p>`;
  if (weather) {
    el.innerHTML = `${city}<div class="w-big">${Math.round(weather.t)}°</div>${weather.code < 2 ? sunSVG : cloudSVG}<p class="w-sub">${esc(weather.label)}<small>H:${Math.round(weather.hi)}° L:${Math.round(weather.lo)}°</small></p>`;
    el.setAttribute("aria-label", `Weather in Bengaluru: ${Math.round(weather.t)} degrees, ${weather.label}`);
  } else {
    el.innerHTML = `${city}<div class="w-big time">${esc(timeIn(P.person.timezone))}</div>${cloudSVG}<p class="w-sub">Samiksha’s time<small>India Standard Time</small></p>`;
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
    weather = { t: d.current.temperature_2m, code: d.current.weather_code, label: codes[d.current.weather_code] || "Weather", hi: d.daily.temperature_2m_max[0], lo: d.daily.temperature_2m_min[0] };
  } catch { weather = null; }
  renderWeather();
}
function renderCal() {
  const el = $("#w-cal"); if (!el) return;
  const now = new Date(), y = now.getFullYear(), m = now.getMonth(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
  const cells = [...Array(first).fill(""), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push("");
  const rows = []; for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  el.innerHTML = `<h3>${now.toLocaleDateString(undefined, { weekday: "long" })}</h3><div class="cal-day">${now.getDate()}</div><table aria-label="${esc(now.toLocaleDateString(undefined, { month: "long", year: "numeric" }))}"><thead><tr>${["S", "M", "T", "W", "T", "F", "S"].map(d => `<th scope="col">${d}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(d => `<td class="${d === now.getDate() ? "today" : d && d < now.getDate() ? "past" : ""}">${d ? `<span>${d}</span>` : ""}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
function tick() {
  const now = new Date();
  $("#clock").textContent = now.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }).replace(",", "") + "  " + now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  const pt = $(".mb-ph-time"); if (pt) pt.textContent = now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M/i, "");
  if (!weather) renderWeather();
  $$("[data-livetime]").forEach(e => e.textContent = timeIn(P.person.timezone));
}

/* ============ Menu bar ============ */
const menu = $("#menu"), cc = $("#cc");
let openMenuBtn = null;
const MENUS = {
  system: () => [["About This Portfolio", "app:notes"], "-", ["Settings…", "app:settings", CMD + ","], "-", ["Restart…", "restart"]],
  app: () => [["About Samiksha", "go:about"], "-", ["Settings…", "app:settings", CMD + ","], "-", ["Hide Others", "win:hideothers", "", !front()], ["Show All", "win:all", "", !wins.size]],
  file: () => [["New Finder Window", "app:finder"], ["New Message", "app:mail"], "-", ["Open Résumé", "app:resume"], ["Watch Intro", "app:intro"], "-", ["Close Window", "win:close", "", !front()]],
  edit: () => [["Copy Email Address", "copy:email"], ["Copy Link to This View", "copy:link"], "-", ["Find…", "spot", CMD + "K"]],
  view: () => { const f = wins.get("finder"); const v = prefs.view; const vd = !f || f.sec !== "work"; return [["as Icons", "view:icons", "", vd, v === "icons"], ["as List", "view:list", "", vd, v === "list"], ["as Gallery", "view:gallery", "", vd, v === "gallery"], "-", ["Light Appearance", "theme:light", "", false, prefs.theme === "light"], ["Dark Appearance", "theme:dark", "", false, prefs.theme === "dark"], ["Match System", "theme:auto", "", false, prefs.theme === "auto"], "-", [prefs.widgets ? "Hide Widgets" : "Show Widgets", "widgets"]]; },
  go: () => { const f = wins.get("finder"); return [["Back", "nav:-1", "", !f || f.idx <= 0], ["Forward", "nav:1", "", !f || f.idx >= f.hist.length - 1], "-", ...SECTIONS.map(s => [s.label, "go:" + s.id]), "-", { h: "Case studies" }, ...P.cases.map(c => [c.name, "case:" + c.id])]; },
  window: () => [["Minimise", "win:min", "", !front()], ["Zoom", "win:zoom", "", !front()], "-", ["Bring All to Front", "win:all", "", !wins.size], ...(wins.size ? ["-"] : []), ...[...wins.values()].map(w => [w.title, "focus:" + w.id, "", false, w === front()])],
  help: () => [["Search Portfolio", "spot", CMD + "K"], ["Keyboard Shortcuts", "app:notes:keys"], "-", ["Contact Samiksha", "go:contact"]],
  clock: () => [{ h: "Clocks" }, ["Your time  " + new Date().toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }), "", "", true], ["Bengaluru  " + timeIn(P.person.timezone), "go:location"]]
};
function closeMenus() {
  menu.hidden = true; cc.hidden = true;
  $$('.menubar [aria-expanded="true"]').forEach(b => b.setAttribute("aria-expanded", "false"));
  openMenuBtn = null;
}
function showMenu(items, x, y, btn) {
  menu.innerHTML = items.map(it => {
    if (it === "-") return "<hr>";
    if (it.h) return `<div class="mh">${esc(it.h)}</div>`;
    const [label, act, key, dis, chk] = it;
    return `<button role="menuitem${chk != null ? "checkbox" : ""}" data-act="${esc(act)}"${dis ? ' aria-disabled="true"' : ""}${chk ? ' aria-checked="true"' : ""}><span>${esc(label)}</span>${key ? `<span class="k">${esc(key)}</span>` : ""}</button>`;
  }).join("");
  menu.hidden = false;
  const w = menu.offsetWidth, h = menu.offsetHeight;
  menu.style.left = Math.max(4, Math.min(x, innerWidth - w - 4)) + "px";
  menu.style.top = Math.max(26, Math.min(y, innerHeight - h - 4)) + "px";
  if (btn) { btn.setAttribute("aria-expanded", "true"); openMenuBtn = btn; }
}
function openMenu(btn, viaKey) {
  const key = btn.dataset.menu;
  closeMenus();
  const r = btn.getBoundingClientRect();
  showMenu(MENUS[key](), r.left, 24, btn);
  if (viaKey) $("button:not([aria-disabled])", menu)?.focus();
}
menu.addEventListener("click", e => {
  const b = e.target.closest("button[data-act]"); if (!b || b.getAttribute("aria-disabled") === "true") return;
  const act = b.dataset.act; closeMenus(); run(act);
});
menu.addEventListener("keydown", e => {
  const items = $$("button:not([aria-disabled])", menu), i = items.indexOf(document.activeElement);
  if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length]?.focus(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus(); }
  else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    const btns = $$(".menubar [data-menu]"), j = btns.indexOf(openMenuBtn);
    if (j >= 0) { e.preventDefault(); openMenu(btns[(j + (e.key === "ArrowRight" ? 1 : -1) + btns.length) % btns.length], true); }
  }
  else if (e.key === "Escape") { const b = openMenuBtn; closeMenus(); b?.focus(); }
});
function menubar() {
  $(".mb-logo").innerHTML = `<i aria-hidden="true"><b>${esc(P.person.initials)}</b></i>`;
  $(".mb-wifi").innerHTML = `<svg viewBox="0 0 24 24"><path d="M2.5 9a14 14 0 0119 0M5.8 12.4a9.3 9.3 0 0112.4 0M9.1 15.8a4.6 4.6 0 015.8 0"/><circle cx="12" cy="19" r="1.2" fill="currentColor" stroke="none"/></svg>`;
  $(".mb-batt").innerHTML = `<svg viewBox="0 0 27 13"><rect x=".7" y=".7" width="22.6" height="11.6" rx="3.4" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width="1"/><rect x="2.4" y="2.4" width="16" height="8.2" rx="2" fill="currentColor" stroke="none"/><path d="M24.8 4.4v4.2c.9-.3 1.5-1.1 1.5-2.1s-.6-1.8-1.5-2.1z" fill="currentColor" fill-opacity=".45" stroke="none"/></svg>`;
  $(".sp-ic").innerHTML = `<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>`;
  $("#mb-search").innerHTML = `<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg>`;
  $("#mb-cc").innerHTML = `<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="6" rx="3"/><rect x="3.5" y="13" width="17" height="6" rx="3"/><circle cx="7.5" cy="8" r="1.3" fill="currentColor"/><circle cx="16.5" cy="16" r="1.3" fill="currentColor"/></svg>`;
  $("#clock").dataset.menu = "clock";
  $$(".menubar [data-menu]").forEach(b => {
    b.addEventListener("click", e => { e.stopPropagation(); if (openMenuBtn === b) closeMenus(); else openMenu(b, e.detail === 0); });
    b.addEventListener("pointerenter", () => { if (openMenuBtn && openMenuBtn !== b) openMenu(b); });
    b.addEventListener("keydown", e => { if (e.key === "ArrowDown") { e.preventDefault(); openMenu(b, true); } });
  });
  $("#mb-search").onclick = e => { e.stopPropagation(); closeMenus(); openSpot(); };
  $("#mb-cc").onclick = e => { e.stopPropagation(); if (!cc.hidden) closeMenus(); else { closeMenus(); renderCC(); } };
  document.addEventListener("pointerdown", e => { if (!e.target.closest(".menu,.cc,.menubar")) closeMenus(); });
}
function renderCC() {
  cc.innerHTML = `
    <div class="cc-tile">${[["widgets", "Widgets", "On the desktop", "grid"], ["reduce", "Reduce motion", "Fewer animations", "layers"]].map(([k, t, s, ic]) => `<button class="cc-row" data-pref-toggle="${k}" aria-pressed="${!!prefs[k]}"><span class="cc-dot">${L(ic)}</span><span><b>${t}</b><small>${s}</small></span></button>`).join("")}</div>
    <div class="cc-tile"><button class="cc-row" data-cc="copy"><span class="cc-dot">${L("copy")}</span><span><b>Copy email</b><small>${esc(P.person.email)}</small></span></button><button class="cc-row" data-cc="spot"><span class="cc-dot">${L("search")}</span><span><b>Search</b><small>${CMD}K</small></span></button></div>
    <div class="cc-tile wide"><h4>Appearance</h4><div class="cc-seg">${[["light", "Light", "sun"], ["dark", "Dark", "moon"], ["auto", "Auto", "toggles"]].map(([k, t, ic]) => `<button data-pref-theme="${k}" aria-pressed="${prefs.theme === k}">${L(ic)}${t}</button>`).join("")}</div></div>
    <div class="cc-tile wide"><h4>Accent colour</h4><div class="swatches">${ACCENTS.map(([n, c]) => `<button class="swatch" style="--c:${c}" data-pref-accent="${c}" aria-label="${n}" aria-pressed="${prefs.accent === c}"></button>`).join("")}</div></div>`;
  cc.hidden = false;
  $("#mb-cc").setAttribute("aria-expanded", "true");
  wirePrefButtons(cc);
  $("[data-cc=copy]", cc).onclick = () => copy(P.person.email, "Email address copied");
  $("[data-cc=spot]", cc).onclick = () => { closeMenus(); openSpot(); };
}
function wirePrefButtons(scope) {
  $$("[data-pref-theme]", scope).forEach(b => b.onclick = () => setPref("theme", b.dataset.prefTheme));
  $$("[data-pref-accent]", scope).forEach(b => b.onclick = () => setPref("accent", b.dataset.prefAccent));
  $$("[data-pref-toggle]", scope).forEach(b => b.onclick = () => setPref(b.dataset.prefToggle, !prefs[b.dataset.prefToggle]));
}

/* Actions shared by menus, Spotlight and the context menu */
function run(act) {
  const [k, v, w] = act.split(":");
  const f = front();
  switch (k) {
    case "app": openApp(v, w); break;
    case "go": openFinder(v); break;
    case "case": openCase(v); break;
    case "nav": wins.get("finder") && finderNav(+v); break;
    case "view": setPref("view", v); refreshFinder(); break;
    case "theme": setPref("theme", v); break;
    case "widgets": setPref("widgets", !prefs.widgets); break;
    case "copy": v === "email" ? copy(P.person.email, "Email address copied") : copy(location.href, "Link copied"); break;
    case "spot": openSpot(); break;
    case "restart": sessionStorage.removeItem("sm-booted"); location.hash = ""; location.reload(); break;
    case "win":
      if (v === "close" && f) closeWin(f);
      else if (v === "min" && f) minimize(f);
      else if (v === "zoom" && f) zoom(f);
      else if (v === "all") wins.forEach(o => { if (o.min) restore(o); focusWin(o); });
      else if (v === "hideothers" && f) wins.forEach(o => { if (o !== f && !o.min) minimize(o); });
      break;
    case "focus": { const o = wins.get(v); if (o) { if (o.min) restore(o); focusWin(o, true); } break; }
  }
}

/* ============ Window manager ============ */
const wins = new Map(); let Z = 20, cascade = 0;
const deskEl = $("#desktop"), winLayer = $("#windows");
const area = () => ({ w: deskEl.clientWidth, h: deskEl.clientHeight - (isPhone() ? 0 : 84) });
const tlHTML = `<div class="tl" role="group" aria-label="Window controls"><button class="c" aria-label="Close"><svg viewBox="0 0 8 8"><path d="M1.5 1.5l5 5M6.5 1.5l-5 5"/></svg></button><button class="m" aria-label="Minimise"><svg viewBox="0 0 8 8"><path d="M1.2 4h5.6" stroke="#995700"/></svg></button><button class="z" aria-label="Zoom"><svg viewBox="0 0 8 8"><path d="M1.5 5.8V1.5h4.3zM6.5 2.2v4.3H2.2z"/></svg></button></div>`;
const phBack = `<button class="ph-back" data-close aria-label="Back to Home">${L("back")}Home</button>`;

function front() { let best = null; wins.forEach(w => { if (!w.min && (!best || +w.el.style.zIndex > +best.el.style.zIndex)) best = w; }); return best; }
function focusWin(w, takeFocus) {
  if (!w) return;
  w.el.style.zIndex = ++Z;
  wins.forEach(o => o.el.classList.toggle("front", o === w));
  $(".mb-app").textContent = w.appName || "Portfolio";
  setHash(w.route ? w.route() : "");
  if (takeFocus) w.el.focus({ preventScroll: true });
  updateDock();
}
function afterClose() {
  const f = front();
  if (f) focusWin(f); else { $(".mb-app").textContent = "Finder"; setHash(""); }
  root.classList.toggle("sheet-open", isPhone() && !!f);
  updateDock();
}
function openWin(id, def, origin) {
  let w = wins.get(id);
  if (w) { if (w.min) restore(w); focusWin(w, true); def.onReopen?.(w); return w; }
  const el = document.createElement("section");
  el.className = "win" + (def.cls ? " " + def.cls : "");
  el.setAttribute("role", "dialog"); el.setAttribute("aria-label", def.title); el.tabIndex = -1;
  if (id === "finder") el.id = "main-window";
  el.innerHTML = (def.chrome === "plain" ? `<div class="titlebar${def.tall ? " tall" : ""}">${tlHTML}${phBack}<div class="ttl">${esc(def.title)}</div></div>` : "") +
    `<div class="wbody"></div><div class="grip" aria-hidden="true"></div><div class="edge-r" aria-hidden="true"></div><div class="edge-b" aria-hidden="true"></div>`;
  const a = area();
  const ww = Math.min(def.w || 760, a.w - 40), hh = Math.min(def.h || 560, a.h - 20);
  const off = (cascade++ % 6) * 24;
  const x = def.x != null ? def.x(a, ww) : Math.max(12, Math.min(a.w - ww - 12, (a.w - ww) / 2 + (id === "finder" ? 30 : off)));
  const y = def.y != null ? def.y(a, hh) : Math.max(8, Math.min(a.h - hh, (a.h - hh) / 2 - 4 + (id === "finder" ? 0 : off)));
  Object.assign(el.style, { left: x + "px", top: y + "px", width: ww + "px", height: hh + "px" });
  winLayer.append(el);
  w = { id, el, def, title: def.title, appName: def.appName, dock: def.dock, route: def.route };
  wins.set(id, w);
  def.render($(".wbody", el), w);
  wireChrome(w);
  $$("img[data-light]", el).forEach(setThemeSrc);
  animateOpen(w, origin);
  focusWin(w, true);
  root.classList.toggle("sheet-open", isPhone());
  updateDock(); bounce(def.dock);
  return w;
}
function animateOpen(w, origin) {
  if (reduced()) return;
  if (origin && !isPhone() && w.el.animate) {
    const r = w.el.getBoundingClientRect(), o = origin.getBoundingClientRect();
    const dx = o.left + o.width / 2 - (r.left + r.width / 2), dy = o.top + o.height / 2 - (r.top + r.height / 2), s = Math.max(.06, o.width / r.width);
    w.el.animate([{ transform: `translate(${dx}px,${dy}px) scale(${s})`, opacity: .2 }, { transform: "none", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.32,.72,0,1)" });
  } else { w.el.classList.add("opening"); setTimeout(() => w.el.classList.remove("opening"), 450); }
}
function wireChrome(w) {
  const el = w.el;
  $$(".tl", el).forEach(tl => {
    $(".c", tl).onclick = e => { e.stopPropagation(); closeWin(w); };
    $(".m", tl).onclick = e => { e.stopPropagation(); minimize(w); };
    $(".z", tl).onclick = e => { e.stopPropagation(); zoom(w); };
  });
  $$("[data-close]", el).forEach(b => b.onclick = () => closeWin(w));
  el.addEventListener("pointerdown", () => { if (front() !== w) focusWin(w); }, true);
  $$("[data-drag]", el).forEach(h => {
    h.addEventListener("pointerdown", e => startDrag(e, w));
    h.addEventListener("dblclick", e => { if (!e.target.closest("button,input,a,.seg")) zoom(w); });
  });
  $(".grip", el).addEventListener("pointerdown", e => startResize(e, w, "rb"));
  $(".edge-r", el).addEventListener("pointerdown", e => startResize(e, w, "r"));
  $(".edge-b", el).addEventListener("pointerdown", e => startResize(e, w, "b"));
}
function startDrag(e, w) {
  if (e.button !== 0 || isPhone() || e.target.closest("button,input,textarea,a,.seg,.search,[data-nodrag]")) return;
  if (w.zoomed) return;
  const el = w.el, sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop;
  let moved = false;
  const mv = ev => {
    const dx = ev.clientX - sx, dy = ev.clientY - sy;
    if (!moved && Math.hypot(dx, dy) < 3) return;
    moved = true; el.classList.add("dragging");
    el.style.left = Math.min(innerWidth - 80, Math.max(80 - el.offsetWidth, ox + dx)) + "px";
    el.style.top = Math.min(deskEl.clientHeight - 40, Math.max(0, oy + dy)) + "px";
  };
  const up = () => { el.classList.remove("dragging"); removeEventListener("pointermove", mv); removeEventListener("pointerup", up); };
  addEventListener("pointermove", mv); addEventListener("pointerup", up);
}
function startResize(e, w, mode) {
  if (isPhone()) return;
  e.preventDefault(); e.stopPropagation();
  const el = w.el, sx = e.clientX, sy = e.clientY, ow = el.offsetWidth, oh = el.offsetHeight;
  const mv = ev => {
    if (mode !== "b") el.style.width = Math.max(420, Math.min(innerWidth - el.offsetLeft, ow + ev.clientX - sx)) + "px";
    if (mode !== "r") el.style.height = Math.max(300, Math.min(deskEl.clientHeight - el.offsetTop, oh + ev.clientY - sy)) + "px";
    w.def.onResize?.(w);
  };
  const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); };
  addEventListener("pointermove", mv); addEventListener("pointerup", up);
}
function closeWin(w) {
  if (!wins.has(w.id)) return;
  wins.delete(w.id);
  w.def.onClose?.(w);
  if (reduced()) w.el.remove(); else { w.el.classList.add("closing"); setTimeout(() => w.el.remove(), isPhone() ? 300 : 200); }
  afterClose();
}
function dockSlot(w) { return $(`.dk[data-min="${w.id}"]`) || $(`.dk[data-app="${w.dock}"]`); }
function minimize(w) {
  if (isPhone()) return closeWin(w);
  w.min = true; updateDock();
  const tgt = dockSlot(w);
  const finish = () => { w.el.classList.add("min"); afterClose(); };
  if (reduced() || !w.el.animate || !tgt) return finish();
  const r = w.el.getBoundingClientRect(), t = tgt.getBoundingClientRect();
  const dx = t.left + t.width / 2 - (r.left + r.width / 2), dy = t.top + t.height / 2 - (r.top + r.height / 2);
  w.el.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(${t.width / r.width},${t.height / r.height})`, opacity: .3 }], { duration: 420, easing: "cubic-bezier(.5,0,.75,0)" }).onfinish = finish;
}
function restore(w) {
  w.min = false; w.el.classList.remove("min");
  const tgt = dockSlot(w); updateDock();
  if (!reduced() && w.el.animate && tgt) {
    const r = w.el.getBoundingClientRect(), t = tgt.getBoundingClientRect();
    const dx = t.left + t.width / 2 - (r.left + r.width / 2), dy = t.top + t.height / 2 - (r.top + r.height / 2);
    w.el.animate([{ transform: `translate(${dx}px,${dy}px) scale(${t.width / r.width})`, opacity: .3 }, { transform: "none", opacity: 1 }], { duration: 380, easing: "cubic-bezier(.32,.72,0,1)" });
  }
  focusWin(w, true);
}
function zoom(w) {
  if (isPhone()) return;
  const el = w.el;
  el.classList.add("zoomed");
  if (w.zoomed) { Object.assign(el.style, w.zoomed); w.zoomed = null; setTimeout(() => el.classList.remove("zoomed"), 320); }
  else {
    w.zoomed = { left: el.style.left, top: el.style.top, width: el.style.width, height: el.style.height };
    const a = area();
    Object.assign(el.style, { left: "6px", top: "6px", width: a.w - 12 + "px", height: a.h - 4 + "px" });
    setTimeout(() => { el.classList.remove("zoomed"); el.style.borderRadius = ""; }, 320);
  }
  setTimeout(() => w.def.onResize?.(w), 330);
}

/* ============ Dock ============ */
const dockEl = $("#dock"), dockInner = $(".dock-inner", dockEl);
function renderDock() {
  dockInner.innerHTML = DOCK.map(k => k === "|" ? `<span class="dk-sep" aria-hidden="true"></span>` :
    `<button class="dk${["intro", "links", "settings", "notes", "maps", "resume", "trash", "photos"].includes(k) ? " ph-hide" : ""}" data-app="${k}" aria-label="${esc(APPS[k].name)}">${I.app(APPS[k].art)}<span class="tip" aria-hidden="true">${esc(APPS[k].name)}</span></button>`).join("");
  $$(".dk[data-app]", dockInner).forEach(b => b.onclick = () => dockClick(b.dataset.app, b));
  dockEl.addEventListener("pointermove", magnify);
  dockEl.addEventListener("pointerleave", () => { dockEl.classList.add("idle"); $$(".dk", dockInner).forEach(d => d.style.removeProperty("--s")); });
}
function magnify(e) {
  if (isPhone() || reduced() || e.pointerType === "touch") return;
  dockEl.classList.remove("idle");
  $$(".dk", dockInner).forEach(d => {
    const r = d.getBoundingClientRect(), c = r.left + r.width / 2, dist = Math.abs(e.clientX - c);
    const base = innerWidth <= 900 ? 46 : 56, s = base + 34 * Math.max(0, Math.cos(Math.min(dist / 150, 1) * Math.PI / 2)) ** 1.6;
    d.style.setProperty("--s", s.toFixed(1) + "px");
  });
}
function dockClick(app, btn) {
  const own = [...wins.values()].filter(w => w.dock === app);
  if (own.length) {
    const min = own.find(w => w.min); if (min) return restore(min);
    const f = front(); if (own.includes(f) && own.length === 1 && app !== "finder") return focusWin(f, true);
    return focusWin(own.sort((a, b) => +b.el.style.zIndex - +a.el.style.zIndex)[0], true);
  }
  openApp(app, null, btn);
}
function updateDock() {
  $$(".dk[data-app]", dockInner).forEach(b => b.classList.toggle("run", [...wins.values()].some(w => w.dock === b.dataset.app)));
  // minimised windows sit to the left of the Trash, as on a Mac
  const mins = [...wins.values()].filter(w => w.min), have = new Set($$(".dk[data-min]", dockInner).map(b => b.dataset.min));
  $$(".dk[data-min]", dockInner).forEach(b => { if (!mins.some(w => w.id === b.dataset.min)) b.remove(); });
  const trash = $('.dk[data-app="trash"]', dockInner);
  mins.forEach(w => {
    if (have.has(w.id)) return;
    const b = document.createElement("button");
    b.className = "dk mini"; b.dataset.min = w.id; b.setAttribute("aria-label", "Restore " + w.title);
    const c = caseById(w.id.replace("case-", ""));
    b.innerHTML = `<span class="mini-shot">${c ? coverImg(c) : `<span style="display:block;width:100%;height:100%;background:var(--win)"></span>`}</span><span class="mini-badge">${I.app(APPS[w.dock]?.art || "portfolio")}</span><span class="tip" aria-hidden="true">${esc(w.title)}</span>`;
    b.onclick = () => restore(w);
    dockInner.insertBefore(b, trash);
  });
}
function bounce(app) {
  if (!app || reduced()) return;
  const b = $(`.dk[data-app="${app}"]`); if (!b || b.classList.contains("run") && wins.size > 1) return;
  b.classList.remove("bounce"); void b.offsetWidth; b.classList.add("bounce");
  setTimeout(() => b.classList.remove("bounce"), 1800);
}

/* ============ Desktop: icons, selection, context menu ============ */
const DESK = [
  { id: "finder", label: "Portfolio", art: () => I.folder("#3a9bf5"), open: o => openFinder("overview", o) },
  { id: "work", label: "Case Studies", art: () => I.folder("#3a9bf5"), open: o => openFinder("work", o) },
  { id: "resume", label: "Résumé.pdf", art: () => I.pdf(), open: o => openApp("resume", null, o) },
  { id: "fullbound", label: "Fullbound", thumb: "fullbound", open: o => openCase("fullbound", o) },
  { id: "clientx", label: "ClientX", thumb: "clientx", open: o => openCase("clientx", o) },
  { id: "intro", label: "Intro.mov", art: () => I.app("intro"), open: o => openApp("intro", null, o) }
];
function renderDesk() {
  const el = $("#desk-icons");
  el.innerHTML = DESK.map(d => {
    const c = d.thumb && caseById(d.thumb);
    return `<button class="dicon" data-desk="${d.id}" aria-label="Open ${esc(d.label)}"><span class="art${c ? " thumbart" : ""}">${c ? coverImg(c) : d.art()}</span><b>${esc(d.label)}</b></button>`;
  }).join("");
  $$(".dicon", el).forEach(b => {
    const d = DESK.find(x => x.id === b.dataset.desk);
    b.onclick = e => { selectDesk(b); if (e.detail === 0) d.open(b); };
    b.ondblclick = () => d.open(b.querySelector(".art"));
    b.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); d.open(b); } };
  });
  deskEl.addEventListener("pointerdown", e => { if (e.target === deskEl || e.target.closest(".desk-icons") === e.target) { selectDesk(null); startLasso(e); } });
  deskEl.addEventListener("contextmenu", e => {
    if (e.target.closest(".win,.dock,.widget")) return;
    e.preventDefault();
    showMenu([["Open Portfolio", "go:overview"], ["New Message to Samiksha", "app:mail"], "-", ["Search…", "spot", CMD + "K"], "-", ["Light Appearance", "theme:light", "", false, prefs.theme === "light"], ["Dark Appearance", "theme:dark", "", false, prefs.theme === "dark"], ["Match System", "theme:auto", "", false, prefs.theme === "auto"], "-", [prefs.widgets ? "Hide Widgets" : "Show Widgets", "widgets"], ["Change Accent Colour…", "app:settings"]], e.clientX, e.clientY);
  });
}
function selectDesk(b) { $$(".dicon").forEach(x => x.classList.toggle("sel", x === b)); }
function startLasso(e) {
  if (e.button !== 0 || isPhone()) return;
  const box = document.createElement("div"); box.className = "lasso";
  const r0 = deskEl.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
  let on = false;
  const mv = ev => {
    if (!on && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 4) return;
    if (!on) { on = true; deskEl.append(box); }
    const x = Math.min(sx, ev.clientX), y = Math.min(sy, ev.clientY), w = Math.abs(ev.clientX - sx), h = Math.abs(ev.clientY - sy);
    Object.assign(box.style, { left: x - r0.left + "px", top: y - r0.top + "px", width: w + "px", height: h + "px" });
    $$(".dicon").forEach(d => { const r = d.getBoundingClientRect(); d.classList.toggle("sel", r.right > x && r.left < x + w && r.bottom > y && r.top < y + h); });
  };
  const up = () => { box.remove(); removeEventListener("pointermove", mv); removeEventListener("pointerup", up); };
  addEventListener("pointermove", mv); addEventListener("pointerup", up);
}

/* ---------- Phone home screen ---------- */
function renderHome() {
  const el = $("#home-apps");
  const apps = ["finder", "photos", "notes", "maps", "intro", "resume", "links", "settings"];
  el.innerHTML = `<button class="hw me" data-home="about">${portrait()}<span><b>${esc(P.person.name)}</b><br><small>${esc(P.person.role)} · Bengaluru</small></span></button>
    <div class="hw weather" id="w-weather-ph"></div>` +
    apps.map(k => `<button class="happ" data-home-app="${k}">${I.app(APPS[k].art)}<span>${esc(APPS[k].name)}</span></button>`).join("");
  $$("[data-home-app]", el).forEach(b => b.onclick = () => openApp(b.dataset.homeApp));
  $("[data-home=about]", el).onclick = () => openFinder("about");
}

/* ============ Finder ============ */
function openFinder(sec = "overview", origin) {
  if (!secById(sec)) sec = "overview";
  const ex = wins.get("finder");
  if (ex) { if (ex.min) restore(ex); finderGo(sec); focusWin(ex, true); return ex; }
  return openWin("finder", {
    title: "Samiksha’s Portfolio", appName: "Finder", dock: "finder", cls: "finder", w: 1100, h: 720,
    route: () => wins.get("finder")?.sec || "overview",
    render(body, w) {
      w.hist = [sec]; w.idx = 0; w.sec = sec; w.sel = store.get("sel", P.cases[0].id);
      body.innerHTML = `
        <aside class="f-side" data-drag>${tlHTML}<nav aria-label="Portfolio sections">
          <h6>Favourites</h6>${SECTIONS.map(s => `<button class="sb" data-sec="${s.id}">${L(s.icon)}<span>${esc(s.label)}</span>${s.id === "work" ? `<em>${P.cases.length}</em>` : ""}</button>`).join("")}
          <h6>Tags</h6>${P.cases.map(c => `<button class="sb" data-tagcase="${c.id}"><i class="tag" style="--c:${c.colors.accent}"></i><span>${esc(c.name)}</span></button>`).join("")}
        </nav></aside>
        <div class="f-main">
          <div class="tb" data-drag>${phBack}
            <span class="navpair"><button class="tbtn" data-nav="-1" aria-label="Back">${L("back")}</button><button class="tbtn" data-nav="1" aria-label="Forward">${L("fwd")}</button></span>
            <span class="tb-title" aria-live="polite"></span><span class="tb-sp"></span>
            <span class="seg" role="group" aria-label="View">${[["icons", "grid", "Icons"], ["list", "list", "List"], ["gallery", "screen", "Gallery"]].map(([k, ic, t]) => `<button data-view="${k}" aria-label="View as ${t}" title="${t}">${L(ic)}</button>`).join("")}</span>
            <button class="tbtn share" data-share aria-label="Copy link to this view">${L("share")}</button>
            <button class="search" data-spot>${L("search")}<span>Search</span><kbd>${CMD}K</kbd></button>
            <div class="ph-tabs" role="tablist">${SECTIONS.map(s => `<button data-sec="${s.id}">${esc(s.label)}</button>`).join("")}</div>
          </div>
          <div class="f-content" tabindex="-1"></div>
          <div class="f-status"><span class="path"></span><span class="count"></span></div>
        </div>`;
      $$("[data-sec]", body).forEach(b => b.onclick = () => finderGo(b.dataset.sec));
      $$("[data-tagcase]", body).forEach(b => b.onclick = () => { w.sel = b.dataset.tagcase; store.set("sel", w.sel); finderGo("work"); });
      $$("[data-tagcase]", body).forEach(b => b.ondblclick = () => openCase(b.dataset.tagcase));
      $$("[data-nav]", body).forEach(b => b.onclick = () => finderNav(+b.dataset.nav));
      $$("[data-view]", body).forEach(b => b.onclick = () => { setPref("view", b.dataset.view); refreshFinder(); });
      $("[data-share]", body).onclick = () => copy(location.href, "Link to this view copied");
      $("[data-spot]", body).onclick = () => openSpot();
      w.content = $(".f-content", body);
      renderSection(w);
    }
  }, origin);
}
function finderGo(sec) {
  const w = wins.get("finder"); if (!w) return openFinder(sec);
  if (w.sec === sec) return renderSection(w);
  w.hist = w.hist.slice(0, w.idx + 1); w.hist.push(sec); w.idx = w.hist.length - 1; w.sec = sec;
  renderSection(w); focusWin(w);
}
function finderNav(d) {
  const w = wins.get("finder"); if (!w) return;
  const i = w.idx + d; if (i < 0 || i >= w.hist.length) return;
  w.idx = i; w.sec = w.hist[i]; renderSection(w); setHash(w.sec);
}
function refreshFinder() { const w = wins.get("finder"); if (w) renderSection(w); }
function renderSection(w) {
  const s = secById(w.sec), el = w.el, c = w.content;
  $$("[data-sec]", el).forEach(b => b.dataset.sec === w.sec ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  $("[data-nav='-1']", el).setAttribute("aria-disabled", w.idx <= 0);
  $("[data-nav='1']", el).setAttribute("aria-disabled", w.idx >= w.hist.length - 1);
  $(".tb-title", el).innerHTML = esc(s.label);
  const seg = $(".tb .seg", el); seg.style.visibility = w.sec === "work" ? "visible" : "hidden";
  $$("[data-view]", el).forEach(b => b.setAttribute("aria-pressed", b.dataset.view === prefs.view));
  c.scrollTop = 0;
  const [html, count, after] = VIEWS[w.sec](w);
  c.innerHTML = html;
  $(".path", el).innerHTML = ["Samiksha", "Portfolio", s.label].map(p => `<span>${p === "Portfolio" ? L("folder") : ""}${esc(p)}</span>`).join("");
  $(".count", el).textContent = count || "";
  $$("img[data-light]", c).forEach(setThemeSrc);
  wireCommon(c);
  after?.(c, w);
  if (wins.get("finder") === w && front() === w) setHash(w.sec);
}
function wireCommon(scope) {
  $$("[data-open-case]", scope).forEach(b => b.onclick = () => openCase(b.dataset.openCase, b.querySelector("img,.cv") || b));
  $$("[data-goto]", scope).forEach(b => b.onclick = () => finderGo(b.dataset.goto));
  $$("[data-app-open]", scope).forEach(b => b.onclick = () => openApp(b.dataset.appOpen, b.dataset.appArg));
  $$("[data-copy-email]", scope).forEach(b => b.onclick = () => copy(P.person.email, "Email address copied"));
  $$("[data-lb]", scope).forEach(b => b.onclick = () => { const [cid, i] = b.dataset.lb.split(":"); openLightbox(cid, +i, b.closest("[data-look]")?.dataset.look); });
  $$("a[href^='mailto:']", scope).forEach(a => a.addEventListener("click", () => did("hello")));
}

/* ---------- Finder views ---------- */
const card = (c, big) => `<button class="card${big ? " big" : ""}" style="${caseVars(c)}" data-open-case="${c.id}" aria-label="Open the ${esc(c.name)} case study">
  <span class="cv">${coverImg(c)}</span>
  <span class="meta"><b>${esc(c.name)}${c.year ? `<em>${esc(c.year)}</em>` : ""}</b><span>${esc(c.kind)}</span>${big ? `<p>${esc(c.tagline)}</p>` : ""}</span></button>`;
const VIEWS = {
  overview() {
    const p = P.person, feat = ["fullbound", "clientx", "skit", "stagejoy", "sailtech", "continum"].map(caseById).filter(Boolean);
    return [`<div class="view">
      <div class="ov-hero">${portrait()}<div>
        <h1 class="selectable">Hi, I’m ${esc(p.first)}.<span class="wave" aria-hidden="true"> 👋</span></h1>
        <p class="ov-role">${esc(p.role)} · ${esc(p.city)}</p>
        <p class="ov-intro selectable">${esc(p.headline)} ${esc(p.intro)}</p>
        <div class="ov-actions"><span class="pill">${esc(p.availability)}</span></div>
        <div class="ov-actions">
          <button class="btn primary" data-app-open="mail">${L("mail")}Email me</button>
          <button class="btn" data-app-open="resume">${L("doc")}Résumé</button>
          <button class="btn" data-app-open="intro">${L("play")}Watch intro</button>
        </div>
      </div></div>
      <div class="sec"><div class="sec-h"><h3>Featured work</h3><span class="linkbtn" role="button" tabindex="0" data-goto="work">See all ${P.cases.length} ›</span></div>
        <div class="feat">${feat.map((c, i) => card(c, i < 2)).join("")}</div></div>
      <div class="sec"><div class="sec-h"><h3>At a glance</h3></div>
        <div class="stats">${P.stats.map(s => `<div class="stat"><strong>${esc(s.n)}</strong><span>${esc(s.label)}</span></div>`).join("")}</div>
        <p style="margin-top:12px;color:var(--label2);font-size:12px">${esc(p.since)}</p></div>
    </div>`, `${P.cases.length} case studies`];
  },
  work(w) {
    const v = isPhone() && prefs.view === "gallery" ? "icons" : prefs.view;
    const sel = caseById(w.sel) || P.cases[0];
    let html;
    if (v === "list") html = `<div class="lv-wrap"><table class="listview" role="grid" aria-label="Case studies"><thead><tr><th>Name</th><th>Kind</th><th>Year</th><th>Platform</th><th>Role</th></tr></thead><tbody>${P.cases.map(c => `<tr data-item="${c.id}" class="${c.id === sel.id ? "sel" : ""}" tabindex="-1" style="${caseVars(c)}"><td><span class="nm"><i>${coverImg(c)}</i>${esc(c.name)}</span></td><td class="mut">${esc(c.kind)}</td><td class="mut">${esc(c.year || "—")}</td><td class="mut">${esc(c.platform)}</td><td class="mut">${esc(c.role)}</td></tr>`).join("")}</tbody></table></div>`;
    else if (v === "gallery") html = `<div class="gallery"><div class="gal-stage" style="${caseVars(sel)}"><div class="gal-main"><button class="frame" data-open-case="${sel.id}" aria-label="Open ${esc(sel.name)}">${coverImg(sel)}</button></div><div class="gal-strip">${P.cases.map(c => `<button data-item="${c.id}" class="${c.id === sel.id ? "sel" : ""}" style="${caseVars(c)}" aria-label="${esc(c.name)}">${coverImg(c)}</button>`).join("")}</div></div>
      <div class="gal-info"><h3>${esc(sel.name)}</h3><p class="k">${esc(sel.kind)}</p><p>${esc(sel.summary)}</p><dl>${[["Role", sel.role], ["Client", sel.client], ["Platform", sel.platform], ["Year", sel.year], ["Duration", sel.duration]].filter(x => x[1]).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl><button class="btn primary" data-open-case="${sel.id}">Open case study</button></div></div>`;
    else html = `<div class="view"><div class="icons-grid" role="listbox" aria-label="Case studies">${P.cases.map(c => `<button class="icon-item${c.id === sel.id ? " sel" : ""}" data-item="${c.id}" role="option" aria-selected="${c.id === sel.id}" style="${caseVars(c)}"><span class="th">${coverImg(c)}</span><b>${esc(c.name)}</b><small>${esc(c.kind.split(" · ")[1] || c.kind)}</small></button>`).join("")}</div></div>`;
    return [v === "gallery" ? `<div class="view flush" style="height:100%">${html}</div>` : html, `${P.cases.length} items · Double-click to open, Space to Quick Look`, (c) => {
      $$("[data-item]", c).forEach(it => {
        it.onclick = e => { selectItem(w, it.dataset.item); if (isPhone() || e.detail === 0 && it.tagName === "BUTTON" && v !== "gallery") openCase(it.dataset.item, it); };
        it.ondblclick = () => openCase(it.dataset.item, it.querySelector("img,.th") || it);
      });
    }];
  },
  screens() {
    const groups = P.cases.filter(c => c.screens?.length);
    const n = groups.reduce((a, c) => a + c.screens.length + (c.hero?.img ? 1 : 0), 0);
    return [`<div class="view">${groups.map(c => `<div class="ph-group"><h3><i style="--c:${c.colors.accent}"></i>${esc(c.name)} <small>${esc(c.kind)}</small></h3><div class="ph-grid">${allShots(c).map((s, i) => `<button class="ph" data-lb="${c.id}:${i}" aria-label="View ${esc(s.title)} larger">${s.hero ? `<img src="${esc(c.hero.img)}" alt="${esc(c.name + ": " + s.title)}" loading="lazy">` : shotImg(c, s)}</button>`).join("")}</div></div>`).join("")}</div>`, `${n} screens`];
  },
  experience() {
    const e = P.education;
    return [`<div class="view"><div class="view-h"><div><h2>Experience</h2><p>${esc(P.person.since)}</p></div><button class="btn" data-app-open="resume">${L("doc")}Open résumé</button></div>
      <div class="tline">${P.experience.map((j, i) => `<article class="job" style="--a:${i ? "#0d3a29" : "#1d1d1f"};--b:${i ? "#2fae7a" : "#ff453a"}"><span class="logo" aria-hidden="true">${esc(j.org[0])}</span><div class="selectable"><h4>${esc(j.role)}, ${esc(j.org)}</h4><p class="when">${esc(j.when)}</p>${j.detail ? `<p class="det">${esc(j.detail)}</p>` : ""}<ul>${j.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div></article>`).join("")}
      <article class="job" style="--a:#2b4c9b;--b:#6d8cf0"><span class="logo" aria-hidden="true">${L("cap")}</span><div class="selectable"><h4>${esc(e.degree)}</h4><p class="when">${esc(e.school)} · ${esc(e.when)}</p><p class="det">${esc(e.grade)}</p></div></article></div></div>`, `${P.experience.length} roles · 1 degree`];
  },
  skills() {
    return [`<div class="view"><div class="view-h"><div><h2>Skills & Tools</h2><p>How I work, and what I work with.</p></div></div>
      <div class="sk-grid">${P.skills.map(g => `<div class="sk"><h4>${esc(g.group)}</h4><div class="chips">${g.items.map(i => `<span class="chip">${esc(i)}</span>`).join("")}</div></div>`).join("")}</div>
      <div class="sec"><div class="sec-h"><h3>Tools</h3></div><div class="tools">${P.tools.map(t => `<div class="tool"><i style="--c:${t.color}" aria-hidden="true">${esc(t.short || t.name[0])}</i><span><b>${esc(t.name)}</b><small>${esc(t.use)}</small></span></div>`).join("")}</div></div>
      <div class="sec"><div class="sec-h"><h3>Process</h3></div><ol class="proc">${P.process.map(p => `<li>${esc(p)}</li>`).join("")}</ol></div></div>`, `${P.skills.reduce((a, g) => a + g.items.length, 0)} skills · ${P.tools.length} tools`];
  },
  about() {
    const p = P.person, e = P.education;
    return [`<div class="view"><div class="about"><div><div style="display:flex;gap:18px;align-items:center;margin-bottom:20px">${portrait()}<div><h2 style="font:700 26px/1.1 var(--font-d);letter-spacing:-.025em">${esc(p.name)}</h2><p style="color:var(--label2);margin-top:4px">${esc(p.role)}</p></div></div>
      <div class="prose">${p.about.map(t => `<p>${esc(t)}</p>`).join("")}</div>
      <div class="sec"><div class="sec-h"><h3>Find me online</h3></div>${linksHTML()}</div></div>
      <dl class="facts">${[["Based in", p.city], ["Local time", `<span data-livetime>${esc(timeIn(p.timezone))}</span>`], ["Open to", p.availability.replace(/^Open to /, "")], ["Studied", `${esc(e.degree)}, ${esc(e.when)}`], ["Email", `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>`]].map(([k, v]) => `<div><dt>${k}</dt><dd>${/^</.test(v) || k === "Studied" ? v : esc(v)}</dd></div>`).join("")}</dl></div></div>`, ""];
  },
  contact() {
    return [`<div class="view"><div class="view-h"><div><h2>Say hello</h2><p>Email or LinkedIn work best.</p></div><button class="btn" data-copy-email>${L("copy")}Copy email</button></div>${composeHTML()}<div class="sec"><div class="sec-h"><h3>Elsewhere</h3></div>${linksHTML()}</div></div>`, "", c => wireCompose(c)];
  },
  location() {
    return [`<div class="view" style="height:100%;min-height:440px">${mapHTML()}</div>`, P.person.city];
  }
};
function selectItem(w, id) {
  w.sel = id; store.set("sel", id);
  if (prefs.view === "gallery" && !isPhone()) return renderSection(w);
  $$("[data-item]", w.content).forEach(it => { const on = it.dataset.item === id; it.classList.toggle("sel", on); it.setAttribute?.("aria-selected", on); });
}
function allShots(c) { return [...(c.hero?.img ? [{ hero: 1, title: c.hero.caption ? "Hero" : c.name, text: c.hero.caption }] : []), ...(c.screens || [])]; }
const linksHTML = () => `<div class="links">${P.person.links.map(l => `<a class="lk" href="${esc(l.url)}" target="_blank" rel="noopener"><i style="--c:${l.color}" aria-hidden="true">${esc(l.label[0])}</i><span><b>${esc(l.label)}</b><small>${esc(l.note)}</small></span></a>`).join("")}</div>`;
function composeHTML() {
  return `<form class="compose" data-compose novalidate>
    <div class="row"><label>To:</label><span class="to">${esc(P.person.name)}</span></div>
    <div class="row"><label for="cm-from">From:</label><input id="cm-from" name="from" placeholder="Your name" autocomplete="name"></div>
    <div class="row"><label for="cm-sub">Subject:</label><input id="cm-sub" name="subject" placeholder="Let’s work together"></div>
    <textarea name="body" aria-label="Message" placeholder="Hi Samiksha,"></textarea>
    <div class="bar"><small>Opens in your email app, addressed to ${esc(P.person.email)}.</small><button type="submit" class="btn primary">${L("nav")}Send</button></div></form>`;
}
function wireCompose(scope) {
  $$("[data-compose]", scope).forEach(f => f.onsubmit = e => {
    e.preventDefault();
    const d = new FormData(f), from = (d.get("from") || "").trim(), body = (d.get("body") || "").trim();
    const sub = (d.get("subject") || "").trim() || "Hello from your portfolio";
    const text = (body || "Hi Samiksha,") + (from ? `\n\n${from}` : "");
    did("hello");
    location.href = `mailto:${P.person.email}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(text)}`;
  });
}
function mapHTML() {
  const roads = ["M-20 220 C160 200 260 260 420 230 S700 160 980 200", "M120 -20 C140 160 220 260 260 420 S340 600 360 700", "M520 -20 C540 140 600 220 640 320 S700 520 760 700", "M-20 420 C200 380 360 430 520 400 S820 330 980 360", "M300 60 C420 120 560 120 700 60"];
  const parks = [[90, 300, 90, 60], [700, 420, 120, 80], [420, 90, 70, 50], [250, 500, 110, 70]];
  return `<div class="map" role="img" aria-label="Map of Bengaluru with a pin on Samiksha’s city"><svg class="mapart" viewBox="0 0 960 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    ${parks.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="var(--park,#c8e6b4)"/>`).join("")}
    <path d="M600 520 q40-30 80-10 t70 30 q-30 40-90 30 t-60-50z" fill="#a9d4f5"/><path d="M150 120 q30-20 60 0 t40 30 q-40 30-70 10z" fill="#a9d4f5"/>
    ${roads.map((d, i) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${i < 2 ? 14 : 9}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${i < 2 ? "#ffd479" : "#f3f3f3"}" stroke-width="${i < 2 ? 9 : 5}" stroke-linecap="round"/>`).join("")}
    <text x="600" y="190" font-family="-apple-system,Inter,sans-serif" font-size="13" font-weight="600" fill="#8a8f98">INDIRANAGAR</text><text x="260" y="350" font-family="-apple-system,Inter,sans-serif" font-size="13" font-weight="600" fill="#8a8f98">JAYANAGAR</text><text x="300" y="80" font-family="-apple-system,Inter,sans-serif" font-size="13" font-weight="600" fill="#8a8f98">MALLESHWARAM</text></svg>
    <span class="map-pulse"></span><span class="map-pin"><i><b>${esc(P.person.initials)}</b></i></span>
    <div class="map-card"><b>Bengaluru, India</b><p>${esc(P.person.availability)}</p><p class="t" data-livetime>${esc(timeIn(P.person.timezone))}</p><p>India Standard Time (UTC+5:30)</p></div></div>`;
}

/* ============ Case study windows ============ */
const isApp = c => /^Product/.test(c.kind);
const host = c => c.live ? c.live.replace(/^https?:\/\//, "").replace(/\/$/, "") : c.id === "marcadot" ? "Not live yet" : c.name;
function openCase(id, origin) {
  const c = caseById(id); if (!c) return;
  did("case");
  if (isPhone() && wins.get("finder")) { /* keep Finder underneath on phones */ }
  const ex = wins.get("case-" + id); if (ex) { if (ex.min) restore(ex); focusWin(ex, true); return ex; }
  return openWin("case-" + id, {
    title: c.name + " case study", appName: "Portfolio", dock: "finder", cls: "casewin", w: 1160, h: 800,
    route: () => wins.get("case-" + id)?.c || id,
    onClose: w => w.io?.disconnect(),
    render(body, w) { w.c = id; renderCase(body, w); }
  }, origin);
}
function swapCase(w, nextId) {
  const ex = wins.get("case-" + nextId); if (ex) { if (ex.min) restore(ex); return focusWin(ex, true); }
  wins.delete(w.id); w.id = "case-" + nextId; wins.set(w.id, w);
  const c = caseById(nextId); w.title = c.name + " case study"; w.el.setAttribute("aria-label", w.title);
  w.route = () => w.c; w.c = nextId; w.io?.disconnect();
  renderCase($(".wbody", w.el), w); wireChrome(w);
  $$("img[data-light]", w.el).forEach(setThemeSrc);
  focusWin(w); did("case");
}
function renderCase(body, w) {
  const c = caseById(w.c), i = P.cases.indexOf(c), next = P.cases[(i + 1) % P.cases.length], prev = P.cases[(i - 1 + P.cases.length) % P.cases.length];
  const light = !!c.colors.light, shots = allShots(c), hasDark = (c.screens || []).some(s => s.dark);
  const nav = [["overview", "Overview"], c.onboarding && ["onboarding", "Onboarding"], ["approach", "Approach"], c.palette && ["design", "Design"], c.screens?.length && ["screens", "Screens"], (c.problems || c.ui) && ["details", "Details"]].filter(Boolean);
  const visit = c.live ? `<a class="btn" href="${esc(c.live)}" target="_blank" rel="noopener">Visit site</a>` : "";
  const [ch1, ...chRest] = (c.challenge || "").split(/(?<=\.)\s+/);
  const glance = [["Role", c.role], ["Client", c.client], ["Platform", c.platform], ["Year", c.year], ["Duration", c.duration]].filter(x => x[1]);
  const tagWords = c.tag ? c.tag.split(" · ") : [];
  const device = `<div class="device${isApp(c) ? "" : " browser"} rv d3"><div class="lid">${isApp(c) ? "" : `<div class="chrome"><i></i><i></i><i></i><span>${esc(host(c))}</span></div>`}<div class="screen">${c.hero?.img ? `<img src="${esc(c.hero.img)}" alt="${esc(c.name + ": " + (c.hero.caption || "hero screen"))}" data-lb="${c.id}:0" style="cursor:zoom-in">` : c.wire ? wire(c.wire) : ""}</div></div><div class="base"></div></div>`;
  body.innerHTML = `
    <div class="cw-bar" data-drag style="--hc:${light ? "#1d1d1f" : "#fff"}">${tlHTML}${phBack}<span class="tb-title">${esc(c.name)}<small>${esc(c.kind)}</small></span><span class="tb-sp"></span>
      <button class="tbtn" data-case-go="${prev.id}" aria-label="Previous case study: ${esc(prev.name)}" title="${esc(prev.name)}">${L("back")}</button>
      <button class="tbtn" data-case-go="${next.id}" aria-label="Next case study: ${esc(next.name)}" title="${esc(next.name)}">${L("fwd")}</button>
      <button class="tbtn share" data-share aria-label="Copy link to this case study">${L("share")}</button></div>
    <div class="cw-scroll" tabindex="-1"><article class="case" style="${caseVars(c)}">
      <section class="c-hero${light ? " light" : ""}" id="x-${c.id}-top"><div class="wrap">
        <p class="eyebrow rv">${esc(c.kind)}${c.year ? " · " + esc(c.year) : ""}</p>
        <h1 class="rv d1">${esc(c.name)}</h1>
        <p class="tagline rv d2">${esc(c.tagline)}</p>
        <div class="cta rv d2">${c.live ? `<a class="btn lg solid" href="${esc(c.live)}" target="_blank" rel="noopener">Visit ${esc(host(c))} ${L("ext")}</a>` : ""}${c.screens?.length ? `<button class="btn lg ghost" data-jump="screens">See the screens</button>` : `<button class="btn lg ghost" data-jump="approach">See the approach</button>`}</div>
        ${device}</div>${c.hero?.caption ? `<p class="cap rv">${esc(c.hero.caption)}</p>` : `<p class="cap rv">${c.wire ? "Illustrative wireframe. Real screens to add." : ""}</p>`}</section>
      <nav class="lnav" aria-label="${esc(c.name)} sections"><div class="wrap"><b>${esc(c.name)}</b><div class="links-x">${nav.map(([k, t]) => `<a href="#" data-jump="${k}">${t}</a>`).join("")}</div>${visit}</div></nav>
      <section id="x-${c.id}-overview"><div class="wrap">
        <p class="eyebrow rv">Overview</p>
        <div class="glance" style="margin-top:14px"><p class="sum rv">${esc(c.summary)} <span class="dim">${esc(c.overview)}</span></p>
          <dl class="kv rv d1">${glance.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}${c.services?.length ? `<div><dt>Services</dt><dd><span class="chips">${c.services.map(s => `<span class="chip">${esc(s)}</span>`).join("")}</span></dd></div>` : ""}${tagWords.length ? `<div><dt>Focus</dt><dd>${esc(tagWords.join(", "))}</dd></div>` : ""}</dl></div>
        ${c.draft && draftOn ? `<div class="c-note rv">${draft("Written from the live site, the project files and the old portfolio. Samiksha to check her role, the scope and the wording.")}</div>` : ""}
      </div></section>
      ${c.challenge ? `<section class="c-state"><div class="wrap"><p class="eyebrow rv">The challenge</p><p class="big rv d1">${esc(ch1)}${chRest.length ? ` <span class="grad">${esc(chRest.join(" "))}</span>` : ""}</p></div></section>` : ""}
      ${c.facts ? `<section><div class="wrap"><p class="eyebrow rv">By the numbers</p><h2 class="rv d1">Built to grow with the institute.</h2><div class="facts3">${c.facts.map(([n, t], k) => `<div class="rv d${k + 1}"><strong>${esc(n)}</strong><span>${esc(t)}</span></div>`).join("")}</div></div></section>` : ""}
      ${c.onboarding ? onboardingHTML(c) : ""}
      <section id="x-${c.id}-approach"><div class="wrap"><p class="eyebrow rv">Approach</p><h2 class="rv d1">How I approached it.</h2>
        <div class="bento">${(c.approach || []).map((a, k) => `<div class="tile rv d${k % 3 + 1}${k % 4 === 0 || k % 4 === 3 ? " dark" : ""}"><span class="n">${pad2(k + 1)}</span>${k % 4 === 0 ? '<span class="glyph" aria-hidden="true"></span>' : ""}<h3>${esc(a.t)}</h3><p>${esc(a.d)}</p></div>`).join("")}</div>
        ${c.flow?.length ? `<p class="eyebrow rv" style="margin-top:64px">The flow</p><ol class="flow rv d1" style="--hc2:${light ? "#fff" : "#0b0b0b"}">${c.flow.map((f, k) => `<li><span><em>${k + 1}</em>${esc(f)}</span></li>`).join("")}</ol>` : ""}
      </div></section>
      ${c.palette ? `<section id="x-${c.id}-design" style="background:var(--win2)"><div class="wrap"><p class="eyebrow rv">Design language</p><h2 class="rv d1">${esc(c.palette.title)}.</h2>
        <div class="pal">${c.palette.swatches.map(([n, h], k) => `<div class="rv d${k % 3 + 1}"><i style="--c:${h}"></i><b>${esc(n)}</b><small>${esc(h)}</small></div>`).join("")}</div>
        ${c.palette.type ? `<p class="typeline rv">${esc(c.palette.type)}</p>` : ""}</div></section>` : ""}
      ${c.screens?.length ? `<section id="x-${c.id}-screens"${hasDark ? ` data-look="${isDark() ? "dark" : "light"}"` : ""}><div class="wrap">
        <div class="shots-h"><div><p class="eyebrow rv">Screens</p><h2 class="rv d1">A closer look.</h2></div>${hasDark ? `<span class="seg rv" role="group" aria-label="Screens appearance"><button data-look-set="light">Light</button><button data-look-set="dark">Dark</button></span>` : ""}</div>
        <div class="shots">${c.screens.map((s, k) => `<div class="shot${k === 0 ? " wide" : ""}"><button class="fig rv" data-lb="${c.id}:${k + (c.hero?.img ? 1 : 0)}" aria-label="View ${esc(s.title)} larger">${shotImg(c, s)}</button><div class="txt rv d1"><span class="n">${pad2(k + 1)}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div></div>`).join("")}</div>
        ${c.note ? `<p class="c-note rv">${esc(c.note)}</p>` : ""}</div></section>` : ""}
      ${c.problems || c.ui ? `<section id="x-${c.id}-details"><div class="wrap">
        ${c.problems ? `<p class="eyebrow rv">Problems and solutions</p><h2 class="rv d1">What I solved.</h2><div class="probs">${c.problems.map(([p, s]) => `<div class="prob rv"><p><small>Problem</small>${esc(p)}</p><p><small>What I did</small>${esc(s)}</p></div>`).join("")}</div>` : ""}
        ${c.ui || c.states ? `<div class="details">${c.ui ? `<div class="rv"><h4>Interface</h4><p>${esc(c.ui)}</p></div>` : ""}${c.states ? `<div class="rv d1"><h4>States designed</h4><p>${esc(c.states)}</p></div>` : ""}</div>` : ""}
      </div></section>` : ""}
      <section class="c-next"><div class="wrap"><button class="next${next.colors.light ? " light" : ""}" style="${caseVars(next)}" data-case-go="${next.id}"><span class="in"><small>Next case study</small><b>${esc(next.name)}</b><p>${esc(next.tagline)}</p><span class="go">Open ${L("arrow")}</span></span>${next.hero?.img ? `<img src="${esc(next.hero.img)}" alt="" loading="lazy">` : ""}</button></div></section>
      <p class="c-foot">Designed by ${esc(P.person.name)} in Bengaluru.</p>
    </article></div>`;
  const sc = $(".cw-scroll", body), bar = $(".cw-bar", body), art = $(".case", body);
  sc.addEventListener("scroll", () => {
    bar.classList.toggle("scrolled", sc.scrollTop > 60);
    const y = sc.scrollTop + 160; let on = null;
    nav.forEach(([k]) => { const s = $(`#x-${c.id}-${k}`, body); if (s && s.offsetTop <= y) on = k; });
    $$(".lnav a", body).forEach(a => a.classList.toggle("on", a.dataset.jump === on));
  }, { passive: true });
  $$("[data-jump]", body).forEach(a => a.onclick = e => { e.preventDefault(); const t = $(`#x-${c.id}-${a.dataset.jump}`, body); if (t) sc.scrollTo({ top: t.offsetTop - (isPhone() ? 132 : 96), behavior: reduced() ? "auto" : "smooth" }); });
  $$("[data-case-go]", body).forEach(b => b.onclick = () => swapCase(w, b.dataset.caseGo));
  $("[data-share]", body).onclick = () => copy(location.href.split("#")[0] + "#" + c.id, "Link to this case study copied");
  $$("[data-look-set]", body).forEach(b => b.onclick = () => { const s = b.closest("[data-look]"); s.dataset.look = b.dataset.lookSet; $$("img[data-light]", s).forEach(setThemeSrc); syncLook(s); });
  $$("[data-look]", body).forEach(syncLook);
  wireCommon(body);
  if ("IntersectionObserver" in window && !reduced()) {
    art.parentElement.classList.add("io");
    w.io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); w.io.unobserve(e.target); } }), { root: sc, threshold: .12, rootMargin: "0px 0px -6% 0px" });
    $$(".rv", art).forEach(el => w.io.observe(el));
  }
  sc.scrollTop = 0;
}
function syncLook(s) { $$("[data-look-set]", s).forEach(b => b.setAttribute("aria-pressed", b.dataset.lookSet === s.dataset.look)); }
function onboardingHTML(c) {
  const o = c.onboarding;
  return `<section class="c-onb" id="x-${c.id}-onboarding"><div class="wrap">
    <p class="eyebrow rv">Welcome and onboarding</p><h2 class="rv d1">${esc(o.title)}.</h2><p class="lede rv d2">${esc(o.intro)}</p>
    <div class="rail" tabindex="0" aria-label="Onboarding steps">${o.steps.map(([lab, t], k) => k === o.steps.length - 1
      ? `<div class="step letter rv"><span class="n">${pad2(k + 1)}</span><span class="lab">${esc(lab)}</span><h4>${esc(t)}</h4><span class="sig">Team Fullbound</span></div>`
      : `<div class="step rv"><span class="n">${pad2(k + 1)}</span><span class="lab">${esc(lab)}</span><h4>${esc(t)}</h4><span class="fake" aria-hidden="true">${k === 0 ? "" : "<i></i>"}${k > 2 ? "<i></i>" : ""}<i class="b"></i></span></div>`).join("")}</div>
    ${draftOn ? `<div class="onb-slots">${o.slots.map(s => `<div class="slot rv">${L("photo")}<span>Screenshot to add<br><b>${esc(s)}</b></span></div>`).join("")}</div><div class="onb-note rv">${draft("Step titles come from the new onboarding in the Fullbound app. The cards are a layout of that flow, not screenshots. Real screens to add.")}</div>` : ""}
  </div></section>`;
}

/* ============ Lightbox and Quick Look ============ */
const lb = $("#lightbox");
let lbState = null;
function lbSrc(c, s, look) {
  if (s.hero) return c.hero.img;
  const dark = look ? look === "dark" : isDark();
  return shotPath(c, s.file + (dark && s.dark ? "-dark" : ""));
}
function openLightbox(cid, i, look) {
  const c = caseById(cid), list = allShots(c); if (!list.length) return;
  lbState = { c, list, i: (i + list.length) % list.length, look, ret: document.activeElement };
  const s = lbState.list[lbState.i];
  lb.innerHTML = `<div class="lb-stage"><img src="${esc(lbSrc(c, s, look))}" alt="${esc(c.name + ": " + s.title)}"></div>
    <div class="lb-cap"><b>${esc(c.name)} · ${esc(s.title)}</b>${s.text ? `<p>${esc(s.text)}</p>` : ""}<p style="opacity:.5;font-size:12px;margin-top:6px">${lbState.i + 1} of ${list.length}</p></div>
    <button class="lb-btn lb-x" aria-label="Close">${L("close")}</button>${list.length > 1 ? `<button class="lb-btn lb-p" aria-label="Previous">${L("back")}</button><button class="lb-btn lb-n" aria-label="Next">${L("fwd")}</button>` : ""}`;
  lb.hidden = false; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", c.name + " screens");
  $(".lb-x", lb).onclick = closeLightbox;
  $(".lb-p", lb) && ($(".lb-p", lb).onclick = () => openLightbox(cid, lbState.i - 1, look));
  $(".lb-n", lb) && ($(".lb-n", lb).onclick = () => openLightbox(cid, lbState.i + 1, look));
  lb.onclick = e => { if (e.target === lb || e.target.classList.contains("lb-stage")) closeLightbox(); };
  $(".lb-x", lb).focus();
}
function closeLightbox() { if (lb.hidden) return; lb.hidden = true; lb.innerHTML = ""; lbState?.ret?.focus?.(); lbState = null; }
let qlEl = null;
function quickLook(id) {
  if (qlEl) return closeQL();
  const c = caseById(id); if (!c) return;
  qlEl = document.createElement("div"); qlEl.className = "ql";
  qlEl.innerHTML = `<div class="ql-box" role="dialog" aria-modal="true" aria-label="Quick Look: ${esc(c.name)}" style="${caseVars(c)}"><div class="ql-bar"><button class="tbtn" data-qlx aria-label="Close Quick Look">${L("close")}</button><b>${esc(c.name)}</b><button class="btn primary" data-qlo>Open</button></div><div class="ql-img">${coverImg(c)}</div><div class="ql-info"><p>${esc(c.summary)}</p></div></div>`;
  document.body.append(qlEl);
  $("[data-qlx]", qlEl).onclick = closeQL;
  $("[data-qlo]", qlEl).onclick = () => { closeQL(); openCase(id); };
  qlEl.onclick = e => { if (e.target === qlEl) closeQL(); };
  $("[data-qlo]", qlEl).focus();
}
function closeQL() { qlEl?.remove(); qlEl = null; }

/* ============ Other apps ============ */
function openApp(k, arg, origin) {
  const def = APP_DEFS[k];
  if (!def) return;
  return def(arg, origin);
}
const APP_DEFS = {
  finder: (a, o) => openFinder("overview", o),
  photos: (a, o) => openFinder("screens", o),
  maps: (a, o) => openFinder("location", o),
  mail: (a, o) => openWin("mail", { title: "New Message", appName: "Mail", dock: "mail", chrome: "plain", tall: true, w: 640, h: 520, route: () => "app-mail",
    render(b) { b.innerHTML = `<div class="app-pad">${composeHTML()}</div>`; $(".compose", b).style.boxShadow = "none"; wireCompose(b); $("#cm-from", b)?.focus(); } }, o),
  messages: (a, o) => openWin("messages", { title: "Messages", appName: "Messages", dock: "messages", chrome: "plain", w: 460, h: 600, route: () => "app-messages",
    render(b) {
      b.innerHTML = `<div class="msgs"><div class="msgs-head"><i aria-hidden="true">${esc(P.person.initials)}</i><b>${esc(P.person.first)}</b></div><div class="thread" aria-live="polite"><p class="stamp">Today</p><p class="bub them">Hi, I’m ${esc(P.person.first)}. Ask me anything below.</p></div><div class="qs">${P.qa.map(([q], i) => `<button data-q="${i}">${esc(q)}</button>`).join("")}</div></div>`;
      const th = $(".thread", b);
      $$("[data-q]", b).forEach(btn => btn.onclick = () => {
        const [q, ans] = P.qa[+btn.dataset.q]; did("msg");
        th.insertAdjacentHTML("beforeend", `<p class="bub me">${esc(q)}</p><p class="bub them typing" aria-label="Typing"><i></i><i></i><i></i></p>`);
        th.scrollTop = th.scrollHeight;
        setTimeout(() => { const t = $(".typing", th); if (t) { t.outerHTML = `<p class="bub them">${esc(ans)}</p>`; th.scrollTop = th.scrollHeight; } }, reduced() ? 0 : 900);
      });
    } }, o),
  notes: (a, o) => {
    const NOTES = [
      { id: "readme", t: "Read me", s: "How this portfolio works", h: `<h2>Read me</h2><p>This portfolio works like a Mac. Double-click a project to open its case study, drag windows by their title bar, and use the dock to switch apps.</p><ul><li>Every case study opens in its own window, like a product page.</li><li>Screens open larger with a click. Fullbound’s screens switch between light and dark.</li><li>Use the menu bar for everything else: View changes how projects are shown, Go jumps anywhere.</li></ul><p>Built by hand with HTML, CSS and a little JavaScript. No templates.</p>` },
      { id: "keys", t: "Keyboard shortcuts", s: `${CMD}K, Space, Esc`, h: `<h2>Keyboard shortcuts</h2><ul><li><kbd>${CMD}K</kbd> Search the portfolio</li><li><kbd>Space</kbd> Quick Look the selected project</li><li><kbd>Enter</kbd> Open the selected item</li><li><kbd>←</kbd> <kbd>→</kbd> Move between projects or screens</li><li><kbd>Esc</kbd> Close search, Quick Look, a menu or a large screen</li></ul>` },
      { id: "process", t: "Design process", s: P.process.slice(0, 3).join(", "), h: `<h2>Design process</h2><p>${esc(P.person.intro)}</p><ul>${P.process.map(p => `<li>${esc(p)}</li>`).join("")}</ul>` }
    ];
    return openWin("notes", { title: "Notes", appName: "Notes", dock: "notes", cls: "notes", w: 760, h: 520, route: () => "app-notes",
      render(b) {
        b.innerHTML = `<div class="notes-list" data-drag style="padding-top:44px">${tlHTML}${phBack}${NOTES.map(n => `<button data-note="${n.id}"><b>${esc(n.t)}</b><small>${esc(n.s)}</small></button>`).join("")}</div><div class="note-body prose"></div>`;
        $(".notes-list .tl", b).style.cssText = "position:absolute;top:18px;left:18px";
        const show = id => { const n = NOTES.find(x => x.id === id) || NOTES[0]; $$("[data-note]", b).forEach(x => x.setAttribute("aria-current", x.dataset.note === n.id)); $(".note-body", b).innerHTML = n.h; };
        $$("[data-note]", b).forEach(x => x.onclick = () => show(x.dataset.note));
        show(a);
      }, onReopen: w => a && $(`[data-note="${a}"]`, w.el)?.click() }, o);
  },
  settings: (a, o) => openWin("settings", { title: "Settings", appName: "Settings", dock: "settings", cls: "settings", w: 720, h: 540, route: () => "app-settings",
    render(b) {
      b.innerHTML = `<div class="set-side" data-drag>${tlHTML}${phBack}<button class="sb" aria-current="page">${L("toggles")}<span>Appearance</span></button></div>
        <div class="set-main"><h2>Appearance</h2>
          <div class="group"><div><span class="lbl">Appearance</span><span class="appear">${[["light", "Light", "#fff"], ["dark", "Dark", "#2a2a2e"], ["auto", "Auto", ""]].map(([k, t, c]) => `<button data-pref-theme="${k}" aria-pressed="${prefs.theme === k}"><span class="pv${k === "auto" ? " auto" : ""}" style="--pvc:${c}"></span>${t}</button>`).join("")}</span></div>
            <div><span class="lbl">Accent colour</span><span class="swatches">${ACCENTS.map(([n, c]) => `<button class="swatch" style="--c:${c}" data-pref-accent="${c}" aria-label="${n}" aria-pressed="${prefs.accent === c}"></button>`).join("")}</span></div></div>
          <div class="group"><div><span><span class="lbl">Show widgets on the desktop</span><small>Weather, calendar and your visit</small></span><button class="toggle" role="switch" data-pref-toggle="widgets" aria-checked="${!!prefs.widgets}" aria-label="Show widgets"></button></div>
            <div><span><span class="lbl">Reduce motion</span><small>Turns off window and scroll animations</small></span><button class="toggle" role="switch" data-pref-toggle="reduce" aria-checked="${!!prefs.reduce}" aria-label="Reduce motion"></button></div></div>
          <p style="color:var(--label2);font-size:12px">Your choices are saved in this browser.</p></div>`;
      $(".set-side .tl", b).style.cssText = "position:absolute;top:20px;left:20px";
      wirePrefButtons(b);
    } }, o),
  resume: (a, o) => openWin("resume", { title: "Résumé.pdf", appName: "Preview", dock: "resume", cls: "preview", chrome: "plain", w: 760, h: 760, route: () => "app-resume",
    render(b) {
      const m = P.media, p = P.person, e = P.education;
      b.innerHTML = m.resumePdf ? `<iframe src="${esc(m.resumePdf)}" title="Résumé" style="flex:1;border:0;background:#fff"></iframe><div class="compose" style="border-radius:0;max-width:none"><div class="bar"><small>${esc(p.name)}, résumé</small><a class="btn primary" href="${esc(m.resumePdf)}" download>Download PDF</a></div></div>`
        : `<div class="pv-scroll">${draftOn ? `<p style="max-width:640px;margin:0 auto 12px">${draft("This page is built from the portfolio’s own content. Add the PDF to media/ to show the real résumé.")}</p>` : ""}<div class="paper">
          <h1>${esc(p.name)}</h1><p class="sub">${esc(p.role)} · ${esc(p.city)} · ${esc(p.email)}</p><p style="margin-top:10px">${esc(p.intro)}</p>
          <h3>Experience</h3>${P.experience.map(j => `<div class="row">${esc(j.role)}, ${esc(j.org)}<span>${esc(j.when)}</span></div>${j.detail ? `<p>${esc(j.detail)}</p>` : ""}<ul>${j.points.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`).join("")}
          <h3>Selected projects</h3>${P.cases.map(c => `<div class="row">${esc(c.name)}<span>${esc(c.kind)}</span></div><p>${esc(c.tagline)}</p>`).join("")}
          <h3>Education</h3><div class="row">${esc(e.degree)}<span>${esc(e.when)}</span></div><p>${esc(e.school)} · ${esc(e.grade)}</p>
          <h3>Skills</h3><p>${P.skills.map(g => g.items.join(", ")).join(", ")}</p><h3>Tools</h3><p>${P.tools.map(t => t.name).join(", ")}</p></div></div>`;
    } }, o),
  intro: (a, o) => openWin("intro", { title: "Intro.mov", appName: "Intro", dock: "intro", chrome: "plain", w: 800, h: 500, route: () => "app-intro",
    render(b) {
      const m = P.media;
      b.innerHTML = `<div class="pv-video">${m.introVideo ? `<video src="${esc(m.introVideo)}" ${m.introPoster ? `poster="${esc(m.introPoster)}"` : ""} controls playsinline></video>` : `<div class="ph-intro"><span class="play">${L("play")}</span><b style="font-size:17px">A one-minute hello from ${esc(P.person.first)}</b><p style="opacity:.6;max-width:360px">${draftOn ? "The intro video goes here. Add it to media/ and set its path in content.js." : "Coming soon."}</p></div>`}</div>`;
    } }, o),
  links: (a, o) => openWin("links", { title: "Links", appName: "Links", dock: "links", chrome: "plain", w: 720, h: 520, route: () => "app-links",
    render(b) {
      const sites = P.cases.filter(c => c.live);
      b.innerHTML = `<div class="app-pad"><div class="sec-h"><h3>Favourites</h3></div>${linksHTML()}<div class="sec"><div class="sec-h"><h3>Live work</h3></div><div class="links">${sites.map(c => `<a class="lk" href="${esc(c.live)}" target="_blank" rel="noopener"><i style="--c:${c.colors.b}" aria-hidden="true">${esc(c.name[0])}</i><span><b>${esc(c.name)}</b><small>${esc(host(c))}</small></span></a>`).join("")}</div></div></div>`;
    } }, o),
  trash: (a, o) => openWin("trash", { title: "Trash", appName: "Finder", dock: "trash", chrome: "plain", w: 520, h: 360, route: () => "app-trash",
    render(b) { b.innerHTML = `<div class="empty"><span class="art">${I.app("trash")}</span><b>Trash is empty</b><p>Every idea here made it into a project.</p></div>`; } }, o)
};

/* ============ Spotlight ============ */
const sp = $("#spotlight"), spIn = $("#sp-input"), spRes = $("#sp-results");
let spSel = 0, spItems = [];
function spIndex() {
  return [
    ...P.cases.map(c => ({ g: "Case studies", t: c.name, s: c.kind, k: [c.tag, c.tagline, c.summary, c.client, ...(c.services || [])].join(" "), ic: `<i style="${caseVars(c)}">${c.hero?.img ? `<img src="${esc(c.hero.img)}" alt="">` : ""}</i>`, go: () => openCase(c.id) })),
    ...SECTIONS.map(s => ({ g: "Portfolio", t: s.label, s: "Section", k: "", ic: `<i style="--a:#3a9bf5;--b:#1f6fd1">${L(s.icon)}</i>`, go: () => openFinder(s.id) })),
    ...Object.entries(APPS).filter(([k]) => k !== "finder").map(([k, a]) => ({ g: "Apps", t: a.name, s: "App", k: "", ic: `<i style="background:none">${I.app(a.art)}</i>`, go: () => openApp(k) })),
    ...P.skills.flatMap(g => g.items.map(it => ({ g: "Skills", t: it, s: g.group, k: "", ic: `<i style="--a:#8e8e93;--b:#636366">${L("spark")}</i>`, go: () => openFinder("skills") }))),
    ...P.tools.map(t => ({ g: "Skills", t: t.name, s: t.use, k: "tool", ic: `<i style="--a:${t.color};--b:${t.color}">${esc(t.short || t.name[0])}</i>`, go: () => openFinder("skills") })),
    ...P.experience.map(j => ({ g: "Experience", t: `${j.role}, ${j.org}`, s: j.when, k: j.points.join(" "), ic: `<i style="--a:#1d1d1f;--b:#48484a">${L("briefcase")}</i>`, go: () => openFinder("experience") }))
  ];
}
function openSpot() {
  closeMenus(); did("spot");
  sp.hidden = false; spIn.value = ""; spSearch(); spIn.focus();
}
function closeSpot() { sp.hidden = true; }
function spSearch() {
  const q = spIn.value.trim().toLowerCase(), all = spIndex();
  spItems = q ? all.filter(x => (x.t + " " + x.s + " " + x.k).toLowerCase().includes(q)).sort((a, b) => (b.t.toLowerCase().startsWith(q)) - (a.t.toLowerCase().startsWith(q))).slice(0, 12)
    : [...all.filter(x => x.g === "Case studies").slice(0, 5), ...all.filter(x => ["Contact", "Experience"].includes(x.t)), ...all.filter(x => x.t === "Résumé")];
  spSel = 0;
  let g = "";
  spRes.innerHTML = spItems.length ? spItems.map((x, i) => { const h = x.g !== g ? `<li class="sh" role="presentation">${q ? esc(x.g) : g ? "" : "Suggestions"}</li>` : ""; g = x.g; return (q || i === 0 ? h : "") + `<li role="option" id="sp-${i}" data-i="${i}" aria-selected="${i === 0}">${x.ic}<span><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span></li>`; }).join("")
    : `<li class="none">No results for “${esc(spIn.value)}”</li>`;
  spIn.setAttribute("aria-activedescendant", spItems.length ? "sp-0" : "");
  $$("[data-i]", spRes).forEach(li => { li.onclick = () => spGo(+li.dataset.i); li.onpointermove = () => spMark(+li.dataset.i); });
}
function spMark(i) { spSel = i; $$("[data-i]", spRes).forEach(li => li.setAttribute("aria-selected", +li.dataset.i === i)); spIn.setAttribute("aria-activedescendant", "sp-" + i); $(`#sp-${i}`)?.scrollIntoView({ block: "nearest" }); }
function spGo(i) { const x = spItems[i]; if (!x) return; closeSpot(); x.go(); }
spIn.addEventListener("input", spSearch);
spIn.addEventListener("keydown", e => {
  if (e.key === "ArrowDown") { e.preventDefault(); spMark(Math.min(spItems.length - 1, spSel + 1)); }
  else if (e.key === "ArrowUp") { e.preventDefault(); spMark(Math.max(0, spSel - 1)); }
  else if (e.key === "Enter") { e.preventDefault(); spGo(spSel); }
  else if (e.key === "Escape") { e.preventDefault(); closeSpot(); }
});
sp.addEventListener("pointerdown", e => { if (e.target === sp) closeSpot(); });

/* ============ Notification ============ */
function notify(title, text, art, act) {
  const n = document.createElement("button");
  n.className = "notif"; n.setAttribute("role", "status");
  n.innerHTML = `${I.app(art)}<span style="flex:1;min-width:0"><b>${esc(title)}<small>now</small></b><p>${esc(text)}</p></span><span class="nx" aria-hidden="true">${L("close")}</span>`;
  document.body.append(n);
  const bye = () => { if (!n.isConnected) return; n.classList.add("out"); setTimeout(() => n.remove(), 360); };
  n.onclick = e => { bye(); if (!e.target.closest(".nx")) act?.(); };
  setTimeout(bye, 8000);
}

/* ============ Routing and keyboard ============ */
let routing = false;
function setHash(h) {
  if (routing) return;
  const want = h ? "#" + h : location.pathname + location.search;
  if ((h ? location.hash : "") === (h ? "#" + h : "")) return;
  try { history.replaceState(null, "", want); } catch {}
}
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  routing = true;
  try {
    if (caseById(h)) { if (!isPhone()) openFinder("work"); openCase(h); }
    else if (secById(h)) openFinder(h);
    else if (h.startsWith("app-")) openApp(h.slice(4));
    else if (!isPhone()) openFinder("overview");
  } finally { routing = false; }
  const f = front(); if (f?.route) setHash(f.route());
}
addEventListener("hashchange", () => { const h = location.hash.slice(1); if (caseById(h)) openCase(h); else if (secById(h)) openFinder(h); else if (h.startsWith("app-")) openApp(h.slice(4)); });
document.addEventListener("keydown", e => {
  const mod = e.metaKey || e.ctrlKey, typing = e.target.closest?.("input,textarea,[contenteditable]");
  if (mod && e.key.toLowerCase() === "k") { e.preventDefault(); sp.hidden ? openSpot() : closeSpot(); return; }
  if (mod && e.key === ",") { e.preventDefault(); openApp("settings"); return; }
  if (e.key === "Escape") {
    if (!lb.hidden) return closeLightbox();
    if (qlEl) return closeQL();
    if (!sp.hidden) return closeSpot();
    if (!menu.hidden || !cc.hidden) { const b = openMenuBtn; closeMenus(); b?.focus(); return; }
    return;
  }
  if (!lb.hidden) { if (e.key === "ArrowRight") $(".lb-n", lb)?.click(); if (e.key === "ArrowLeft") $(".lb-p", lb)?.click(); return; }
  if (typing || !sp.hidden) return;
  const f = front(), finder = wins.get("finder");
  const inWork = finder && f === finder && finder.sec === "work";
  if (e.key === " " && (inWork || qlEl)) { e.preventDefault(); quickLook(qlEl ? null : finder.sel); return; }
  if (e.key === " " && !f) { const d = $(".dicon.sel"); const c = d && caseById(d.dataset.desk); if (c) { e.preventDefault(); quickLook(c.id); } return; }
  if (inWork && ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key) && !e.target.closest(".f-side,.tb")) {
    e.preventDefault();
    const ids = P.cases.map(c => c.id), i = ids.indexOf(finder.sel);
    const cols = prefs.view === "icons" ? Math.max(1, Math.round(finder.content.clientWidth / 180)) : 1;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: prefs.view === "gallery" ? 1 : cols, ArrowUp: prefs.view === "gallery" ? -1 : -cols }[e.key];
    selectItem(finder, ids[Math.max(0, Math.min(ids.length - 1, i + step))]);
    $(`[data-item="${finder.sel}"]`, finder.content)?.scrollIntoView({ block: "nearest" });
    if (qlEl) { closeQL(); quickLook(finder.sel); }
    return;
  }
  if (inWork && e.key === "Enter" && !e.target.closest("button,a")) { e.preventDefault(); openCase(finder.sel); }
});

/* ============ Start ============ */
function fitWindows() {
  const a = area();
  wins.forEach(w => {
    if (isPhone() || w.zoomed) return;
    const el = w.el;
    if (el.offsetWidth > a.w - 10) el.style.width = a.w - 20 + "px";
    if (el.offsetHeight > a.h) el.style.height = a.h - 10 + "px";
    if (el.offsetLeft + 80 > a.w) el.style.left = Math.max(10, a.w - el.offsetWidth - 10) + "px";
  });
  root.classList.toggle("sheet-open", isPhone() && !!front());
}
function start() {
  applyPrefs(); menubar(); renderDock(); renderDesk(); renderHome();
  renderCal(); renderDay(); renderWeather(); loadWeather(); tick();
  setInterval(tick, 15000);
  if (!$(".mb-ph-time")) $(".mb-left").insertAdjacentHTML("afterbegin", `<span class="mb-ph-time"></span>`), tick();
  const wp = new Image(); wp.onload = () => $(".wallpaper").style.setProperty("--wp-ready", 1); wp.src = "img/wallpaper.jpg";
  addEventListener("resize", fitWindows);
  const boot = $("#boot"), seen = sessionStorage.getItem("sm-booted");
  const done = () => {
    boot.classList.add("gone"); setTimeout(() => boot.remove(), 600);
    route();
    if (!seen && !isPhone()) setTimeout(() => notify(P.person.first, `Hi, thanks for stopping by. Double-click any project to open it, or press ${CMD}K to search.`, "messages", () => openApp("messages")), 1400);
    try { sessionStorage.setItem("sm-booted", 1); } catch {}
  };
  if (seen || reduced()) done(); else setTimeout(done, 1150);
}
start();
}
