# AGENTS.md

Guidelines for coding agents working in this repository.

## Project Overview

- **Site**: `https://zhucebuniao.github.io` — a minimalist deep-space site built with **Astro 5** (`^5.5.0`) and **TypeScript** (`astro/tsconfigs/strict`).
- **Architecture**: Static site generation (`output: "static"` in `astro.config.mjs`) with zero client-side UI frameworks; the homepage renders a real-time 3D looping Rubik's Cube on `<canvas>`, `/2048/` hosts a standalone deep-space 2048 mini-game, and `/calendar/` hosts a tactile tear-off calendar.
- **Integrations**: `@astrojs/sitemap`, passthrough image service.

## Common Commands

```sh
npm run dev       # Start local dev server (ASTRO_TELEMETRY_DISABLED=1 astro dev)
npm run build     # Build static site into dist/
npm run preview   # Preview built site locally
```

Always run `npm run build` after modifying layouts, pages, styles, or scripts to verify the full static build succeeds.

## Repository Structure

- `src/layouts/BaseLayout.astro` — Minimal dark-space HTML shell.
- `src/pages/index.astro` — Full-viewport deep-space 3×3 Rubik's Cube loop (`/`).
- `src/pages/2048.astro` — Standalone deep-space 2048 mini-game (`/2048/`).
- `src/pages/calendar.astro` — Standalone deep-space tear-off calendar (`/calendar/`).
- `src/scripts/cube.ts` — 3D perspective Rubik's Cube renderer, scramble/solve loop, and pointer inertia.
- `src/scripts/game2048.ts` — 2048 game engine with undo, persistence, and touch swipe physics.
- `src/scripts/calendar.ts` — Tear-off calendar physics, native `Intl` lunar date, and Web Audio paper SFX.
- `src/styles/cube.css` — Deep-space void styling for the cube canvas.
- `src/styles/game2048.css` — Deep-space 2048 board and tile motion styling.
- `src/styles/calendar.css` — Deep-space tear-off calendar paper and perforation styling.
- `public/assets/images/` — Static image assets.

## Frontend & Motion Conventions

- **No Backgrounds / No Boxes**: Keep the deep-space void (`#030407`) clean without cards, borders, or decorative starfields.
- **Reduced Motion**: Always respect CSS `@media (prefers-reduced-motion: reduce)` and JS `matchMedia('(prefers-reduced-motion: reduce)')` by disabling continuous motion loops.
- **Accessibility**: Preserve `:focus-visible` outlines, semantic landmarks, and `aria-*` attributes (`aria-pressed`, `aria-label`).

## Git & Deployment

- Default branch is `master`; pushing to `origin master` triggers GitHub deployment.
- Keep commits scoped to intentional changes and avoid committing unrelated untracked local notes or build artifacts (`dist/`).
