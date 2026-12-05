const ACCENTS = [
  { name: 'Cobalt', main: '#0050EF', dim: '#003AB0' },
  { name: 'Emerald', main: '#008A00', dim: '#006200' },
  { name: 'Crimson', main: '#A20025', dim: '#75001A' },
  { name: 'Amber', main: '#F0A30A', dim: '#B87A00' },
  { name: 'Magenta', main: '#D80073', dim: '#9C0053' },
  { name: 'Teal', main: '#00ABA9', dim: '#007A78' },
] as const;

const STORAGE_KEY_2048 = 'space_2048_state_v1';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. Accent color persistence */
let accentIdx = Number(localStorage.getItem('wp_accent_idx') || '0') % ACCENTS.length;
if (Number.isNaN(accentIdx) || accentIdx < 0) accentIdx = 0;
const accentNameEl = document.getElementById('accent-name');

function applyAccent(idx: number) {
  const c = ACCENTS[idx];
  document.documentElement.style.setProperty('--accent', c.main);
  document.documentElement.style.setProperty('--accent-dim', c.dim);
  if (accentNameEl) accentNameEl.textContent = c.name;
  try {
    localStorage.setItem('wp_accent_idx', String(idx));
  } catch {
    // Ignore storage quota errors
  }
}
applyAccent(accentIdx);

document.getElementById('accent-toggle')?.addEventListener('click', () => {
  accentIdx = (accentIdx + 1) % ACCENTS.length;
  applyAccent(accentIdx);
});

/* 2. Read 2048 best score from game2048.ts storage */
const scoreEl = document.getElementById('score-2048');
function updateBestScore() {
  if (!scoreEl) return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_2048);
    if (!raw) {
      scoreEl.textContent = '0';
      return;
    }
    const parsed = JSON.parse(raw) as { best?: unknown };
    const best = Number(parsed.best) || 0;
    scoreEl.textContent = best.toLocaleString();
  } catch {
    scoreEl.textContent = '0';
  }
}
updateBestScore();

/* 3. Live clock & year progress */
const statusClock = document.getElementById('status-clock');
const tileClock = document.getElementById('tile-clock');
const tileDate = document.getElementById('tile-date');
const yearProgressEl = document.getElementById('year-progress');
const yearLabelEl = document.getElementById('year-label');

function updateClock() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const timeStr = `${hh}:${mm}`;
  if (statusClock) statusClock.textContent = timeStr;
  if (tileClock) tileClock.textContent = timeStr;
  if (tileDate) {
    tileDate.textContent = now.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }
  const start = new Date(now.getFullYear(), 0, 1).getTime();
  const end = new Date(now.getFullYear() + 1, 0, 1).getTime();
  const pct = Math.floor(((now.getTime() - start) / (end - start)) * 100);
  if (yearProgressEl) yearProgressEl.textContent = `${pct}%`;
  if (yearLabelEl) yearLabelEl.textContent = String(now.getFullYear());
}
updateClock();
window.setInterval(updateClock, 15000);

/* 4. WP 3D tilt press effect */
if (!reducedMotion) {
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((tile) => {
    tile.addEventListener('pointerdown', (e) => {
      const rect = tile.getBoundingClientRect();
      const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -14;
      const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
      tile.style.transform = `perspective(500px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) scale(0.96)`;
    });

    const reset = () => {
      tile.style.transform = '';
    };
    tile.addEventListener('pointerup', reset);
    tile.addEventListener('pointerleave', reset);
    tile.addEventListener('pointercancel', reset);
  });

  /* 5. Staggered Live Tile flips */
  const liveTiles = Array.from(document.querySelectorAll<HTMLElement>('[data-live-tile]'));
  liveTiles.forEach((tile, i) => {
    window.setTimeout(() => {
      window.setInterval(() => {
        tile.classList.toggle('is-flipped');
      }, 5500 + i * 1800);
    }, 2200 + i * 1400);
  });
}

/* 6. Turnstile exit transition for internal links + bfcache restore */
const shell = document.getElementById('wp-shell');

window.addEventListener('pageshow', () => {
  shell?.classList.remove('is-leaving');
  updateBestScore();
});

document.querySelectorAll<HTMLAnchorElement>('a[data-internal]').forEach((link) => {
  link.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || reducedMotion) return;
    e.preventDefault();
    const href = link.getAttribute('href');
    if (!href) return;
    shell?.classList.add('is-leaving');
    window.setTimeout(() => {
      window.location.href = href;
    }, 240);
  });
});
