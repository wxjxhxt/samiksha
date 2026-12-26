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

/* 1-bit icons for the classic look: drawn on a 32px grid with 1px lines */
const C1 = body => `<svg class="c1" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">${body}</svg>`;
const CL = {
  folder: C1(`<path d="M2.5 8.5h10l2 3h15v16h-27z" fill="#fff" stroke="#000"/><path d="M2.5 12.5h27" stroke="#000"/>`),
  doc: C1(`<path d="M7.5 3.5h12l6 6v19h-18z" fill="#fff" stroke="#000"/><path d="M19.5 3.5v6h6" fill="none" stroke="#000"/><path d="M10 13.5h12M10 16.5h12M10 19.5h12M10 22.5h8" stroke="#000"/>`),
  note: C1(`<path d="M5.5 5.5h21v15l-6 6h-15z" fill="#fff" stroke="#000"/><path d="M20.5 26.5v-6h6" fill="none" stroke="#000"/><path d="M8 10.5h15M8 13.5h15M8 16.5h10" stroke="#000"/>`),
  mail: C1(`<rect x="3.5" y="8.5" width="25" height="16" fill="#fff" stroke="#000"/><path d="M3.5 8.5l12.5 9 12.5-9" fill="none" stroke="#000"/>`),
  sketch: C1(`<rect x="8.5" y="4.5" width="18" height="24" fill="#fff" stroke="#000"/>${[7, 11, 15, 19, 23].map(y => `<rect x="6.5" y="${y + .5}" width="4" height="1" fill="#000"/>`).join("")}<path d="M12 21c2-6 4-8 6-7s-1 4 2 4 3-3 4-3" fill="none" stroke="#000"/>`),
  trash: C1(`<path d="M8.5 10.5h15l-1.5 18h-12z" fill="#fff" stroke="#000"/><path d="M6.5 10.5h19M13.5 7.5h5v3" fill="none" stroke="#000"/><path d="M13.5 13.5v12M16.5 13.5v12M19.5 13.5v12" stroke="#000"/>`),
  notes: C1(`<rect x="6.5" y="4.5" width="19" height="24" fill="#fff" stroke="#000"/><path d="M6.5 8.5h19" stroke="#000"/><path d="M9 12.5h14M9 15.5h14M9 18.5h14M9 21.5h9" stroke="#000"/>`),
  settings: C1(`<rect x="4.5" y="4.5" width="23" height="23" fill="#fff" stroke="#000"/><path d="M10.5 8v16M16.5 8v16M22.5 8v16" stroke="#000"/><rect x="8.5" y="11.5" width="4" height="3" fill="#000"/><rect x="14.5" y="18.5" width="4" height="3" fill="#000"/><rect x="20.5" y="9.5" width="4" height="3" fill="#000"/>`),
  intro: C1(`<rect x="3.5" y="7.5" width="25" height="18" fill="#fff" stroke="#000"/><path d="M13.5 12.5v8l6-4z" fill="#000"/>`)
};
const classicOn = () => root.classList.contains("classic") || root.classList.contains("crt");
const CL_DESK = { finder: CL.folder, resume: CL.doc, note: CL.note, hello: CL.mail, sketch: CL.sketch, intro: CL.intro };
const CL_APP = { portfolio: CL.folder, mail: CL.mail, notes: CL.notes, settings: CL.settings, resume: CL.doc, trash: CL.trash, intro: CL.intro };
{ const appIcon = I.app, folderIcon = I.folder, pdfIcon = I.pdf;
  I.app = k => classicOn() && CL_APP[k] ? CL_APP[k] : appIcon(k);
  I.folder = () => classicOn() ? CL.folder : folderIcon();
  I.pdf = () => classicOn() ? CL.doc : pdfIcon(); }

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
  { id: "work", label: "Work", icon: "folder" },
  { id: "about", label: "About", icon: "person" },
  { id: "contact", label: "Contact", icon: "mail" }
];
const OLD = { overview: "work", screens: "work", experience: "about", skills: "about", location: "about" };
const secById = id => SECTIONS.find(s => s.id === (OLD[id] || id));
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
const DOCK = ["finder", "mail", "notes", "settings", ...(P.media.introVideo ? ["intro"] : []), "|", "resume", "trash"];

/* ---------- Desktop hero, widgets and nature sounds ---------- */
const CITIES = [
  { id: "blr", name: "Bengaluru", tz: P.person.timezone, lat: 12.97, lon: 77.59, note: "Samiksha’s time" },
  { id: "ruh", name: "Riyadh", tz: "Asia/Riyadh", lat: 24.71, lon: 46.68, note: "Saudi Arabia" }
];
const WCODES = { 0: "Clear", 1: "Mostly clear", 2: "Partly cloudy", 3: "Cloudy", 45: "Fog", 48: "Fog", 51: "Drizzle", 53: "Drizzle", 55: "Drizzle", 61: "Rain", 63: "Rain", 65: "Heavy rain", 80: "Showers", 81: "Showers", 82: "Heavy showers", 95: "Thunderstorm" };
let weather = {};
const did = () => {};
async function loadWeather() {
  try {
    const ctl = new AbortController(); setTimeout(() => ctl.abort(), 6000);
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${CITIES.map(c => c.lat).join(",")}&longitude=${CITIES.map(c => c.lon).join(",")}&current=temperature_2m,weather_code&timezone=auto&forecast_days=1`, { signal: ctl.signal });
    if (!r.ok) throw 0;
    let d = await r.json(); if (!Array.isArray(d)) d = [d];
    CITIES.forEach((c, i) => { const x = d[i]?.current; if (x) weather[c.id] = { t: Math.round(x.temperature_2m), label: WCODES[x.weather_code] || "", sun: x.weather_code < 2 }; });
  } catch { weather = {}; }
  renderClocks();
}
const wIcon = sun => sun
  ? `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.6" fill="#ffc83d"/>${[...Array(8)].map((_, i) => `<path d="M12 2.6v2.6" stroke="#ffc83d" stroke-width="1.8" stroke-linecap="round" transform="rotate(${i * 45} 12 12)"/>`).join("")}</svg>`
  : `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="15" cy="9" r="4" fill="#ffc83d"/><path d="M7 19a4 4 0 010-8 5.5 5.5 0 0110.6 1.5A3.3 3.3 0 0117 19z" fill="#fff" stroke="rgba(0,0,0,.12)" stroke-width=".6"/></svg>`;
function renderClocks() {
  const el = $("#w-clocks"); if (!el) return;
  el.innerHTML = CITIES.map(c => {
    const w = weather[c.id], t = timeIn(c.tz);
    return `<div class="w-tile ${c.id}" aria-label="${esc(c.name)}: ${esc(t)}${w ? `, ${w.t} degrees, ${esc(w.label)}` : ""}">
      <p class="w-k">${esc(c.name)}${c.id === "ruh" ? `<span class="w-open"><i></i>Open to roles</span>` : ""}</p>
      <p class="w-big">${w ? w.t + "°" : esc(t.replace(/\s?[AP]M/i, ""))}</p>
      ${w ? wIcon(w.sun) : ""}
      <p class="w-s">${w ? `<b>${esc(t)}</b><small>${esc(w.label)}</small>` : `<small>${esc(c.note)}</small>`}</p>
    </div>`;
  }).join("");
}
const daysSince = iso => Math.max(0, Math.floor((Date.now() - new Date(iso)) / 864e5));

/* Nature sounds, made live with the Web Audio API (no recordings, nothing to license). */
const TRACKS = [
  { id: "rain", t: "Rain on leaves", s: "Soft rain in the garden" },
  { id: "forest", t: "Morning forest", s: "Wind in the trees, birdsong" },
  { id: "waves", t: "Slow waves", s: "A quiet beach at dusk" }
];
const Sound = (() => {
  let ctx = null, master = null, voice = null, playing = false, idx = store.get("track", 0) % TRACKS.length;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function noise(kind, secs = 6) {
    const len = Math.floor(ctx.sampleRate * secs), buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch); let last = 0, b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (kind === "brown") { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
        else if (kind === "pink") { b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .1; b6 = w * .115926; }
        else d[i] = w;
      }
      const drift = d[len - 1] - d[0]; for (let i = 0; i < len; i++) d[i] -= drift * i / len; // seamless loop
    }
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; return s;
  }
  const filt = (type, f, q = 0.7) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
  const gain = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
  function lfo(param, hz, depth) { const o = ctx.createOscillator(), g = gain(depth); o.frequency.value = hz; o.connect(g).connect(param); o.start(); return o; }
  function chain(src, ...nodes) { let n = src; nodes.forEach(x => { n.connect(x); n = x; }); return n; }
  function build(id) {
    const out = gain(0), nodes = [], timers = [];
    out.connect(master);
    const keep = (...n) => { nodes.push(...n); return n[0]; };
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    if (id === "rain") {
      const hiss = keep(noise("pink")); chain(hiss, filt("highpass", 500), filt("lowpass", 7000), gain(.55), out); hiss.start();
      const body = keep(noise("brown")); chain(body, filt("lowpass", 420), gain(.35), out); body.start();
      const drop = () => {
        const t = ctx.currentTime, s = ctx.createBufferSource(), g = gain(0), p = ctx.createStereoPanner ? ctx.createStereoPanner() : gain(1);
        s.buffer = dropBuf; if (p.pan) p.pan.value = rnd(-.9, .9);
        chain(s, filt("bandpass", rnd(1800, 5200), 2.2), g, p, out);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(rnd(.05, .22), t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + rnd(.03, .08));
        s.start(t); s.stop(t + .1);
        later(drop, rnd(25, 140));
      };
      const dropBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * .1), ctx.sampleRate); dropBuf.getChannelData(0).forEach((_, i, a) => a[i] = Math.random() * 2 - 1);
      drop();
    } else if (id === "forest") {
      const wind = keep(noise("brown")), wg = gain(.5); chain(wind, filt("lowpass", 480), wg, out); wind.start();
      keep(lfo(wg.gain, .07, .25));
      const leaves = keep(noise("pink")), lg = gain(.05); chain(leaves, filt("bandpass", 3200, .6), lg, out); leaves.start();
      keep(lfo(lg.gain, .11, .035));
      const bird = () => {
        const notes = Math.floor(rnd(2, 6)), base = rnd(2300, 4300), pan = rnd(-.8, .8);
        let t = ctx.currentTime + .05;
        for (let i = 0; i < notes; i++) {
          const o = ctx.createOscillator(), g = gain(0), p = ctx.createStereoPanner ? ctx.createStereoPanner() : gain(1);
          if (p.pan) p.pan.value = pan;
          const f = base * rnd(.85, 1.2), len = rnd(.06, .16);
          o.type = "sine"; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * rnd(1.15, 1.6), t + len * .6); o.frequency.exponentialRampToValueAtTime(f * rnd(.8, 1), t + len);
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(rnd(.025, .06), t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + len);
          chain(o, g, p, out); o.start(t); o.stop(t + len + .02);
          t += len + rnd(.03, .12);
        }
        later(bird, rnd(1400, 5200));
      };
      later(bird, 900);
    } else {
      const sea = keep(noise("brown")), lp = filt("lowpass", 650), sg = gain(.45); chain(sea, lp, sg, out); sea.start();
      keep(lfo(sg.gain, .12, .32), lfo(lp.frequency, .12, 420));
      const foam = keep(noise("pink")), fg = gain(.06); chain(foam, filt("highpass", 1800), fg, out); foam.start();
      keep(lfo(fg.gain, .12, .05));
    }
    out.gain.setTargetAtTime(1, ctx.currentTime, .6);
    return { stop() { timers.forEach(clearTimeout); out.gain.setTargetAtTime(0, ctx.currentTime, .25); setTimeout(() => { nodes.forEach(n => { try { n.stop(); } catch {} }); out.disconnect(); }, 1200); } };
  }
  function ensure() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { toast("Sound isn’t supported in this browser."); return false; }
    ctx = new AC(); master = ctx.createGain(); master.gain.value = store.get("vol", .7); master.connect(ctx.destination); return true;
  }
  function play() { if (!ensure()) return; ctx.resume?.(); voice?.stop(); voice = build(TRACKS[idx].id); playing = true; sync(); }
  function pause() { voice?.stop(); voice = null; playing = false; sync(); }
  function sync() { renderMusic(); if (!cc.hidden) renderCC(); if (pillState.kind === "music") showMusicPill(); $("#mb-sound")?.setAttribute("aria-pressed", playing); root.classList.toggle("sound-on", playing); }
  return {
    get playing() { return playing; }, get idx() { return idx; },
    toggle() { playing ? pause() : play(); },
    vol(v) { store.set("vol", v); if (master) master.gain.setTargetAtTime(v, ctx.currentTime, .05); },
    pick(i) { idx = (i + TRACKS.length) % TRACKS.length; store.set("track", idx); if (playing) play(); else sync(); }
  };
})();
const trackArt = id => ({
  rain: `<svg viewBox="0 0 60 60" aria-hidden="true"><defs><linearGradient id="ta-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b7c99"/><stop offset="1" stop-color="#2f4a63"/></linearGradient></defs><rect width="60" height="60" fill="url(#ta-r)"/><path d="M10 30a9 9 0 010-18 13 13 0 0124 3 8 8 0 011 15z" fill="#dfe9f3" transform="translate(6 4)"/>${[[18, 40], [28, 44], [38, 40], [23, 50], [33, 53]].map(([x, y]) => `<path d="M${x} ${y}l-2 5" stroke="#9fd0ff" stroke-width="2" stroke-linecap="round"/>`).join("")}</svg>`,
  forest: `<svg viewBox="0 0 60 60" aria-hidden="true"><defs><linearGradient id="ta-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d79a"/><stop offset="1" stop-color="#9cc79a"/></linearGradient></defs><rect width="60" height="60" fill="url(#ta-f)"/><circle cx="42" cy="16" r="6" fill="#fff3cf"/><path d="M14 52L24 26l10 26zM30 52l10-30 10 30z" fill="#3f7a4f"/><path d="M4 52L12 34l8 18z" fill="#2f6340"/><rect y="50" width="60" height="10" fill="#2f5a3a"/></svg>`,
  waves: `<svg viewBox="0 0 60 60" aria-hidden="true"><defs><linearGradient id="ta-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb38a"/><stop offset=".55" stop-color="#f4d1b5"/><stop offset=".56" stop-color="#3a86b5"/><stop offset="1" stop-color="#1d5a85"/></linearGradient></defs><rect width="60" height="60" fill="url(#ta-w)"/><circle cx="30" cy="33" r="8" fill="#fff1d6"/><rect y="33" width="60" height="27" fill="#2f78a8"/><path d="M0 42q7.5-5 15 0t15 0 15 0 15 0M0 51q7.5-5 15 0t15 0 15 0 15 0" fill="none" stroke="#bfe3f7" stroke-width="2"/></svg>`
})[id];
function renderMusic() {
  const el = $("#w-music"); if (!el) return;
  const t = TRACKS[Sound.idx], on = Sound.playing;
  el.classList.toggle("on", on);
  el.innerHTML = `<p class="w-k">${on ? "Now playing" : "Nature sounds"}<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></p>
    <div class="mu-now"><span class="mu-art">${trackArt(t.id)}</span><span class="mu-t"><b>${esc(t.t)}</b><small>${esc(t.s)}</small></span></div>
    <div class="mu-ctl">
      <button data-mu="prev" aria-label="Previous sound"><svg viewBox="0 0 24 24"><path d="M11 6L3 12l8 6zM21 6l-8 6 8 6z"/></svg></button>
      <button data-mu="play" class="mu-play" aria-label="${on ? "Pause" : "Play"} ${esc(t.t)}">${on ? `<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>` : `<svg viewBox="0 0 24 24"><path d="M7 4.8v14.4c0 .8.9 1.3 1.6.8l11-7.2a1 1 0 000-1.6l-11-7.2C7.9 3.5 7 4 7 4.8z"/></svg>`}</button>
      <button data-mu="next" aria-label="Next sound"><svg viewBox="0 0 24 24"><path d="M13 6l8 6-8 6zM3 6l8 6-8 6z"/></svg></button>
    </div>
    <ol class="mu-list">${TRACKS.map((x, i) => `<li><button data-mu-pick="${i}" aria-current="${i === Sound.idx}"><span class="mu-dot">${trackArt(x.id)}</span>${esc(x.t)}</button></li>`).join("")}</ol>`;
  $("[data-mu=play]", el).onclick = () => Sound.toggle();
  $("[data-mu=prev]", el).onclick = () => Sound.pick(Sound.idx - 1);
  $("[data-mu=next]", el).onclick = () => Sound.pick(Sound.idx + 1);
  $$("[data-mu-pick]", el).forEach(b => b.onclick = () => { Sound.pick(+b.dataset.muPick); if (!Sound.playing) Sound.toggle(); });
}
function renderWidgets() {
  const el = $("#widgets"); if (!el) return;
  const job = P.experience[0], started = "2023-08-01";
  el.innerHTML = `
    <div class="widget w-theme"><p class="w-k">Choose a theme</p><div class="th-row">
      ${[["light", "Light", "sun"], ["dark", "Dark", "moon"], ["auto", "Auto", "toggles"]].map(([k, t, ic]) => `<button class="th-mode" data-pref-theme="${k}" aria-pressed="${prefs.theme === k}" aria-label="${t} appearance" title="${t}">${L(ic)}</button>`).join("")}
      <i class="th-sep" aria-hidden="true"></i>
      ${ACCENTS.slice(0, 5).map(([n, c]) => `<button class="swatch" style="--c:${c}" data-pref-accent="${c}" aria-label="${n} accent" aria-pressed="${prefs.accent === c}"></button>`).join("")}
    </div></div>
    <div class="w-clocks" id="w-clocks"></div>
    <div class="widget w-music" id="w-music"></div>
    <div class="widget w-now"><p class="w-k">Currently</p>
      <p class="now-role"><b>${esc(job.role)}</b> at ${esc(job.org)}</p>
      <div class="now-stat"><span class="spark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2c.7 4.6 2.4 7.2 7.6 8.2-5.2 1-6.9 3.6-7.6 8.2-.7-4.6-2.4-7.2-7.6-8.2C9.6 9.2 11.3 6.6 12 2z"/></svg></span><b>${daysSince(started).toLocaleString()}</b><small>days of designing<br>since Aug 2023</small></div>
      <button class="now-cta" data-go-work>See the ${P.cases.length} case studies ${L("arrow")}</button>
    </div>`;
  wirePrefButtons(el);
  $("[data-go-work]", el).onclick = () => openFinder("work");
  renderClocks(); renderMusic();
}
function renderHero() {
  const el = $("#hero"); if (!el) return;
  const p = P.person, job = P.experience[0];
  el.innerHTML = `
    <div class="hero-head">
      ${P.media.portrait ? `<button class="hero-photo" data-hero="about" aria-label="About Samiksha"><img src="${esc(P.media.portrait)}" alt="Portrait of ${esc(p.name)}"></button>` : ""}
      <div class="hero-txt">
        <p class="hero-k">${esc(p.role)}</p>
        <p class="hero-p">${esc(p.intro.split(". ")[0])}.</p>
        <p class="hero-p">Currently a ${esc(job.role)} at ${esc(job.org)} in ${esc(p.city.split(",")[0])}, designing SaaS products, web apps and websites since August 2023.</p>
        <p class="hero-open"><i aria-hidden="true"></i>${esc(p.availability)}</p>
        <button class="hero-more" data-hero="about">More about me →</button>
      </div>
    </div>`;
  $$("[data-hero]", el).forEach(b => b.onclick = () => openFinder(b.dataset.hero, b));
}

function tick() {
  const now = new Date();
  $("#clock").textContent = now.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }).replace(",", "") + "  " + now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  const pt = $(".mb-ph-time"); if (pt) pt.textContent = now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M/i, "");
  $$("[data-livetime]").forEach(e => e.textContent = timeIn(P.person.timezone));
  renderClocks();
}

/* ============ Menu bar ============ */
const menu = $("#menu"), cc = $("#cc");
let openMenuBtn = null;
const MENUS = {
  system: () => [["About This Portfolio", "app:notes"], ["Turn On the TV", "tv"], "-", ["Settings…", "app:settings", CMD + ","], "-", ["Restart…", "restart"]],
  app: () => [["About Samiksha", "go:about"], "-", ["Settings…", "app:settings", CMD + ","], "-", ["Hide Others", "win:hideothers", "", !front()], ["Show All", "win:all", "", !wins.size]],
  file: () => [["New Finder Window", "app:finder"], ["New Message", "app:mail"], "-", ["Open Résumé", "app:resume"], ...(P.media.introVideo ? [["Watch Intro", "app:intro"]] : []), "-", ["Close Window", "win:close", "", !front()]],
  edit: () => [["Copy Email Address", "copy:email"], ["Copy Link to This View", "copy:link"], "-", ["Find…", "spot", CMD + "K"]],
  view: () => { const f = wins.get("finder"); const v = prefs.view; const vd = !f || f.sec !== "work"; return [["as Icons", "view:icons", "", vd, v === "icons"], ["as List", "view:list", "", vd, v === "list"], ["as Gallery", "view:gallery", "", vd, v === "gallery"], "-", ["Light Appearance", "theme:light", "", false, prefs.theme === "light"], ["Dark Appearance", "theme:dark", "", false, prefs.theme === "dark"], ["Match System", "theme:auto", "", false, prefs.theme === "auto"]]; },
  go: () => { const f = wins.get("finder"); return [["Back", "nav:-1", "", !f || f.idx <= 0], ["Forward", "nav:1", "", !f || f.idx >= f.hist.length - 1], "-", ...SECTIONS.map(s => [s.label, "go:" + s.id]), "-", { h: "Case studies" }, ...P.cases.map(c => [c.name, "case:" + c.id])]; },
  window: () => [["Minimise", "win:min", "", !front()], ["Zoom", "win:zoom", "", !front()], "-", ["Bring All to Front", "win:all", "", !wins.size], ...(wins.size ? ["-"] : []), ...[...wins.values()].map(w => [w.title, "focus:" + w.id, "", false, w === front()])],
  help: () => [["Search Portfolio", "spot", CMD + "K"], ["Keyboard Shortcuts", "app:notes:keys"], "-", ["Contact Samiksha", "go:contact"]],
  sound: () => soundMenu(),
  clock: () => [{ h: "Clocks" }, ["Your time  " + new Date().toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }), "", "", true], ["Bengaluru  " + timeIn(P.person.timezone), "go:about"]]
};
/* Pills under the menu bar icons: Wi-Fi, AirPods and Now Playing */
const WIFI_SVG = `<svg viewBox="0 0 24 24"><path d="M2.5 9a14 14 0 0119 0M5.8 12.4a9.3 9.3 0 0112.4 0M9.1 15.8a4.6 4.6 0 015.8 0"/><circle cx="12" cy="19" r="1.2" fill="currentColor" stroke="none"/></svg>`;
const PODS_SVG = `<svg viewBox="0 0 24 24"><path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3.5" y="13.5" width="4.5" height="7" rx="1.6"/><rect x="16" y="13.5" width="4.5" height="7" rx="1.6"/></svg>`;
const OK_SVG = `<svg class="ok" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
const pillEl = $("#pill");
const pillState = { kind: null, t: 0 };
function placePill(btn) {
  const r = btn.getBoundingClientRect();
  pillEl.style.left = Math.min(innerWidth - pillEl.offsetWidth - 8, Math.max(8, r.left + r.width / 2 - pillEl.offsetWidth / 2)) + "px";
}
function showPill(btn, html, kind) {
  clearTimeout(pillState.t);
  pillEl.innerHTML = html; pillEl.className = "mbpill " + kind; pillState.kind = kind;
  placePill(btn);
  requestAnimationFrame(() => pillEl.classList.add("show"));
}
function hidePill(force) {
  if (pillState.kind === "music" && !force) return;
  clearTimeout(pillState.t);
  pillState.t = setTimeout(() => { pillEl.classList.remove("show"); pillState.kind = null; }, force ? 0 : 140);
}
function hoverPill(btn, html) {
  btn.addEventListener("pointerenter", () => { if (pillState.kind !== "music") showPill(btn, html(), "hint"); });
  btn.addEventListener("pointerleave", () => hidePill());
  btn.addEventListener("focus", () => { if (pillState.kind !== "music") showPill(btn, html(), "hint"); });
  btn.addEventListener("blur", () => hidePill());
  if (btn.id === "mb-wifi") btn.onclick = e => { e.stopPropagation(); closeMenus(); pillState.kind === "hint" && pillEl.classList.contains("show") ? hidePill(true) : showPill(btn, html(), "hint"); };
}
function showMusicPill(btn) {
  const t = TRACKS[Sound.idx], on = Sound.playing;
  showPill(btn || $("#mb-sound"), `<span class="np-art">${trackArt(t.id)}</span><button class="np-name" data-np="next" aria-label="Next sound: ${esc(TRACKS[(Sound.idx + 1) % TRACKS.length].t)}">${esc(t.t)}</button>
    <span class="np-wave${on ? " on" : ""}" aria-hidden="true">${"<i></i>".repeat(6)}</span>
    <button class="np-play" data-np="play" aria-label="${on ? "Pause" : "Play"} ${esc(t.t)}">${on ? `<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>` : `<svg viewBox="0 0 24 24"><path d="M7 4.8v14.4c0 .8.9 1.3 1.6.8l11-7.2a1 1 0 000-1.6l-11-7.2C7.9 3.5 7 4 7 4.8z"/></svg>`}</button>`, "music");
  $("[data-np=play]", pillEl).onclick = e => { e.stopPropagation(); Sound.toggle(); };
  $("[data-np=next]", pillEl).onclick = e => { e.stopPropagation(); Sound.pick(Sound.idx + 1); if (!Sound.playing) Sound.toggle(); };
}
document.addEventListener("pointerdown", e => { if (pillState.kind === "music" && !e.target.closest(".mbpill,#mb-sound")) hidePill(true); });
function soundMenu() {
  const on = Sound.playing;
  return [{ h: "Nature sounds" }, ...TRACKS.map((t, i) => [t.t, "snd:pick:" + i, "", false, i === Sound.idx]), "-", [on ? "Pause" : "Play " + TRACKS[Sound.idx].t, "snd:toggle"]];
}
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
  menu.style.top = Math.max(32, Math.min(y, innerHeight - h - 4)) + "px";
  if (btn) { btn.setAttribute("aria-expanded", "true"); openMenuBtn = btn; }
}
function openMenu(btn, viaKey) {
  const key = btn.dataset.menu;
  closeMenus();
  const r = btn.getBoundingClientRect();
  showMenu(MENUS[key](), r.left, r.bottom + 3, btn);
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
  $("#mb-mark").innerHTML = `<svg class="logo-s" viewBox="0 0 140 192" aria-hidden="true"><defs>
    <mask id="ls-ink" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="192"><image href="img/logo-s.png" width="140" height="192"/></mask>
    <mask id="ls-draw" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="192"><path class="ls-pen" pathLength="1" d="M131.7 18.3C126.4 17.0 111.4 11.1 100.0 10.5C88.6 9.9 74.4 11.2 63.3 14.5C52.2 17.8 41.5 24.4 33.3 30.0C25.1 35.6 16.7 42.6 14.0 48.3C11.3 54.0 12.1 60.0 17.0 64.0C21.9 68.0 33.6 68.1 43.3 72.0C53.0 75.9 73.0 80.1 75.0 87.3C77.0 94.5 62.3 105.0 55.3 115.1C48.3 125.2 38.0 138.3 33.0 148.0C27.9 157.7 24.5 167.0 25.0 173.0C25.5 179.0 29.9 183.8 36.0 184.0C42.1 184.2 53.1 181.1 61.8 174.0C70.5 166.9 80.6 152.8 88.0 141.3C95.4 129.9 101.1 116.2 106.0 105.3C110.9 94.4 113.1 83.7 117.4 76.0C121.7 68.3 129.6 61.8 132.0 59.0" fill="none" stroke="#fff" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/></mask></defs>
    <g mask="url(#ls-draw)"><rect width="140" height="192" fill="currentColor" mask="url(#ls-ink)"/></g></svg>`;
  $("#mb-sound").innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3.5" y="13.5" width="4.5" height="7" rx="1.6"/><rect x="16" y="13.5" width="4.5" height="7" rx="1.6"/></svg>`;
  const mark = $("#mb-mark");
  const write = () => { if (reduced()) return; mark.classList.remove("write"); void mark.offsetWidth; mark.classList.add("write"); };
  write();
  let lastWrite = Date.now();
  mark.addEventListener("pointerenter", () => { if (Date.now() - lastWrite > 1600) { lastWrite = Date.now(); write(); } });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) write(); });
  const hellos = [`Hi! I’m ${P.person.first}. Have a look around.`, "Double-click anything on the desktop.", "The headphones play calm nature sounds.", `${CMD}K searches everything.`];
  let hi = 0;
  mark.onclick = () => { lastWrite = Date.now(); write(); toast(hellos[hi++ % hellos.length]); };
  $$("[data-nav]").forEach(b => b.onclick = e => { e.stopPropagation(); closeMenus(); const k = b.dataset.nav; if (k === "resume") openApp("resume", null, b); else openFinder(k, b); });
  $("#mb-hello").onclick = e => { e.stopPropagation(); closeMenus(); openApp("mail", null, e.currentTarget); };
  $("#mb-sound").onclick = e => { e.stopPropagation(); closeMenus(); if (pillState.kind === "music") return hidePill(true); showMusicPill(e.currentTarget); };
  $("#mb-wifi").innerHTML = WIFI_SVG;
  $("#mb-wifi").setAttribute("aria-label", `Wi-Fi: connected to ${P.experience[0].org}`);
  $("#mb-sound").setAttribute("aria-label", "Sam’s AirPods. Play nature sounds");
  hoverPill($("#mb-wifi"), () => `${WIFI_SVG}<b>${esc(P.experience[0].org)}</b>${OK_SVG}`);
  hoverPill($("#mb-sound"), () => `${PODS_SVG}<b>sam’s airpods</b>${OK_SVG}`);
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
/* Control Centre, in the style of macOS Tahoe: glass tiles that float over the wallpaper */
const CC_IC = {
  wifi: WIFI_SVG,
  bt: `<svg viewBox="0 0 24 24"><path d="M7 7.5l10 9-5 4.5V3l5 4.5-10 9"/></svg>`,
  sun: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/></svg>`,
  moon: `<svg viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" fill="currentColor"/></svg>`,
  contrast: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 010 17z" fill="currentColor"/></svg>`,
  motion: `<svg viewBox="0 0 24 24"><path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/></svg>`,
  copy: `<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/></svg>`,
  search: `<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>`,
  palette: `<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 000 18c1.4 0 2-1 1.5-2.2-.6-1.3.3-2.8 1.8-2.8H17a4 4 0 004-4c0-5-4-9-9-9z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10" cy="7" r="1.2" fill="currentColor"/><circle cx="15" cy="7.5" r="1.2" fill="currentColor"/></svg>`,
  vlo: `<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/></svg>`,
  vhi: `<svg viewBox="0 0 24 24"><path d="M3 9.5h3.5L11 5.5v13l-4.5-4H3z" fill="currentColor"/><path d="M14.5 9a4 4 0 010 6M17 6.5a7.5 7.5 0 010 11"/></svg>`,
  prev: `<svg viewBox="0 0 24 24"><path d="M11 6L3 12l8 6zM21 6l-8 6 8 6z" fill="currentColor" stroke="none"/></svg>`,
  next: `<svg viewBox="0 0 24 24"><path d="M13 6l8 6-8 6zM3 6l8 6-8 6z" fill="currentColor" stroke="none"/></svg>`,
  play: `<svg viewBox="0 0 24 24"><path d="M7 4.8v14.4c0 .8.9 1.3 1.6.8l11-7.2a1 1 0 000-1.6l-11-7.2C7.9 3.5 7 4 7 4.8z" fill="currentColor" stroke="none"/></svg>`,
  pause: `<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/></svg>`
};
function renderCC() {
  const t = TRACKS[Sound.idx], on = Sound.playing, dark = isDark();
  const themeName = { light: "Light", dark: "Dark", auto: "Auto" }[prefs.theme];
  const acc = ACCENTS.find(a => a[1] === prefs.accent) || ACCENTS[0];
  cc.innerHTML = `
    <div class="ct pill2 on"><span class="ci">${CC_IC.wifi}</span><span class="ctx"><b>Wi-Fi</b><small>${esc(P.experience[0].org)}</small></span></div>
    <div class="ct np"><span class="np-a">${trackArt(t.id)}</span><b>${esc(t.t)}</b><span class="np-c"><button data-cc="prev" aria-label="Previous sound">${CC_IC.prev}</button><button data-cc="play" class="big" aria-label="${on ? "Pause" : "Play"} ${esc(t.t)}">${on ? CC_IC.pause : CC_IC.play}</button><button data-cc="next" aria-label="Next sound">${CC_IC.next}</button></span></div>
    <div class="ct pill2 on"><span class="ci">${CC_IC.bt}</span><span class="ctx"><b>Bluetooth</b><small>sam’s airpods</small></span></div>
    <button class="ct pill2" data-cc="theme"><span class="ci">${prefs.theme === "dark" ? CC_IC.moon : prefs.theme === "light" ? CC_IC.sun : CC_IC.contrast}</span><span class="ctx"><b>Appearance</b><small>${themeName}</small></span></button>
    <button class="ct round" data-cc="spot" aria-label="Search the portfolio">${CC_IC.search}</button>
    <button class="ct round" data-cc="copy" aria-label="Copy email address">${CC_IC.copy}</button>
    <button class="ct round${dark ? " lit" : ""}" data-cc="dark" aria-pressed="${dark}" aria-label="Dark mode">${CC_IC.contrast}</button>
    <button class="ct round${prefs.reduce ? " lit" : ""}" data-cc="reduce" aria-pressed="${!!prefs.reduce}" aria-label="Reduce motion">${CC_IC.motion}</button>
    <button class="ct pill2" data-cc="accent"><span class="ci" style="color:${acc[1]}">${CC_IC.palette}</span><span class="ctx"><b>Accent</b><small>${acc[0]}</small></span></button>
    <div class="ct slide"><b>Display</b><label class="sl">${CC_IC.sun}<input type="range" min="0.45" max="1" step="0.01" value="${store.get("dim", 1)}" data-cc="dim" aria-label="Desktop brightness">${CC_IC.sun}</label></div>
    <div class="ct slide"><b>Sound</b><label class="sl">${CC_IC.vlo}<input type="range" min="0" max="1" step="0.01" value="${store.get("vol", .7)}" data-cc="vol" aria-label="Nature sounds volume">${CC_IC.vhi}</label></div>
    <button class="cc-edit" data-cc="edit">Edit Controls</button>`;
  cc.hidden = false;
  $("#mb-cc").setAttribute("aria-expanded", "true");
  const fill = r => r.style.setProperty("--v", ((r.value - r.min) / (r.max - r.min) * 100) + "%");
  $$("input[type=range]", cc).forEach(r => { fill(r); r.oninput = () => { fill(r); if (r.dataset.cc === "vol") Sound.vol(+r.value); else { store.set("dim", +r.value); root.style.setProperty("--wp-dim", r.value); } }; });
  $$("button[data-cc]", cc).forEach(b => b.onclick = e => {
    e.stopPropagation();
    const k = b.dataset.cc, order = ["light", "dark", "auto"];
    if (k === "play") Sound.toggle();
    else if (k === "prev" || k === "next") { Sound.pick(Sound.idx + (k === "next" ? 1 : -1)); if (!Sound.playing) Sound.toggle(); }
    else if (k === "theme") { setPref("theme", order[(order.indexOf(prefs.theme) + 1) % 3]); renderCC(); }
    else if (k === "dark") { setPref("theme", isDark() ? "light" : "dark"); renderCC(); }
    else if (k === "reduce") { setPref("reduce", !prefs.reduce); renderCC(); }
    else if (k === "accent") { const i = ACCENTS.findIndex(a => a[1] === prefs.accent); setPref("accent", ACCENTS[(i + 1) % ACCENTS.length][1]); renderCC(); }
    else if (k === "copy") copy(P.person.email, "Email address copied");
    else if (k === "spot") { closeMenus(); openSpot(); }
    else if (k === "edit") { closeMenus(); openApp("settings"); }
  });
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
    case "tv": tvPower(true); break;
    case "snd": if (v === "pick") { Sound.pick(+w); if (!Sound.playing) Sound.toggle(); } else Sound.toggle(); toast(Sound.playing ? "Playing " + TRACKS[Sound.idx].t : "Sounds paused"); break;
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
const phBack = `<button class="ph-back" data-close aria-label="Back">${L("back")}Back</button>`;

function front() { let best = null; wins.forEach(w => { if (!w.min && (!best || +w.el.style.zIndex > +best.el.style.zIndex)) best = w; }); return best; }
function focusWin(w, takeFocus) {
  if (!w) return;
  w.el.style.zIndex = ++Z;
  wins.forEach(o => o.el.classList.toggle("front", o === w));
  
  setHash(w.route ? w.route() : "");
  if (takeFocus) w.el.focus({ preventScroll: true });
  updateDock();
}
function afterClose() {
  const f = front();
  if (f) focusWin(f); else setHash("");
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
    `<div class="ctb" data-drag>${tlHTML}<span class="ctb-t">${esc(def.title)}</span></div><div class="wbody"></div><div class="grip" aria-hidden="true"></div><div class="edge-r" aria-hidden="true"></div><div class="edge-b" aria-hidden="true"></div>`;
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
    if (h.dataset.wired) return; h.dataset.wired = 1;
    h.addEventListener("pointerdown", e => startDrag(e, w));
    h.addEventListener("dblclick", e => { if (!e.target.closest("button,input,a,.seg")) zoom(w); });
  });
  if (el.dataset.wired) return; el.dataset.wired = 1;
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
    b.innerHTML = `<span class="mini-shot">${c ? coverImg(c) : w.id === "finder" ? `<span class="mini-grid">${P.cases.slice(0, 4).map(x => coverImg(x)).join("")}</span>` : `<span class="mini-win"><i></i><i></i><i></i>${I.app(APPS[w.dock]?.art || "portfolio")}</span>`}</span><span class="mini-badge">${I.app(APPS[w.dock]?.art || "portfolio")}</span><span class="tip" aria-hidden="true">${esc(w.title)}</span>`;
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
const sketchSVG = `<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="10" y="8" width="42" height="48" rx="4" fill="#f2a7b8"/><rect x="14" y="8" width="38" height="48" rx="3" fill="#fbeff2"/><path d="M22 40c4-12 9-16 13-14s-2 9 3 10 5-7 8-6" fill="none" stroke="#e05a7c" stroke-width="2.4" stroke-linecap="round"/><circle cx="40" cy="19" r="4" fill="#ffd166"/>${[14, 20, 26, 32, 38, 44, 50].map(y => `<rect x="7" y="${y - 1.5}" width="8" height="3" rx="1.5" fill="#8d8f96"/>`).join("")}</svg>`;
const txtSVG = `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M14 6h22l12 12v36H14z" fill="#fff" stroke="#d6d6d6"/><path d="M36 6v12h12" fill="#ececec" stroke="#d6d6d6"/><path d="M20 28h22M20 34h22M20 40h16" stroke="#b5b5b5" stroke-width="2" stroke-linecap="round"/></svg>`;
const dribbble = P.person.links.find(l => /dribbble/i.test(l.label));
const mailSVG = `<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="6" y="14" width="48" height="34" rx="4" fill="#fffdf7" stroke="#e6e1d6"/><path d="M8 17l22 17 22-17" fill="none" stroke="#d9d2c4" stroke-width="2"/><circle cx="44" cy="40" r="7" fill="#ef5a5a"/><path d="M41 40l2 2 4-4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const DESK = [
  { id: "finder", label: "Case studies", art: () => I.folder(), open: o => openFinder("work", o) },
  { id: "fullbound", label: "Fullbound", thumb: "fullbound", open: o => openCase("fullbound", o) },
  { id: "clientx", label: "ClientX", thumb: "clientx", open: o => openCase("clientx", o) },
  { id: "resume", label: "Résumé", art: () => I.pdf(), open: o => openApp("resume", null, o) },
  ...(P.media.portrait ? [{ id: "me", label: "About me", art: () => `<span class="polaroid"><img src="${esc(P.media.portrait)}" alt=""></span>`, open: o => openFinder("about", o) }] : []),
  { id: "note", label: "Sticky note", art: () => `<span class="sticky">hi, you found my mac :)</span>`, open: o => openApp("notes", null, o) },
  { id: "hello", label: "Say hello", art: () => mailSVG, open: o => openApp("mail", null, o) },
  ...(dribbble ? [{ id: "sketch", label: "Sketchbook", art: () => sketchSVG, open: () => window.open(dribbble.url, "_blank", "noopener") }] : []),
  ...(P.media.introVideo ? [{ id: "intro", label: "Intro", art: () => I.app("intro"), open: o => openApp("intro", null, o) }] : [])
];
function renderSticky() {
  const el = $("#sticky"); if (!el) return;
  el.innerHTML = `<div class="st-bar" aria-hidden="true"></div><div class="st-body">
    <p>hi, you found my mac :)</p>
    <p>I’m ${esc(P.person.first)}, a product designer in ${esc(P.person.city.split(",")[0])}. I design SaaS products, web apps and websites.</p>
    <p>case studies are in Portfolio, my résumé is on the desktop.</p>
    <p class="st-open">${esc(P.person.availability)} <button data-sticky-hello>say hello →</button></p></div>`;
  $("[data-sticky-hello]", el).onclick = e => openApp("mail", null, e.currentTarget);
}
function renderDesk() {
  const el = $("#desk-icons");
  el.innerHTML = DESK.map(d => {
    const c = d.thumb && caseById(d.thumb);
    return `<button class="dicon" data-desk="${d.id}" aria-label="Open ${esc(d.label)}"><span class="art${c ? " thumbart" : ""}${classicOn() && CL_DESK[d.id] ? " c1art" : ""}">${c ? (d.shot ? `<img src="${esc(d.shot)}" alt="" loading="lazy">` : coverImg(c)) : classicOn() && CL_DESK[d.id] ? CL_DESK[d.id] : d.art()}</span><b>${esc(d.label)}</b></button>`;
  }).join("");
  $$(".dicon", el).forEach(b => {
    const d = DESK.find(x => x.id === b.dataset.desk);
    b.onclick = e => { selectDesk(b); if (e.detail === 0) d.open(b); };
    b.ondblclick = () => d.open(b.querySelector(".art"));
    b.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); d.open(b); } };
  });
  deskEl.addEventListener("pointerdown", e => { if (e.target === deskEl || e.target.matches(".home,.hero,.desk-icons,.widgets")) { selectDesk(null); startLasso(e); } });
  deskEl.addEventListener("contextmenu", e => {
    if (e.target.closest(".win,.dock,.widget")) return;
    e.preventDefault();
    showMenu([["Open Portfolio", "go:work"], ["New Message to Samiksha", "app:mail"], "-", ["Search…", "spot", CMD + "K"], "-", ["Light Appearance", "theme:light", "", false, prefs.theme === "light"], ["Dark Appearance", "theme:dark", "", false, prefs.theme === "dark"], ["Match System", "theme:auto", "", false, prefs.theme === "auto"], "-", ["Change Accent Colour…", "app:settings"]], e.clientX, e.clientY);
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

/* ============ Finder ============ */
function openFinder(sec = "work", origin) {
  sec = OLD[sec] || sec; if (!secById(sec)) sec = "work";
  const ex = wins.get("finder");
  if (ex) { if (ex.min) restore(ex); finderGo(sec); focusWin(ex, true); return ex; }
  return openWin("finder", {
    title: "Portfolio", appName: "Finder", dock: "finder", cls: "finder", w: 960, h: 720, x: () => 26, y: () => 12,
    route: () => wins.get("finder")?.sec || "work",
    render(body, w) {
      w.hist = [sec]; w.idx = 0; w.sec = sec; w.sel = store.get("sel", P.cases[0].id);
      body.innerHTML = `
        <aside class="f-side" data-drag>${tlHTML}
          <div class="fs-day"><b>${new Date().toLocaleDateString(undefined, { weekday: "long" })}</b><small>${new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</small><small class="fs-w">Bengaluru · <span data-livetime>${esc(timeIn(P.person.timezone))}</span></small>${DOODLE}</div>
          <button class="fs-new" data-hello>${L("mail")}Say hello</button>
          <nav aria-label="Portfolio sections">
          ${SECTIONS.map(s => `<button class="sb" data-sec="${s.id}">${L(s.icon)}<span>${esc(s.label)}</span>${s.id === "work" ? `<em>${P.cases.length}</em>` : ""}</button>`).join("")}
          <button class="sb" data-resume>${L("doc")}<span>Résumé</span></button>
          <h6>Case studies</h6>
          ${P.cases.map(c => `<button class="sb sc" data-side-case="${c.id}"><i class="tag" style="--c:${c.colors.accent}" aria-hidden="true"></i><span>${esc(c.name)}</span><em>${esc(c.year || "")}</em></button>`).join("")}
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
      $$("[data-side-case]", body).forEach(b => b.onclick = () => openCase(b.dataset.sideCase, b));
      $("[data-hello]", body).onclick = e => openApp("mail", null, e.currentTarget);
      $("[data-resume]", body).onclick = e => openApp("resume", null, e.currentTarget);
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
  sec = OLD[sec] || sec;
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
  const seg = $(".tb .seg", el); seg.style.visibility = w.sec === "work" ? "" : "hidden";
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
/* Work as a library of cards, like a notes app's saved items */
const DOODLE = `<svg class="fs-doodle" viewBox="0 0 90 56" aria-hidden="true"><path d="M6 44h78M14 50h22M48 50h30"/><path d="M24 44a21 21 0 0142 0"/><path d="M45 14v-8M28 21l-5-6M62 21l5-6M18 34l-7-3M72 34l7-3"/><path d="M58 9q3-3 6 0q3-3 6 0M66 16q2-2 4 0q2-2 4 0"/></svg>`;
function cardsHTML() {
  const out = [];
  const img = (c, src, title) => `<button class="mc" role="listitem" data-item="${c.id}" style="${caseVars(c)}"><span class="mc-img">${src}</span><span class="mc-cap"><i class="tag" style="--c:${c.colors.accent}" aria-hidden="true"></i><b>${esc(title || c.name)}</b><small>${esc(c.kind.split(" · ")[0])}${c.year ? " · " + esc(c.year) : ""}</small></span></button>`;
  const txt = c => `<button class="mc txt" role="listitem" data-item="${c.id}"><span class="mc-k">${c.live ? esc(host(c)) : "Case study"}</span><h4>${esc(c.tagline)}</h4><p>${esc(c.summary)}</p><span class="mc-src"><i class="tag" style="--c:${c.colors.accent}" aria-hidden="true"></i>${esc(c.name)} · ${esc(c.year || "")}</span></button>`;
  P.cases.forEach((c, i) => {
    if (c.hero?.img || c.wire) out.push(img(c, coverImg(c)));
    if (i === 0 && c.onboarding?.shots?.[0]) out.push(img(c, `<img src="${esc(c.onboarding.shots[0].src)}" alt="" loading="lazy">`, c.name + ", onboarding"));
    if (i % 2 === 0) out.push(txt(c));
    if (i === 1 && c.screens?.[1]) out.push(img(c, shotImg(c, c.screens[1]), c.name + ", " + c.screens[1].title));
  });
  return out.join("");
}
const VIEWS = {
  work(w) {
    const v = isPhone() && prefs.view === "gallery" ? "icons" : prefs.view;
    const sel = caseById(w.sel) || P.cases[0];
    let html;
    if (v === "list") html = `<div class="lv" role="grid" aria-label="Projects" aria-rowcount="${P.cases.length + 1}">
      <div class="lv-h" role="row"><span role="columnheader" aria-sort="none">Name</span><span role="columnheader">Kind</span><span role="columnheader">Year</span><span role="columnheader">Size</span><span role="columnheader">Where</span></div>
      ${P.cases.map(c => { const n = allShots(c).length; return `<div class="lr${c.id === sel.id ? " sel" : ""}" role="row" data-item="${c.id}" tabindex="-1" aria-selected="${c.id === sel.id}" style="${caseVars(c)}">
        <span class="lv-name" role="gridcell"><svg class="lv-chev" viewBox="0 0 10 10" aria-hidden="true"><path d="M3.5 2l3 3-3 3"/></svg><i>${coverImg(c)}</i><b>${esc(c.name)}</b></span>
        <span class="lv-m" role="gridcell">${esc(c.kind)}</span>
        <span class="lv-m num" role="gridcell">${esc(c.year || "—")}</span>
        <span class="lv-m num" role="gridcell">${n ? n + (n === 1 ? " screen" : " screens") : "Wireframe"}</span>
        <span class="lv-m" role="gridcell">${c.live ? `<span class="lv-live"><i aria-hidden="true"></i>${esc(host(c))}</span>` : esc(c.platform)}</span></div>`; }).join("")}
    </div>`;
    else if (v === "gallery") html = `<div class="gallery"><div class="gal-stage" style="${caseVars(sel)}"><div class="gal-main"><button class="frame" data-open-case="${sel.id}" aria-label="Open ${esc(sel.name)}">${coverImg(sel)}</button></div><div class="gal-strip">${P.cases.map(c => `<button data-item="${c.id}" class="${c.id === sel.id ? "sel" : ""}" style="${caseVars(c)}" aria-label="${esc(c.name)}">${coverImg(c)}</button>`).join("")}</div></div>
      <div class="gal-info"><h3>${esc(sel.name)}</h3><p class="k">${esc(sel.kind)}</p><p>${esc(sel.summary)}</p><dl>${[["Role", sel.role], ["Client", sel.client], ["Platform", sel.platform], ["Year", sel.year], ["Duration", sel.duration]].filter(x => x[1]).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl><button class="btn" data-open-case="${sel.id}">Open</button></div></div>`;
    else html = `<div class="masonry" role="list" aria-label="Projects">${cardsHTML()}</div>`;
    return [v === "gallery" ? `<div class="view flush" style="height:100%">${html}</div>` : html, `${P.cases.length} items`, (c) => {
      $$("[data-item]", c).forEach(it => {
        it.onclick = e => { if (it.classList.contains("mc")) return openCase(it.dataset.item, it.querySelector("img") || it); selectItem(w, it.dataset.item); if (isPhone() || (e.detail === 0 && v !== "gallery")) openCase(it.dataset.item, it); };
        it.ondblclick = () => openCase(it.dataset.item, it.querySelector("img,.th") || it);
      });
    }];
  },
  about() {
    const p = P.person, e = P.education, m = P.media;
    return [`<article class="doc">
      ${m.portrait ? `<img class="doc-portrait" src="${esc(m.portrait)}" alt="Portrait of ${esc(p.name)}">` : ""}
      <h1>${esc(p.name)}</h1><p class="tag">${esc(p.role)}, ${esc(p.city)}</p>
      <p class="lede">${esc(p.intro)}</p>
      ${p.about.map(t => `<p>${esc(t)}</p>`).join("")}
      <p>${esc(p.availability)}. <a href="mailto:${esc(p.email)}">${esc(p.email)}</a></p>
      <h2>Experience</h2>
      <table class="cv"><tbody>${P.experience.map(j => `<tr><th scope="row">${esc(j.when)}</th><td><b>${esc(j.role)}, ${esc(j.org)}</b>${j.detail ? `<p>${esc(j.detail)}</p>` : ""}${j.points.map(x => `<p>${esc(x)}</p>`).join("")}</td></tr>`).join("")}
        <tr><th scope="row">${esc(e.when)}</th><td><b>${esc(e.degree)}</b><p>${esc(e.school)}. ${esc(e.grade)}.</p></td></tr></tbody></table>
      <h2>Skills</h2>
      <table class="cv"><tbody>${P.skills.map(g => `<tr><th scope="row">${esc(g.group)}</th><td>${g.items.map(esc).join(", ")}</td></tr>`).join("")}
        <tr><th scope="row">Tools</th><td>${P.tools.map(t => esc(t.name)).join(", ")}</td></tr>
        <tr><th scope="row">Process</th><td>${P.process.map(esc).join(", ")}</td></tr></tbody></table>
      <h2>Elsewhere</h2>
      <table class="cv"><tbody>${P.person.links.map(l => `<tr><th scope="row">${esc(l.label)}</th><td><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.url.replace(/^https?:\/\/(www\.)?/, ""))}</a></td></tr>`).join("")}</tbody></table>
      ${draftOn && !m.portrait ? `<p class="draftline">Draft. Portrait, résumé PDF and intro video still to add.</p>` : ""}
    </article>`, ""];
  },
  contact() {
    return [`<article class="doc"><h1>Contact</h1><p class="tag">Email or LinkedIn work best.</p>
      <p class="lede"><a href="mailto:${esc(P.person.email)}">${esc(P.person.email)}</a></p>
      <p><button class="btn" data-copy-email>${L("copy")}Copy email address</button></p>
      <h2>Write here</h2>${composeHTML()}
      <h2>Elsewhere</h2><table class="cv"><tbody>${P.person.links.map(l => `<tr><th scope="row">${esc(l.label)}</th><td><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.url.replace(/^https?:\/\/(www\.)?/, ""))}</a></td></tr>`).join("")}</tbody></table></article>`, "", c => wireCompose(c)];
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

/* ============ Case study windows: each project as its own document ============ */
const isApp = c => /^Product/.test(c.kind);
const host = c => c.live ? c.live.replace(/^https?:\/\//, "").replace(/\/$/, "") : "";
/* Each project tells its story in its own order: what leads is what that project is about. */
const ORDER = {
  fullbound: ["lede", "role", "onboarding", "hero", "challenge", "approach", "screens", "website", "problems", "palette", "details", "outcome", "note"],
  clientx: ["lede", "role", "hero", "screens:0:2", "challenge", "approach", "flow", "screens:2", "palette", "problems", "details", "note"],
  skit: ["lede", "role", "facts", "challenge", "approach", "hero", "screens", "problems", "details", "outcome"],
  continum: ["lede", "overview", "role", "hero", "challenge", "approach", "screens", "outcome"],
  sailtech: ["lede", "overview", "role", "challenge", "hero", "approach", "screens", "outcome"],
  stagejoy: ["lede", "overview", "role", "hero", "screens:0:1", "challenge", "approach", "screens:1", "outcome"],
  marcadot: ["lede", "overview", "role", "hero", "approach", "screens", "outcome"],
  ukgroups: ["lede", "overview", "role", "hero", "challenge", "approach", "screens"]
};
function openCase(id, origin) {
  const c = caseById(id); if (!c) return;
  const ex = wins.get("case-" + id); if (ex) { if (ex.min) restore(ex); focusWin(ex, true); return ex; }
  return openWin("case-" + id, {
    title: c.name, appName: "Preview", dock: "finder", cls: "casewin", w: 1080, h: 800,
    route: () => wins.get("case-" + id)?.c || id,
    render(body, w) { w.c = id; renderCase(body, w); }
  }, origin);
}
function swapCase(w, nextId) {
  const ex = wins.get("case-" + nextId); if (ex) { if (ex.min) restore(ex); return focusWin(ex, true); }
  wins.delete(w.id); w.id = "case-" + nextId; wins.set(w.id, w);
  const c = caseById(nextId); w.title = c.name; w.el.setAttribute("aria-label", c.name);
  const ct = $(".ctb-t", w.el); if (ct) ct.textContent = c.name;
  w.route = () => w.c; w.c = nextId;
  renderCase($(".wbody", w.el), w); wireChrome(w);
  $$("img[data-light]", w.el).forEach(setThemeSrc);
  focusWin(w);
}
function figHTML(c, s, idx, cls = "") {
  const img = s.hero ? `<img src="${esc(c.hero.img)}" alt="${esc(c.name + ": " + (s.text || "hero"))}" loading="lazy">` : shotImg(c, s);
  const cap = s.hero ? s.text : (s.title ? `<b>${esc(s.title)}.</b> ${esc(s.text || "")}` : esc(s.text || ""));
  return `<figure class="${cls}"><button class="fimg" data-lb="${c.id}:${idx}" aria-label="View larger">${img}</button>${cap ? `<figcaption>${s.hero ? esc(cap) : cap}</figcaption>` : ""}</figure>`;
}
function screensHTML(c, from = 0, to) {
  const list = (c.screens || []).slice(from, to), off = c.hero?.img ? 1 : 0;
  if (!list.length) return "";
  let out = "", k = 0;
  while (k < list.length) {
    const i = from + k;
    if (k === 0 || list.length - k === 1) { out += figHTML(c, list[k], i + off, "wide"); k++; }
    else { out += `<div class="pair">${figHTML(c, list[k], i + off)}${figHTML(c, list[k + 1], i + 1 + off)}</div>`; k += 2; }
  }
  const look = (c.screens || []).some(s => s.dark) && from === 0;
  return look ? `<div class="look-row"><span>Screens shown in</span><span class="seg" role="group" aria-label="Screens appearance"><button data-look-set="light">Light</button><button data-look-set="dark">Dark</button></span></div>${out}` : out;
}
const BLOCKS = {
  lede: c => `<p class="lede">${esc(c.summary)}</p>`,
  overview: c => `<p>${esc(c.overview)}</p>`,
  challenge: c => c.challenge ? `<h2>The problem</h2><p>${esc(c.challenge)}</p>` : "",
  approach: c => c.approach?.length ? `<h2>Approach</h2><dl class="pts">${c.approach.map(a => `<div><dt>${esc(a.t)}</dt><dd>${esc(a.d)}</dd></div>`).join("")}</dl>` : "",
  flow: c => c.flow?.length ? `<p class="flowline"><span>The flow</span>${c.flow.map(esc).join(" <i>→</i> ")}</p>` : "",
  hero: c => c.hero?.img ? figHTML(c, { hero: 1, text: c.hero.caption }, 0, "wide") : "",
  wire: c => c.wire ? `<figure class="wide"><div class="wirebox">${wire(c.wire)}</div><figcaption>An illustrative wireframe of the layout pattern.${draftOn ? " Real screens to add." : ""}</figcaption></figure>` : "",
  screens: (c, a, b) => screensHTML(c, a ? +a : 0, b ? +b : undefined),
  facts: c => c.facts ? `<div class="figs">${c.facts.map(([n, t]) => `<div><b>${esc(n)}</b><span>${esc(t)}</span></div>`).join("")}</div>` : "",
  problems: c => c.problems?.length ? `<h2>Problems and decisions</h2><table class="pairs"><thead><tr><th scope="col">Problem</th><th scope="col">Decision</th></tr></thead><tbody>${c.problems.map(([p, s]) => `<tr><td>${esc(p)}</td><td>${esc(s)}</td></tr>`).join("")}</tbody></table>` : "",
  palette: c => c.palette ? `<h2>${esc(c.palette.title)}</h2><div class="sw">${c.palette.swatches.map(([n, h]) => `<div><i style="background:${h}"></i><b>${esc(n)}</b><code>${esc(h)}</code></div>`).join("")}</div>${c.palette.type ? `<p class="small">${esc(c.palette.type)}</p>` : ""}` : "",
  details: c => c.ui || c.states ? `<h2>Details</h2>${c.ui ? `<p><b>Interface.</b> ${esc(c.ui)}</p>` : ""}${c.states ? `<p><b>States designed.</b> ${esc(c.states)}</p>` : ""}` : "",
  role: c => c.myRole ? `<h2>My role</h2><p>${esc(c.myRole)}</p>${c.scope?.length ? `<ul class="scope">${c.scope.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}` : "",
  outcome: c => c.outcome ? `<h2>Outcome</h2><p>${esc(c.outcome)}</p>` : "",
  website: c => {
    const wb = c.website; if (!wb) return "";
    const f = (x, cls = "") => `<figure class="${cls}"><button class="fimg" data-lbsrc="${esc(x.src)}" data-lbcap="${esc(c.name + " website: " + x.title)}" aria-label="View larger"><img src="${esc(x.src)}" alt="${esc(c.name + " website: " + x.title)}" loading="lazy"></button><figcaption><b>${esc(x.title)}.</b> ${esc(x.text)}</figcaption></figure>`;
    const [first, ...rest] = wb.shots;
    return `<h2>${esc(wb.title)}</h2><p>${esc(wb.intro)}</p>${f(first, "wide")}${rest.length ? `<div class="pair">${rest.map(x => f(x)).join("")}</div>` : ""}`;
  },
  note: c => c.note ? `<p class="small">${esc(c.note)}</p>` : "",
  onboarding: c => {
    const o = c.onboarding; if (!o) return "";
    const shots = o.shots || [];
    return `<h2>${esc(o.title)}</h2><p>${esc(o.intro)}</p>
      <ol class="steps2">${o.steps.map(([lab, t], k) => `<li><span>${pad2(k + 1)}</span><b>${esc(lab)}</b><em>${esc(t)}</em></li>`).join("")}</ol>
      ${shots.length ? `<div class="pair">${shots.map(s => `<figure><button class="fimg" data-lbsrc="${esc(s.src)}" data-lbcap="${esc(s.title)}" aria-label="View larger"><img src="${esc(s.src)}" alt="${esc("Fullbound onboarding: " + s.title)}" loading="lazy"></button><figcaption><b>${esc(s.title)}.</b> ${esc(s.text || "")}</figcaption></figure>`).join("")}</div>`
        : draftOn ? `<div class="pair slots">${o.slots.map(s => `<div class="slot"><span>Screenshot to add</span><b>${esc(s)}</b></div>`).join("")}</div>` : ""}`;
  }
};
function renderCase(body, w) {
  const c = caseById(w.c), i = P.cases.indexOf(c), next = P.cases[(i + 1) % P.cases.length], prev = P.cases[(i - 1 + P.cases.length) % P.cases.length];
  const meta = [["Role", c.role], ["Client", c.client], ["Platform", c.platform], ["Year", c.year], ["Duration", c.duration], ["Services", (c.services || []).join(", ")]].filter(x => x[1]);
  const order = ORDER[c.id] || ["lede", "hero", "challenge", "approach", "screens"];
  body.innerHTML = `
    <div class="cw-bar" data-drag>${tlHTML}${phBack}<span class="tb-title">${esc(c.name)}</span><span class="tb-sp"></span>
      ${c.live ? `<a class="tbtn txt" href="${esc(c.live)}" target="_blank" rel="noopener">${esc(host(c))} ${L("ext")}</a>` : ""}
      <span class="navpair"><button class="tbtn" data-case-go="${prev.id}" aria-label="Previous project: ${esc(prev.name)}" title="${esc(prev.name)}">${L("back")}</button><button class="tbtn" data-case-go="${next.id}" aria-label="Next project: ${esc(next.name)}" title="${esc(next.name)}">${L("fwd")}</button></span>
      <button class="tbtn share" data-share aria-label="Copy link to this project">${L("share")}</button></div>
    <div class="cw-scroll" tabindex="-1"><article class="doc case-doc">
      <header class="dh"><p class="kicker">${esc(c.kind)}</p><h1>${esc(c.name)}</h1><p class="tag">${esc(c.tagline)}</p>
        <dl class="meta">${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        ${c.draft && draftOn ? `<p class="draftline">Draft. Written from the live site, the project files and the old portfolio. Samiksha to check her role, the scope and the wording.</p>` : ""}</header>
      ${order.map(k => { const [b, x, y] = k.split(":"); return BLOCKS[b]?.(c, x, y) || ""; }).join("")}
      <footer class="dnext"><button data-case-go="${next.id}"><small>Next project</small><b>${esc(next.name)}</b><span>${esc(next.tagline)}</span></button></footer>
    </article></div>`;
  const sc = $(".cw-scroll", body);
  $$("[data-case-go]", body).forEach(b => b.onclick = () => swapCase(w, b.dataset.caseGo));
  $("[data-share]", body).onclick = () => copy(location.href.split("#")[0] + "#" + c.id, "Link to this project copied");
  const lookHost = $(".case-doc", body);
  if ((c.screens || []).some(s => s.dark)) lookHost.dataset.look = isDark() ? "dark" : "light";
  $$("[data-look-set]", body).forEach(b => b.onclick = () => { lookHost.dataset.look = b.dataset.lookSet; $$("img[data-light]", lookHost).forEach(setThemeSrc); syncLook(lookHost); });
  if (lookHost.dataset.look) syncLook(lookHost);
  $$("[data-lbsrc]", body).forEach(b => b.onclick = () => openLightboxSrc(b.dataset.lbsrc, b.dataset.lbcap));
  wireCommon(body);
  sc.scrollTop = 0;
}
function syncLook(s) { $$("[data-look-set]", s).forEach(b => b.setAttribute("aria-pressed", b.dataset.lookSet === s.dataset.look)); }
function openLightboxSrc(src, cap) {
  lbState = { c: null, list: [], i: 0, ret: document.activeElement };
  lb.innerHTML = `<div class="lb-stage"><img src="${esc(src)}" alt="${esc(cap)}"></div><div class="lb-cap"><b>${esc(cap)}</b></div><button class="lb-btn lb-x" aria-label="Close">${L("close")}</button>`;
  lb.hidden = false; $(".lb-x", lb).onclick = closeLightbox; lb.onclick = e => { if (e.target === lb || e.target.classList.contains("lb-stage")) closeLightbox(); }; $(".lb-x", lb).focus();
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
  mail: (a, o) => openWin("mail", { title: "New Message", appName: "Mail", dock: "mail", chrome: "plain", tall: true, w: 640, h: 520, route: () => "app-mail",
    render(b) { b.innerHTML = `<div class="app-pad">${composeHTML()}</div>`; $(".compose", b).style.boxShadow = "none"; wireCompose(b); $("#cm-from", b)?.focus(); } }, o),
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
      b.innerHTML = `${m.resumePdf ? `<div class="pv-bar"><span>${esc(p.name)}, résumé</span><a class="btn" href="${esc(m.resumePdf)}" download>${L("doc")}Download PDF</a></div>` : ""}<div class="pv-scroll"><div class="paper">
          ${m.portrait ? `<img src="${esc(m.portrait)}" alt="" style="float:right;width:64px;height:64px;border-radius:50%;object-fit:cover">` : ""}<h1>${esc(p.name)}</h1><p class="sub">${esc(p.role)} · ${esc(p.city)} · ${esc(p.email)}</p><p style="margin-top:10px">${esc(p.intro)}</p>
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
    ...Object.entries(APPS).filter(([k]) => APP_DEFS[k] && k !== "finder" && (k !== "intro" || P.media.introVideo)).map(([k, a]) => ({ g: "Apps", t: a.name, s: "App", k: "", ic: `<i style="background:none">${I.app(a.art)}</i>`, go: () => openApp(k) })),
    ...P.skills.flatMap(g => g.items.map(it => ({ g: "Skills", t: it, s: g.group, k: "", ic: `<i style="--a:#8e8e93;--b:#636366">${L("spark")}</i>`, go: () => openFinder("about") }))),
    ...P.tools.map(t => ({ g: "Skills", t: t.name, s: t.use, k: "tool", ic: `<i style="--a:${t.color};--b:${t.color}">${esc(t.short || t.name[0])}</i>`, go: () => openFinder("about") })),
    ...P.experience.map(j => ({ g: "Experience", t: `${j.role}, ${j.org}`, s: j.when, k: j.points.join(" "), ic: `<i style="--a:#1d1d1f;--b:#48484a">${L("briefcase")}</i>`, go: () => openFinder("about") }))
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
    : [...all.filter(x => x.g === "Case studies").slice(0, 6), ...all.filter(x => ["About", "Contact", "Résumé"].includes(x.t))];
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
    if (caseById(h)) { openFinder("work"); openCase(h); }
    else if (secById(h)) openFinder(h);
    else if (h.startsWith("app-")) openApp(h.slice(4));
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

/* ============ Retro TV: the opening screen. Each channel is a case study. ============ */
const tvEl = $("#tv");
const TV = { ch: 0, chans: [], t: 0 };
const pad3 = n => String(n).padStart(3, "0");
function tvChannels() {
  const p = P.person;
  return [
    { k: "Portfolio:", l1: p.first, l2: "Malge", cap: `${p.role}. I design products around how people think, work and interact. ${p.availability}.`, go: () => tvPower(false) },
    ...P.cases.map((c, i) => ({ k: `Case study ${pad2(i + 1)}:`, l1: c.name, l2: c.kind.split(" · ").pop(), bg: c.hero?.img, cap: c.tagline, go: () => { tvPower(false); setTimeout(() => openCase(c.id), 700); } })),
    { k: "Say hello:", l1: "Let’s", l2: "talk", cap: `${p.email}. Email or LinkedIn work best.`, go: () => { tvPower(false); setTimeout(() => openApp("mail"), 700); } }
  ];
}
function tvRender() {
  const c = TV.chans[TV.ch];
  $(".tv-osd", tvEl).textContent = "CH " + pad3(TV.ch + 1);
  $(".tv-show", tvEl).innerHTML = `${c.bg ? `<img class="tv-bg" src="${esc(c.bg)}" alt="">` : ""}<div class="tv-txt"><p class="tv-k">${esc(c.k)}</p><p class="tv-l1">${esc(c.l1)}</p><p class="tv-l2${c.l2.length > 10 ? " long" : ""}">${esc(c.l2)}</p></div>`;
  $(".tv-cap", tvEl).textContent = c.cap;
  $(".tv-screen", tvEl).setAttribute("aria-label", `Channel ${TV.ch + 1}: ${c.l1} ${c.l2}. Open`);
}
function tvTune(d) {
  TV.ch = (TV.ch + d + TV.chans.length) % TV.chans.length;
  const s = $(".tv-screen", tvEl);
  s.classList.remove("static"); void s.offsetWidth; s.classList.add("static");
  clearTimeout(TV.t); TV.t = setTimeout(() => { tvRender(); }, reduced() ? 0 : 160);
}
function tvPower(on) {
  if (on) {
    TV.chans = tvChannels(); tvRender();
    tvEl.hidden = false; tvEl.classList.remove("off", "gone", "zoom"); root.classList.add("tv-on");
    sessionStorage.removeItem("sm-tv-off");
    return;
  }
  sessionStorage.setItem("sm-tv-off", 1);
  if (reduced()) { tvEl.classList.add("gone"); root.classList.remove("tv-on"); tvEl.hidden = true; return; }
  /* zoom into the screen so the portfolio fills it */
  const r = $(".tv-screen", tvEl).getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const k = Math.max(innerWidth / r.width, innerHeight / r.height) * 1.06;
  tvEl.style.setProperty("--zox", cx + "px"); tvEl.style.setProperty("--zoy", cy + "px");
  tvEl.style.setProperty("--zx", (innerWidth / 2 - cx) + "px"); tvEl.style.setProperty("--zy", (innerHeight / 2 - cy) + "px");
  tvEl.style.setProperty("--zk", k);
  tvEl.classList.add("zoom");
  setTimeout(() => { tvEl.classList.add("gone"); root.classList.remove("tv-on"); }, 900);
  setTimeout(() => { tvEl.hidden = true; tvEl.classList.remove("zoom"); }, 1350);
}
function tvBuild() {
  tvEl.innerHTML = `
    <div class="tv-top"><svg class="tv-logo" viewBox="0 0 140 192" aria-hidden="true"><defs>
      <mask id="tv-ink" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="192"><image href="img/logo-s.png" width="140" height="192"/></mask></defs>
      <rect width="140" height="192" fill="currentColor" mask="url(#tv-ink)"/></svg></div>
    <div class="tv-set">
      <div class="tv-bezel"><button class="tv-screen" type="button"><span class="tv-show"></span><span class="tv-osd" aria-live="polite"></span><span class="tv-noise" aria-hidden="true"></span><span class="tv-lines" aria-hidden="true"></span><span class="tv-glare" aria-hidden="true"></span></button></div>
      <div class="tv-panel">
        <span class="tv-fuse"><small>FUSE</small><i aria-hidden="true"></i></span>
        <span class="tv-strip">
          <span class="tv-brand" aria-hidden="true">S·M</span>
          <span class="tv-grp"><small>MENU</small><button data-tv="menu" aria-label="Enter the portfolio"></button></span>
          <span class="tv-grp two"><small>− VOL +</small><button data-tv="vol-" aria-label="Volume down"></button><button data-tv="vol+" aria-label="Volume up, nature sounds"></button></span>
          <span class="tv-grp two"><small>− CH +</small><button data-tv="ch-" aria-label="Previous channel"></button><button data-tv="ch+" aria-label="Next channel"></button></span>
          <span class="tv-led" aria-hidden="true"></span>
          <span class="tv-grp"><small>POWER</small><button class="wide" data-tv="power" aria-label="Power: turn it on and enter the portfolio"></button></span>
        </span>
      </div>
    </div>
    <p class="tv-cap"></p>
    <p class="tv-foot"><button data-tv="power">Turn it on →</button><span>${isPhone() ? "Swipe the screen to change channel" : "← → to change channel"}</span></p>`;
  $(".tv-screen", tvEl).onclick = () => TV.chans[TV.ch].go();
  $$("[data-tv]", tvEl).forEach(b => b.onclick = () => {
    const k = b.dataset.tv;
    if (k === "ch+") tvTune(1); else if (k === "ch-") tvTune(-1);
    else if (k === "vol+") { const v = Math.min(1, store.get("vol", .7) + .15); Sound.vol(v); if (!Sound.playing) Sound.toggle(); toast("Volume " + Math.round(v * 100)); }
    else if (k === "vol-") { const v = Math.max(0, store.get("vol", .7) - .15); Sound.vol(v); toast("Volume " + Math.round(v * 100)); }
    else tvPower(false);
  });
  document.addEventListener("keydown", e => {
    if (tvEl.hidden || tvEl.classList.contains("off")) return;
    if (["ArrowRight", "ArrowUp"].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); tvTune(1); }
    else if (["ArrowLeft", "ArrowDown"].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); tvTune(-1); }
    else if (e.key === "Escape") { e.stopImmediatePropagation(); tvPower(false); }
  }, true);
  let sx = null;
  tvEl.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  tvEl.addEventListener("touchend", e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) tvTune(dx < 0 ? 1 : -1); sx = null; });
}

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
  root.style.setProperty("--wp-dim", store.get("dim", 1)); applyPrefs(); menubar(); renderDock(); renderHero(); renderDesk(); tick();
  setInterval(tick, 15000);
  if (!$(".mb-ph-time")) $(".mb-left").insertAdjacentHTML("afterbegin", `<span class="mb-ph-time"></span>`), tick();
  const wp = new Image(); wp.onload = () => $(".wallpaper").style.setProperty("--wp-ready", 1); wp.src = "img/wallpaper-meadow.jpg";
  addEventListener("resize", fitWindows);
  $("#boot")?.remove();
  tvBuild();
  if (!location.hash && !sessionStorage.getItem("sm-tv-off")) tvPower(true);
  route();
}
start();
}

/* TV channel display and static burst when something opens */
(function () {
  const osd = document.createElement("div"); osd.className = "tvosd"; osd.setAttribute("aria-hidden", "true");
  const st = document.createElement("div"); st.className = "tvstatic"; st.setAttribute("aria-hidden", "true");
  document.body.append(st, osd);
  const chans = new Map([["HOME", 1]]); let last = "";
  const show = (label) => {
    label = (label || "").trim().toUpperCase(); if (!label || label === last) return; last = label;
    if (!chans.has(label)) chans.set(label, chans.size + 1);
    osd.innerHTML = `<b>CH ${String(chans.get(label)).padStart(2, "0")}</b>  ${label.replace(/[<&]/g, "")}`;
    for (const el of [osd, st]) { el.classList.remove("on"); void el.offsetWidth; el.classList.add("on"); }
  };
  const wins = document.getElementById("windows");
  if (wins) new MutationObserver(() => {
    const front = wins.querySelector(".win.front .ctb-t") || [...wins.querySelectorAll(".ctb-t")].pop();
    if (front) show(front.textContent); else show("HOME");
  }).observe(wins, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class"] });
  const tv = document.getElementById("tv");
  if (tv) new MutationObserver(() => { if (tv.hidden || tv.classList.contains("gone")) { last = ""; setTimeout(() => show(wins && wins.querySelector(".ctb-t") ? wins.querySelector(".win.front .ctb-t, .ctb-t").textContent : "HOME"), 60); } }).observe(tv, { attributes: true, attributeFilter: ["hidden", "class"] });
})();
