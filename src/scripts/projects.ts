const ACCENTS = [
  { main: '#0050EF', dim: '#003AB0' },
  { main: '#008A00', dim: '#006200' },
  { main: '#A20025', dim: '#75001A' },
  { main: '#F0A30A', dim: '#B87A00' },
  { main: '#D80073', dim: '#9C0053' },
  { main: '#00ABA9', dim: '#007A78' },
] as const;

const idx = Number(localStorage.getItem('wp_accent_idx') || '0') % ACCENTS.length;
const accent = ACCENTS[Number.isNaN(idx) || idx < 0 ? 0 : idx] ?? ACCENTS[0];
document.documentElement.style.setProperty('--accent', accent.main);
document.documentElement.style.setProperty('--accent-dim', accent.dim);
document.getElementById('meta-theme-color')?.setAttribute('content', accent.main);

const track = document.getElementById('pano-track');
const title = document.getElementById('pano-title');
const bg = document.getElementById('pano-bg');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

track?.addEventListener(
  'scroll',
  () => {
    if (reducedMotion) return;
    const x = track.scrollLeft;
    if (title) title.style.setProperty('--title-x', `${(-x * 0.42).toFixed(1)}px`);
    if (bg) bg.style.setProperty('--bg-x', `${(-x * 0.14).toFixed(1)}px`);
  },
  { passive: true },
);
