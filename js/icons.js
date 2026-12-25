/* Icons. App icons are original drawings (64x64), line icons are 24x24 strokes. */
(() => {
  const R = (x, y, w, h, r, f, t = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${t}/>`;
  const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const P = (d, f, t = "") => `<path d="${d}" fill="${f}" ${t}/>`;

  /* [top colour, bottom colour, artwork] */
  const ART = {
    portfolio: ["#ffffff", "#d6e2f0",
      R(13, 11, 38, 30, 5, "#ff8a65", 'transform="rotate(-9 32 30)"') + R(13, 14, 38, 30, 5, "#ffc94d", 'transform="rotate(4 32 30)"') +
      P("M8 26q0-4 4-4h14l5 5h21q4 0 4 4v18q0 4-4 4H12q-4 0-4-4z", "#2f7ff0") + P("M8 31h48v2H8z", "#ffffff33") + R(14, 44, 18, 4, 2, "#fff")],
    links: ["#7c8cff", "#2d1f97",
      C(29, 29, 20, "#93e6f2") + P("M15 19q9-7 17-2t-3 11-4 12q-9-2-10-21zM38 31q8-4 10 2-3 10-10 13-4-8 0-15z", "#2fae7a") +
      '<circle cx="39" cy="39" r="11" fill="#ffffff55" stroke="#fff" stroke-width="4"/>' + R(45, 47, 16, 6, 3, "#fff", 'transform="rotate(45 47 49)"')],
    mail: ["#ff9f7a", "#e23d63",
      R(9, 17, 46, 32, 6, "#fff6ee") + P("M10 47l18-17h8l18 17z", "#f6dccd") + P("M9 20q0-3 4-3h38q4 0 4 3L32 39z", "#fff") + C(32, 37, 7, "#b3263f") + P("M29 37l2 2 4-4-1-1-3 3-1-1z", "#fff")],
    messages: ["#c88dff", "#6a35d9",
      P("M9 17q0-7 8-7h20q8 0 8 7v10q0 7-8 7H24l-10 8 2-9q-7-1-7-7z", "#eadaff") + P("M22 32q0-7 8-7h17q8 0 8 7v8q0 6-6 7l2 8-10-8H30q-8 0-8-7z", "#fff") + C(31, 36, 2.5, "#7c46e0") + C(39, 36, 2.5, "#7c46e0") + C(47, 36, 2.5, "#7c46e0")],
    intro: ["#4b4d57", "#141519",
      C(32, 32, 23, "#d9dce3") + C(32, 32, 19, "#22242c") + C(32, 32, 14, "#3c2b56") + P("M27 23l15 9-15 9z", "#ff6b5e") + C(50, 13, 3.5, "#ff453a")],
    archive: ["#62e2d2", "#0f7f93",
      R(12, 13, 34, 38, 3, "#d8f3ef", 'transform="rotate(-11 29 32)"') + R(18, 12, 36, 41, 3, "#fff", 'transform="rotate(6 36 32)"') + R(22, 16, 29, 27, 2, "#ffb38a", 'transform="rotate(6 36 32)"') + C(42, 24, 5, "#fff3b0") + P("M20 41l11-13 7 8 5-5 7 14z", "#2d6a73")],
    notes: ["#fff3c4", "#f1c94c",
      R(13, 9, 38, 46, 5, "#fffdf4") + R(13, 9, 38, 10, 5, "#f5b821") + R(13, 15, 38, 4, 0, "#f5b821") + [26, 33, 40, 47].map(y => R(19, y, y == 47 ? 14 : 26, 2.5, 1.25, "#d7cfb6")).join("")],
    maps: ["#c6ecff", "#4d9fd6",
      P("M7 18l16-6v36L7 54z", "#f4ecd2") + P("M23 12l18 6v36l-18-6z", "#a9d98b") + P("M41 18l16-6v36l-16 6z", "#f4ecd2") +
      '<path d="M13 45q10-20 20-8t18-13" fill="none" stroke="#e8793a" stroke-width="3" stroke-dasharray="4 3"/>' + P("M42 40s-10-10-10-18a10 10 0 0120 0c0 8-10 18-10 18z", "#e5383b") + C(42, 22, 4, "#fff")],
    settings: ["#b5bac3", "#454b54",
      [[18, 38], [32, 22], [46, 33]].map(([x, y]) => R(x - 2.5, 11, 5, 42, 2.5, "#2b2f36") + C(x, y, 8, "#f4f5f7") + C(x, y, 3, "#ff8a3d")).join("")],
    resume: ["#ffffff", "#e9edf3",
      P("M16 8h22l10 10v38H16z", "#fff", 'stroke="#d3d9e2" stroke-width="1.5"') + P("M38 8v10h10z", "#dfe4ec") + R(11, 30, 30, 14, 3, "#e5383b") +
      '<text x="26" y="40.5" text-anchor="middle" font-family="-apple-system,Inter,Arial" font-weight="800" font-size="9" fill="#fff">PDF</text>' + R(21, 49, 20, 2.5, 1.25, "#d3d9e2")],
    trash: ["#f6f7f9", "#c7ccd4",
      P("M17 21h30l-4 33q0 3-4 3H25q-4 0-4-3z", "#9aa3b0") + R(14, 15, 36, 7, 3.5, "#6f7887") + R(26, 9, 12, 7, 3, "#6f7887") + R(25, 27, 3, 23, 1.5, "#eef0f4") + R(36, 27, 3, 23, 1.5, "#eef0f4")]
  };

  let n = 0;
  function app(key) {
    const [a, b, s] = ART[key] || ART.portfolio, id = "ig" + key + (n++);
    return `<svg class="appicon" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><clipPath id="${id}c"><rect width="64" height="64" rx="14.5"/></clipPath></defs><g clip-path="url(#${id}c)"><rect width="64" height="64" fill="url(#${id})"/>${s}<path d="M0 0h64v22Q32 34 0 22z" fill="#ffffff1c"/></g><rect x=".5" y=".5" width="63" height="63" rx="14" fill="none" stroke="#0000001a"/></svg>`;
  }

  function folder(tone = "#3a9bf5") {
    return `<svg class="foldericon" viewBox="0 0 64 52" aria-hidden="true"><path d="M2 8q0-6 6-6h15l6 6h27q6 0 6 6v4H2z" fill="${tone}" opacity=".78"/><path d="M2 16q0-4 4-4h52q4 0 4 4v30q0 4-4 4H6q-4 0-4-4z" fill="${tone}"/><path d="M2 16q0-4 4-4h52q4 0 4 4v3H2z" fill="#ffffff40"/></svg>`;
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
