const ACCENTS = ['#0050EF', '#008A00', '#A20025', '#F0A30A', '#D80073', '#00ABA9'] as const;
const idx = Number(localStorage.getItem('wp_accent_idx') || '0') % ACCENTS.length;
const accent = ACCENTS[Number.isNaN(idx) || idx < 0 ? 0 : idx] ?? ACCENTS[0];
document.documentElement.style.setProperty('--accent', accent);
document.getElementById('meta-theme-color')?.setAttribute('content', accent);

const STORAGE_KEY = 'wp_focus_v1';

const displayEl = document.getElementById('timer-display');
const barEl = document.getElementById('timer-bar');
const todayEl = document.getElementById('focus-today');
const toggleBtn = document.getElementById('focus-toggle');
const resetBtn = document.getElementById('focus-reset');
const noiseBtn = document.getElementById('noise-toggle');
const noiseLabel = document.getElementById('noise-label');
const presetBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.preset-btn'));

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadTodayMins(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { date?: string; minutes?: number };
    return parsed.date === todayKey() ? Number(parsed.minutes) || 0 : 0;
  } catch {
    return 0;
  }
}

function addTodayMins(delta: number) {
  const next = loadTodayMins() + delta;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: todayKey(), minutes: next }));
  } catch {
    // ignore
  }
  if (todayEl) todayEl.textContent = `${next}m`;
}

if (todayEl) todayEl.textContent = `${loadTodayMins()}m`;

let totalSec = 25 * 60;
let remainingSec = totalSec;
let running = false;
let timerId = 0;

function renderTimer() {
  const m = Math.floor(remainingSec / 60);
  const s = remainingSec % 60;
  if (displayEl) {
    displayEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  if (barEl) {
    const pct = totalSec > 0 ? ((totalSec - remainingSec) / totalSec) * 100 : 0;
    barEl.style.width = `${pct.toFixed(2)}%`;
  }
  if (toggleBtn) {
    toggleBtn.textContent = running ? 'pause' : 'start';
  }
}

function playBell() {
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ac = new Ctor();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ac.currentTime);
    gain.gain.setValueAtTime(0.16, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 1.1);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + 1.15);
  } catch {
    // ignore
  }
}

function stopTimer() {
  running = false;
  if (timerId) {
    window.clearInterval(timerId);
    timerId = 0;
  }
  renderTimer();
}

function startTimer() {
  if (running) return;
  if (remainingSec <= 0) remainingSec = totalSec;
  running = true;
  renderTimer();
  timerId = window.setInterval(() => {
    remainingSec--;
    if (remainingSec <= 0) {
      remainingSec = 0;
      stopTimer();
      addTodayMins(Math.max(1, Math.round(totalSec / 60)));
      playBell();
      if ('vibrate' in navigator) navigator.vibrate([80, 60, 80]);
      return;
    }
    renderTimer();
  }, 1000);
}

toggleBtn?.addEventListener('click', () => {
  if (running) stopTimer();
  else startTimer();
});

resetBtn?.addEventListener('click', () => {
  stopTimer();
  remainingSec = totalSec;
  renderTimer();
});

presetBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mins = Number(btn.dataset.mins) || 25;
    presetBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    stopTimer();
    totalSec = mins * 60;
    remainingSec = totalSec;
    renderTimer();
  });
});

/* Procedural Web Audio Rain / Brown Noise */
let noiseCtx: AudioContext | null = null;
let noiseGain: GainNode | null = null;
let noiseOn = false;

function toggleNoise() {
  if (!noiseOn) {
    try {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      if (!noiseCtx) {
        noiseCtx = new Ctor();
        const len = noiseCtx.sampleRate * 3;
        const buf = noiseCtx.createBuffer(1, len, noiseCtx.sampleRate);
        const data = buf.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = data[i];
          data[i] *= 2.8;
        }
        const src = noiseCtx.createBufferSource();
        src.buffer = buf;
        src.loop = true;

        const filter = noiseCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 620;

        noiseGain = noiseCtx.createGain();
        noiseGain.gain.value = 0.001;

        src.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(noiseCtx.destination);
        src.start();
      }
      if (noiseCtx.state === 'suspended') void noiseCtx.resume();
      noiseGain?.gain.setTargetAtTime(0.18, noiseCtx.currentTime, 0.2);
      noiseOn = true;
    } catch {
      noiseOn = false;
    }
  } else {
    if (noiseCtx && noiseGain) {
      noiseGain.gain.setTargetAtTime(0.0001, noiseCtx.currentTime, 0.15);
    }
    noiseOn = false;
  }

  if (noiseBtn) {
    noiseBtn.setAttribute('aria-pressed', String(noiseOn));
    noiseBtn.textContent = noiseOn ? 'rain: on' : 'rain: off';
  }
  if (noiseLabel) {
    noiseLabel.textContent = noiseOn ? 'Playing · Soft Rain Noise' : 'Off · Procedural Web Audio';
  }
}

noiseBtn?.addEventListener('click', toggleNoise);

renderTimer();
