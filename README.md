# Orbit Portfolio

A fast, animated portfolio for an aerospace engineering student or researcher. It is a static site built with Astro, designed for GitHub Pages. Every piece of content is edited by hand in a browser-based studio — no CV upload, no server, no database.

## What is inside

- **Home page** — full-width hero with a floating debris dot field, about, papers, pinned horizontal research cards, scroll-drawn journey timeline, toolkit bento, GitHub section, and a contact panel.
- **Paper pages** — one clean page for every paper at `/paper1`, `/paper2`, and so on, with abstract, key findings, links, and ready-to-copy citations.
- **Content studio** — a manual editor at `/studio`. It saves a draft in your browser and publishes by writing `src/data/content.json` into your local repository folder.
- **Placeholders** — sample text, sample papers, and sample repositories are included. Replace them with your own content.

## Run it locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:4321`. The studio is at `http://127.0.0.1:4321/studio`.

Other commands:

```bash
npm run build     # build the static site to dist/
npm run preview   # preview the production build
npm run check     # type-check the project
```

## What to upload to GitHub

Push the **whole project folder** as it is here — the source files. Do not upload `dist/` or `node_modules/`; they are already listed in `.gitignore`, and GitHub Actions builds the site for you.

Included in the upload:

- `src/` — pages, styles, scripts, studio, and `src/data/content.json`
- `public/` — `favicon.svg`, and your CV PDF if you add one
- `.github/workflows/deploy.yml` — the build and deploy workflow (keep this exact path)
- `package.json`, `package-lock.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`, `README.md`

The easiest and safest way is to push from this folder with git: `git init`, `git add .`, `git commit -m "Initial site"`, then push to your new repository on GitHub.

If you use the GitHub website instead: **Add file → Upload files** skips folders that start with a dot, so the `.github` folder will not be uploaded. After the upload, create the workflow by hand with **Add file → Create new file**, type `.github/workflows/deploy.yml` as the file name, and paste the contents of the local `.github/workflows/deploy.yml`.

## Publish on GitHub Pages

1. Create a new repository on GitHub and push this project to the `main` branch.
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push again (or run the **Deploy to GitHub Pages** workflow from the Actions tab).
4. The workflow in `.github/workflows/deploy.yml` builds the site and deploys it. It passes `SITE_URL` and `BASE_PATH` to Astro, so the site works at both `https://username.github.io/` and `https://username.github.io/repo/`.

Paper URLs follow the same base path. In a project page, `/paper1` becomes `https://username.github.io/repo/paper1`.

## Open the studio

- **On this computer only:** run `npm run dev` and open `http://127.0.0.1:4321/studio`.
- The studio is a local tool. Its route is added only in dev mode by `integrations/local-publish.mjs`, so `npm run build` does not make a `studio.html`, and the published GitHub Pages site has no studio page or studio link.
- Saving writes only `src/data/content.json` and paper PDFs into the repository folder. It never copies the studio code or its components there.
- Publishing from the studio updates files in a folder on your computer. It works only when the studio runs locally with `npm run dev`, because the local dev server writes the file.
- There is no login page. Your edits stay in your own browser as a draft.

### Update content from the studio

1. On this computer, run `npm run dev` and open `http://127.0.0.1:4321/studio`.
2. Fill in the fields in each tab: Profile, Papers, Research, Journey, GitHub, Toolkit, Recognition, Section text. The **Section text** tab holds the section headings, intro lines, labels, and buttons. Leave a field empty to use the default text.
3. Open **Publish & settings** and check the two fields:
   - **Repository folder** — `/Users/pradosh/Documents/GitHub/portfolio` by default.
   - **Content file path** — keep `src/data/content.json` (relative to that folder).
4. Click **Save to repository**. The local dev server writes `src/data/content.json` in this project (the local site updates right away) and in `<folder>/src/data/content.json` in the repository folder. No token is needed.
5. Commit and push the change with git in the repository folder. GitHub Pages rebuilds the site in a minute or two.

The save endpoint is `integrations/local-publish.mjs`, a dev-only Vite middleware. It is not part of the static build, and it only writes a `.json` file inside the configured repository folder. When a paper has a PDF, the same endpoint copies it into `<folder>/public/pdfs/`.

### Add a PDF to a paper

1. In the studio, open **Papers** and pick a paper.
2. In the **Paper PDF** card, choose a PDF file (up to 25 MB). The local dev server saves it in `public/pdfs/` and gives it its own link, for example `/pdfs/paper-1-ab12cd34.pdf`. Opening that link shows the PDF directly. Upload again to replace it.
3. The paper page (for example `/paper1`) now shows the PDF itself in a full-page viewer, with a small top bar: **All papers**, the paper title, and a **Read the PDF** button. Papers without a PDF keep the normal text page.
4. Publish to copy the PDF into the repository folder. The PDF is then hosted at `public/pdfs/…` (for example `/pdfs/paper-1-ab12cd34.pdf`), so it works on GitHub Pages too.

PDF upload works only with `npm run dev`, like publishing.

### Drafts, conflicts, and backups

- Every edit is saved as a draft in `localStorage` on the device you use.
- If the published content changed after your draft was saved (for example, you saved from another browser), the studio asks whether to keep your draft or load the published content.
- **Export JSON** downloads a backup of your content. **Import JSON** loads a backup into the draft. **Reset to published** discards the local draft.
- Saving checks your content first. Missing names, bad email addresses, papers without titles or years, duplicate paper numbers, and unsafe links are listed before you can save.

## Add a CV

Put a PDF in the `public` folder, for example `public/cv.pdf`. Then set **CV link** in the studio Profile tab to `cv.pdf`. The contact panel shows a **View CV** button only when this field is filled. A full `https://` link also works.

## Change the design

- **Colours and typography** — `src/styles/global.css`. Swiss grid / editorial poster palette: off-white newsprint background `#f4f4f0`, stark black surfaces, rules and ink `#0a0a0a`, graphite muted text `#52525b`, and one signal orange accent `#d5552e` taken from the reference poster (deep `#9c3a1a`, tints `#f3dfd6` / `#fbf0ea`). Section rules, card borders and keylines are 1px `#0a0a0a`; inner hairlines use light ink alpha. Cards and controls are square, with a hard orange offset shadow on primary buttons. Section labels use black index chips; headings are upright bold Helvetica with no italics or underlines. Typography uses Helvetica (`Helvetica Neue`, `Helvetica`, `Arial`).
- **Design language** — big tight full-width upright Helvetica headlines, mono uppercase micro labels, black index chips (`01.`), a visible 6-column grid in the hero, black ticker band, flat off-white cards with 1px black rules, black panels for the research outro and GitHub card, and orange used only for signals (active nav, links, error and success hints, and a few debris dots). No logo marks, barcodes, asterisks, italics or heading underlines. The 404 page uses the same flat paper and ink grid lines.
- **Floating debris background** — `src/scripts/debris.ts` and `src/components/DebrisField.astro`, placed once in `src/layouts/BaseLayout.astro` so it runs on every page. Small ink dots (plus a few orange ones) drift on slow Kepler orbits across the whole viewport. There is no planet, no satellite icons, no orbit rings, and no telemetry readout. The canvas is fixed behind the page content, pauses when the tab is hidden, rebuilds on resize, and shows a still frame with `prefers-reduced-motion`. Change the count and speed inside the script.
- **Home sections** — markup in `src/pages/index.astro`, styles in `src/styles/home.css`.
- **Paper page** — `src/pages/[paper].astro` and `src/styles/paper.css`.
- **Studio** — `src/components/studio/` and `src/styles/studio.css`.

## Project structure

```
src/
  components/        Header, footer, debris field, studio tabs
  data/content.json  All site content (the studio writes this file)
  layouts/           Base layout and head tags
  lib/               Types, content helpers, draft storage, local publish client
  integrations/      Dev-only endpoint that writes content.json to the local repo
  pages/             index.astro, [paper].astro, studio.astro, 404.astro
  scripts/           Shared UI, home interactions, paper page TOC, debris field
  styles/            global.css, home.css, paper.css, studio.css
public/              Static files: favicon and optional CV PDF
```
