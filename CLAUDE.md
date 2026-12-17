# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Brijesh Soni's personal résumé site. It is static, with no build step, linter or tests, and is served in two places:

- **brijeshsoni.com**: the Docker/nginx container below.
- **https://ibrijeshsoni.github.io/resume/**: GitHub Pages for this repo (`origin` is `github.com/ibrijeshsoni/resume`). Changes appear there only after they are pushed.

## Files

- `index.html`: all the content. Left sidebar (about, contact, education and similar), then the right column with a sticky tab bar (`.page-nav`) and one `.areaBox` section per tab: `#experience`, `#projects`, `#skills`. The sidebar's globe link, captioned "RanjanSoft" and followed by "(Founder)", points to `https://ibrijeshsoni.github.io/ranjansoft/`, the user's company site. That is a separate GitHub Pages site and not part of this repo.
- `resume-style.css`: styles. The six colour themes (`[data-theme=…]`) and dark mode (`[data-mode="dark"]`) are CSS custom properties on `<html>`.
- `resume-script.js`: vanilla JS, no dependencies.
- `pdf/Brijesh_Soni_Application_Architect_Resume.pdf`: the only PDF that is published. Other PDFs in `pdf/` are ignored by both git and Docker.

The site's text was written from the user's master résumé PDF (`~/PDF/Resume/Brijesh_Soni_Application_Architect_Resume.pdf`, outside the repo). When the résumé changes, update `index.html` from it and copy the new PDF over the one in `pdf/`.

## How the page works (resume-script.js)

- **Tabs.** `TAB_IDS` lists the tab sections. A new tab must be added there, or the tab switcher and PDF export ignore it. Inactive sections get `.tab-hidden`. The open tab is saved in `localStorage` (`resume_tab`).
- **Controls.** There is no top toolbar. Round icon buttons (`.nav-tools`) sit at the right end of the tab bar, using Font Awesome 4.7 (`fa-*` class names):
  - `#theme-toggle` (brush) moves to the next theme in `THEMES` on each click (`resume_theme`). With no saved choice, the default is Navy.
  - `#mode-toggle` switches dark/light mode and swaps between `fa-moon-o` and `fa-sun-o` (`resume_mode`).
  - `#btn-download` is a plain `<a download>` link to the PDF in `pdf/`.
  - `#btn-export` ("Export to PDF": `exportPDF` adds `body.pdf-export-mode` to show every tab, then opens the print dialog) is commented out in `index.html` at the user's request. The script skips it while it is missing.
- **Theme lock on GitHub Pages.** When the host is `ibrijeshsoni.github.io` and the path starts with `/resume`, `THEME_LOCKED` is set. The theme is then always Slate, the saved theme is ignored, and `<html data-theme-locked>` hides `#theme-toggle` through CSS. Dark/light mode and Download PDF still work there. Other hosts are unaffected.
- Right-click is disabled (`contextmenu` is prevented).

After changing the CSS or JS, bump the `?v=` query on their links in `index.html`, so returning visitors don't run cached copies.

## Printing

The `@media print` rules and `body.pdf-export-mode` give a two-column A4 layout without the tab bar or back-to-top button.

- `@page { margin: 0 }` leaves the browser no room to print its header or footer (title, date, URL).
- Only each job or project (`.experience-list`) is kept unsplit. Don't put `break-inside: avoid` on a whole `.areaBox`: a tab section taller than one page then jumps to page 2 and leaves page 1's right column empty.
- The mobile-only `.side_Right .profile_name` is hidden in print, because it repeats the sidebar heading.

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
