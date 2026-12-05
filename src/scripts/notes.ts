const ACCENTS = ['#0050EF', '#008A00', '#A20025', '#F0A30A', '#D80073', '#00ABA9'] as const;
const idx = Number(localStorage.getItem('wp_accent_idx') || '0') % ACCENTS.length;
const accent = ACCENTS[Number.isNaN(idx) || idx < 0 ? 0 : idx] ?? ACCENTS[0];
document.documentElement.style.setProperty('--accent', accent);
document.getElementById('meta-theme-color')?.setAttribute('content', accent);

interface NoteItem {
  id: string;
  title: string;
  body: string;
  pinned: boolean;
  updatedAt: number;
}

const STORAGE_KEY = 'wp_notes_v1';

const tabsEl = document.getElementById('notes-tabs');
const titleEl = document.getElementById('note-title') as HTMLInputElement | null;
const bodyEl = document.getElementById('note-body') as HTMLTextAreaElement | null;
const pinBtn = document.getElementById('note-pin') as HTMLButtonElement | null;
const statusEl = document.getElementById('notes-status');

function setStatus(msg: string) {
  if (statusEl) statusEl.textContent = msg;
}

function loadNotes(): NoteItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed as NoteItem[];
    }
  } catch {
    // fallback
  }
  return [
    {
      id: 'welcome',
      title: 'Quick Note',
      body: 'Pinned note syncs live to your Start screen tile.\n\n- Tap + new to add notes\n- Export as Markdown anytime',
      pinned: true,
      updatedAt: Date.now(),
    },
  ];
}

let notes = loadNotes();
let activeId = notes.find((n) => n.pinned)?.id ?? notes[0].id;

function saveNotes(msg = 'Saved locally') {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    setStatus(msg);
  } catch {
    setStatus('Storage unavailable');
  }
}

function getActive(): NoteItem {
  return notes.find((n) => n.id === activeId) ?? notes[0];
}

function renderTabs() {
  if (!tabsEl) return;
  tabsEl.innerHTML = '';
  for (const n of notes) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `note-tab ${n.id === activeId ? 'is-active' : ''}`;
    btn.textContent = `${n.pinned ? '📌 ' : ''}${n.title.trim() || 'untitled'}`;
    btn.addEventListener('click', () => {
      activeId = n.id;
      renderAll();
    });
    tabsEl.appendChild(btn);
  }
}

function renderEditor() {
  const cur = getActive();
  if (titleEl) titleEl.value = cur.title;
  if (bodyEl) bodyEl.value = cur.body;
  if (pinBtn) {
    pinBtn.setAttribute('aria-pressed', String(cur.pinned));
    pinBtn.textContent = cur.pinned ? '📌 pinned' : '📌 pin to tile';
  }
}

function renderAll() {
  renderTabs();
  renderEditor();
}

titleEl?.addEventListener('input', () => {
  const cur = getActive();
  cur.title = titleEl.value;
  cur.updatedAt = Date.now();
  saveNotes('Saved');
  renderTabs();
});

bodyEl?.addEventListener('input', () => {
  const cur = getActive();
  cur.body = bodyEl.value;
  cur.updatedAt = Date.now();
  saveNotes('Saved');
});

document.getElementById('note-new')?.addEventListener('click', () => {
  const item: NoteItem = {
    id: `n_${Date.now()}`,
    title: '',
    body: '',
    pinned: false,
    updatedAt: Date.now(),
  };
  notes.unshift(item);
  activeId = item.id;
  saveNotes('Created new note');
  renderAll();
  titleEl?.focus();
});

pinBtn?.addEventListener('click', () => {
  const cur = getActive();
  const next = !cur.pinned;
  notes.forEach((n) => {
    n.pinned = false;
  });
  cur.pinned = next;
  saveNotes(next ? 'Pinned to Start Live Tile' : 'Unpinned from Start tile');
  renderAll();
});

document.getElementById('note-copy')?.addEventListener('click', async () => {
  const cur = getActive();
  const md = `# ${cur.title.trim() || 'Untitled'}\n\n${cur.body}`;
  try {
    await navigator.clipboard.writeText(md);
    setStatus('Copied Markdown to clipboard');
  } catch {
    setStatus('Clipboard copy blocked');
  }
});

document.getElementById('note-export')?.addEventListener('click', () => {
  const cur = getActive();
  const slug = (cur.title.trim() || 'note').replace(/[^a-zA-Z0-9\u4e00-\u9fa5-_]+/g, '-');
  const md = `# ${cur.title.trim() || 'Untitled'}\n\n${cur.body}\n`;
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug}.md`;
  a.click();
  URL.revokeObjectURL(url);
  setStatus(`Exported ${slug}.md`);
});

document.getElementById('note-delete')?.addEventListener('click', () => {
  if (notes.length <= 1) {
    notes[0].title = '';
    notes[0].body = '';
    notes[0].updatedAt = Date.now();
    saveNotes('Cleared note');
    renderAll();
    return;
  }
  notes = notes.filter((n) => n.id !== activeId);
  activeId = notes[0].id;
  saveNotes('Deleted note');
  renderAll();
});

renderAll();
