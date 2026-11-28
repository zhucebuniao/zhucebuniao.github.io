# AGENTS.md

Guidelines for coding agents working in this repository.

## Project Overview

- **Site**: 梦与远方 (`https://zhucebuniao.github.io`) — a minimalist deep-space private gallery built with **Astro 5** (`^5.5.0`) and **TypeScript** (`astro/tsconfigs/strict`).
- **Architecture**: Static site generation (`output: "static"` in `astro.config.mjs`) with zero client-side UI frameworks; 3D depth parallax and focus interactions are implemented with vanilla TypeScript under `src/scripts/space.ts` and `src/styles/space.css`.
- **Integrations**: `@astrojs/sitemap`, passthrough image service.

## Common Commands

```sh
npm run dev       # Start local dev server (ASTRO_TELEMETRY_DISABLED=1 astro dev)
npm run build     # Build static site into dist/
npm run preview   # Preview built site locally
```

Always run `npm run build` after modifying layouts, pages, styles, scripts, or exhibit data to verify the full static build succeeds.

## Repository Structure

- `src/data/exhibits.ts` — Exhibit metadata and ambient tint (`id`, `src`, `alt`, `ambient`).
- `src/layouts/BaseLayout.astro` — Minimal dark-space HTML shell.
- `src/pages/index.astro` — Full-viewport 3D gallery stage.
- `src/pages/2048.astro` — Standalone deep-space 2048 mini-game (`/2048/`).
- `src/scripts/space.ts` — Smoothly damped 3D camera parallax, continuous mobile Z-swipe, gyro, and focus mode.
- `src/scripts/game2048.ts` — 2048 game engine with undo, persistence, and touch swipe physics.
- `src/styles/space.css` — Deep-space void styling, CSS 3D perspective, ambient tint, and mobile Z-queue.
- `src/styles/game2048.css` — Deep-space 2048 board and tile motion styling.
- `public/assets/images/` — Static image assets.

## Frontend & Motion Conventions

- **No Backgrounds / No Boxes**: Keep the deep-space void (`#030407`) clean without cards, borders, or decorative starfields.
- **Reduced Motion**: Always respect CSS `@media (prefers-reduced-motion: reduce)` and JS `matchMedia('(prefers-reduced-motion: reduce)')` by disabling continuous 3D camera parallax loops.
- **Accessibility**: Preserve `:focus-visible` outlines, semantic landmarks, and `aria-*` attributes (`aria-pressed`, `aria-label`).

## Git & Deployment

- Default branch is `master`; pushing to `origin master` triggers GitHub deployment.
- Keep commits scoped to intentional changes and avoid committing unrelated untracked local notes or build artifacts (`dist/`).
