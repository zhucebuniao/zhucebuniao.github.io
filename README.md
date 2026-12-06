# zhucebuniao.github.io (WP)

A mobile-first **Windows Phone 8.1 (Metro UI)** personal Web OS built with **Astro 5**, vanilla **TypeScript**, and **CSS** (zero client-side UI frameworks).

## Routes & Micro-Apps

- `/` — **Start Screen, All Apps, Action Center & Lock Screen**: 4-column Metro Live Tile grid, left-swipe All Apps drawer with instant search & pin-to-start, top pull-down Action Center (accent, wallpaper, sound, haptics, lock screen), swipe-up Lock Screen, WP 8.1 translucent parallax wallpapers, and long-press tile resize (`1×1` / `2×2` / `4×2`) & drag reorder.
- `/2048/` — Deep-space **2048** with Expectimax AI auto-play, undo history, and Start Live Tile best-score sync.
- `/cube/` — Real-time Canvas 3D **3×3 Rubik's Cube** with magnetic detent easing, shatter physics, and Web Audio SFX.
- `/snake/` — One-handed **Metro Snake** with swipe & D-pad controls and Start Live Tile high-score sync.
- `/notes/` — Offline **Quick Notes** with Markdown copy/export and pinned-note Live Tile sync.
- `/focus/` — **Focus Pomodoro** timer with procedural Web Audio rain noise and daily minutes Live Tile sync.
- `/projects/` — Windows Phone **Panorama** hub aggregating featured apps, public GitHub repositories, and a 12-week contribution heatmap.
- `/settings/` — **Settings & Cloud Sync**: Multi-device sync via a private GitHub Gist (`wp-os-backup.json`) for notes, focus log, game scores, themes, and tile layout, plus offline JSON export/import.
- `/sh/` — **wp / sh** Cortana-inspired command console (`help`, `stats`, `ls`, `accent`, quick app launch).

All subpages share the unified WP bottom virtual navigation bar (`←` Back / `⊞` Start / `🔍` `/sh/`).

## Local Development

```bash
npm install
npm run dev      # Start local dev server
npm run build    # Generate PNG PWA icons + build static site into dist/
npm run preview  # Preview built output
node scripts/fetch-github.mjs  # Refresh src/data/github.json
```
