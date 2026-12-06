const ACCENTS = [
  { name: 'cobalt', main: '#0050EF' },
  { name: 'emerald', main: '#008A00' },
  { name: 'crimson', main: '#A20025' },
  { name: 'amber', main: '#F0A30A' },
  { name: 'magenta', main: '#D80073' },
  { name: 'teal', main: '#00ABA9' },
] as const;

const ROUTES: Record<string, string> = {
  start: '/',
  home: '/',
  '2048': '/2048/',
  cube: '/cube/',
  projects: '/projects/',
  notes: '/notes/',
  focus: '/focus/',
  snake: '/snake/',
  settings: '/settings/',
  sync: '/settings/',
};

function applyAccent(idx: number) {
  const safe = ((idx % ACCENTS.length) + ACCENTS.length) % ACCENTS.length;
  const c = ACCENTS[safe];
  document.documentElement.style.setProperty('--accent', c.main);
  document.getElementById('meta-theme-color')?.setAttribute('content', c.main);
  try {
    localStorage.setItem('wp_accent_idx', String(safe));
  } catch {
    // ignore
  }
  return c.name;
}

applyAccent(Number(localStorage.getItem('wp_accent_idx') || '0') || 0);

const shell = document.getElementById('sh-shell');
const logEl = document.getElementById('sh-log');
const form = document.getElementById('sh-form');
const input = document.getElementById('sh-input') as HTMLInputElement | null;

function appendLine(text: string, type: 'cmd' | 'out' = 'out') {
  if (!logEl) return;
  const div = document.createElement('div');
  div.className = `log-line ${type}`;
  div.textContent = text;
  logEl.appendChild(div);
  logEl.scrollTop = logEl.scrollHeight;
}

function getStatsText(): string {
  let best2048 = 0;
  try {
    const parsed = JSON.parse(localStorage.getItem('space_2048_state_v1') || '{}') as {
      best?: number;
    };
    best2048 = Number(parsed.best) || 0;
  } catch {
    // ignore
  }
  const snakeBest = Number(localStorage.getItem('wp_snake_best_v1') || '0') || 0;
  let focusMins = 0;
  try {
    const parsed = JSON.parse(localStorage.getItem('wp_focus_v1') || '{}') as {
      minutes?: number;
    };
    focusMins = Number(parsed.minutes) || 0;
  } catch {
    // ignore
  }
  let notesCount = 0;
  try {
    const parsed = JSON.parse(localStorage.getItem('wp_notes_v1') || '[]');
    if (Array.isArray(parsed)) notesCount = parsed.length;
  } catch {
    // ignore
  }
  const repos = shell?.dataset.repos || '5';
  const commits = shell?.dataset.commits || '0';
  return [
    `github    : ${repos} public repos · ${commits} commits (12w)`,
    `2048 best : ${best2048.toLocaleString()}`,
    `snake best: ${snakeBest}`,
    `focus     : ${focusMins}m`,
    `notes     : ${notesCount} saved`,
  ].join('\n');
}

function runCommand(raw: string) {
  const cmd = raw.trim();
  if (!cmd) return;
  appendLine(`> ${cmd}`, 'cmd');

  const parts = cmd.toLowerCase().split(/\s+/);
  const head = parts[0];
  const arg = parts[1];

  if (head === 'help' || head === '?') {
    appendLine(
      'commands:\n  ls | stats | clear\n  open <app>  (or direct: 2048, cube, snake, notes, focus, projects, settings, start)\n  accent <cobalt|emerald|crimson|amber|magenta|teal|next>',
    );
    return;
  }

  if (head === 'clear' || head === 'cls') {
    if (logEl) logEl.innerHTML = '';
    return;
  }

  if (head === 'ls') {
    appendLine(Object.keys(ROUTES).filter((k) => k !== 'home' && k !== 'sync').join('   '));
    return;
  }

  if (head === 'stats') {
    appendLine(getStatsText());
    return;
  }

  if (head === 'accent') {
    if (!arg || arg === 'next') {
      const cur = Number(localStorage.getItem('wp_accent_idx') || '0') || 0;
      const name = applyAccent(cur + 1);
      appendLine(`accent -> ${name}`);
      return;
    }
    const found = ACCENTS.findIndex((a) => a.name === arg);
    if (found >= 0) {
      applyAccent(found);
      appendLine(`accent -> ${arg}`);
    } else {
      appendLine(`unknown accent "${arg}". try: ${ACCENTS.map((a) => a.name).join(', ')}`);
    }
    return;
  }

  const targetKey = head === 'open' && arg ? arg : head;
  const route = ROUTES[targetKey];
  if (route) {
    appendLine(`launching ${route} ...`);
    window.setTimeout(() => {
      window.location.href = route;
    }, 180);
    return;
  }

  appendLine(`command not found: ${cmd} (type "help")`);
}

form?.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!input) return;
  runCommand(input.value);
  input.value = '';
});

document.querySelectorAll<HTMLButtonElement>('[data-cmd]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const c = btn.dataset.cmd;
    if (c) runCommand(c);
  });
});

appendLine('WP Web OS Shell ready. Type "help" or tap a chip below.');
