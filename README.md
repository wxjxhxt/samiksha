# Samiksha Malge, Product Designer

A portfolio site built as a quiet macOS-style desktop. A Finder window holds the work (icon, list and gallery views, back and forward), and every project opens in its own window as a plain document with large screens, told in the order that suits that project. The desktop has a menu bar, a magnifying dock, Spotlight, Quick Look and light or dark mode. On phones it opens straight into the work, with full-screen documents.

Plain HTML, CSS and JavaScript. No build step and no dependencies, so it runs anywhere that serves static files.

## Run it locally

Open `index.html` through any static server, for example:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Edit the content

Everything a visitor reads is in `js/content.js`: bio, links, experience, education, skills, tools and the nine case studies. Change the text there; you don't need to touch `app.js`.

While `showDraftNotes` is `true`, yellow "Draft" notes and empty placeholder slots are visible. Set it to `false` once every case study has been checked against the real project.

## Add your media

Put files in `media/` and set their paths in the `media` block at the top of `js/content.js`:

| What | File | Setting |
|---|---|---|
| Portrait (square, at least 600x600) | `media/portrait.jpg` | `portrait: "media/portrait.jpg"` |
| Intro video (about 1 minute) | `media/intro.mp4` | `introVideo: "media/intro.mp4"` |
| Intro video poster frame (optional) | `media/intro-poster.jpg` | `introPoster: "media/intro-poster.jpg"` |
| Resume PDF | `media/Samiksha-Malge-Resume.pdf` | `resumePdf: "media/Samiksha-Malge-Resume.pdf"` |

Until a file is set, the portrait is left out, the intro video is hidden and the résumé shows as a page built from the content.

### Case study screens

Each case study loads its images from `img/<case id>/`. The hero image is set in the case's `hero.img`, and the rest are listed in its `screens` array as `{ file, title, text }`. Add `dark: 1` when a `<file>-dark.jpg` twin exists (Fullbound has these, and its case study gets a Light and Dark switch). If a file is missing, a labelled slot shows in its place.

| Case | Source of the images |
|---|---|
| Fullbound | The product's own screenshots with its sample workspace, the new look (My day) and the new onboarding |
| ClientX | The dashboard prototype in the ClientX repository, with lead names, companies and emails replaced by sample ones |
| SKIT, Continum, Sail, StageJoy | The live sites |
| Marcadot | The Marcadot work page on continum.in, since the site isn't live |
| UK Groups | The site preview, with no builder branding |
| ProfitEdge | An illustrative wireframe until real screens are added |

Fullbound's welcome and onboarding screens were captured from the app running locally in dark mode with sample names (`img/fullbound/onboarding-*.jpg`). They are listed in the case's `onboarding.shots`.

The wallpaper is `img/wallpaper.jpg` (`img/wallpaper-tiny.jpg` is a small blurred copy that shows while it loads).

## Deploy

**GitHub Pages:** in the repository's Settings, open Pages, set Source to "Deploy from a branch", pick `main` and `/ (root)`, and save. The site appears at `https://<user>.github.io/<repo>/` after a minute or two.

**Railway:** connect the repository and deploy. Railway runs `npm start`, which starts `server.js`, a small static file server with no dependencies that listens on Railway's `PORT`. Every push to `main` redeploys. Under the service's Settings, Networking, generate a domain to get a public address.

**Vercel or Netlify:** import the repository and deploy with no build command and the root folder as the output.

## Features

- Windows open from where you click, focus, drag, resize from the edges, minimise into the dock (and come back), zoom and close. Traffic lights, shadows and title bars follow macOS sizes.
- Finder with a sidebar, tags for each project, back and forward, icon, list and gallery views, a path bar and an item count.
- Case studies as documents: title, role and client, then the story in an order set per project in `ORDER` in `app.js`, with screens that open full size.
- Quick Look with Space, keyboard selection with the arrow keys and Enter, search with Ctrl K or ⌘K.
- Menu bar menus work with the mouse and the keyboard. Right-click the desktop for a context menu.
- Settings and the Control Centre switch light, dark or automatic appearance, the accent colour and reduced motion. Choices stay in the visitor's browser.
- Each section, case study and app has its own address, such as `#fullbound`, `#about` or `#contact`.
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
