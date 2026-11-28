interface Tile {
  id: number;
  val: number;
  row: number;
  col: number;
  isNew?: boolean;
  isMerged?: boolean;
}

interface Snapshot {
  tiles: Array<{ val: number; row: number; col: number }>;
  score: number;
}

type Direction = 'up' | 'down' | 'left' | 'right';

const STORAGE_KEY = 'space_2048_state_v1';
const SIZE = 4;

const AMBIENT_MAP: Record<number, string> = {
  2: '40, 52, 74',
  4: '40, 52, 74',
  8: '34, 64, 92',
  16: '32, 74, 102',
  32: '34, 82, 76',
  64: '38, 96, 80',
  128: '66, 62, 118',
  256: '86, 64, 134',
  512: '116, 62, 104',
  1024: '132, 68, 60',
  2048: '166, 112, 40',
};

const board3d = document.getElementById('board-3d');
const tileLayer = document.getElementById('tile-layer');
const ambientEl = document.getElementById('ambient');
const scoreEl = document.getElementById('score-val');
const bestEl = document.getElementById('best-val');
const undoBtn = document.getElementById('undo-btn') as HTMLButtonElement | null;
const resetBtn = document.getElementById('reset-btn');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayPrimary = document.getElementById('overlay-primary');
const overlaySecondary = document.getElementById('overlay-secondary');

let nextId = 1;
let tiles: Tile[] = [];
let score = 0;
let best = 0;
let won = false;
let keepPlaying = false;
let over = false;
let prevSnapshot: Snapshot | null = null;
const domMap = new Map<number, HTMLElement>();

function cloneSnapshot(): Snapshot {
  return {
    tiles: tiles.map((t) => ({ val: t.val, row: t.row, col: t.col })),
    score,
  };
}

function saveState() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        tiles: tiles.map((t) => ({ val: t.val, row: t.row, col: t.col })),
        score,
        best,
        won,
        keepPlaying,
        prevSnapshot,
      }),
    );
  } catch {
    // Ignore storage quota errors
  }
}

function loadState(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.tiles) || parsed.tiles.length === 0) return false;
    tiles = parsed.tiles.map((t: { val: number; row: number; col: number }) => ({
      id: nextId++,
      val: t.val,
      row: t.row,
      col: t.col,
    }));
    score = Number(parsed.score) || 0;
    best = Number(parsed.best) || 0;
    won = Boolean(parsed.won);
    keepPlaying = Boolean(parsed.keepPlaying);
    prevSnapshot = parsed.prevSnapshot ?? null;
    over = !canMove();
    return true;
  } catch {
    return false;
  }
}

function spawnTile(): boolean {
  const occupied = new Set(tiles.map((t) => `${t.row},${t.col}`));
  const empty: Array<{ row: number; col: number }> = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (!occupied.has(`${r},${c}`)) empty.push({ row: r, col: c });
    }
  }
  if (!empty.length) return false;
  const pick = empty[Math.floor(Math.random() * empty.length)];
  tiles.push({
    id: nextId++,
    val: Math.random() < 0.9 ? 2 : 4,
    row: pick.row,
    col: pick.col,
    isNew: true,
  });
  return true;
}

function canMove(): boolean {
  if (tiles.length < SIZE * SIZE) return true;
  const grid = Array.from({ length: SIZE }, () => Array<number>(SIZE).fill(0));
  for (const t of tiles) grid[t.row][t.col] = t.val;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const v = grid[r][c];
      if (r + 1 < SIZE && grid[r + 1][c] === v) return true;
      if (c + 1 < SIZE && grid[r][c + 1] === v) return true;
    }
  }
  return false;
}

function updateAmbient() {
  if (!ambientEl) return;
  const maxVal = tiles.reduce((m, t) => Math.max(m, t.val), 2);
  const rgb = AMBIENT_MAP[Math.min(2048, maxVal)] ?? '166, 112, 40';
  ambientEl.style.setProperty('--ambient-color', `rgba(${rgb}, 0.15)`);
}

function render() {
  if (!tileLayer) return;

  const activeIds = new Set(tiles.map((t) => t.id));
  for (const [id, el] of domMap.entries()) {
    if (!activeIds.has(id)) {
      el.remove();
      domMap.delete(id);
    }
  }

  for (const t of tiles) {
    let el = domMap.get(t.id);
    if (!el) {
      el = document.createElement('div');
      el.className = 'tile';
      const inner = document.createElement('div');
      inner.className = 'tile-inner';
      el.appendChild(inner);
      tileLayer.appendChild(el);
      domMap.set(t.id, el);
    }

    el.style.setProperty('--row', String(t.row));
    el.style.setProperty('--col', String(t.col));
    el.dataset.val = String(t.val);
    el.dataset.digits = String(String(t.val).length);
    el.dataset.super = String(t.val > 2048);
    el.classList.toggle('is-new', Boolean(t.isNew));
    el.classList.toggle('is-merged', Boolean(t.isMerged));
    const inner = el.firstElementChild as HTMLElement;
    if (inner.textContent !== String(t.val)) {
      inner.textContent = String(t.val);
    }
  }

  if (scoreEl) scoreEl.textContent = String(score);
  if (bestEl) bestEl.textContent = String(best);
  if (undoBtn) undoBtn.disabled = !prevSnapshot;

  if (overlay && overlayTitle && overlayPrimary && overlaySecondary) {
    if (won && !keepPlaying) {
      overlay.hidden = false;
      overlayTitle.textContent = '2048';
      overlayPrimary.textContent = '继续';
      overlaySecondary.textContent = '重开';
    } else if (over) {
      overlay.hidden = false;
      overlayTitle.textContent = '终局';
      overlayPrimary.textContent = prevSnapshot ? '撤销' : '重开';
      overlaySecondary.textContent = '重开';
    } else {
      overlay.hidden = true;
    }
  }

  updateAmbient();
}

function tiltBoard(dir: Direction) {
  if (!board3d) return;
  const rx = dir === 'up' ? 2.6 : dir === 'down' ? -2.6 : 0;
  const ry = dir === 'left' ? -2.6 : dir === 'right' ? 2.6 : 0;
  board3d.style.setProperty('--tilt-x', `${rx}deg`);
  board3d.style.setProperty('--tilt-y', `${ry}deg`);
  window.setTimeout(() => {
    board3d.style.setProperty('--tilt-x', '0deg');
    board3d.style.setProperty('--tilt-y', '0deg');
  }, 140);
}

function move(dir: Direction) {
  if ((won && !keepPlaying) || over) return;

  const snap = cloneSnapshot();
  const grid: Array<Array<Tile | null>> = Array.from({ length: SIZE }, () =>
    Array<Tile | null>(SIZE).fill(null),
  );
  for (const t of tiles) {
    t.isNew = false;
    t.isMerged = false;
    grid[t.row][t.col] = t;
  }

  const nextTiles: Tile[] = [];
  let moved = false;
  let gained = 0;

  for (let line = 0; line < SIZE; line++) {
    const seq: Tile[] = [];
    for (let step = 0; step < SIZE; step++) {
      const r =
        dir === 'up' ? step : dir === 'down' ? SIZE - 1 - step : line;
      const c =
        dir === 'left' ? step : dir === 'right' ? SIZE - 1 - step : line;
      const item = grid[r][c];
      if (item) seq.push(item);
    }

    let writeIdx = 0;
    for (let i = 0; i < seq.length; i++) {
      const cur = seq[i];
      const nxt = seq[i + 1];

      const destR =
        dir === 'up' ? writeIdx : dir === 'down' ? SIZE - 1 - writeIdx : line;
      const destC =
        dir === 'left' ? writeIdx : dir === 'right' ? SIZE - 1 - writeIdx : line;

      if (nxt && cur.val === nxt.val) {
        const mergedVal = cur.val * 2;
        if (cur.row !== destR || cur.col !== destC || nxt.row !== destR || nxt.col !== destC) {
          moved = true;
        }
        cur.val = mergedVal;
        cur.row = destR;
        cur.col = destC;
        cur.isMerged = true;
        nextTiles.push(cur);
        gained += mergedVal;
        if (mergedVal === 2048) won = true;
        i++;
      } else {
        if (cur.row !== destR || cur.col !== destC) moved = true;
        cur.row = destR;
        cur.col = destC;
        nextTiles.push(cur);
      }
      writeIdx++;
    }
  }

  if (!moved) return;

  prevSnapshot = snap;
  tiles = nextTiles;
  score += gained;
  if (score > best) best = score;

  spawnTile();
  over = !canMove();
  tiltBoard(dir);
  if (gained > 0 && 'vibrate' in navigator) {
    navigator.vibrate(8);
  }
  saveState();
  render();
}

function undo() {
  if (!prevSnapshot) return;
  tiles = prevSnapshot.tiles.map((t) => ({
    id: nextId++,
    val: t.val,
    row: t.row,
    col: t.col,
  }));
  score = prevSnapshot.score;
  prevSnapshot = null;
  over = false;
  saveState();
  render();
}

function reset() {
  tiles = [];
  score = 0;
  won = false;
  keepPlaying = false;
  over = false;
  prevSnapshot = null;
  spawnTile();
  spawnTile();
  saveState();
  render();
}

// Controls: Touch swipe
let startX = 0;
let startY = 0;
let tracking = false;

window.addEventListener(
  'touchstart',
  (e) => {
    if (e.touches.length !== 1) return;
    if ((e.target as HTMLElement)?.closest('button, a')) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    tracking = true;
  },
  { passive: true },
);

window.addEventListener(
  'touchend',
  (e) => {
    if (!tracking) return;
    tracking = false;
    const t = e.changedTouches[0];
    const dx = t.clientX - startX;
    const dy = t.clientY - startY;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) >= Math.abs(dy)) {
      move(dx > 0 ? 'right' : 'left');
    } else {
      move(dy > 0 ? 'down' : 'up');
    }
  },
  { passive: true },
);

// Controls: Keyboard
window.addEventListener('keydown', (e) => {
  const map: Record<string, Direction> = {
    ArrowUp: 'up',
    ArrowDown: 'down',
    ArrowLeft: 'left',
    ArrowRight: 'right',
    w: 'up',
    s: 'down',
    a: 'left',
    d: 'right',
  };
  const dir = map[e.key] ?? map[e.key.toLowerCase()];
  if (dir) {
    e.preventDefault();
    move(dir);
    return;
  }
  if (e.key.toLowerCase() === 'z') undo();
  if (e.key.toLowerCase() === 'r') reset();
});

undoBtn?.addEventListener('click', undo);
resetBtn?.addEventListener('click', reset);

overlayPrimary?.addEventListener('click', () => {
  if (won && !keepPlaying) {
    keepPlaying = true;
    saveState();
    render();
  } else if (over && prevSnapshot) {
    undo();
  } else {
    reset();
  }
});

overlaySecondary?.addEventListener('click', reset);

if (!loadState()) {
  spawnTile();
  spawnTile();
  saveState();
}
render();
