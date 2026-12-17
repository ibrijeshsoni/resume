# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Brijesh Soni's personal résumé site. It is static, with no build step, linter or tests, and is served in two places:

- **brijeshsoni.com**: the Docker/nginx container below.
- **https://ibrijeshsoni.github.io/resume/**: GitHub Pages for this repo (`origin` is `github.com/ibrijeshsoni/resume`). Changes appear there only after they are pushed.

The design is a one-page layout modelled on Hugo Profile (https://hugo-profile.netlify.app/, MIT licence). It was built on the `newResumeUI` branch and merged into `master`. It is written from scratch in plain HTML/CSS/JS, not Hugo, so there is still no build step. No Hugo Profile code is copied, so the MIT licence needs no visible credit; the user had the footer credit removed, and the header comment in `resume-style.css` names the source.

## Files

- `index.html`: all the content, in order: sticky navbar (`#site-header`), `#hero` (name, tagline, Resume button, social circles, photo), `#about`, `#experience` (one card with a tab per employer), `#projects` (a card per project; the full Problem/Solution/Impact bullets sit in a `<details>`), `#skills`, `#education`, `#contact`, footer. The globe link (hero and footer), captioned "RanjanSoft (Founder)" in the footer, points to `https://ibrijeshsoni.github.io/ranjansoft/`, the user's company site. That is a separate GitHub Pages site and not part of this repo.
- `resume-style.css`: styles. Fonts are Alata (headings, nav) and Lora (body) from Google Fonts. Each of the six themes (`[data-theme=…]`) sets only an accent colour, `--accent` for light mode and `--accent-dark` for dark mode; everything uses `--link`, which picks the right one. Dark mode is `[data-mode="dark"]`.
- `images/brijesh-soni.png`: the profile photo (copied from `favicon_io _me/android-chrome-512x512.png`).
- `resume-script.js`: vanilla JS, no dependencies.
- `pdf/Brijesh_Soni_Application_Architect_Resume.pdf`: the only PDF that is published. Other PDFs in `pdf/` are ignored by both git and Docker.

The site's text was written from the user's master résumé PDF (`~/PDF/Resume/Brijesh_Soni_Application_Architect_Resume.pdf`, outside the repo). When the résumé changes, update `index.html` from it and copy the new PDF over the one in `pdf/`.

## How the page works (resume-script.js)

- **`.js` class.** The script adds `js` to `<html>` first. CSS hides inactive experience tabs and runs the fade-in only under `.js`, so with JavaScript off every job is shown and nothing stays invisible.
- **Navigation.** A new section needs an `id` and a matching `<a href="#id">` in `.nav-links`; the scroll highlight is built from those links. Below 1080px the links collapse into a menu opened by `#nav-toggle`.
- **Experience tabs.** Each `.exp-tab` button's `aria-controls` names its `.exp-panel`. To add an employer, add both. Arrow keys, Home and End move between tabs.
- **Controls.** Round icon buttons (`.nav-tools`) sit at the right end of the navbar, using Font Awesome 4.7 (`fa-*` class names):
  - `#theme-toggle` (brush) moves to the next theme in `THEMES` on each click (`resume_theme`). With no saved choice, the default is Navy.
  - `#mode-toggle` switches dark/light mode and swaps between `fa-moon-o` and `fa-sun-o` (`resume_mode`).
  - `#btn-download` is a plain `<a download>` link to the PDF in `pdf/`.
  - There is no "Export to PDF" button; the user had it hidden on `master`, and the redesign drops it.
- **Theme lock on GitHub Pages.** When the host is `ibrijeshsoni.github.io` and the path starts with `/resume`, `THEME_LOCKED` is set. The theme is then always Slate, the saved theme is ignored, and `<html data-theme-locked>` hides `#theme-toggle` through CSS. Dark/light mode and Download PDF still work there. Other hosts are unaffected.
- Right-click is disabled (`contextmenu` is prevented).

After changing the CSS or JS, bump the `?v=` query on their links in `index.html`, so returning visitors don't run cached copies.

## Printing

Ctrl+P prints the page itself; the Download PDF button is the real résumé. The `@media print` rules hide the navbar, buttons and decoration, and show every experience tab. On `beforeprint` the script opens every project's `<details>` and closes them again after printing.

- `@page { margin: 0 }` leaves the browser no room to print its header or footer (title, date, URL); `body` padding gives the content its margin instead.
- Keep `break-inside: avoid` on small blocks only (cards, list items). On a block taller than the space left on a page, it pushes the whole block to the next page and leaves a blank gap; that is why `.exp-card`, `.exp-panel` and `.years-card` may split.
- The print currently runs to about 9 A4 pages, with some space left at the bottom of page 1.

## Run / preview

```bash
python3 -m http.server 8000             # quick preview -> http://localhost:8000
docker compose up -d --build            # or podman-compose; nginx on :10110 (HTTP) and :10443 (HTTPS)
```

There are no automated tests. Check changes in a real browser (the Playwright MCP tools work). To test the GitHub Pages theme lock locally, route `https://ibrijeshsoni.github.io/resume/**` to the local server with Playwright's `context.route`, then load that address. Delete the `.playwright-mcp/` output folder afterwards.

## Deployment caveats

- `nginx.conf` redirects every HTTP request to HTTPS and serves `server_name brijeshsoni.com`.
- The container uses `certs/nginx-selfsigned.*`, a self-signed pair. **Both the certificate and its private key are committed to git.** Treat that key as public, and use real certificates (e.g. Let's Encrypt) outside local testing.
- The Dockerfile runs `COPY . /usr/share/nginx/html`, so everything not excluded by `.dockerignore` is published. That includes `certs/` (the private key can be downloaded from the site), `CLAUDE.md`, and tool folders such as `.claude-flow/`, `.swarm/` and `.playwright-mcp/`. `.dockerignore` excludes only `.git`, `.gitignore`, `Old-Site`, `old-files` and the unpublished PDFs. Add new draft or tool files to `.dockerignore` as well as `.gitignore`.
- `.gitignore` does not cover `.claude-flow/` or `.swarm/`, so leave them out when committing.
