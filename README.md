# Samiksha Malge, Product Designer

A portfolio site built as a small working Mac desktop: a Finder-style window with sidebar navigation, a dock with magnification, a menu bar with live clock and menus, desktop widgets, Spotlight-style search, and light or dark mode. On phones it turns into a home screen with full-screen sheets.

Plain HTML, CSS and JavaScript. No build step and no dependencies, so it runs anywhere that serves static files.

## Run it locally

Open `index.html` through any static server, for example:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Edit the content

Everything a visitor reads is in `js/content.js`: bio, links, stats, experience, education, skills, tools, case studies, the design archive and the Messages answers. Change the text there; you don't need to touch `app.js`.

While `showDraftNotes` is `true`, yellow "Draft" notes and empty placeholder slots are visible. Set it to `false` once every case study has been checked against the real project.

## Add your media

Put files in `media/` and set their paths in the `media` block at the top of `js/content.js`:

| What | File | Setting |
|---|---|---|
| Portrait (square, at least 600x600) | `media/portrait.jpg` | `portrait: "media/portrait.jpg"` |
| Intro video (about 1 minute) | `media/intro.mp4` | `introVideo: "media/intro.mp4"` |
| Intro video poster frame (optional) | `media/intro-poster.jpg` | `introPoster: "media/intro-poster.jpg"` |
| Resume PDF | `media/Samiksha-Malge-Resume.pdf` | `resumePdf: "media/Samiksha-Malge-Resume.pdf"` |

Until a file is set, the site shows a monogram for the portrait, a "coming soon" panel for the video and an on-page resume.

### Case study screens

- **Fullbound** screens are listed in the case study's `screens` array and load from `img/fullbound/<name>.jpg`, with a `<name>-dark.jpg` version used in dark mode. If an image file is missing, the site shows a labelled empty slot in its place.
- **ClientX, SKIT and ProfitEdge** use illustrative wireframes for now. To show real screens, add images to `img/<case>/` and fill that case's `screens` array the same way as Fullbound.
- Extra shots for the Design Archive go in the `archive` array as `{ title, src }`.

The wallpaper is `img/wallpaper.jpg` (`img/wallpaper-tiny.jpg` is a small blurred copy that shows while it loads).

## Deploy

**GitHub Pages:** in the repository's Settings, open Pages, set Source to "Deploy from a branch", pick `main` and `/ (root)`, and save. The site appears at `https://<user>.github.io/<repo>/` after a minute or two.

**Vercel or Netlify:** import the repository and deploy with no build command and the root folder as the output.

## Features

- Windows open, focus, drag, resize from the corner, minimise to the dock, close, and go full screen (green button or double-click the title bar).
- Finder sidebar with back and forward history, icon and list views for case studies and the archive, and a copy-link button.
- Each section and case study has its own address, such as `#fullbound` or `#contact`, so links can be shared.
- Search everything with Ctrl K or ⌘K, or the menu bar search icon.
- Menu bar menus work with the mouse and the keyboard (arrow keys, Esc).
- Settings and the Control Centre switch light, dark or automatic appearance and the accent colour; choices stay in the visitor's browser.
- The weather widget shows live Bengaluru weather from Open-Meteo when it can reach it, and the local time otherwise.
- "My Day" ticks itself off as visitors explore.
- Respects reduced motion, has visible focus states, labelled controls and a skip link.

## Files

```
index.html        page shell
css/style.css     all styles, light and dark
js/content.js     all text and media paths
js/icons.js       app, folder and line icons (original drawings)
js/app.js         desktop, windows, dock, menus, search and sections
img/              wallpaper and case study screens
media/            portrait, intro video and resume PDF (add your own)
```
