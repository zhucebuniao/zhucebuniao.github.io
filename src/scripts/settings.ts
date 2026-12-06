const ACCENTS = ['#0050EF', '#008A00', '#A20025', '#F0A30A', '#D80073', '#00ABA9'] as const;

const CFG_TOKEN_KEY = 'wp_gist_token_v1';
const CFG_GIST_ID_KEY = 'wp_gist_id_v1';
const CFG_LAST_SYNC_KEY = 'wp_gist_last_sync_v1';
const GIST_FILENAME = 'wp-os-backup.json';
const GIST_DESCRIPTION = 'WP Web OS Cloud Sync Snapshot';

const SYNC_KEYS = [
  'wp_notes_v1',
  'wp_focus_v1',
  'space_2048_state_v1',
  'wp_snake_best_v1',
  'wp_accent_idx',
  'wp_wallpaper_idx_v1',
  'wp_pinned_apps_v2',
  'wp_tile_sizes_v1',
  'wp_tile_order_v2',
  'wp_sound_v1',
  'wp_haptics_v1',
  'wp_lockscreen_v1',
] as const;

interface SyncSnapshot {
  version: number;
  updatedAt: string;
  data: Record<string, string>;
}

const tokenInput = document.getElementById('gist-token') as HTMLInputElement | null;
const gistIdInput = document.getElementById('gist-id') as HTMLInputElement | null;
const toggleVisBtn = document.getElementById('toggle-token-vis') as HTMLButtonElement | null;
const locateBtn = document.getElementById('btn-find-gist') as HTMLButtonElement | null;
const pushBtn = document.getElementById('btn-push') as HTMLButtonElement | null;
const pullBtn = document.getElementById('btn-pull') as HTMLButtonElement | null;
const saveCfgBtn = document.getElementById('btn-save-cfg') as HTMLButtonElement | null;
const clearCfgBtn = document.getElementById('btn-clear-cfg') as HTMLButtonElement | null;
const exportBtn = document.getElementById('btn-export-json') as HTMLButtonElement | null;
const importInput = document.getElementById('import-json-file') as HTMLInputElement | null;
const statusEl = document.getElementById('sync-status');
const badgeEl = document.getElementById('last-sync-badge');

const ovNotes = document.getElementById('ov-notes');
const ovFocus = document.getElementById('ov-focus');
const ov2048 = document.getElementById('ov-2048');
const ovSnake = document.getElementById('ov-snake');

function applyAccentFromStorage() {
  const idx = Number(localStorage.getItem('wp_accent_idx') || '0') % ACCENTS.length;
  const accent = ACCENTS[Number.isNaN(idx) || idx < 0 ? 0 : idx] ?? ACCENTS[0];
  document.documentElement.style.setProperty('--accent', accent);
  document.getElementById('meta-theme-color')?.setAttribute('content', accent);
}

function setStatus(msg: string, state: 'idle' | 'ok' | 'error' = 'idle') {
  if (!statusEl) return;
  statusEl.textContent = msg;
  statusEl.dataset.state = state;
}

function formatSyncTime(iso: string | null): string {
  if (!iso) return 'not synced';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'not synced';
  return `synced ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
}

function refreshOverview() {
  applyAccentFromStorage();

  let notesCount = 0;
  try {
    const raw = localStorage.getItem('wp_notes_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) notesCount = parsed.length;
    }
  } catch {
    notesCount = 0;
  }
  if (ovNotes) ovNotes.textContent = String(notesCount);

  let focusMins = 0;
  try {
    const raw = localStorage.getItem('wp_focus_v1');
    if (raw) {
      const parsed = JSON.parse(raw) as { minutes?: number };
      focusMins = Number(parsed.minutes) || 0;
    }
  } catch {
    focusMins = 0;
  }
  if (ovFocus) ovFocus.textContent = `${focusMins}m`;

  let best2048 = 0;
  try {
    const raw = localStorage.getItem('space_2048_state_v1');
    if (raw) {
      const parsed = JSON.parse(raw) as { best?: number };
      best2048 = Number(parsed.best) || 0;
    }
  } catch {
    best2048 = 0;
  }
  if (ov2048) ov2048.textContent = best2048.toLocaleString();

  const snakeBest = Number(localStorage.getItem('wp_snake_best_v1') || '0') || 0;
  if (ovSnake) ovSnake.textContent = String(snakeBest);

  if (badgeEl) {
    badgeEl.textContent = formatSyncTime(localStorage.getItem(CFG_LAST_SYNC_KEY));
  }
}

function collectSnapshot(): SyncSnapshot {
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

function applySnapshot(snap: SyncSnapshot): number {
  if (!snap || typeof snap !== 'object' || typeof snap.data !== 'object' || !snap.data) {
    throw new Error('Invalid snapshot format');
  }
  let applied = 0;
  const allowed = new Set<string>(SYNC_KEYS);
  for (const [k, v] of Object.entries(snap.data)) {
    if (allowed.has(k) && typeof v === 'string') {
      localStorage.setItem(k, v);
      applied++;
    }
  }
  return applied;
}

function getConfig() {
  const token = (tokenInput?.value || '').trim();
  const gistId = (gistIdInput?.value || '').trim();
  return { token, gistId };
}

function saveConfig(token: string, gistId: string) {
  try {
    if (token) localStorage.setItem(CFG_TOKEN_KEY, token);
    if (gistId) localStorage.setItem(CFG_GIST_ID_KEY, gistId);
    else localStorage.removeItem(CFG_GIST_ID_KEY);
  } catch {
    // ignore storage quota
  }
}

function setBusy(busy: boolean) {
  [locateBtn, pushBtn, pullBtn].forEach((b) => {
    if (b) b.disabled = busy;
  });
}

async function gistRequest(path: string, token: string, init: RequestInit = {}) {
  const res = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers || {}),
    },
  });
  if (!res.ok) {
    let detail = `${res.status} ${res.statusText}`;
    try {
      const errJson = (await res.json()) as { message?: string };
      if (errJson.message) detail = `${res.status}: ${errJson.message}`;
    } catch {
      // ignore
    }
    throw new Error(detail);
  }
  return res.json();
}

async function findExistingBackupGist(token: string): Promise<string | null> {
  const list = (await gistRequest('/gists?per_page=50', token)) as Array<{
    id: string;
    files?: Record<string, unknown>;
  }>;
  const match = list.find((g) => g.files && GIST_FILENAME in g.files);
  return match ? match.id : null;
}

async function handleLocate() {
  const { token } = getConfig();
  if (!token) {
    setStatus('Please enter your GitHub PAT first.', 'error');
    return;
  }
  setBusy(true);
  setStatus('Searching your private Gists...');
  try {
    const id = await findExistingBackupGist(token);
    if (id) {
      if (gistIdInput) gistIdInput.value = id;
      saveConfig(token, id);
      setStatus(`Found backup Gist: ${id}`, 'ok');
    } else {
      setStatus('No existing wp-os-backup.json Gist found. Tap "push to cloud" to create one.');
    }
  } catch (err) {
    setStatus(`Locate failed — ${(err as Error).message}`, 'error');
  } finally {
    setBusy(false);
  }
}

async function handlePush() {
  const { token, gistId: inputGistId } = getConfig();
  if (!token) {
    setStatus('Please enter your GitHub PAT first.', 'error');
    return;
  }
  setBusy(true);
  setStatus('Uploading snapshot to private GitHub Gist...');
  try {
    let gistId = inputGistId;
    if (!gistId) {
      gistId = (await findExistingBackupGist(token)) || '';
    }

    const snapshot = collectSnapshot();
    const content = JSON.stringify(snapshot, null, 2);

    if (gistId) {
      await gistRequest(`/gists/${encodeURIComponent(gistId)}`, token, {
        method: 'PATCH',
        body: JSON.stringify({
          description: GIST_DESCRIPTION,
          files: {
            [GIST_FILENAME]: { content },
          },
        }),
      });
    } else {
      const created = (await gistRequest('/gists', token, {
        method: 'POST',
        body: JSON.stringify({
          description: GIST_DESCRIPTION,
          public: false,
          files: {
            [GIST_FILENAME]: { content },
          },
        }),
      })) as { id: string };
      gistId = created.id;
    }

    if (gistIdInput) gistIdInput.value = gistId;
    saveConfig(token, gistId);
    localStorage.setItem(CFG_LAST_SYNC_KEY, snapshot.updatedAt);
    refreshOverview();
    setStatus(
      `Pushed ${Object.keys(snapshot.data).length} keys to private Gist (${gistId.slice(0, 8)}...).`,
      'ok',
    );
  } catch (err) {
    setStatus(`Push failed — ${(err as Error).message}`, 'error');
  } finally {
    setBusy(false);
  }
}

async function handlePull() {
  const { token, gistId: inputGistId } = getConfig();
  if (!token) {
    setStatus('Please enter your GitHub PAT first.', 'error');
    return;
  }
  setBusy(true);
  setStatus('Pulling snapshot from private GitHub Gist...');
  try {
    let gistId = inputGistId;
    if (!gistId) {
      gistId = (await findExistingBackupGist(token)) || '';
      if (!gistId) {
        throw new Error('No wp-os-backup.json Gist found on this account');
      }
    }

    const gist = (await gistRequest(`/gists/${encodeURIComponent(gistId)}`, token)) as {
      files?: Record<string, { content?: string; truncated?: boolean; raw_url?: string }>;
    };
    const file = gist.files?.[GIST_FILENAME];
    if (!file) {
      throw new Error(`Gist does not contain ${GIST_FILENAME}`);
    }

    let rawContent = file.content || '';
    if (file.truncated && file.raw_url) {
      const rawRes = await fetch(file.raw_url);
      rawContent = await rawRes.text();
    }

    const snapshot = JSON.parse(rawContent) as SyncSnapshot;
    const count = applySnapshot(snapshot);

    if (gistIdInput) gistIdInput.value = gistId;
    saveConfig(token, gistId);
    localStorage.setItem(CFG_LAST_SYNC_KEY, new Date().toISOString());
    refreshOverview();
    setStatus(
      `Pulled ${count} keys (snapshot from ${snapshot.updatedAt?.slice(0, 19).replace('T', ' ') || 'cloud'}).`,
      'ok',
    );
  } catch (err) {
    setStatus(`Pull failed — ${(err as Error).message}`, 'error');
  } finally {
    setBusy(false);
  }
}

/* Init saved config */
if (tokenInput) tokenInput.value = localStorage.getItem(CFG_TOKEN_KEY) || '';
if (gistIdInput) gistIdInput.value = localStorage.getItem(CFG_GIST_ID_KEY) || '';
refreshOverview();

toggleVisBtn?.addEventListener('click', () => {
  if (!tokenInput || !toggleVisBtn) return;
  const showing = tokenInput.type === 'text';
  tokenInput.type = showing ? 'password' : 'text';
  toggleVisBtn.setAttribute('aria-pressed', String(!showing));
  toggleVisBtn.textContent = showing ? 'show' : 'hide';
});

saveCfgBtn?.addEventListener('click', () => {
  const { token, gistId } = getConfig();
  saveConfig(token, gistId);
  setStatus('Saved Gist config locally on this device.', 'ok');
});

clearCfgBtn?.addEventListener('click', () => {
  localStorage.removeItem(CFG_TOKEN_KEY);
  localStorage.removeItem(CFG_GIST_ID_KEY);
  if (tokenInput) tokenInput.value = '';
  if (gistIdInput) gistIdInput.value = '';
  setStatus('Cleared local token and Gist ID from this device.');
});

locateBtn?.addEventListener('click', handleLocate);
pushBtn?.addEventListener('click', handlePush);
pullBtn?.addEventListener('click', handlePull);

/* Local JSON Export / Import */
exportBtn?.addEventListener('click', () => {
  const snap = collectSnapshot();
  const blob = new Blob([JSON.stringify(snap, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `wp-os-backup-${snap.updatedAt.slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  setStatus('Exported local JSON backup.', 'ok');
});

importInput?.addEventListener('change', async () => {
  const file = importInput.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const snap = JSON.parse(text) as SyncSnapshot;
    const count = applySnapshot(snap);
    refreshOverview();
    setStatus(`Imported ${count} keys from ${file.name}.`, 'ok');
  } catch (err) {
    setStatus(`Import failed — ${(err as Error).message}`, 'error');
  } finally {
    importInput.value = '';
  }
});
