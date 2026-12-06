const ACCENTS = ['#0050EF', '#008A00', '#A20025', '#F0A30A', '#D80073', '#00ABA9'] as const;

const CFG_KEY = 'wp_gist_sync_cfg_v1';
const GIST_FILENAME = 'wp-os-state.json';

const SYNC_KEYS = [
  'wp_notes_v1',
  'wp_focus_v1',
  'space_2048_state_v1',
  'wp_snake_best_v1',
  'wp_pinned_apps_v2',
  'wp_tile_sizes_v1',
  'wp_tile_order_v2',
  'wp_accent_idx',
  'wp_wallpaper_idx_v1',
  'wp_sound_v1',
  'wp_haptics_v1',
  'wp_lockscreen_v1',
] as const;

interface SyncConfig {
  token: string;
  gistId: string;
  lastSync?: string;
}

interface SyncSnapshot {
  version: 1;
  updatedAt: string;
  data: Record<string, string>;
}

function applyAccentFromStorage() {
  const idx = Number(localStorage.getItem('wp_accent_idx') || '0') % ACCENTS.length;
  const accent = ACCENTS[Number.isNaN(idx) || idx < 0 ? 0 : idx] ?? ACCENTS[0];
  document.documentElement.style.setProperty('--accent', accent);
  document.getElementById('meta-theme-color')?.setAttribute('content', accent);
}
applyAccentFromStorage();

const tokenInput = document.getElementById('gist-token') as HTMLInputElement | null;
const gistIdInput = document.getElementById('gist-id') as HTMLInputElement | null;
const toggleVisBtn = document.getElementById('toggle-token-vis') as HTMLButtonElement | null;
const pushBtn = document.getElementById('btn-push') as HTMLButtonElement | null;
const pullBtn = document.getElementById('btn-pull') as HTMLButtonElement | null;
const saveCfgBtn = document.getElementById('btn-save-cfg') as HTMLButtonElement | null;
const clearCfgBtn = document.getElementById('btn-clear-cfg') as HTMLButtonElement | null;
const statusEl = document.getElementById('sync-status');
const gistLinkEl = document.getElementById('gist-link') as HTMLAnchorElement | null;

const ovNotes = document.getElementById('ov-notes');
const ovFocus = document.getElementById('ov-focus');
const ov2048 = document.getElementById('ov-2048');
const ovSnake = document.getElementById('ov-snake');
const ovTiles = document.getElementById('ov-tiles');
const ovLastSync = document.getElementById('ov-last-sync');

function setStatus(msg: string, tone: 'idle' | 'ok' | 'err' = 'idle') {
  if (!statusEl) return;
  statusEl.textContent = msg;
  statusEl.classList.toggle('is-ok', tone === 'ok');
  statusEl.classList.toggle('is-err', tone === 'err');
}

function loadConfig(): SyncConfig {
  try {
    const raw = localStorage.getItem(CFG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SyncConfig>;
      return {
        token: typeof parsed.token === 'string' ? parsed.token : '',
        gistId: typeof parsed.gistId === 'string' ? parsed.gistId : '',
        lastSync: typeof parsed.lastSync === 'string' ? parsed.lastSync : undefined,
      };
    }
  } catch {
    // ignore
  }
  return { token: '', gistId: '' };
}

function saveConfig(cfg: SyncConfig) {
  try {
    localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
  syncGistLink(cfg.gistId);
  if (ovLastSync) {
    ovLastSync.textContent = cfg.lastSync ? formatTime(cfg.lastSync) : 'never';
  }
}

function syncGistLink(gistId: string) {
  if (!gistLinkEl) return;
  if (gistId.trim()) {
    gistLinkEl.href = `https://gist.github.com/${encodeURIComponent(gistId.trim())}`;
    gistLinkEl.hidden = false;
  } else {
    gistLinkEl.hidden = true;
  }
}

function formatTime(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  } catch {
    return iso;
  }
}

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function buildSnapshot(): SyncSnapshot {
  const data: Record<string, string> = {};
  for (const key of SYNC_KEYS) {
    const val = localStorage.getItem(key);
    if (val !== null) {
      data[key] = val;
    }
  }
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    data,
  };
}

function applySnapshot(snapshot: SyncSnapshot) {
  const allowed = new Set<string>(SYNC_KEYS);
  for (const [k, v] of Object.entries(snapshot.data || {})) {
    if (allowed.has(k) && typeof v === 'string') {
      try {
        localStorage.setItem(k, v);
      } catch {
        // ignore quota errors
      }
    }
  }
  applyAccentFromStorage();
  renderOverview();
}

function renderOverview() {
  // Notes count
  let notesCount = 0;
  try {
    const parsed = JSON.parse(localStorage.getItem('wp_notes_v1') || '[]');
    if (Array.isArray(parsed)) notesCount = parsed.length;
  } catch {
    notesCount = 0;
  }
  if (ovNotes) ovNotes.textContent = String(notesCount);

  // Focus today
  let focusMins = 0;
  try {
    const parsed = JSON.parse(localStorage.getItem('wp_focus_v1') || '{}') as {
      date?: string;
      minutes?: number;
    };
    if (parsed.date === todayKey()) focusMins = Number(parsed.minutes) || 0;
  } catch {
    focusMins = 0;
  }
  if (ovFocus) ovFocus.textContent = `${focusMins}m`;

  // 2048 best
  let best2048 = 0;
  try {
    const parsed = JSON.parse(localStorage.getItem('space_2048_state_v1') || '{}') as {
      best?: number;
    };
    best2048 = Number(parsed.best) || 0;
  } catch {
    best2048 = 0;
  }
  if (ov2048) ov2048.textContent = best2048.toLocaleString();

  // Snake best
  const snakeBest = Number(localStorage.getItem('wp_snake_best_v1') || '0') || 0;
  if (ovSnake) ovSnake.textContent = String(snakeBest);

  // Pinned tiles
  let pinnedCount = 0;
  try {
    const parsed = JSON.parse(localStorage.getItem('wp_pinned_apps_v2') || '[]');
    if (Array.isArray(parsed)) pinnedCount = parsed.length;
  } catch {
    pinnedCount = 0;
  }
  if (ovTiles) ovTiles.textContent = pinnedCount > 0 ? String(pinnedCount) : 'default';

  const cfg = loadConfig();
  if (ovLastSync) {
    ovLastSync.textContent = cfg.lastSync ? formatTime(cfg.lastSync) : 'never';
  }
}

function setBusy(busy: boolean) {
  if (pushBtn) pushBtn.disabled = busy;
  if (pullBtn) pullBtn.disabled = busy;
}

function readInputs(): { token: string; gistId: string } {
  return {
    token: (tokenInput?.value || '').trim(),
    gistId: (gistIdInput?.value || '').trim(),
  };
}

function gistHeaders(token: string): HeadersInit {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

async function pushToGist() {
  const { token, gistId } = readInputs();
  if (!token) {
    setStatus('Please enter a GitHub token first', 'err');
    tokenInput?.focus();
    return;
  }

  setBusy(true);
  setStatus(gistId ? 'Pushing snapshot to Gist...' : 'Creating private Gist...');

  try {
    const snapshot = buildSnapshot();
    const content = JSON.stringify(snapshot, null, 2);
    const endpoint = gistId
      ? `https://api.github.com/gists/${encodeURIComponent(gistId)}`
      : 'https://api.github.com/gists';
    const method = gistId ? 'PATCH' : 'POST';

    const payload = gistId
      ? {
          description: 'WP Web OS Sync Snapshot',
          files: { [GIST_FILENAME]: { content } },
        }
      : {
          description: 'WP Web OS Sync Snapshot',
          public: false,
          files: { [GIST_FILENAME]: { content } },
        };

    const res = await fetch(endpoint, {
      method,
      headers: gistHeaders(token),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errJson = (await res.json().catch(() => ({}))) as { message?: string };
      throw new Error(errJson.message || `HTTP ${res.status}`);
    }

    const result = (await res.json()) as { id?: string };
    const resolvedId = result.id || gistId;
    if (gistIdInput && resolvedId) gistIdInput.value = resolvedId;

    saveConfig({
      token,
      gistId: resolvedId,
      lastSync: snapshot.updatedAt,
    });
    setStatus(gistId ? 'Pushed to private Gist' : 'Created private Gist & synced', 'ok');
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Push failed';
    setStatus(`Push failed: ${msg}`, 'err');
  } finally {
    setBusy(false);
  }
}

async function pullFromGist() {
  const { token, gistId } = readInputs();
  if (!token || !gistId) {
    setStatus('Token and Gist ID are required to pull', 'err');
    return;
  }

  setBusy(true);
  setStatus('Pulling snapshot from Gist...');

  try {
    const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
      method: 'GET',
      headers: gistHeaders(token),
    });

    if (!res.ok) {
      const errJson = (await res.json().catch(() => ({}))) as { message?: string };
      throw new Error(errJson.message || `HTTP ${res.status}`);
    }

    const result = (await res.json()) as {
      files?: Record<string, { content?: string; truncated?: boolean; raw_url?: string }>;
    };
    const file = result.files?.[GIST_FILENAME];
    if (!file) {
      throw new Error(`Missing ${GIST_FILENAME} in Gist`);
    }

    let rawContent = file.content || '';
    if (file.truncated && file.raw_url) {
      const rawRes = await fetch(file.raw_url);
      if (rawRes.ok) rawContent = await rawRes.text();
    }

    const parsed = JSON.parse(rawContent) as SyncSnapshot;
    if (!parsed || typeof parsed.data !== 'object') {
      throw new Error('Invalid snapshot format');
    }

    applySnapshot(parsed);
    const nowIso = new Date().toISOString();
    saveConfig({ token, gistId, lastSync: nowIso });
    setStatus(`Pulled snapshot (${formatTime(parsed.updatedAt || nowIso)})`, 'ok');
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Pull failed';
    setStatus(`Pull failed: ${msg}`, 'err');
  } finally {
    setBusy(false);
  }
}

/* Init form from saved config */
const initialCfg = loadConfig();
if (tokenInput) tokenInput.value = initialCfg.token;
if (gistIdInput) gistIdInput.value = initialCfg.gistId;
syncGistLink(initialCfg.gistId);
renderOverview();

toggleVisBtn?.addEventListener('click', () => {
  if (!tokenInput || !toggleVisBtn) return;
  const showing = tokenInput.type === 'text';
  tokenInput.type = showing ? 'password' : 'text';
  toggleVisBtn.textContent = showing ? 'show' : 'hide';
});

saveCfgBtn?.addEventListener('click', () => {
  const { token, gistId } = readInputs();
  const prev = loadConfig();
  saveConfig({ token, gistId, lastSync: prev.lastSync });
  setStatus('Config saved on this device', 'ok');
});

clearCfgBtn?.addEventListener('click', () => {
  localStorage.removeItem(CFG_KEY);
  if (tokenInput) tokenInput.value = '';
  if (gistIdInput) gistIdInput.value = '';
  syncGistLink('');
  if (ovLastSync) ovLastSync.textContent = 'never';
  setStatus('Cleared token & Gist ID from this device');
});

pushBtn?.addEventListener('click', () => {
  void pushToGist();
});

pullBtn?.addEventListener('click', () => {
  void pullFromGist();
});

/* Local JSON export / import */
const importFileInput = document.getElementById('import-file') as HTMLInputElement | null;

document.getElementById('btn-export')?.addEventListener('click', () => {
  const snapshot = buildSnapshot();
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `wp-os-backup-${todayKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  setStatus('Exported local JSON backup', 'ok');
});

document.getElementById('btn-import')?.addEventListener('click', () => {
  importFileInput?.click();
});

importFileInput?.addEventListener('change', async () => {
  const file = importFileInput.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text) as SyncSnapshot;
    if (!parsed || typeof parsed.data !== 'object') {
      throw new Error('Invalid JSON snapshot');
    }
    applySnapshot(parsed);
    setStatus('Imported local JSON backup', 'ok');
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Import failed';
    setStatus(`Import failed: ${msg}`, 'err');
  } finally {
    importFileInput.value = '';
  }
});
