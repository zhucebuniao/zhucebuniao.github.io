const ACCENTS = [
  { name: 'Cobalt', main: '#0050EF', dim: '#003AB0' },
  { name: 'Emerald', main: '#008A00', dim: '#006200' },
  { name: 'Crimson', main: '#A20025', dim: '#75001A' },
  { name: 'Amber', main: '#F0A30A', dim: '#B87A00' },
  { name: 'Magenta', main: '#D80073', dim: '#9C0053' },
  { name: 'Teal', main: '#00ABA9', dim: '#007A78' },
] as const;

const WALLPAPERS = [
  { name: 'Rainy Bus Stop', src: '/assets/images/rainy-bus-stop.jpg' },
  { name: 'Rainy Alley', src: '/assets/images/rainy-alley.jpg' },
  { name: 'Garden Diary', src: '/assets/images/garden-diary.jpg' },
  { name: 'Pure Black', src: '' },
] as const;

const TILE_SIZES = ['sm', 'md', 'wide'] as const;
type TileSize = (typeof TILE_SIZES)[number];

const STORAGE_KEY_2048 = 'space_2048_state_v1';
const STORAGE_KEY_NOTES = 'wp_notes_v1';
const STORAGE_KEY_FOCUS = 'wp_focus_v1';
const STORAGE_KEY_SNAKE = 'wp_snake_best_v1';
const STORAGE_KEY_ACCENT = 'wp_accent_idx';
const STORAGE_KEY_WALLPAPER = 'wp_wallpaper_idx_v1';
const STORAGE_KEY_PINNED = 'wp_pinned_apps_v2';
const STORAGE_KEY_SIZES = 'wp_tile_sizes_v1';
const STORAGE_KEY_ORDER = 'wp_tile_order_v2';
const STORAGE_KEY_SOUND = 'wp_sound_v1';
const STORAGE_KEY_HAPTICS = 'wp_haptics_v1';
const STORAGE_KEY_LOCKSCREEN = 'wp_lockscreen_v1';
const SESSION_KEY_UNLOCKED = 'wp_unlocked_v1';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const viewport = document.getElementById('wp-viewport');
const startPane = document.getElementById('wp-start');
const tileGrid = document.getElementById('tile-grid');
const editBar = document.getElementById('wp-edit-bar');

let isEditing = false;
let soundEnabled = localStorage.getItem(STORAGE_KEY_SOUND) !== 'off';
let hapticsEnabled = localStorage.getItem(STORAGE_KEY_HAPTICS) !== 'off';
let lockScreenEnabled = localStorage.getItem(STORAGE_KEY_LOCKSCREEN) !== 'off';

/* 0. Subtle tactile Web Audio click + vibration */
let audioCtx: AudioContext | null = null;

function playTap(pitch = 420) {
  if (hapticsEnabled && 'vibrate' in navigator) {
    try {
      navigator.vibrate(6);
    } catch {
      // Ignore
    }
  }
  if (!soundEnabled) return;
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    if (!audioCtx) audioCtx = new Ctor();
    if (audioCtx.state === 'suspended') void audioCtx.resume().catch(() => {});
    if (audioCtx.state !== 'running') return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.028);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.036);
  } catch {
    // Ignore audio errors
  }
}

/* 1. Accent color persistence */
let accentIdx = Number(localStorage.getItem(STORAGE_KEY_ACCENT) || '0') % ACCENTS.length;
if (Number.isNaN(accentIdx) || accentIdx < 0) accentIdx = 0;
const accentNameEl = document.getElementById('accent-name');
const acAccentLbl = document.getElementById('ac-accent-lbl');
const metaThemeColor = document.getElementById('meta-theme-color');

function applyAccent(idx: number) {
  const c = ACCENTS[idx] ?? ACCENTS[0];
  document.documentElement.style.setProperty('--accent', c.main);
  document.documentElement.style.setProperty('--accent-dim', c.dim);
  if (accentNameEl) accentNameEl.textContent = c.name;
  if (acAccentLbl) acAccentLbl.textContent = c.name;
  metaThemeColor?.setAttribute('content', c.main);
  try {
    localStorage.setItem(STORAGE_KEY_ACCENT, String(idx));
  } catch {
    // Ignore
  }
}
applyAccent(accentIdx);

function cycleAccent() {
  accentIdx = (accentIdx + 1) % ACCENTS.length;
  applyAccent(accentIdx);
  playTap(520);
}

document.querySelectorAll<HTMLElement>('[data-action="toggle-accent"]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (isEditing) return;
    cycleAccent();
  });
});

/* 2. WP 8.1 Parallax Start Background */
let wallpaperIdx = Number(localStorage.getItem(STORAGE_KEY_WALLPAPER) || '0') % WALLPAPERS.length;
if (Number.isNaN(wallpaperIdx) || wallpaperIdx < 0) wallpaperIdx = 0;
const wallpaperNameEl = document.getElementById('wallpaper-name');
const acWallpaperLbl = document.getElementById('ac-wallpaper-lbl');

function applyWallpaper(idx: number) {
  const wp = WALLPAPERS[idx] ?? WALLPAPERS[0];
  if (wp.src) {
    document.documentElement.style.setProperty('--wp-bg-image', `url('${wp.src}')`);
    viewport?.setAttribute('data-wallpaper', 'on');
  } else {
    viewport?.setAttribute('data-wallpaper', 'off');
  }
  if (wallpaperNameEl) wallpaperNameEl.textContent = wp.name;
  if (acWallpaperLbl) acWallpaperLbl.textContent = wp.name === 'Pure Black' ? 'Black' : 'Photo';
  try {
    localStorage.setItem(STORAGE_KEY_WALLPAPER, String(idx));
  } catch {
    // Ignore
  }
}
applyWallpaper(wallpaperIdx);

function cycleWallpaper() {
  wallpaperIdx = (wallpaperIdx + 1) % WALLPAPERS.length;
  applyWallpaper(wallpaperIdx);
  playTap(460);
}

document.querySelectorAll<HTMLElement>('[data-action="toggle-wallpaper"]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (isEditing) return;
    cycleWallpaper();
  });
});

startPane?.addEventListener(
  'scroll',
  () => {
    if (reducedMotion) return;
    const offset = Math.min(64, startPane.scrollTop * 0.28);
    document.documentElement.style.setProperty('--parallax-y', `${(-offset).toFixed(1)}px`);
  },
  { passive: true },
);

/* 3. Sync Live Tile Data (2048, Notes, Focus, Snake) */
const scoreEl = document.getElementById('score-2048');
const lock2048 = document.getElementById('lock-2048');
const tileNoteTitle = document.getElementById('tile-note-title');
const tileNoteBody = document.getElementById('tile-note-body');
const lockNote = document.getElementById('lock-note');
const tileFocusMins = document.getElementById('tile-focus-mins');
const lockFocus = document.getElementById('lock-focus');
const acFocusVal = document.getElementById('ac-focus-val');
const tileSnakeBest = document.getElementById('tile-snake-best');

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function syncLiveTileData() {
  // 2048 best
  let best2048 = 0;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_2048);
    if (raw) best2048 = Number((JSON.parse(raw) as { best?: unknown }).best) || 0;
  } catch {
    best2048 = 0;
  }
  if (scoreEl) scoreEl.textContent = best2048.toLocaleString();
  if (lock2048) lock2048.textContent = `2048 ${best2048.toLocaleString()}`;

  // Notes pinned snippet
  try {
    const raw = localStorage.getItem(STORAGE_KEY_NOTES);
    if (raw) {
      const list = JSON.parse(raw) as Array<{ title?: string; body?: string; pinned?: boolean }>;
      if (Array.isArray(list) && list.length > 0) {
        const picked = list.find((n) => n.pinned) ?? list[0];
        const title = (picked.title || '').trim() || 'Quick Note';
        const body = (picked.body || '').trim() || 'Tap to write...';
        if (tileNoteTitle) tileNoteTitle.textContent = title;
        if (tileNoteBody) tileNoteBody.textContent = body;
        if (lockNote) lockNote.textContent = `📌 ${title}: ${body.replace(/\s+/g, ' ')}`;
      }
    }
  } catch {
    // ignore
  }

  // Focus today mins
  let focusMins = 0;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FOCUS);
    if (raw) {
      const parsed = JSON.parse(raw) as { date?: string; minutes?: number };
      if (parsed.date === todayKey()) focusMins = Number(parsed.minutes) || 0;
    }
  } catch {
    focusMins = 0;
  }
  if (tileFocusMins) tileFocusMins.textContent = `${focusMins}m`;
  if (lockFocus) lockFocus.textContent = `Focus ${focusMins}m`;
  if (acFocusVal) acFocusVal.textContent = `${focusMins}m`;

  // Snake best
  const snakeBest = Number(localStorage.getItem(STORAGE_KEY_SNAKE) || '0') || 0;
  if (tileSnakeBest) tileSnakeBest.textContent = String(snakeBest);
}
syncLiveTileData();

/* 4. Live clock & year progress */
const statusClock = document.getElementById('status-clock');
const tileClock = document.getElementById('tile-clock');
const tileDate = document.getElementById('tile-date');
const lockTime = document.getElementById('lock-time');
const lockDate = document.getElementById('lock-date');
const yearProgressEl = document.getElementById('year-progress');
const yearLabelEl = document.getElementById('year-label');

function updateClock() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const timeStr = `${hh}:${mm}`;
  const shortDate = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const longDate = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  if (statusClock) statusClock.textContent = timeStr;
  if (tileClock) tileClock.textContent = timeStr;
  if (tileDate) tileDate.textContent = shortDate;
  if (lockTime) lockTime.textContent = timeStr;
  if (lockDate) lockDate.textContent = longDate;

  const start = new Date(now.getFullYear(), 0, 1).getTime();
  const end = new Date(now.getFullYear() + 1, 0, 1).getTime();
  const pct = Math.floor(((now.getTime() - start) / (end - start)) * 100);
  if (yearProgressEl) yearProgressEl.textContent = `${pct}%`;
  if (yearLabelEl) yearLabelEl.textContent = String(now.getFullYear());
}
updateClock();
window.setInterval(updateClock, 15000);

/* 5. WP 8.1 Swipe-Up Lock Screen */
const lockScreen = document.getElementById('wp-lockscreen');
const lockUnlockBtn = document.getElementById('lock-unlock-btn');

function showLockScreen() {
  if (!lockScreen) return;
  lockScreen.classList.remove('is-unlocking', 'is-dragging');
  lockScreen.style.setProperty('--lock-y', '0px');
  lockScreen.hidden = false;
  syncLiveTileData();
}

function unlockScreen() {
  if (!lockScreen || lockScreen.hidden) return;
  playTap(580);
  sessionStorage.setItem(SESSION_KEY_UNLOCKED, '1');
  if (reducedMotion) {
    lockScreen.hidden = true;
    return;
  }
  lockScreen.classList.remove('is-dragging');
  lockScreen.classList.add('is-unlocking');
  window.setTimeout(() => {
    lockScreen.hidden = true;
    lockScreen.classList.remove('is-unlocking');
    lockScreen.style.setProperty('--lock-y', '0px');
  }, 340);
}

if (lockScreenEnabled && sessionStorage.getItem(SESSION_KEY_UNLOCKED) !== '1') {
  showLockScreen();
}

lockUnlockBtn?.addEventListener('click', unlockScreen);

let lockStartY = 0;
let lockDy = 0;
let lockDragging = false;

lockScreen?.addEventListener(
  'touchstart',
  (e) => {
    if (e.touches.length !== 1) return;
    lockStartY = e.touches[0].clientY;
    lockDy = 0;
    lockDragging = true;
    lockScreen.classList.add('is-dragging');
  },
  { passive: true },
);

lockScreen?.addEventListener(
  'touchmove',
  (e) => {
    if (!lockDragging || e.touches.length !== 1) return;
    lockDy = Math.min(0, e.touches[0].clientY - lockStartY);
    lockScreen.style.setProperty('--lock-y', `${lockDy.toFixed(1)}px`);
  },
  { passive: true },
);

const finishLockSwipe = () => {
  if (!lockDragging || !lockScreen) return;
  lockDragging = false;
  lockScreen.classList.remove('is-dragging');
  if (lockDy < -90) {
    unlockScreen();
  } else {
    lockScreen.style.setProperty('--lock-y', '0px');
  }
};

lockScreen?.addEventListener('touchend', finishLockSwipe, { passive: true });
lockScreen?.addEventListener('touchcancel', finishLockSwipe, { passive: true });

/* 6. Pull-Down Action Center */
const statusHeader = document.getElementById('wp-status');
const actionCenter = document.getElementById('wp-action-center');
const acSoundBtn = document.getElementById('ac-sound');
const acHapticsBtn = document.getElementById('ac-haptics');
const acLockToggle = document.getElementById('ac-lock-toggle');

function syncActionCenterUI() {
  acSoundBtn?.setAttribute('aria-pressed', String(soundEnabled));
  acHapticsBtn?.setAttribute('aria-pressed', String(hapticsEnabled));
  if (acLockToggle) {
    acLockToggle.setAttribute('aria-pressed', String(lockScreenEnabled));
    acLockToggle.textContent = `Lock screen: ${lockScreenEnabled ? 'ON' : 'OFF'}`;
  }
}
syncActionCenterUI();

function setActionCenter(open: boolean) {
  if (!actionCenter) return;
  actionCenter.hidden = !open;
  if (open) {
    syncLiveTileData();
    playTap(380);
  }
}

statusHeader?.addEventListener('click', () => setActionCenter(true));
statusHeader?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    setActionCenter(true);
  }
});

// Pull down from top status bar
let topPullY = 0;
statusHeader?.addEventListener(
  'touchstart',
  (e) => {
    if (e.touches.length === 1) topPullY = e.touches[0].clientY;
  },
  { passive: true },
);
statusHeader?.addEventListener(
  'touchend',
  (e) => {
    const dy = e.changedTouches[0].clientY - topPullY;
    if (dy > 24) setActionCenter(true);
  },
  { passive: true },
);

document.getElementById('ac-close')?.addEventListener('click', () => setActionCenter(false));
document.getElementById('ac-backdrop')?.addEventListener('click', () => setActionCenter(false));
document.getElementById('ac-accent')?.addEventListener('click', cycleAccent);
document.getElementById('ac-wallpaper')?.addEventListener('click', cycleWallpaper);

acSoundBtn?.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  localStorage.setItem(STORAGE_KEY_SOUND, soundEnabled ? 'on' : 'off');
  syncActionCenterUI();
  playTap(480);
});

acHapticsBtn?.addEventListener('click', () => {
  hapticsEnabled = !hapticsEnabled;
  localStorage.setItem(STORAGE_KEY_HAPTICS, hapticsEnabled ? 'on' : 'off');
  syncActionCenterUI();
  playTap(440);
});

acLockToggle?.addEventListener('click', () => {
  lockScreenEnabled = !lockScreenEnabled;
  localStorage.setItem(STORAGE_KEY_LOCKSCREEN, lockScreenEnabled ? 'on' : 'off');
  syncActionCenterUI();
  playTap(440);
});

document.getElementById('ac-lock-now')?.addEventListener('click', () => {
  setActionCenter(false);
  sessionStorage.removeItem(SESSION_KEY_UNLOCKED);
  showLockScreen();
});

document.getElementById('ac-edit-tiles')?.addEventListener('click', () => {
  setActionCenter(false);
  setPane(0);
  setEditMode(true);
});

/* 7. Pin / Size / Order persistence */
const getTiles = () =>
  Array.from(document.querySelectorAll<HTMLElement>('#tile-grid > [data-app-id]'));
const pinBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-pin-toggle]'));
const defaultOrder = getTiles().map((el) => el.dataset.appId || '');

function loadPinnedSet(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PINNED);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr) && arr.length > 0) return new Set(arr.map(String));
    }
  } catch {
    // Fallback
  }
  return new Set(
    getTiles()
      .filter((el) => el.dataset.defaultPinned === 'true')
      .map((el) => el.dataset.appId || ''),
  );
}

function loadSizeMap(): Record<string, TileSize> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SIZES);
    if (raw) return JSON.parse(raw) as Record<string, TileSize>;
  } catch {
    // Fallback
  }
  return {};
}

function loadOrder(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ORDER);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) return arr.map(String);
    }
  } catch {
    // Fallback
  }
  return [...defaultOrder];
}

const pinnedSet = loadPinnedSet();
const sizeMap = loadSizeMap();

function applyTileSize(el: HTMLElement, size: TileSize) {
  el.classList.remove('tile-sm', 'tile-md', 'tile-wide');
  el.classList.add(`tile-${size}`);
  el.dataset.size = size;
}

function applySavedOrder(order: string[]) {
  if (!tileGrid) return;
  const byId = new Map(getTiles().map((el) => [el.dataset.appId || '', el]));
  const seen = new Set<string>();
  for (const id of order) {
    const el = byId.get(id);
    if (el) {
      tileGrid.appendChild(el);
      seen.add(id);
    }
  }
  for (const [id, el] of byId.entries()) {
    if (!seen.has(id)) tileGrid.appendChild(el);
  }
}

function saveOrder() {
  try {
    const order = getTiles().map((el) => el.dataset.appId || '');
    localStorage.setItem(STORAGE_KEY_ORDER, JSON.stringify(order));
  } catch {
    // Ignore
  }
}

function saveSizes() {
  try {
    localStorage.setItem(STORAGE_KEY_SIZES, JSON.stringify(sizeMap));
  } catch {
    // Ignore
  }
}

function syncPinnedUI() {
  getTiles().forEach((el) => {
    const id = el.dataset.appId || '';
    el.hidden = !pinnedSet.has(id);
    const savedSize = sizeMap[id];
    if (savedSize && TILE_SIZES.includes(savedSize)) {
      applyTileSize(el, savedSize);
    }
  });
  pinBtns.forEach((btn) => {
    const id = btn.dataset.pinToggle || '';
    btn.setAttribute('aria-pressed', String(pinnedSet.has(id)));
  });
  try {
    localStorage.setItem(STORAGE_KEY_PINNED, JSON.stringify(Array.from(pinnedSet)));
  } catch {
    // Ignore
  }
}

applySavedOrder(loadOrder());
syncPinnedUI();

function togglePin(id: string) {
  if (pinnedSet.has(id)) {
    if (pinnedSet.size <= 1) return;
    pinnedSet.delete(id);
  } else {
    pinnedSet.add(id);
  }
  syncPinnedUI();
  playTap(480);
}

pinBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.pinToggle;
    if (id) togglePin(id);
  });
});

/* 8. Long-Press Tile Edit Mode */
function setEditMode(active: boolean) {
  isEditing = active;
  viewport?.classList.toggle('is-editing', active);
  if (editBar) editBar.hidden = !active;
  if (active) playTap(620);
}

document.getElementById('edit-done')?.addEventListener('click', () => {
  setEditMode(false);
  playTap(420);
});

document.getElementById('edit-reset')?.addEventListener('click', () => {
  pinnedSet.clear();
  getTiles().forEach((el) => {
    const id = el.dataset.appId || '';
    if (el.dataset.defaultPinned === 'true') pinnedSet.add(id);
    const defSize = (el.dataset.defaultSize as TileSize) || 'md';
    applyTileSize(el, defSize);
    delete sizeMap[id];
  });
  applySavedOrder(defaultOrder);
  saveOrder();
  saveSizes();
  syncPinnedUI();
  playTap(340);
});

document.querySelectorAll<HTMLButtonElement>('[data-edit-unpin]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const id = btn.dataset.editUnpin;
    if (id) togglePin(id);
  });
});

document.querySelectorAll<HTMLButtonElement>('[data-edit-resize]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const id = btn.dataset.editResize;
    if (!id) return;
    const tile = tileGrid?.querySelector<HTMLElement>(`[data-app-id="${id}"]`);
    if (!tile) return;
    const cur = (tile.dataset.size as TileSize) || 'md';
    const next = TILE_SIZES[(TILE_SIZES.indexOf(cur) + 1) % TILE_SIZES.length];
    applyTileSize(tile, next);
    sizeMap[id] = next;
    saveSizes();
    playTap(540);
  });
});

let pressTimer: number | null = null;
let dragSource: HTMLElement | null = null;
let pressStartX = 0;
let pressStartY = 0;
let suppressNextClick = false;

tileGrid?.addEventListener('pointerdown', (e) => {
  const target = e.target as HTMLElement | null;
  if (target?.closest('.tile-ctrl')) return;
  const tile = target?.closest<HTMLElement>('.tile');
  if (!tile) return;

  pressStartX = e.clientX;
  pressStartY = e.clientY;

  if (isEditing) {
    dragSource = tile;
    tile.classList.add('is-drag-source');
    try {
      tile.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    return;
  }

  pressTimer = window.setTimeout(() => {
    suppressNextClick = true;
    setEditMode(true);
  }, 480);
});

tileGrid?.addEventListener('pointermove', (e) => {
  if (pressTimer !== null) {
    const dist = Math.hypot(e.clientX - pressStartX, e.clientY - pressStartY);
    if (dist > 10) {
      window.clearTimeout(pressTimer);
      pressTimer = null;
    }
  }

  if (!isEditing || !dragSource || !tileGrid) return;

  const prevVis = dragSource.style.pointerEvents;
  dragSource.style.pointerEvents = 'none';
  const hit = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
  dragSource.style.pointerEvents = prevVis;

  const overTile = hit?.closest<HTMLElement>('#tile-grid > .tile');
  if (overTile && overTile !== dragSource) {
    const tiles = getTiles();
    const srcIdx = tiles.indexOf(dragSource);
    const dstIdx = tiles.indexOf(overTile);
    if (srcIdx < dstIdx) {
      tileGrid.insertBefore(dragSource, overTile.nextSibling);
    } else {
      tileGrid.insertBefore(dragSource, overTile);
    }
    saveOrder();
    playTap(320);
  }
});

const endPointer = () => {
  if (pressTimer !== null) {
    window.clearTimeout(pressTimer);
    pressTimer = null;
  }
  if (dragSource) {
    dragSource.classList.remove('is-drag-source');
    dragSource = null;
  }
};

window.addEventListener('pointerup', endPointer);
window.addEventListener('pointercancel', endPointer);

tileGrid?.addEventListener(
  'click',
  (e) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('.tile-ctrl')) return;
    if (isEditing || suppressNextClick) {
      e.preventDefault();
      e.stopPropagation();
      suppressNextClick = false;
    }
  },
  true,
);

/* 9. Dual-Pane Start <-> All Apps swipe & button switching */
const pager = document.getElementById('wp-pager');
const pageIndicator = document.getElementById('page-indicator');
let currentPane: 0 | 1 = 0;

function setPane(next: 0 | 1) {
  if (isEditing && next === 1) setEditMode(false);
  currentPane = next;
  if (pager) {
    pager.dataset.pane = String(next);
    pager.style.setProperty('--pager-x', next === 0 ? '0%' : '-50%');
  }
  if (!reducedMotion) {
    document.documentElement.style.setProperty('--parallax-x', next === 0 ? '0px' : '-28px');
  }
  if (pageIndicator) {
    pageIndicator.textContent = next === 0 ? 'START' : 'APPS';
  }
}

document.getElementById('to-all-apps')?.addEventListener('click', () => {
  setPane(1);
  playTap(360);
});

document.getElementById('to-start')?.addEventListener('click', () => {
  setPane(0);
  playTap(360);
});

document.querySelectorAll<HTMLElement>('[data-jump-start]').forEach((el) => {
  el.addEventListener('click', () => {
    setPane(0);
    playTap(380);
  });
});

window.addEventListener('keydown', (e) => {
  if (lockScreen && !lockScreen.hidden) {
    if (e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      unlockScreen();
    }
    return;
  }
  if (e.key === 'Escape') {
    if (actionCenter && !actionCenter.hidden) {
      setActionCenter(false);
      return;
    }
    if (isEditing) {
      setEditMode(false);
      return;
    }
  }
  if (document.activeElement?.tagName === 'INPUT') return;
  if (e.key === 'ArrowRight' && currentPane === 0) setPane(1);
  if (e.key === 'ArrowLeft' && currentPane === 1) setPane(0);
});

let swipeStartX = 0;
let swipeStartY = 0;
let swipeAxis: 'x' | 'y' | null = null;
let swipeActive = false;
let swipeDx = 0;

pager?.addEventListener(
  'touchstart',
  (e) => {
    if (isEditing || e.touches.length !== 1) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('input')) return;
    swipeStartX = e.touches[0].clientX;
    swipeStartY = e.touches[0].clientY;
    swipeAxis = null;
    swipeActive = true;
    swipeDx = 0;
  },
  { passive: true },
);

pager?.addEventListener(
  'touchmove',
  (e) => {
    if (isEditing || !swipeActive || e.touches.length !== 1 || !pager) return;
    const dx = e.touches[0].clientX - swipeStartX;
    const dy = e.touches[0].clientY - swipeStartY;

    if (!swipeAxis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      swipeAxis = Math.abs(dx) > Math.abs(dy) * 1.15 ? 'x' : 'y';
      if (swipeAxis === 'x') pager.classList.add('is-dragging');
    }

    if (swipeAxis !== 'x') return;
    swipeDx = dx;
    const base = currentPane === 0 ? 0 : -50;
    const shellW = pager.clientWidth / 2 || window.innerWidth;
    let deltaPct = (dx / shellW) * 50;
    if ((currentPane === 0 && deltaPct > 0) || (currentPane === 1 && deltaPct < 0)) {
      deltaPct *= 0.25;
    }
    pager.style.setProperty('--pager-x', `${(base + deltaPct).toFixed(2)}%`);
  },
  { passive: true },
);

const finishSwipe = () => {
  if (!swipeActive || !pager) return;
  swipeActive = false;
  pager.classList.remove('is-dragging');
  if (swipeAxis === 'x') {
    const threshold = Math.min(84, window.innerWidth * 0.2);
    if (currentPane === 0 && swipeDx < -threshold) {
      setPane(1);
    } else if (currentPane === 1 && swipeDx > threshold) {
      setPane(0);
    } else {
      setPane(currentPane);
    }
  }
  swipeAxis = null;
};

pager?.addEventListener('touchend', finishSwipe, { passive: true });
pager?.addEventListener('touchcancel', finishSwipe, { passive: true });

/* 10. All Apps instant search */
const searchInput = document.getElementById('apps-search') as HTMLInputElement | null;
const appGroups = Array.from(document.querySelectorAll<HTMLElement>('.app-group'));

searchInput?.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  appGroups.forEach((group) => {
    const rows = Array.from(group.querySelectorAll<HTMLElement>('.app-row'));
    let visibleCount = 0;
    rows.forEach((row) => {
      const match = !q || (row.dataset.search || '').includes(q);
      row.hidden = !match;
      if (match) visibleCount++;
    });
    group.hidden = visibleCount === 0;
  });
});

/* 11. WP 3D tilt press effect + Live Tile flips */
if (!reducedMotion) {
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((tile) => {
    tile.addEventListener('pointerdown', (e) => {
      if (isEditing) return;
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

  const liveTiles = Array.from(document.querySelectorAll<HTMLElement>('[data-live-tile]'));
  liveTiles.forEach((tile, i) => {
    window.setTimeout(() => {
      window.setInterval(() => {
        if (currentPane === 0 && !isEditing) tile.classList.toggle('is-flipped');
      }, 5500 + i * 1400);
    }, 2000 + i * 1100);
  });
}

/* 12. Turnstile exit transition for internal links + bfcache restore */
window.addEventListener('pageshow', () => {
  viewport?.classList.remove('is-leaving');
  syncLiveTileData();
});

document.querySelectorAll<HTMLAnchorElement>('a[data-internal]').forEach((link) => {
  link.addEventListener('click', (e) => {
    if (isEditing || e.metaKey || e.ctrlKey || e.shiftKey) return;
    playTap(400);
    if (reducedMotion) return;
    e.preventDefault();
    const href = link.getAttribute('href');
    if (!href) return;
    viewport?.classList.add('is-leaving');
    window.setTimeout(() => {
      window.location.href = href;
    }, 240);
  });
});

/* 13. Offline PWA Service Worker registration */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Ignore
    });
  });
}
