# AGENTS.md

Guidelines for coding agents working in this repository.

## Project Overview

- **Site**: `https://zhucebuniao.github.io` (**WP**) — a mobile-first Windows Phone 8.1 (Metro UI) personal Web OS built with **Astro 5** (`^5.5.0`) and **TypeScript** (`astro/tsconfigs/strict`).
- **Architecture**: Static site generation (`output: "static"`) with zero client-side UI frameworks. All subpages mount `src/components/WpNavBar.astro` for consistent WP virtual navigation (`←` / `⊞` / `🔍`).
- **PWA**: `scripts/generate-icons.mjs` runs on `prebuild` to render Liquid Glass classic Windows PNG icons; `public/manifest.webmanifest` and `public/sw.js` enable standalone offline PWA launch.

## Repository Structure

- `src/components/WpNavBar.astro` — Shared WP bottom navigation bar (`←` Back / `⊞` Start / `🔍` `/sh/`).
- `src/data/apps.ts` — Central app registry (`APPS`) driving Start screen tiles and alphabetical All Apps drawer.
- `src/data/github.json` — Synced public repository list and 12-week contribution heatmap data.
- `src/pages/index.astro` — Start Screen, All Apps, Action Center, and Lock Screen (`/`).
- `src/pages/2048.astro`, `cube.astro`, `snake.astro`, `notes.astro`, `focus.astro`, `projects.astro`, `settings.astro`, `sh.astro` — Standalone micro-apps.
- `src/scripts/` & `src/styles/` — Corresponding vanilla TS controllers and Metro CSS stylesheets.
- `scripts/generate-icons.mjs` — Zero-dependency PNG icon renderer.
- `scripts/fetch-github.mjs` — Zero-dependency Node 20 GitHub activity/repo sync script.

## Git & Deployment

- Default branch is `master`. Pushing to `master` triggers GitHub Pages deployment via `.github/workflows/deploy.yml`.
