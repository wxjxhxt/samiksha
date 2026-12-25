# Samiksha Malge, Product Designer

A portfolio site built as a working macOS-style desktop. A Finder window holds the portfolio (icon, list and gallery views, tags, back and forward), every case study opens in its own window as an Apple-style product page, and the desktop has a menu bar, a magnifying dock, widgets, Spotlight, Quick Look, notifications and light or dark mode. On phones it becomes a home screen with full-screen apps.

Plain HTML, CSS and JavaScript. No build step and no dependencies, so it runs anywhere that serves static files.

## Run it locally

Open `index.html` through any static server, for example:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Edit the content

Everything a visitor reads is in `js/content.js`: bio, links, stats, experience, education, skills, tools, the nine case studies and the Messages answers. Change the text there; you don't need to touch `app.js`.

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

Each case study loads its images from `img/<case id>/`. The hero image is set in the case's `hero.img`, and the rest are listed in its `screens` array as `{ file, title, text }`. Add `dark: 1` when a `<file>-dark.jpg` twin exists (Fullbound has these, and its case study gets a Light and Dark switch). If a file is missing, a labelled slot shows in its place.

| Case | Source of the images |
|---|---|
| Fullbound | The product's own screenshots with its sample workspace, plus the new look (My day) |
| ClientX | The dashboard prototype in the ClientX repository, with lead names, companies and emails replaced by sample ones |
| SKIT, Continum, Sail, StageJoy | The live sites |
| Marcadot | The Marcadot work page on continum.in, since the site isn't live |
| UK Groups | The site preview, with no builder branding |
| ProfitEdge | An illustrative wireframe until real screens are added |

Fullbound's welcome and onboarding section is laid out from the step titles in the app's new onboarding. Its four screenshot slots show until real screenshots are added to `img/fullbound/` and listed in the case.

The wallpaper is `img/wallpaper.jpg` (`img/wallpaper-tiny.jpg` is a small blurred copy that shows while it loads).

## Deploy

**GitHub Pages:** in the repository's Settings, open Pages, set Source to "Deploy from a branch", pick `main` and `/ (root)`, and save. The site appears at `https://<user>.github.io/<repo>/` after a minute or two.

**Vercel or Netlify:** import the repository and deploy with no build command and the root folder as the output.

## Features

- Windows open from where you click, focus, drag, resize from the edges, minimise into the dock (and come back), zoom and close. Traffic lights, shadows and title bars follow macOS sizes.
- Finder with a sidebar, tags for each project, back and forward, icon, list and gallery views, a path bar and an item count.
- Case studies as product pages: a hero in a laptop or browser frame, an at-a-glance panel, the challenge, an approach bento, the flow, a design language section, screens with a full-screen viewer, problems and solutions, and the next case.
- Quick Look with Space, keyboard selection with the arrow keys and Enter, search with Ctrl K or ⌘K.
- Menu bar menus work with the mouse and the keyboard. Right-click the desktop for a context menu.
- Settings and the Control Centre switch light, dark or automatic appearance, the accent colour, widgets and reduced motion. Choices stay in the visitor's browser.
- Each section, case study and app has its own address, such as `#fullbound`, `#contact` or `#app-messages`.
- The weather widget shows live Bengaluru weather from Open-Meteo when it can reach it, and the local time otherwise. "Your visit" ticks itself off as visitors explore.
- Respects reduced motion, has visible focus states, labelled controls and a skip link.

## Files

```
index.html        page shell
css/style.css     all styles, light and dark
js/content.js     all text and media paths
js/icons.js       app, folder and line icons (original drawings)
js/app.js         desktop, windows, dock, menus, Finder, case studies, apps and search
img/              wallpaper and case study images, one folder per case
media/            portrait, intro video and resume PDF (add your own)
```
