/* Icons. App icons are original drawings (64x64), line icons are 24x24 strokes. */
(() => {
  const R = (x, y, w, h, r, f, t = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${t}/>`;
  const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const P = (d, f, t = "") => `<path d="${d}" fill="${f}" ${t}/>`;

  /* macOS-style app icons, drawn from scratch.
     Each sits on a 64x64 canvas like a Mac icon: a continuous-corner tile inset with a soft shadow,
     a top-lit gradient, and one simple glyph with its own shadow. */
  const TILE = "M32 5.5c9.6 0 15.3.4 18.6 3.7S54.5 18.2 54.5 27.8v8.4c0 9.6-.6 15.3-3.9 18.6s-9 3.7-18.6 3.7-15.3-.4-18.6-3.7S9.5 45.8 9.5 36.2v-8.4c0-9.6.6-15.3 3.9-18.6S22.4 5.5 32 5.5z";
  const G = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const ICON = {
    portfolio: { bg: ["#ffffff", "#dfe3ea"], g: (i) => `${G(i + "f", "#5fb8ff", "#1673f0")}${G(i + "t", "#8fd0ff", "#3d97f7")}
      <path d="M17 24.5q0-3 3-3h8.2q1.4 0 2.3 1l1.8 2H44q3 0 3 3v1H17z" fill="url(#${i}t)"/>
      <path d="M17 28q0-2.5 2.5-2.5h25q2.5 0 2.5 2.5v14.5q0 3-3 3H20q-3 0-3-3z" fill="url(#${i}f)"/>
      <path d="M17 28q0-2.5 2.5-2.5h25q2.5 0 2.5 2.5v1H17z" fill="#fff" opacity=".28"/>
      <text x="32" y="41.2" text-anchor="middle" font-family="-apple-system,'SF Pro Display',Inter,Arial" font-weight="700" font-size="9.5" letter-spacing="-.4" fill="#fff">SM</text>` },
    messages: { bg: ["#c28bff", "#6b2fe6"], g: () => `<path d="M32 17c-9.4 0-17 6-17 13.5 0 4.3 2.5 8.1 6.4 10.6-.3 2.4-1.5 4.6-3.4 6.2 3.4.1 6.6-1.1 8.9-3.2 1.6.4 3.3.6 5.1.6 9.4 0 17-6 17-13.5S41.4 17 32 17z" fill="#fff"/><circle cx="25" cy="30.5" r="2.1" fill="#7a3ff0"/><circle cx="32" cy="30.5" r="2.1" fill="#7a3ff0"/><circle cx="39" cy="30.5" r="2.1" fill="#7a3ff0"/>` },
    mail: { bg: ["#ff9a76", "#ef3e5c"], g: () => `<rect x="15.5" y="20" width="33" height="24" rx="4" fill="#fff"/><path d="M17 22.5l15 11.5 15-11.5" fill="none" stroke="#f0546a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` },
    archive: { bg: ["#4fe0cf", "#0a8fa6"], g: () => `<rect x="17" y="19" width="26" height="21" rx="3.5" fill="#fff" opacity=".55" transform="rotate(-8 30 29)"/><rect x="21" y="22" width="27" height="22" rx="3.5" fill="#fff"/><circle cx="41.5" cy="28.5" r="2.8" fill="#ffc23d"/><path d="M24 41l7.5-8.5 5 5.5 3.5-3.5 6 6.5z" fill="#0c95ab"/>` },
    notes: { bg: ["#ffcf5c", "#ff9500"], g: () => `<rect x="19" y="15.5" width="26" height="33" rx="4" fill="#fff"/>${[24, 29.5, 35, 40.5].map((y, k) => `<rect x="23.5" y="${y}" width="${k === 3 ? 10 : 17}" height="2.4" rx="1.2" fill="#ffb21f"/>`).join("")}` },
    maps: { bg: ["#7be495", "#2fa8d9"], g: () => `<path d="M16 22l10-4 12 4 10-4v24l-10 4-12-4-10 4z" fill="#fff"/><path d="M26 18v24M38 22v24" stroke="#d7eef6" stroke-width="1.2"/><path d="M37.5 39s-6-6.2-6-10.8a6 6 0 0112 0c0 4.6-6 10.8-6 10.8z" fill="#ff3b30"/><circle cx="37.5" cy="28.3" r="2.3" fill="#fff"/>` },
    intro: { bg: ["#56565c", "#1c1c1e"], g: () => `<circle cx="32" cy="32" r="14" fill="none" stroke="#fff" stroke-width="2.8"/><path d="M28.5 25.5l10 6.5-10 6.5z" fill="#fff"/>` },
    links: { bg: ["#6aa8ff", "#2d4fd6"], g: () => `<circle cx="32" cy="32" r="14" fill="none" stroke="#fff" stroke-width="2.4"/><ellipse cx="32" cy="32" rx="6" ry="14" fill="none" stroke="#fff" stroke-width="2"/><path d="M18.5 27.5h27M18.5 36.5h27" stroke="#fff" stroke-width="2"/>` },
    settings: { bg: ["#a7adb7", "#5b616b"], g: () => [[23, 38], [32, 26], [41, 34]].map(([x, y]) => `<rect x="${x - 1.4}" y="17" width="2.8" height="30" rx="1.4" fill="#fff" opacity=".55"/><circle cx="${x}" cy="${y}" r="4.6" fill="#fff"/>`).join("") }
  };

  let n = 0;
  function app(key) {
    if (key === "resume") return docIcon();
    if (key === "trash") return trashIcon();
    const d = ICON[key] || ICON.portfolio, i = "ai" + key + (n++);
    return `<svg class="appicon" viewBox="0 0 64 64" aria-hidden="true"><defs>${G(i + "bg", d.bg[0], d.bg[1])}
      <filter id="${i}sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="1.2" stdDeviation="1.3" flood-opacity=".32"/></filter>
      <filter id="${i}gl" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy=".8" stdDeviation=".9" flood-opacity=".22"/></filter>
      <linearGradient id="${i}hi" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".38"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
      <path d="${TILE}" fill="url(#${i}bg)" filter="url(#${i}sh)"/>
      <path d="${TILE}" fill="url(#${i}hi)"/>
      <g filter="url(#${i}gl)">${d.g(i)}</g>
      <path d="${TILE}" fill="none" stroke="#000" stroke-opacity=".1" stroke-width=".5"/></svg>`;
  }
  function docIcon() {
    const i = "ad" + (n++);
    return `<svg class="appicon" viewBox="0 0 64 64" aria-hidden="true"><defs><filter id="${i}" x="-30%" y="-20%" width="160%" height="150%"><feDropShadow dx="0" dy="1.2" stdDeviation="1.4" flood-opacity=".3"/></filter></defs>
      <g filter="url(#${i})"><path d="M17 6h21l11 11v39q0 2-2 2H17q-2 0-2-2V8q0-2 2-2z" fill="#fff"/><path d="M38 6v9q0 2 2 2h9z" fill="#e3e6ec"/></g>
      <rect x="20" y="33" width="24" height="11" rx="2.5" fill="#ff3b30"/><text x="32" y="41.3" text-anchor="middle" font-family="-apple-system,'SF Pro Text',Inter,Arial" font-weight="800" font-size="7.6" fill="#fff">PDF</text>
      ${[22, 26].map(y => `<rect x="20" y="${y}" width="${y === 22 ? 14 : 22}" height="2" rx="1" fill="#d5d9e0"/>`).join("")}<rect x="20" y="48" width="18" height="2" rx="1" fill="#d5d9e0"/></svg>`;
  }
  function trashIcon() {
    const i = "at" + (n++);
    return `<svg class="appicon" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${i}g" x2="1"><stop stop-color="#d9dde3"/><stop offset=".5" stop-color="#f7f8fa"/><stop offset="1" stop-color="#cfd3da"/></linearGradient><filter id="${i}s" x="-30%" y="-20%" width="160%" height="150%"><feDropShadow dx="0" dy="1.2" stdDeviation="1.3" flood-opacity=".3"/></filter></defs>
      <g filter="url(#${i}s)"><path d="M16 14h32l-3.2 40.5q-.3 3.5-3.8 3.5H23q-3.5 0-3.8-3.5z" fill="url(#${i}g)"/></g>
      <ellipse cx="32" cy="14" rx="16" ry="3.2" fill="#eef0f3" stroke="#b9bec7" stroke-width=".8"/><ellipse cx="32" cy="14.4" rx="13.5" ry="2.2" fill="#9ea4ae" opacity=".5"/>
      ${[22, 27, 32, 37, 42].map(x => `<path d="M${x} 19.5l${(x - 32) * .06} 33" stroke="#aab0ba" stroke-width="1.3" stroke-linecap="round"/>`).join("")}</svg>`;
  }

  function folder(tone = "#3a9bf5") {
    const i = "fd" + (n++);
    return `<svg class="foldericon" viewBox="0 0 64 52" aria-hidden="true"><defs><linearGradient id="${i}b" x2="0" y2="1"><stop stop-color="#5aa9ef"/><stop offset="1" stop-color="#3a86d8"/></linearGradient><linearGradient id="${i}f" x2="0" y2="1"><stop stop-color="#8ccdfd"/><stop offset="1" stop-color="#4ea6f2"/></linearGradient></defs><path d="M3 9q0-5 5-5h14.5q2 0 3.3 1.4L29 9h27q5 0 5 5v28H3z" fill="url(#${i}b)"/><path d="M2 17q0-4 4-4h52q4 0 4 4v27q0 5-5 5H7q-5 0-5-5z" fill="url(#${i}f)"/><path d="M2.6 15.4Q3.5 13 6 13h52q2.5 0 3.4 2.4" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1"/><path d="M20 31h24" stroke="#3b8fdc" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/></svg>`;
  }

  function pdf() {
    return `<svg class="docicon" viewBox="0 0 52 64" aria-hidden="true"><path d="M5 2h30l15 15v43q0 2-2 2H5q-2 0-2-2V4q0-2 2-2z" fill="#fff" stroke="#d0d6df"/><path d="M35 2v13q0 2 2 2h13z" fill="#e7ebf1"/><rect x="9" y="28" width="34" height="15" rx="3" fill="#e5383b"/><text x="26" y="39.5" text-anchor="middle" font-family="-apple-system,Inter,Arial" font-weight="800" font-size="10" fill="#fff">PDF</text><rect x="12" y="49" width="28" height="2.5" rx="1.2" fill="#d6dbe3"/></svg>`;
  }

  /* 24x24 line icons */
  const L = {
    home: "M4 11l8-7 8 7v8a1 1 0 01-1 1h-4v-6h-6v6H5a1 1 0 01-1-1z",
    folder: "M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z",
    photo: "M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.5 9.5h.01",
    briefcase: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
    gear: "M12 9a3 3 0 100 6 3 3 0 000-6zM12 2.5v3M12 18.5v3M4.2 6.2l2.1 2.1M17.7 15.7l2.1 2.1M2.5 12h3M18.5 12h3M4.2 17.8l2.1-2.1M17.7 8.3l2.1-2.1",
    person: "M12 4a4 4 0 100 8 4 4 0 000-8zM4.5 20c1-4 4-6 7.5-6s6.5 2 7.5 6",
    mail: "M3 6h18v12H3zM3 7l9 7 9-7",
    nav: "M20 4L3 11l7 2.5L12.5 21z",
    back: "M15 5l-7 7 7 7", fwd: "M9 5l7 7-7 7",
    grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
    list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
    share: "M12 3v12M8 7l4-4 4 4M5 12v7h14v-7",
    more: "M6 12h.01M12 12h.01M18 12h.01",
    search: "M10.5 4a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM15.5 15.5L20 20",
    play: "M7 5l12 7-12 7z",
    doc: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
    arrow: "M5 12h14M13 6l6 6-6 6",
    layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",
    screen: "M3 5h18v12H3zM8 21h8M12 17v4",
    pin: "M12 21s7-6.5 7-12a7 7 0 10-14 0c0 5.5 7 12 7 12zM12 6.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z",
    wifi: "M2 9a15 15 0 0120 0M5.5 12.5a10 10 0 0113 0M9 16a5 5 0 016 0M12 19.5h.01",
    sun: "M12 7a5 5 0 100 10 5 5 0 000-10zM12 1.5v2M12 20.5v2M3.5 12h-2M22.5 12h-2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5",
    moon: "M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z",
    toggles: "M7 6h10a3 3 0 010 6H7a3 3 0 010-6zM7 12h10a3 3 0 010 6H7a3 3 0 010-6zM16 9h.01M8 15h.01",
    copy: "M9 9h11v11H9zM5 15H4V4h11v1",
    check: "M5 12l5 5 9-10",
    warn: "M12 4l9 16H3zM12 10v4M12 17v.1",
    user: "M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-5 4-7 8-7s7 2 8 7",
    state: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    close: "M6 6l12 12M18 6L6 18",
    ext: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
    clock: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2",
    spark: "M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z",
    msg: "M4 5h16v11H10l-5 4v-4H4z",
    cap: "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5"
  };
  const line = (k, cls = "li") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${L[k] || L.doc}"/></svg>`;

  window.ICONS = { app, folder, pdf, line };
})();
