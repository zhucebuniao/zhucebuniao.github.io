# zhucebuniao.github.io

A mobile-first **Windows Phone 8.1 (Metro UI)** personal Web OS built with **Astro 5**, vanilla **TypeScript**, and **CSS** (zero client-side UI frameworks).

## Routes

- `/` — **Start Screen & All Apps**: 4-column Metro Live Tile grid with left-swipe All Apps drawer, instant search, pin-to-start, WP 8.1 translucent parallax wallpapers, long-press tile resize (`1×1` / `2×2` / `4×2`) & drag reorder, and 6 classic WP accent themes.
- `/2048/` — Standalone deep-space **2048** mini-game with Expectimax AI auto-play, undo history, and `localStorage` best-score sync to the Start Live Tile.
- `/cube/` — Real-time Canvas 3D **3×3 Rubik's Cube** with magnetic detent easing, shatter physics, and procedural Web Audio SFX.
- `/projects/` — Windows Phone **Panorama** hub aggregating featured experiments, public GitHub repositories, and a 12-week contribution heatmap.

## Automation & PWA

- **GitHub Activity Sync**: `scripts/fetch-github.mjs` refreshes `src/data/github.json` (public repos + 12-week contribution calendar); can be scheduled via GitHub Actions.
- **Offline PWA**: `public/manifest.webmanifest` + `public/sw.js` support "Add to Home Screen" standalone launch and offline caching.

## Local Development

```bash
npm install
npm run dev      # Start local dev server
npm run build    # Build static site into dist/
npm run preview  # Preview built output
node scripts/fetch-github.mjs  # Manually refresh src/data/github.json
```
