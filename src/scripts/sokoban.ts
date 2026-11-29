interface Box {
  id: number;
  row: number;
  col: number;
}

interface HistoryEntry {
  player: { row: number; col: number };
  boxes: Array<{ id: number; row: number; col: number }>;
  steps: number;
}

type Direction = 'up' | 'down' | 'left' | 'right';

const STORAGE_KEY = 'space_sokoban_v1';

// 12 classic & reverse-verified Sokoban levels (progressively challenging, 100% solvable)
const LEVELS: string[][] = [
  // 01
  [
    '######',
    '#   ##',
    '# .  #',
    '# $* #',
    '## @ #',
    '######',
  ],
  // 02
  [
    '  ###  ',
    '  #.#  ',
    '  # ###',
    '###$ $.#',
    '#. $@###',
    '####$# ',
    '   #.# ',
    '   ### ',
  ],
  // 03
  [
    ' ######',
    ' #    #',
    '## ## #',
    '#@$.. #',
    '# $$# #',
    '#  .# #',
    '##### #',
    '    ###',
  ],
  // 04
  [
    '#######',
    '#  .@ #',
    '# #  $#',
    '#    .#',
    '# $ # #',
    '# $.  #',
    '#######',
  ],
  // 05
  [
    '########',
    '#  . . #',
    '# $$ $ #',
    '# .@$. #',
    '#      #',
    '########',
  ],
  // 06
  [
    '#######',
    '## $ .#',
    '#   * #',
    '#@ #  #',
    '#     #',
    '#. $ ##',
    '#######',
  ],
  // 07
  [
    '  ##### ',
    '###   # ',
    '#  $# ##',
    '# # .  #',
    '# @$.$ #',
    '### .# #',
    '  #    #',
    '  ######',
  ],
  // 08
  [
    '########',
    '#@$   .#',
    '#$ # # #',
    '#.    *#',
    '#   #  #',
    '#     *#',
    '########',
  ],
  // 09
  [
    '########',
    '#  . $@#',
    '# # $#$#',
    '#     .#',
    '#*     #',
    '# #  # #',
    '#   .  #',
    '########',
  ],
  // 10
  [
    '########',
    '#  ..$ #',
    '#  $   #',
    '# #  # #',
    '# # $# #',
    '#    @ #',
    '# $..  #',
    '########',
  ],
  // 11
  [
    '#########',
    '#      *#',
    '#  # #  #',
    '#.@    ##',
    '# $    *#',
    '#  # #  #',
    '# $    .#',
    '#########',
  ],
  // 12
  [
    '#####  ',
    '#@  #  ',
    '# $$# ###',
    '# $ # #.#',
    '### ###.#',
    ' ##    .#',
    ' #   #  #',
    ' #   ####',
    ' #####  ',
  ],
];

const board3d = document.getElementById('board-3d');
const gridLayer = document.getElementById('grid-layer');
const entityLayer = document.getElementById('entity-layer');
const ambientEl = document.getElementById('ambient');
const levelEl = document.getElementById('level-val');
const stepsEl = document.getElementById('steps-val');
const prevBtn = document.getElementById('prev-btn') as HTMLButtonElement | null;
const nextBtn = document.getElementById('next-btn') as HTMLButtonElement | null;
const undoBtn = document.getElementById('undo-btn') as HTMLButtonElement | null;
const resetBtn = document.getElementById('reset-btn');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlaySub = document.getElementById('overlay-sub');
const overlayPrimary = document.getElementById('overlay-primary') as HTMLButtonElement | null;
const overlaySecondary = document.getElementById('overlay-secondary');

/* ---------- Mobile-Ready Web Audio Synthesizer ---------- */
let audioCtx: AudioContext | null = null;
let masterNode: AudioNode | null = null;
let audioUnlocked = false;

function initAudio(): AudioContext | null {
  try {
    if (!audioCtx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      audioCtx = new Ctor();
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 4;
      comp.connect(audioCtx.destination);
      masterNode = comp;
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function unlockAudio() {
  const ac = initAudio();
  if (!ac) return;
  if (ac.state === 'suspended') void ac.resume().catch(() => {});
  if (!audioUnlocked) {
    try {
      const silent = ac.createBuffer(1, 1, 22050);
      const src = ac.createBufferSource();
      src.buffer = silent;
      src.connect(ac.destination);
      src.start(0);
      audioUnlocked = true;
    } catch {
      // Ignore
    }
  }
}

function withAudio(fn: (ac: AudioContext, dest: AudioNode) => void) {
  const ac = initAudio();
  if (!ac || !masterNode) return;
  if (ac.state === 'running') {
    fn(ac, masterNode);
  } else if (ac.state === 'suspended') {
    void ac.resume().then(() => {
      if (ac.state === 'running' && masterNode) fn(ac, masterNode);
    }).catch(() => {});
  }
}

function playPush(locked: boolean) {
  withAudio((ac, dest) => {
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = locked ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(locked ? 440 : 180, now);
    osc.frequency.exponentialRampToValueAtTime(locked ? 660 : 110, now + (locked ? 0.11 : 0.05));
    g.gain.setValueAtTime(locked ? 0.16 : 0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (locked ? 0.14 : 0.06));
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.16);
  });
}

function playClear() {
  withAudio((ac, dest) => {
    const now = ac.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const delay = idx * 0.06;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);
      g.gain.setValueAtTime(0.14, now + delay);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.35);
      osc.connect(g);
      g.connect(dest);
      osc.start(now + delay);
      osc.stop(now + delay + 0.38);
    });
  });
}

/* ---------- Game State ---------- */
let currentLevel = 0;
let rows = 0;
let cols = 0;
let walls = new Set<string>();
let goals = new Set<string>();
let interior = new Set<string>();
let player = { row: 0, col: 0 };
let boxes: Box[] = [];
let steps = 0;
let history: HistoryEntry[] = [];
let cleared = false;

let playerEl: HTMLElement | null = null;
const boxEls = new Map<number, HTMLElement>();

function key(r: number, c: number): string {
  return `${r},${c}`;
}

function loadSavedLevel() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    const idx = Number(parsed.level);
    if (!Number.isNaN(idx) && idx >= 0 && idx < LEVELS.length) {
      currentLevel = idx;
    }
  } catch {
    // Ignore
  }
}

function saveLevel() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ level: currentLevel }));
  } catch {
    // Ignore
  }
}

function loadLevel(idx: number) {
  currentLevel = ((idx % LEVELS.length) + LEVELS.length) % LEVELS.length;
  saveLevel();

  const raw = LEVELS[currentLevel];
  rows = raw.length;
  cols = Math.max(...raw.map((r) => r.length));

  walls = new Set();
  goals = new Set();
  interior = new Set();
  boxes = [];
  history = [];
  steps = 0;
  cleared = false;

  let boxId = 1;
  for (let r = 0; r < rows; r++) {
    const line = raw[r];
    for (let c = 0; c < cols; c++) {
      const ch = line[c] ?? ' ';
      const k = key(r, c);
      if (ch === '#') {
        walls.add(k);
      } else if (ch === '.') {
        goals.add(k);
      } else if (ch === '$') {
        boxes.push({ id: boxId++, row: r, col: c });
      } else if (ch === '*') {
        goals.add(k);
        boxes.push({ id: boxId++, row: r, col: c });
      } else if (ch === '@') {
        player = { row: r, col: c };
      } else if (ch === '+') {
        goals.add(k);
        player = { row: r, col: c };
      }
    }
  }

  // Flood-fill interior floor from player
  const queue: Array<[number, number]> = [[player.row, player.col]];
  interior.add(key(player.row, player.col));
  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const nr = r + dr;
      const nc = c + dc;
      const nk = key(nr, nc);
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !walls.has(nk) && !interior.has(nk)) {
        interior.add(nk);
        queue.push([nr, nc]);
      }
    }
  }

  buildBoardDOM();
  renderEntities();
}

function buildBoardDOM() {
  if (!board3d || !gridLayer || !entityLayer) return;

  board3d.style.setProperty('--cols', String(cols));
  board3d.style.setProperty('--rows', String(rows));

  gridLayer.innerHTML = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = document.createElement('div');
      const k = key(r, c);
      cell.className = 'cell';
      if (walls.has(k)) cell.classList.add('cell-wall');
      else if (interior.has(k)) cell.classList.add('cell-floor');
      if (goals.has(k)) cell.classList.add('cell-goal');
      gridLayer.appendChild(cell);
    }
  }

  entityLayer.innerHTML = '';
  boxEls.clear();

  for (const b of boxes) {
    const el = document.createElement('div');
    el.className = 'entity box';
    const inner = document.createElement('div');
    inner.className = 'box-inner';
    el.appendChild(inner);
    entityLayer.appendChild(el);
    boxEls.set(b.id, el);
  }

  playerEl = document.createElement('div');
  playerEl.className = 'entity player';
  const pInner = document.createElement('div');
  pInner.className = 'player-inner';
  playerEl.appendChild(pInner);
  entityLayer.appendChild(playerEl);
}

function renderEntities() {
  if (playerEl) {
    playerEl.style.setProperty('--row', String(player.row));
    playerEl.style.setProperty('--col', String(player.col));
  }

  let onGoalCount = 0;
  for (const b of boxes) {
    const el = boxEls.get(b.id);
    const onGoal = goals.has(key(b.row, b.col));
    if (onGoal) onGoalCount++;
    if (el) {
      el.style.setProperty('--row', String(b.row));
      el.style.setProperty('--col', String(b.col));
      el.classList.toggle('on-goal', onGoal);
    }
  }

  if (levelEl) {
    levelEl.textContent = `${String(currentLevel + 1).padStart(2, '0')} / ${String(LEVELS.length).padStart(2, '0')}`;
  }
  if (stepsEl) stepsEl.textContent = String(steps);
  if (undoBtn) undoBtn.disabled = history.length === 0 || cleared;

  if (ambientEl) {
    const ratio = boxes.length ? onGoalCount / boxes.length : 0;
    const r = Math.round(46 - ratio * 12);
    const g = Math.round(62 + ratio * 66);
    const b = Math.round(84 + ratio * 12);
    ambientEl.style.setProperty('--ambient-color', `rgba(${r}, ${g}, ${b}, ${(0.14 + ratio * 0.06).toFixed(2)})`);
  }

  if (overlay && overlayTitle && overlaySub && overlayPrimary) {
    if (cleared) {
      overlay.hidden = false;
      const isLast = currentLevel === LEVELS.length - 1;
      overlayTitle.textContent = isLast ? 'ALL CLEAR' : 'CLEAR';
      overlaySub.textContent = `${steps} STEPS`;
      overlayPrimary.textContent = isLast ? '从头开始' : '下一关';
    } else {
      overlay.hidden = true;
    }
  }
}

function tiltBoard(dir: Direction) {
  if (!board3d) return;
  const rx = dir === 'up' ? 2.4 : dir === 'down' ? -2.4 : 0;
  const ry = dir === 'left' ? -2.4 : dir === 'right' ? 2.4 : 0;
  board3d.style.setProperty('--tilt-x', `${rx}deg`);
  board3d.style.setProperty('--tilt-y', `${ry}deg`);
  window.setTimeout(() => {
    board3d.style.setProperty('--tilt-x', '0deg');
    board3d.style.setProperty('--tilt-y', '0deg');
  }, 130);
}

function stepMove(dir: Direction) {
  if (cleared) return;
  const dr = dir === 'up' ? -1 : dir === 'down' ? 1 : 0;
  const dc = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
  const nr = player.row + dr;
  const nc = player.col + dc;
  const nk = key(nr, nc);

  if (walls.has(nk)) return;

  const hitBox = boxes.find((b) => b.row === nr && b.col === nc);
  if (hitBox) {
    const br = nr + dr;
    const bc = nc + dc;
    const bk = key(br, bc);
    if (walls.has(bk) || boxes.some((b) => b.row === br && b.col === bc)) {
      return;
    }

    history.push({
      player: { ...player },
      boxes: boxes.map((b) => ({ ...b })),
      steps,
    });

    hitBox.row = br;
    hitBox.col = bc;
    player.row = nr;
    player.col = nc;
    steps += 1;

    const locked = goals.has(bk);
    tiltBoard(dir);
    playPush(locked);
    if (locked && 'vibrate' in navigator) navigator.vibrate(10);
  } else {
    history.push({
      player: { ...player },
      boxes: boxes.map((b) => ({ ...b })),
      steps,
    });
    player.row = nr;
    player.col = nc;
    steps += 1;
  }

  cleared = boxes.every((b) => goals.has(key(b.row, b.col)));
  if (cleared) {
    playClear();
    if ('vibrate' in navigator) navigator.vibrate([12, 40, 16]);
  }

  renderEntities();
}

function undo() {
  if (cleared || history.length === 0) return;
  const prev = history.pop()!;
  player = prev.player;
  boxes = prev.boxes;
  steps = prev.steps;
  renderEntities();
}

// Controls: Touch swipe
window.addEventListener('touchstart', unlockAudio, { passive: true });
window.addEventListener('pointerdown', unlockAudio, { passive: true });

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
      stepMove(dx > 0 ? 'right' : 'left');
    } else {
      stepMove(dy > 0 ? 'down' : 'up');
    }
  },
  { passive: true },
);

// Controls: Keyboard
window.addEventListener('keydown', (e) => {
  unlockAudio();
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
    stepMove(dir);
    return;
  }
  if (e.key.toLowerCase() === 'z') undo();
  if (e.key.toLowerCase() === 'r') loadLevel(currentLevel);
  if (e.key === '[') loadLevel(currentLevel - 1);
  if (e.key === ']') loadLevel(currentLevel + 1);
});

prevBtn?.addEventListener('click', () => loadLevel(currentLevel - 1));
nextBtn?.addEventListener('click', () => loadLevel(currentLevel + 1));
undoBtn?.addEventListener('click', undo);
resetBtn?.addEventListener('click', () => loadLevel(currentLevel));

overlayPrimary?.addEventListener('click', () => {
  loadLevel(currentLevel === LEVELS.length - 1 ? 0 : currentLevel + 1);
});
overlaySecondary?.addEventListener('click', () => loadLevel(currentLevel));

loadSavedLevel();
loadLevel(currentLevel);
