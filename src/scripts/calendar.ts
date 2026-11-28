const STORAGE_KEY = 'space_calendar_offset_v1';

const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const ZODIAC: Record<string, string> = {
  子: '鼠', 丑: '牛', 寅: '虎', 卯: '兔', 辰: '龙', 巳: '蛇',
  午: '马', 未: '羊', 申: '猴', 酉: '鸡', 戌: '狗', 亥: '猪',
};

const LUNAR_MONTHS = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
const LUNAR_DAYS = [
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十',
];
const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

const ALMANAC_THINGS = [
  '出行', '沐浴', '会友', '扫舍', '裁衣', '纳财',
  '安床', '祈福', '读书', '移徙', '栽种', '开市',
  '修造', '动土', '远行', '理发', '入宅', '作灶',
];

const stackEl = document.getElementById('cal-stack');
const pageTop = document.getElementById('page-top');
const pageUnder = document.getElementById('page-under');
const todayBtn = document.getElementById('today-btn') as HTMLButtonElement | null;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Mobile-Ready Web Audio Paper Tear Synthesizer ---------- */
let audioCtx: AudioContext | null = null;
let masterNode: AudioNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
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
    if (!noiseBuffer) {
      const len = Math.floor(audioCtx.sampleRate * 0.45);
      noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function unlockAudio() {
  const ac = initAudio();
  if (!ac) return;
  if (ac.state === 'suspended') {
    void ac.resume().catch(() => {});
  }
  if (!audioUnlocked) {
    try {
      const silent = ac.createBuffer(1, 1, 22050);
      const src = ac.createBufferSource();
      src.buffer = silent;
      src.connect(ac.destination);
      src.start(0);
      audioUnlocked = true;
    } catch {
      // Ignore unlock failure
    }
  }
}

function withAudio(fn: (ac: AudioContext, dest: AudioNode) => void) {
  const ac = initAudio();
  if (!ac || !masterNode) return;
  if (ac.state === 'running') {
    fn(ac, masterNode);
  } else if (ac.state === 'suspended') {
    void ac
      .resume()
      .then(() => {
        if (ac.state === 'running' && masterNode) fn(ac, masterNode);
      })
      .catch(() => {});
  }
}

function playFiberTick() {
  withAudio((ac, dest) => {
    if (!noiseBuffer) return;
    const now = ac.currentTime;
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2400 + Math.random() * 700;
    filter.Q.value = 2.6;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(now);
    src.stop(now + 0.035);
  });
}

function playPaperTear() {
  withAudio((ac, dest) => {
    if (!noiseBuffer) return;
    const now = ac.currentTime;

    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(3400, now + 0.14);
    filter.frequency.exponentialRampToValueAtTime(1700, now + 0.24);
    filter.Q.value = 1.4;

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(now);
    src.stop(now + 0.28);

    const thump = ac.createOscillator();
    const tGain = ac.createGain();
    thump.type = 'triangle';
    thump.frequency.setValueAtTime(210, now);
    thump.frequency.exponentialRampToValueAtTime(85, now + 0.055);
    tGain.gain.setValueAtTime(0.14, now);
    tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    thump.connect(tGain);
    tGain.connect(dest);
    thump.start(now);
    thump.stop(now + 0.065);
  });
}

/* ---------- Almanac Date, Lunar & Sexagenary Helpers ---------- */
function getDateForOffset(offsetDays: number): Date {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return d;
}

function getSexagenaryDay(date: Date): string {
  // 2000-01-01 is 戊午 (index 54 in 60-cycle)
  const utcCur = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const utcRef = Date.UTC(2000, 0, 1);
  const diffDays = Math.round((utcCur - utcRef) / 86400000);
  const idx = (((54 + diffDays) % 60) + 60) % 60;
  return `${STEMS[idx % 10]}${BRANCHES[idx % 12]}日`;
}

function getLunarInfo(date: Date): { gzYear: string; lunarText: string } {
  try {
    const parts = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).formatToParts(date);

    const rawYear = parts.find((p) => p.type === 'yearName')?.value ?? '';
    const rawM = parts.find((p) => p.type === 'month')?.value ?? '';
    const rawD = parts.find((p) => p.type === 'day')?.value ?? '';

    const branch = rawYear.slice(-1);
    const zodiac = ZODIAC[branch] ?? '';
    const gzYear = rawYear ? `${rawYear}${zodiac}年` : `${date.getFullYear()}年`;

    let monthStr = rawM;
    const mNum = parseInt(rawM, 10);
    if (!Number.isNaN(mNum) && mNum >= 1 && mNum <= 12 && !rawM.includes('月')) {
      monthStr = LUNAR_MONTHS[mNum - 1];
    } else if (/^\d+月$/.test(rawM)) {
      monthStr = LUNAR_MONTHS[parseInt(rawM, 10) - 1] ?? rawM;
    }

    let dayStr = rawD;
    const dNum = parseInt(rawD, 10);
    if (!Number.isNaN(dNum) && dNum >= 1 && dNum <= 30) {
      dayStr = LUNAR_DAYS[dNum - 1];
    }

    return { gzYear, lunarText: `农历${monthStr}${dayStr}` };
  } catch {
    return { gzYear: `${date.getFullYear()}年`, lunarText: '' };
  }
}

function getYiJi(date: Date): { yi: string; ji: string } {
  const seedBase = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  let h = (seedBase ^ 0x9e3779b9) >>> 0;
  const pool = [...ALMANAC_THINGS];
  for (let i = pool.length - 1; i > 0; i--) {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    const j = h % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return {
    yi: pool.slice(0, 4).join(' '),
    ji: pool.slice(4, 7).join(' '),
  };
}

function fillSheet(el: HTMLElement | null, date: Date) {
  if (!el) return;
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = String(date.getDate()).padStart(2, '0');
  const wd = date.getDay();
  const isWeekend = wd === 0 || wd === 6;
  const { gzYear, lunarText } = getLunarInfo(date);
  const { yi, ji } = getYiJi(date);

  el.dataset.weekend = String(isWeekend);
  const gzYearEl = el.querySelector('[data-field="gzYear"]');
  const ymEl = el.querySelector('[data-field="ym"]');
  const wdEl = el.querySelector('[data-field="wd"]');
  const dayEl = el.querySelector('[data-field="day"]');
  const lunarEl = el.querySelector('[data-field="lunar"]');
  const gzDayEl = el.querySelector('[data-field="gzDay"]');
  const yiEl = el.querySelector('[data-field="yi"]');
  const jiEl = el.querySelector('[data-field="ji"]');

  if (gzYearEl) gzYearEl.textContent = gzYear;
  if (ymEl) ymEl.textContent = `${y}年${m}月`;
  if (wdEl) wdEl.textContent = WEEKDAYS[wd];
  if (dayEl) dayEl.textContent = d;
  if (lunarEl) lunarEl.textContent = lunarText;
  if (gzDayEl) gzDayEl.textContent = getSexagenaryDay(date);
  if (yiEl) yiEl.textContent = yi;
  if (jiEl) jiEl.textContent = ji;
}

/* ---------- State & Physics ---------- */
let dayOffset = 0;
try {
  const saved = Number(localStorage.getItem(STORAGE_KEY));
  if (!Number.isNaN(saved)) dayOffset = saved;
} catch {
  // Ignore storage errors
}

function saveOffset() {
  try {
    localStorage.setItem(STORAGE_KEY, String(dayOffset));
  } catch {
    // Ignore storage errors
  }
}

function renderSheets() {
  fillSheet(pageTop, getDateForOffset(dayOffset));
  fillSheet(pageUnder, getDateForOffset(dayOffset + 1));
  if (todayBtn) {
    todayBtn.hidden = dayOffset === 0;
  }
}

function spawnFallingSheet(startX: number, startY: number, startRz: number, startRx: number, vx: number, vy: number) {
  if (!stackEl || !pageTop || reducedMotion) return;
  const clone = pageTop.cloneNode(true) as HTMLElement;
  clone.removeAttribute('id');
  clone.removeAttribute('tabindex');
  clone.classList.remove('page-top', 'is-snapping');
  clone.classList.add('page-falling');
  stackEl.appendChild(clone);

  let x = startX;
  let y = startY;
  let rz = startRz;
  let rx = startRx;
  let velX = vx * 0.6 + (Math.random() - 0.5) * 2.5;
  let velY = Math.max(4, vy * 0.9);
  const vr = (vx >= 0 ? 1 : -1) * (1.2 + Math.random() * 1.4);
  let alpha = 1;
  let elapsed = 0;
  let last = performance.now();

  function step(now: number) {
    const dt = Math.min(32, now - last);
    last = now;
    const f = dt / 16;
    elapsed += dt;

    velY += 0.95 * f;
    velX *= 0.985;
    x += velX * f;
    y += velY * f;
    rz += vr * f;
    rx = Math.min(38, rx + 0.75 * f);
    alpha = Math.max(0, 1 - Math.max(0, (elapsed - 160) / 380));

    clone.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 16px) rotateZ(${rz.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
    clone.style.opacity = alpha.toFixed(3);

    if (alpha > 0.01 && elapsed < 650) {
      requestAnimationFrame(step);
    } else {
      clone.remove();
    }
  }

  requestAnimationFrame(step);
}

function tearPage(startX = 0, startY = 18, startRz = 0, startRx = 10, vx = 0, vy = 8) {
  playPaperTear();
  if ('vibrate' in navigator) {
    navigator.vibrate(12);
  }
  spawnFallingSheet(startX, startY, startRz, startRx, vx, vy);
  dayOffset += 1;
  saveOffset();
  renderSheets();
}

/* ---------- Pointer & Touch Tear Interaction ---------- */
window.addEventListener('touchstart', unlockAudio, { passive: true });
window.addEventListener('touchend', unlockAudio, { passive: true });
window.addEventListener('pointerdown', unlockAudio, { passive: true });
window.addEventListener('click', unlockAudio, { passive: true });

let dragging = false;
let startPtrX = 0;
let startPtrY = 0;
let curX = 0;
let curY = 0;
let curRz = 0;
let curRx = 0;
let lastY = 0;
let lastX = 0;
let lastTime = 0;
let velY = 0;
let velX = 0;
let lastNotch = 0;

if (pageTop) {
  pageTop.addEventListener('pointerdown', (e) => {
    unlockAudio();
    pageTop.setPointerCapture(e.pointerId);
    pageTop.classList.remove('is-snapping');
    dragging = true;
    startPtrX = e.clientX;
    startPtrY = e.clientY;
    lastX = e.clientX;
    lastY = e.clientY;
    lastTime = performance.now();
    curX = 0;
    curY = 0;
    curRz = 0;
    curRx = 0;
    velX = 0;
    velY = 0;
    lastNotch = 0;
  });

  pageTop.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const rawDx = e.clientX - startPtrX;
    const rawDy = Math.max(0, e.clientY - startPtrY);

    const now = performance.now();
    const dt = Math.max(1, now - lastTime);
    velX = ((e.clientX - lastX) / dt) * 16;
    velY = ((e.clientY - lastY) / dt) * 16;
    lastX = e.clientX;
    lastY = e.clientY;
    lastTime = now;

    curY = rawDy * 0.72;
    curX = rawDx * 0.42;
    curRz = Math.max(-14, Math.min(14, rawDx * 0.045));
    curRx = Math.min(22, rawDy * 0.11);

    pageTop.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 6px) rotateZ(${curRz.toFixed(2)}deg) rotateX(${curRx.toFixed(2)}deg)`;

    const notch = Math.floor(rawDy / 34);
    if (notch > lastNotch && notch <= 3) {
      lastNotch = notch;
      playFiberTick();
    }
  });

  const endPull = () => {
    if (!dragging) return;
    dragging = false;

    const shouldTear = curY > 95 || (velY > 10 && curY > 36);
    if (shouldTear) {
      const sx = curX;
      const sy = curY;
      const srz = curRz;
      const srx = curRx;
      pageTop.style.transform = '';
      tearPage(sx, sy, srz, srx, velX, velY);
    } else {
      pageTop.classList.add('is-snapping');
      pageTop.style.transform = '';
    }
  };

  pageTop.addEventListener('pointerup', endPull);
  pageTop.addEventListener('pointercancel', endPull);
}

todayBtn?.addEventListener('click', () => {
  dayOffset = 0;
  saveOffset();
  renderSheets();
});

window.addEventListener('keydown', (e) => {
  unlockAudio();
  if (e.key === 'ArrowDown' || e.code === 'Space') {
    e.preventDefault();
    tearPage();
  } else if (e.key.toLowerCase() === 'r' && dayOffset !== 0) {
    dayOffset = 0;
    saveOffset();
    renderSheets();
  }
});

renderSheets();
