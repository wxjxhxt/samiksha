# Samiksha Malge, Product Designer

A portfolio built as a frosted ring binder. Visitors open the cover, then turn pages or pick a project's tab: an intro and contents spread, several pages per case study with one screen per page, then About and Contact. A soft 3D guide character stands beside the binder, drawn live with WebGL, and its speech bubble changes with the page.

Plain HTML, CSS and JavaScript. No build step and no dependencies, so it runs anywhere that serves static files.

## Run it locally

Open `index.html` through any static server, for example:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Edit the content

Everything a visitor reads is in `js/content.js`: bio, links, experience, education, skills, tools and the nine case studies. Change the text there; you don't need to touch `book.js`.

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

Fullbound's welcome and onboarding screens were captured from the app running locally in dark mode with sample names (`img/fullbound/onboarding-*.jpg`). They are listed in the case's `onboarding.shots`.

The wallpaper is `img/wallpaper-meadow.jpg` (`img/wallpaper-meadow-tiny.jpg` is a small blurred copy that shows while it loads).

## Deploy

**GitHub Pages:** in the repository's Settings, open Pages, set Source to "Deploy from a branch", pick `main` and `/ (root)`, and save. The site appears at `https://<user>.github.io/<repo>/` after a minute or two.

**Railway:** connect the repository and deploy. Railway runs `npm start`, which starts `server.js`, a small static file server with no dependencies that listens on Railway's `PORT`. Every push to `main` redeploys. Under the service's Settings, Networking, generate a domain to get a public address.

**Vercel or Netlify:** import the repository and deploy with no build command and the root folder as the output.

## Features

- A cover that opens, two-page spreads with page turns over the rings, and tabs for each project that move to the other side as you pass them.
- Arrow keys, the pill at the bottom, clicks on a page, swipes on phones. Phones show one page at a time.
- Every screen opens full size. Each page has its own address, such as `#fullbound`, `#about`, `#contact` or `#p12`.
- The guide character follows the cursor and blinks, and respects reduced motion.

## Files

```
index.html        page shell, binder and cover
css/book.css      all styles
js/content.js     all text and media paths
js/book.js        pages, tabs, page turns and the guide's lines
js/character.js   the WebGL guide character
img/              case study images, one folder per case
media/            portrait and resume PDF
```
