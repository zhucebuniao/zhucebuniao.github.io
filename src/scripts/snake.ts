const ACCENTS = ['#0050EF', '#008A00', '#A20025', '#F0A30A', '#D80073', '#00ABA9'] as const;
const idx = Number(localStorage.getItem('wp_accent_idx') || '0') % ACCENTS.length;
const accent = ACCENTS[Number.isNaN(idx) || idx < 0 ? 0 : idx] ?? ACCENTS[0];
document.documentElement.style.setProperty('--accent', accent);
document.getElementById('meta-theme-color')?.setAttribute('content', accent);

const STORAGE_KEY = 'wp_snake_best_v1';
const GRID = 18;

const canvas = document.getElementById('snake-canvas') as HTMLCanvasElement | null;
const ctx = canvas?.getContext('2d');
const scoreEl = document.getElementById('snake-score');
const bestEl = document.getElementById('snake-best');
const overlay = document.getElementById('snake-overlay');
const ovTitle = document.getElementById('ov-title');
const startBtn = document.getElementById('snake-start');

interface Pt {
  x: number;
  y: number;
}

let snake: Pt[] = [];
let dir: Pt = { x: 1, y: 0 };
let nextDir: Pt = { x: 1, y: 0 };
let food: Pt = { x: 12, y: 9 };
let score = 0;
let best = Number(localStorage.getItem(STORAGE_KEY) || '0') || 0;
let alive = false;
let loopId = 0;

if (bestEl) bestEl.textContent = String(best);

function spawnFood() {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  const free: Pt[] = [];
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      if (!occupied.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  if (free.length > 0) {
    food = free[Math.floor(Math.random() * free.length)];
  }
}

function draw() {
  if (!canvas || !ctx) return;
  const size = canvas.width;
  const cell = size / GRID;

  ctx.fillStyle = '#08080c';
  ctx.fillRect(0, 0, size, size);

  // Subtle Metro grid
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1;
  for (let i = 1; i < GRID; i++) {
    const p = i * cell;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  // Food
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(food.x * cell + 3, food.y * cell + 3, cell - 6, cell - 6);

  // Snake
  snake.forEach((seg, i) => {
    ctx.fillStyle = i === 0 ? '#ffffff' : accent;
    ctx.globalAlpha = i === 0 ? 1 : Math.max(0.45, 1 - i * 0.025);
    ctx.fillRect(seg.x * cell + 1.5, seg.y * cell + 1.5, cell - 3, cell - 3);
  });
  ctx.globalAlpha = 1;
}

function step() {
  dir = nextDir;
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  if (
    head.x < 0 ||
    head.x >= GRID ||
    head.y < 0 ||
    head.y >= GRID ||
    snake.some((s) => s.x === head.x && s.y === head.y)
  ) {
    alive = false;
    window.clearInterval(loopId);
    if (ovTitle) ovTitle.textContent = `GAME OVER · ${score}`;
    if (startBtn) startBtn.textContent = 'retry';
    if (overlay) overlay.hidden = false;
    if ('vibrate' in navigator && localStorage.getItem('wp_haptics_v1') !== 'off') {
      navigator.vibrate(40);
    }
    return;
  }

  snake.unshift(head);
  if (head.x === food.x && head.y === food.y) {
    score += 10;
    if (scoreEl) scoreEl.textContent = String(score);
    if (score > best) {
      best = score;
      if (bestEl) bestEl.textContent = String(best);
      try {
        localStorage.setItem(STORAGE_KEY, String(best));
      } catch {
        // ignore
      }
    }
    if ('vibrate' in navigator && localStorage.getItem('wp_haptics_v1') !== 'off') {
      navigator.vibrate(8);
    }
    spawnFood();
  } else {
    snake.pop();
  }

  draw();
}

function startGame() {
  snake = [
    { x: 6, y: 9 },
    { x: 5, y: 9 },
    { x: 4, y: 9 },
  ];
  dir = { x: 1, y: 0 };
  nextDir = { x: 1, y: 0 };
  score = 0;
  if (scoreEl) scoreEl.textContent = '0';
  spawnFood();
  alive = true;
  if (overlay) overlay.hidden = true;
  draw();
  if (loopId) window.clearInterval(loopId);
  loopId = window.setInterval(step, 125);
}

function setDirection(name: string) {
  if (!alive) return;
  if (name === 'up' && dir.y !== 1) nextDir = { x: 0, y: -1 };
  else if (name === 'down' && dir.y !== -1) nextDir = { x: 0, y: 1 };
  else if (name === 'left' && dir.x !== 1) nextDir = { x: -1, y: 0 };
  else if (name === 'right' && dir.x !== -1) nextDir = { x: 1, y: 0 };
}

startBtn?.addEventListener('click', startGame);

document.querySelectorAll<HTMLButtonElement>('[data-dir]').forEach((btn) => {
  btn.addEventListener('pointerdown', () => {
    const d = btn.dataset.dir;
    if (d) setDirection(d);
  });
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' || e.key === 'w') setDirection('up');
  else if (e.key === 'ArrowDown' || e.key === 's') setDirection('down');
  else if (e.key === 'ArrowLeft' || e.key === 'a') setDirection('left');
  else if (e.key === 'ArrowRight' || e.key === 'd') setDirection('right');
  else if (e.key === ' ' && !alive) startGame();
});

let sx = 0;
let sy = 0;
window.addEventListener(
  'touchstart',
  (e) => {
    if (e.touches.length !== 1) return;
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
  },
  { passive: true },
);

window.addEventListener(
  'touchend',
  (e) => {
    const t = e.changedTouches[0];
    const dx = t.clientX - sx;
    const dy = t.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
    if (Math.abs(dx) >= Math.abs(dy)) setDirection(dx > 0 ? 'right' : 'left');
    else setDirection(dy > 0 ? 'down' : 'up');
  },
  { passive: true },
);

draw();
