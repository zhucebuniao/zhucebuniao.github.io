const ACCENTS = ['#0050EF', '#008A00', '#A20025', '#F0A30A', '#D80073', '#00ABA9'] as const;

const CRED_TOKEN_KEY = 'wp_gist_token_v1';
const CRED_GIST_ID_KEY = 'wp_gist_id_v1';
const CRED_LAST_SYNC_KEY = 'wp_gist_last_sync_v1';
const GIST_FILENAME = 'wp-os-sync.json';
const GIST_DESCRIPTION = 'WP Web OS cloud sync snapshot (zhucebuniao.github.io)';

/** All localStorage keys included in the cloud snapshot */
const SYNC_KEYS = [
  'space_2048_state_v1',
  'wp_notes_v1',
  'wp_focus_v1',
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

function applyThemeFromStorage() {
  const idx = Number(localStorage.getItem('wp_accent_idx') || '0') % ACCENTS.length;
  const accent = ACCENTS[Number.isNaN(idx) || idx < 0 ? 0 : idx] ?? ACCENTS[0];
  document.documentElement.style.setProperty('--accent', accent);
  document.getElementById('meta-theme-color')?.setAttribute('content', accent);
}
applyThemeFromStorage();

const tokenInput = document.getElementById('gist-token') as HTMLInputElement | null;
const gistIdInput = document.getElementById('gist-id') as HTMLInputElement | null;
const toggleTokenBtn = document.getElementById('toggle-token') as HTMLButtonElement | null;
const findBtn = document.getElementById('find-gist') as HTMLButtonElement | null;
const pushBtn = document.getElementById('btn-push') as HTMLButtonElement | null;
const pullBtn = document.getElementById('btn-pull') as HTMLButtonElement | null;
const statusEl = document.getElementById('sync-status');
const metaEl = document.getElementById('sync-meta');
const importFile = document.getElementById('import-file') as HTMLInputElement | null;

if (tokenInput) tokenInput.value = localStorage.getItem(CRED_TOKEN_KEY) || '';
if (gistIdInput) gistIdInput.value = localStorage.getItem(CRED_GIST_ID_KEY) || '';

function setStatus(msg: string, isError = false) {
  if (!statusEl) return;
  statusEl.textContent = msg;
  statusEl.classList.toggle('is-error', isError);
}

function updateLastSyncMeta() {
  if (!metaEl) return;
  const raw = localStorage.getItem(CRED_LAST_SYNC_KEY);
  const gistId = localStorage.getItem(CRED_GIST_ID_KEY);
  if (!raw) {
    metaEl.textContent = gistId ? `Gist: ${gistId.slice(0, 10)}… · Not synced yet` : 'Not synced yet';
    return;
  }
  metaEl.textContent = gistId ? `${raw} · Gist ${gistId.slice(0, 10)}…` : raw;
}

function recordSync(direction: 'Pushed' | 'Pulled') {
  const time = new Date().toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
  try {
    localStorage.setItem(CRED_LAST_SYNC_KEY, `${direction} at ${time}`);
  } catch {
    // ignore
  }
  updateLastSyncMeta();
}

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function refreshSummary() {
  let notesCount = 0;
  try {
    const arr = JSON.parse(localStorage.getItem('wp_notes_v1') || '[]');
    if (Array.isArray(arr)) notesCount = arr.length;
  } catch {
    notesCount = 0;
  }

  let focusMins = 0;
  try {
    const f = JSON.parse(localStorage.getItem('wp_focus_v1') || '{}') as {
      date?: string;
      minutes?: number;
    };
    if (f.date === todayKey()) focusMins = Number(f.minutes) || 0;
  } catch {
    focusMins = 0;
  }

  let best2048 = 0;
  try {
    const g = JSON.parse(localStorage.getItem('space_2048_state_v1') || '{}') as { best?: number };
    best2048 = Number(g.best) || 0;
  } catch {
    best2048 = 0;
  }

  const snakeBest = Number(localStorage.getItem('wp_snake_best_v1') || '0') || 0;

  const set = (id: string, text: string) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  set('sum-notes', String(notesCount));
  set('sum-focus', `${focusMins}m`);
  set('sum-2048', best2048.toLocaleString());
  set('sum-snake', String(snakeBest));
}

interface SnapshotPayload {
  version: number;
  updatedAt: string;
  data: Record<string, string>;
}

function collectSnapshot(): SnapshotPayload {
  const data: Record<string, string> = {};
  for (const key of SYNC_KEYS) {
    const val = localStorage.getItem(key);
    if (val !== null) data[key] = val;
  }
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    data,
  };
}

function applySnapshot(payload: SnapshotPayload): number {
  if (!payload || typeof payload !== 'object' || !payload.data || typeof payload.data !== 'object') {
    throw new Error('Invalid snapshot format');
  }
  const allowed = new Set<string>(SYNC_KEYS);
  let count = 0;
  for (const [key, val] of Object.entries(payload.data)) {
    if (allowed.has(key) && typeof val === 'string') {
      localStorage.setItem(key, val);
      count++;
    }
  }
  applyThemeFromStorage();
  refreshSummary();
  return count;
}

function saveCredentials(): { token: string; gistId: string } {
  const token = (tokenInput?.value || '').trim();
  const gistId = (gistIdInput?.value || '').trim();
  try {
    if (token) localStorage.setItem(CRED_TOKEN_KEY, token);
    else localStorage.removeItem(CRED_TOKEN_KEY);

    if (gistId) localStorage.setItem(CRED_GIST_ID_KEY, gistId);
    else localStorage.removeItem(CRED_GIST_ID_KEY);
  } catch {
    // ignore
  }
  return { token, gistId };
}

function gistHeaders(token: string): HeadersInit {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

async function discoverExistingGist(token: string): Promise<string | null> {
  const res = await fetch('https://api.github.com/gists?per_page=50', {
    headers: gistHeaders(token),
  });
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status}: check token gist permission`);
  }
  const list = (await res.json()) as Array<{ id: string; files?: Record<string, unknown> }>;
  const match = list.find((g) => g.files && GIST_FILENAME in g.files);
  return match ? match.id : null;
}

function setBusy(busy: boolean) {
  if (pushBtn) pushBtn.disabled = busy;
  if (pullBtn) pullBtn.disabled = busy;
  if (findBtn) findBtn.disabled = busy;
}

tokenInput?.addEventListener('change', saveCredentials);
gistIdInput?.addEventListener('change', saveCredentials);

toggleTokenBtn?.addEventListener('click', () => {
  if (!tokenInput || !toggleTokenBtn) return;
  const showing = tokenInput.type === 'text';
  tokenInput.type = showing ? 'password' : 'text';
  toggleTokenBtn.textContent = showing ? 'show' : 'hide';
});

findBtn?.addEventListener('click', async () => {
  const { token } = saveCredentials();
  if (!token) {
    setStatus('Please enter a GitHub token with gist permission first.', true);
    return;
  }
  setBusy(true);
  setStatus('Searching your private gists…');
  try {
    const foundId = await discoverExistingGist(token);
    if (foundId) {
      if (gistIdInput) gistIdInput.value = foundId;
      localStorage.setItem(CRED_GIST_ID_KEY, foundId);
      updateLastSyncMeta();
      setStatus(`Found existing Gist (${foundId.slice(0, 10)}…).`);
    } else {
      setStatus('No existing wp-os-sync.json Gist found. Tap Push to create one.');
    }
  } catch (err) {
    setStatus(err instanceof Error ? err.message : 'Failed to search gists', true);
  } finally {
    setBusy(false);
  }
});

pushBtn?.addEventListener('click', async () => {
  const { token, gistId: savedId } = saveCredentials();
  if (!token) {
    setStatus('Please enter a GitHub token with gist permission first.', true);
    return;
  }

  setBusy(true);
  setStatus('Pushing snapshot to private Gist…');
  try {
    let targetId = savedId;
    if (!targetId) {
      targetId = (await discoverExistingGist(token)) || '';
    }

    const content = JSON.stringify(collectSnapshot(), null, 2);
    const body = targetId
      ? JSON.stringify({
          description: GIST_DESCRIPTION,
          files: { [GIST_FILENAME]: { content } },
        })
      : JSON.stringify({
          description: GIST_DESCRIPTION,
          public: false,
          files: { [GIST_FILENAME]: { content } },
        });

    const url = targetId
      ? `https://api.github.com/gists/${encodeURIComponent(targetId)}`
      : 'https://api.github.com/gists';

    const res = await fetch(url, {
      method: targetId ? 'PATCH' : 'POST',
      headers: gistHeaders(token),
      body,
    });

    if (!res.ok) {
      throw new Error(`Push failed (${res.status}). Verify token has gist scope.`);
    }

    const result = (await res.json()) as { id: string };
    if (result.id) {
      if (gistIdInput) gistIdInput.value = result.id;
      localStorage.setItem(CRED_GIST_ID_KEY, result.id);
    }
    recordSync('Pushed');
    setStatus(targetId ? 'Cloud snapshot updated.' : 'Created private Gist and pushed snapshot.');
  } catch (err) {
    setStatus(err instanceof Error ? err.message : 'Push failed', true);
  } finally {
    setBusy(false);
  }
});

pullBtn?.addEventListener('click', async () => {
  const { token, gistId: savedId } = saveCredentials();
  if (!token) {
    setStatus('Please enter a GitHub token with gist permission first.', true);
    return;
  }

  setBusy(true);
  setStatus('Pulling snapshot from private Gist…');
  try {
    let targetId = savedId;
    if (!targetId) {
      targetId = (await discoverExistingGist(token)) || '';
      if (!targetId) {
        throw new Error('No wp-os-sync.json Gist found on this account.');
      }
      if (gistIdInput) gistIdInput.value = targetId;
      localStorage.setItem(CRED_GIST_ID_KEY, targetId);
    }

    const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(targetId)}`, {
      headers: gistHeaders(token),
    });
    if (!res.ok) {
      throw new Error(`Pull failed (${res.status}). Check Gist ID and token.`);
    }

    const gist = (await res.json()) as {
      files?: Record<string, { content?: string; truncated?: boolean; raw_url?: string }>;
    };
    const file = gist.files?.[GIST_FILENAME];
    if (!file) {
      throw new Error(`File ${GIST_FILENAME} not found in Gist.`);
    }

    let rawContent = file.content || '';
    if (file.truncated && file.raw_url) {
      const rawRes = await fetch(file.raw_url);
      rawContent = await rawRes.text();
    }

    const parsed = JSON.parse(rawContent) as SnapshotPayload;
    const restored = applySnapshot(parsed);
    recordSync('Pulled');
    setStatus(`Restored ${restored} items from cloud snapshot.`);
  } catch (err) {
    setStatus(err instanceof Error ? err.message : 'Pull failed', true);
  } finally {
    setBusy(false);
  }
});

/* Local JSON Export / Import */
document.getElementById('btn-export')?.addEventListener('click', () => {
  const snap = collectSnapshot();
  const blob = new Blob([JSON.stringify(snap, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `wp-os-backup-${todayKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  setStatus('Exported local JSON snapshot.');
});

document.getElementById('btn-import')?.addEventListener('click', () => {
  importFile?.click();
});

importFile?.addEventListener('change', async () => {
  const file = importFile.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text) as SnapshotPayload;
    const count = applySnapshot(parsed);
    setStatus(`Imported ${count} items from ${file.name}.`);
  } catch (err) {
    setStatus(err instanceof Error ? err.message : 'Invalid JSON file', true);
  } finally {
    importFile.value = '';
  }
});

/* Clear device credentials */
document.getElementById('btn-clear-cred')?.addEventListener('click', () => {
  localStorage.removeItem(CRED_TOKEN_KEY);
  localStorage.removeItem(CRED_GIST_ID_KEY);
  localStorage.removeItem(CRED_LAST_SYNC_KEY);
  if (tokenInput) tokenInput.value = '';
  if (gistIdInput) gistIdInput.value = '';
  updateLastSyncMeta();
  setStatus('Cleared local token and Gist ID from this device.');
});

refreshSummary();
updateLastSyncMeta();
