const STORAGE_KEY = 'space_calendar_offset_v1';

const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const ZODIAC_ARR = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '戌', '猪'];

const LUNAR_MONTHS = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
const LUNAR_DAYS = [
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十',
];
const CN_NUMS = [
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一日', '十二日', '十三日', '十四日', '十五日', '十六日', '十七日', '十八日', '十九日', '二十日',
  '廿一日', '廿二日', '廿三日', '廿四日', '廿五日', '廿六日', '廿七日', '廿八日', '廿九日', '三十日', '卅一日',
];
const WEEKDAYS_CN = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
const WEEKDAYS_EN = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

const NAYIN_LIST = ['海中金', '炉中火', '大林木', '路旁土', '剑锋金', '山头火', '涧下水', '城头土', '白蜡金', '杨柳木', '泉中水', '屋上土', '霹雳火', '松柏木', '长流水'];
const XIU_28 = ['角木蛟', '亢金龙', '氐土貉', '房日兔', '心月狐', '尾火虎', '箕水豹', '斗木獬', '牛金牛', '女土蝠', '虚日鼠', '危月燕', '室火猪', '壁水貐', '奎木狼', '娄金狗', '胃土雉', '昴日鸡', '毕月乌', '觜火猴', '参水猿', '井木犴', '鬼金羊', '柳土獐', '星日马', '张月鹿', '翼火蛇', '轸水蚓'];
const SHEN_12 = ['建', '除', '满', '平', '定', '执', '破', '危', '成', '收', '开', '闭'];

const ALMANAC_THINGS = [
  '祈福', '祭祀', '会友', '嫁娶', '裁衣', '出行', '沐浴', '扫舍',
  '纳财', '安床', '读书', '移徙', '栽种', '开市', '修造', '动土', '入宅', '作灶',
];

const XIEHOUYU = [
  '歇后语：猴子吃麻糖—扒拉不开',
  '歇后语：哑巴吃黄连—有苦难言',
  '歇后语：竹篮打水—一场空',
  '歇后语：芝麻开花—节节高',
  '歇后语：小葱拌豆腐—一清二白',
  '歇后语：泥菩萨过江—自身难保',
];

const ZERI_NOTES = [
  '诸葛武侯择日：天门日出行者，凡事遂心，去处通达，大吉。',
  '诸葛武侯择日：三合吉星照临，百事顺遂，宜出行会友。',
  '诸葛武侯择日：青龙值日，利求财纳福，凡事从容可成。',
  '诸葛武侯择日：月德合临，诸事和平，宜静心修业。',
];

const COUPLETS = [
  ['风尘一路马蹄声', '双叶在上旺双波'],
  ['春风得意花千里', '瑞气盈门福满堂'],
  ['云开万里天光静', '风过千山草木新'],
  ['山川入画千秋秀', '岁月生香四季安'],
];

const DREAMS = [
  '梦见：吃果酱 解：生活幸福',
  '梦见：行远路 解：贵人相助',
  '梦见：观星月 解：心愿得偿',
  '梦见：听春雨 解：万事顺意',
  '梦见：登高楼 解：步步高升',
];

const SOLAR_TERMS: Array<[number, number, string]> = [
  [1, 5, '小寒'], [1, 20, '大寒'], [2, 4, '立春'], [2, 19, '雨水'],
  [3, 5, '惊蛰'], [3, 20, '春分'], [4, 4, '清明'], [4, 20, '谷雨'],
  [5, 5, '立夏'], [5, 21, '小满'], [6, 5, '芒种'], [6, 21, '夏至'],
  [7, 7, '小暑'], [7, 22, '大暑'], [8, 7, '立秋'], [8, 23, '处暑'],
  [9, 7, '白露'], [9, 23, '秋分'], [10, 8, '寒露'], [10, 23, '霜降'],
  [11, 7, '立冬'], [11, 22, '小雪'], [12, 7, '大雪'], [12, 21, '冬至'],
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

/* ---------- Almanac Data Engine ---------- */
function getDateForOffset(offsetDays: number): Date {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return d;
}

function seededRand(seed: number): () => number {
  let s = (seed ^ 0x9e3779b9) >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function getSexagenaryDayIdx(date: Date): number {
  const utcCur = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const utcRef = Date.UTC(2000, 0, 1);
  const diffDays = Math.round((utcCur - utcRef) / 86400000);
  return (((54 + diffDays) % 60) + 60) % 60;
}

function getLunarInfo(date: Date): { gzYear: string; lunarFull: string } {
  try {
    const parts = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).formatToParts(date);

    const rawYear = parts.find((p) => p.type === 'yearName')?.value ?? '';
    const rawM = parts.find((p) => p.type === 'month')?.value ?? '';
    const rawD = parts.find((p) => p.type === 'day')?.value ?? '';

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

    return {
      gzYear: rawYear || `${date.getFullYear()}`,
      lunarFull: `农历${rawYear}年${monthStr}${dayStr}`,
    };
  } catch {
    return { gzYear: `${date.getFullYear()}`, lunarFull: '' };
  }
}

function getNearestSolarTerm(date: Date): string {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const curVal = m * 100 + d;
  for (const [tm, td, name] of SOLAR_TERMS) {
    if (tm * 100 + td >= curVal) {
      const termDay = LUNAR_DAYS[td - 1] ?? String(td);
      return `${termDay}${name}`;
    }
  }
  return '廿一小寒';
}

function fillSheet(el: HTMLElement | null, date: Date) {
  if (!el) return;
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const wd = date.getDay();
  const isWeekend = wd === 0 || wd === 6;

  const seed = y * 10000 + m * 100 + d;
  const rnd = seededRand(seed);
  const gzIdx = getSexagenaryDayIdx(date);
  const dayStem = STEMS[gzIdx % 10];
  const dayBranch = BRANCHES[gzIdx % 12];
  const dayZodiac = ZODIAC_ARR[gzIdx % 12];
  const clashIdx = (gzIdx + 6) % 12;
  const clashZodiac = ZODIAC_ARR[clashIdx];
  const monthGz = `${STEMS[(y * 12 + m + 3) % 10]}${BRANCHES[(m + 1) % 12]}`;

  const { gzYear, lunarFull } = getLunarInfo(date);

  const pool = [...ALMANAC_THINGS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const start = new Date(y, 0, 0);
  const doy = Math.round((date.getTime() - start.getTime()) / 86400000);

  const set = (field: string, text: string) => {
    const node = el.querySelector(`[data-field="${field}"]`);
    if (node) node.textContent = text;
  };

  el.dataset.weekend = String(isWeekend);
  set('ymTop', `${y}.${String(m).padStart(2, '0')}`);
  set('doyTop', `${String(doy).padStart(3, '0')}`);
  set('xiehouyu', XIEHOUYU[seed % XIEHOUYU.length]);
  set('dayNum', String(d).padStart(2, '0'));
  set('zeri', ZERI_NOTES[seed % ZERI_NOTES.length]);
  set('cnDay', CN_NUMS[d - 1] ?? `${d}日`);
  set('lunarFull', lunarFull);
  set('solarTerm', getNearestSolarTerm(date));
  set('wdCN', WEEKDAYS_CN[wd]);
  set('wdEN', WEEKDAYS_EN[wd]);

  const couplet = COUPLETS[seed % COUPLETS.length];
  set('coupletL', couplet[0]);
  set('coupletR', couplet[1]);

  // 12 hours luck strip
  const hoursEl = el.querySelector('[data-field="hours"]');
  if (hoursEl) {
    hoursEl.innerHTML = BRANCHES.map((b) => {
      const r = rnd();
      const luck = r < 0.35 ? '吉' : r < 0.72 ? '中' : '凶';
      return `<div class="hr-cell"><span>${b}</span><span class="hr-luck">${luck}</span></div>`;
    }).join('');
  }

  set('yi', `${pool[0]} ${pool[1]}\n${pool[2]} ${pool[3]}\n${pool[4]} ${pool[5]}`);
  set('ji', `${pool[6]} ${pool[7]}\n${pool[8]} ${pool[9]}`);
  set('guiren', `${BRANCHES[(gzIdx + 2) % 12]}${BRANCHES[(gzIdx + 6) % 12]}${BRANCHES[(gzIdx + 9) % 12]}`);

  const dirs = ['正东', '正南', '正西', '正北', '东南', '西南', '西北', '东北'];
  set(
    'jishen',
    `喜神${dirs[gzIdx % 8]}\n贵神${dirs[(gzIdx + 3) % 8]}\n财神${dirs[(gzIdx + 5) % 8]}\n吉门${dirs[(gzIdx + 7) % 8]}`,
  );
  set(
    'nayin',
    `${dayStem}${dayBranch}日\n${NAYIN_LIST[gzIdx % NAYIN_LIST.length]}\n${XIU_28[gzIdx % 28]}\n${SHEN_12[gzIdx % 12]}日`,
  );
  set('chong', `${dayZodiac}日冲${clashZodiac} 煞${dirs[(gzIdx + 1) % 4]}`);
  set('bazi', `${gzYear} ${monthGz}\n${dayStem}${dayBranch} ${STEMS[(gzIdx * 2) % 10]}${BRANCHES[(gzIdx + 4) % 12]}`);

  set('dream', DREAMS[seed % DREAMS.length]);
  const nums = Array.from({ length: 4 }, () => String(Math.floor(rnd() * 48) + 1).padStart(2, '0')).join(' ');
  set('lucky', `吉数 ${nums}`);

  const h1 = 6 + (seed % 3);
  const m1 = String((seed * 7) % 60).padStart(2, '0');
  const h2 = 12 + (seed % 4);
  const m2 = String((seed * 11) % 60).padStart(2, '0');
  set('tide', `涨潮 ${h1}:${m1} · 落潮 ${h2}:${m2}`);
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
