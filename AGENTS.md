# AGENTS.md

Guidelines for coding agents working in this repository.

## Project Overview

- **Site**: `https://zhucebuniao.github.io` — a mobile-first Windows Phone 8.1 (Metro UI) personal Web OS built with **Astro 5** (`^5.5.0`) and **TypeScript** (`astro/tsconfigs/strict`).
- **Architecture**: Static site generation (`output: "static"` in `astro.config.mjs`) with zero client-side UI frameworks; all interactions (swipeable dual-pane pager, live tile flips, long-press drag/resize edit mode, 3D Canvas cube, 2048 engine, and Panorama parallax) are implemented in vanilla TypeScript and CSS.
- **Integrations**: `@astrojs/sitemap`, passthrough image service, offline PWA (`public/manifest.webmanifest`, `public/sw.js`).

## Common Commands

```bash
npm run dev                    # Local development server
npm run build                  # Build static site into dist/
npm run preview                # Preview built site locally
node scripts/fetch-github.mjs  # Refresh src/data/github.json from GitHub API
```

Always run `npm run build` after modifying layouts, pages, styles, scripts, or data files to verify the full static build succeeds.

## Repository Structure

- `src/data/apps.ts` — Central app registry (`APPS`) driving both the Start screen tiles and the alphabetical All Apps drawer.
- `src/data/github.json` — Synced public repository list and 12-week contribution heatmap data.
- `src/pages/index.astro` — Windows Phone Start Screen + swipeable All Apps dual-pane shell (`/`).
- `src/pages/projects.astro` — Windows Phone Panorama hub (`/projects/`).
- `src/pages/2048.astro` — Standalone deep-space 2048 mini-game (`/2048/`).
- `src/pages/cube.astro` — Full-viewport deep-space 3×3 Rubik's Cube (`/cube/`).
- `src/layouts/BaseLayout.astro` — Minimal dark-space HTML shell used by `/cube/`.
- `src/scripts/wp.ts` — Start screen controller (accent/wallpaper persistence, parallax, live tiles, long-press edit mode, dual-pane swipe, PWA registration).
- `src/scripts/projects.ts` — Panorama horizontal parallax & accent sync for `/projects/`.
- `src/scripts/cube.ts` — 3D perspective Rubik's Cube renderer, shatter physics, and Web Audio SFX.
- `src/scripts/game2048.ts` — 2048 game engine with undo, Expectimax AI, persistence (`space_2048_state_v1`), and touch swipe physics.
- `src/styles/wp.css`, `src/styles/projects.css`, `src/styles/cube.css`, `src/styles/game2048.css` — Page stylesheets.
- `scripts/fetch-github.mjs` — Zero-dependency Node 20 script that fetches GitHub repos & contribution calendar.
- `.github/workflows/deploy.yml` — Builds and deploys to GitHub Pages on push to `master`.

## Frontend & Motion Conventions

- **Metro Design Language**: Sharp `0px` tile corners, pure black `#000` canvas, accent color CSS variables (`--accent`, `--accent-dim`), and subtle 3D tilt/turnstile motion.
- **Reduced Motion**: Always respect CSS `@media (prefers-reduced-motion: reduce)` and JS `matchMedia('(prefers-reduced-motion: reduce)')`.
- **Accessibility**: Preserve `:focus-visible` outlines, semantic landmarks, and `aria-*` attributes.

## Git & Deployment

- Default branch is `master`. Pushing to `master` triggers GitHub Pages deployment via `.github/workflows/deploy.yml`.
