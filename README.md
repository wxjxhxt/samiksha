# Samiksha Malge, Product Designer

A portfolio site built as an old TV, Samiksha·TV. Visitors switch it on and flip through channels: 01 Hello, 02 a TV guide, one channel per case study, then About and Contact. Teletext-style pages, a live clock, static between channels and a news ticker on the home channel. On phones the TV fills the screen and a swipe changes channel.

Plain HTML, CSS and JavaScript. No build step and no dependencies, so it runs anywhere that serves static files.

## Run it locally

Open `index.html` through any static server, for example:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Edit the content

Everything a visitor reads is in `js/content.js`: bio, links, experience, education, skills, tools and the nine case studies. Change the text there; you don't need to touch `tv.js`.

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

- Power on and off, channel buttons and a turning knob on the set, and number, arrow and G keys on a keyboard.
- A TV guide that previews each programme, and every case study as its own channel with its story, screens that open full size and links to the next channel.
- Each channel has its own address, such as `#fullbound`, `#guide`, `#about` or `#contact`, which turns the TV straight on.
- Respects reduced motion, has visible focus states and labelled controls.

## Files

```
index.html        page shell and the TV set
css/tv.css        all styles
js/content.js     all text and media paths
js/tv.js          channels, guide, case studies, power and tuning
img/              case study images, one folder per case
media/            portrait and resume PDF
```
