const STORAGE_KEY = 'space_calendar_offset_v1';

const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const ZODIAC_ARR = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];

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
const stubsEl = document.getElementById('torn-stubs');
const activeStubEl = document.getElementById('active-stub');
const pageTop = document.getElementById('page-top');
const pageUnder = document.getElementById('page-under');
const todayBtn = document.getElementById('today-btn') as HTMLButtonElement | null;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface TearPoint {
  x: number; // 0..100 (%)
  y: number; // px from top
}

/* ---------- Mobile-Ready Continuous Web Audio Paper Tear Engine ---------- */
let audioCtx: AudioContext | null = null;
let masterNode: AudioNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let audioUnlocked = false;

let tearSrc: AudioBufferSourceNode | null = null;
let tearFilter: BiquadFilterNode | null = null;
let tearGain: GainNode | null = null;
let tearAudioIdleTimer: number | null = null;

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
      const len = Math.floor(audioCtx.sampleRate * 1.2);
      noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      // Lightly shaped pink-ish roughness for newsprint fiber grain
      let b0 = 0;
      let b1 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.72 * b0 + white * 0.28;
        b1 = 0.45 * b1 + white * 0.55;
        data[i] = Math.max(-1, Math.min(1, (white * 0.55 + b0 * 0.25 + b1 * 0.2) * 1.15));
      }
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

function startContinuousTearAudio() {
  withAudio((ac, dest) => {
    if (!noiseBuffer) return;
    stopContinuousTearAudio();

    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1550;
    filter.Q.value = 1.35;

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, ac.currentTime);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(ac.currentTime, Math.random() * 0.5);

    tearSrc = src;
    tearFilter = filter;
    tearGain = gain;
  });
}

function silenceContinuousTearAudio() {
  if (tearAudioIdleTimer !== null) {
    window.clearTimeout(tearAudioIdleTimer);
    tearAudioIdleTimer = null;
  }
  if (audioCtx && tearGain) {
    tearGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.02);
  }
}

function updateContinuousTearAudio(deltaTear: number, dt: number) {
  if (!audioCtx || !tearGain || !tearFilter) return;
  const now = audioCtx.currentTime;

  if (tearAudioIdleTimer !== null) {
    window.clearTimeout(tearAudioIdleTimer);
    tearAudioIdleTimer = null;
  }

  if (deltaTear > 0.0006) {
    const speed = deltaTear / Math.max(8, dt); // progress per ms
    const targetGain = Math.min(0.44, 0.055 + speed * 44);
    const targetFreq = Math.min(3700, 1250 + speed * 27000 + (Math.random() - 0.5) * 380);
    tearGain.gain.setTargetAtTime(targetGain, now, 0.014);
    tearFilter.frequency.setTargetAtTime(targetFreq, now, 0.018);

    // Immediately mute if finger pauses mid-tear
    tearAudioIdleTimer = window.setTimeout(() => {
      silenceContinuousTearAudio();
    }, 55);
  } else {
    tearGain.gain.setTargetAtTime(0.0001, now, 0.022);
  }
}

function stopContinuousTearAudio() {
  silenceContinuousTearAudio();
  if (tearSrc) {
    const srcToStop = tearSrc;
    tearSrc = null;
    try {
      srcToStop.stop(audioCtx ? audioCtx.currentTime + 0.05 : 0);
    } catch {
      // Ignore already stopped source
    }
  }
  tearFilter = null;
  tearGain = null;
}

function playPaperTear(intensity = 1) {
  withAudio((ac, dest) => {
    if (!noiseBuffer) return;
    const now = ac.currentTime;
    const dur = intensity < 0.7 ? 0.16 : 0.32;

    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.frequency.exponentialRampToValueAtTime(3000, now + dur * 0.42);
    filter.frequency.exponentialRampToValueAtTime(1450, now + dur);
    filter.Q.value = 1.15;

    const gain = ac.createGain();
    const peak = 0.34 * intensity;
    gain.gain.setValueAtTime(0.015, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.03);
    gain.gain.linearRampToValueAtTime(peak * 0.55, now + dur * 0.45);
    gain.gain.linearRampToValueAtTime(peak * 0.82, now + dur * 0.62);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(now, Math.random() * 0.35);
    src.stop(now + dur + 0.02);
  });
}

/* ---------- Jagged Tear Geometry & Sub-Pixel Interlocking Clips ---------- */
function generateJaggedTear(fromLeft: boolean): TearPoint[] {
  const segments = 24;
  const pts: TearPoint[] = [];
  // ~25% chance the cheap thin paper snags and drifts deeper near the trailing edge
  const snagCorner = Math.random() < 0.25;
  const driftBias = snagCorner ? 22 + Math.random() * 20 : 3 + Math.random() * 6;

  for (let i = 0; i <= segments; i++) {
    const x = (i / segments) * 100;
    const prog = fromLeft ? i / segments : 1 - i / segments;
    const endCurve =
      snagCorner && prog > 0.62
        ? Math.pow((prog - 0.62) / 0.38, 1.75) * driftBias
        : prog * (snagCorner ? 6 : driftBias);
    const jitter = (Math.random() - 0.42) * 6.5;
    const y = Math.max(5, Math.min(58, 9 + endCurve + jitter));
    pts.push({ x, y });
  }
  return pts;
}

function sampleTearY(pts: TearPoint[], x: number): number {
  if (pts.length === 0) return 9;
  if (x <= pts[0].x) return pts[0].y;
  const last = pts[pts.length - 1];
  if (x >= last.x) return last.y;

  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (x >= a.x && x <= b.x) {
      const t = b.x === a.x ? 0 : (x - a.x) / (b.x - a.x);
      return a.y + (b.y - a.y) * t;
    }
  }
  return 9;
}

function buildSheetClip(pts: TearPoint[], progress: number, fromLeft: boolean): string {
  if (progress <= 0.002) return '';
  if (progress >= 0.999) {
    const edge = pts.map((p) => `${p.x.toFixed(1)}% ${p.y.toFixed(1)}px`);
    return `polygon(${edge.join(', ')}, 100% 100%, 0% 100%)`;
  }

  const cutX = fromLeft ? progress * 100 : (1 - progress) * 100;
  const cutY = sampleTearY(pts, cutX);
  const coords: string[] = [];

  if (fromLeft) {
    for (const p of pts) {
      if (p.x < cutX) coords.push(`${p.x.toFixed(1)}% ${p.y.toFixed(1)}px`);
    }
    coords.push(`${cutX.toFixed(1)}% ${cutY.toFixed(1)}px`);
    coords.push(`${cutX.toFixed(1)}% 0px`);
    coords.push('100% 0px');
  } else {
    coords.push('0% 0px');
    coords.push(`${cutX.toFixed(1)}% 0px`);
    coords.push(`${cutX.toFixed(1)}% ${cutY.toFixed(1)}px`);
    for (const p of pts) {
      if (p.x > cutX) coords.push(`${p.x.toFixed(1)}% ${p.y.toFixed(1)}px`);
    }
  }

  return `polygon(${coords.join(', ')}, 100% 100%, 0% 100%)`;
}

// Horizontally mirrored clip so the rotated back face aligns identically in 3D space
function buildMirroredFullSheetClip(pts: TearPoint[]): string {
  const mirrored = pts
    .slice()
    .reverse()
    .map((p) => `${(100 - p.x).toFixed(1)}% ${p.y.toFixed(1)}px`);
  return `polygon(${mirrored.join(', ')}, 100% 100%, 0% 100%)`;
}

function buildActiveStubClip(pts: TearPoint[], progress: number, fromLeft: boolean): string {
  if (progress <= 0.005) return 'polygon(0 0, 0 0, 0 0)';
  const cutX = fromLeft ? progress * 100 : (1 - progress) * 100;
  const cutY = sampleTearY(pts, cutX);

  if (fromLeft) {
    const torn = pts
      .filter((p) => p.x < cutX)
      .reverse()
      .map((p) => `${p.x.toFixed(1)}% ${p.y.toFixed(1)}px`);
    const bottomEdge = [`${cutX.toFixed(1)}% ${cutY.toFixed(1)}px`, ...torn];
    return `polygon(0% 0%, ${cutX.toFixed(1)}% 0%, ${bottomEdge.join(', ')})`;
  } else {
    const torn = pts
      .filter((p) => p.x > cutX)
      .reverse()
      .map((p) => `${p.x.toFixed(1)}% ${p.y.toFixed(1)}px`);
    const bottomEdge = [...torn, `${cutX.toFixed(1)}% ${cutY.toFixed(1)}px`];
    return `polygon(${cutX.toFixed(1)}% 0%, 100% 0%, ${bottomEdge.join(', ')})`;
  }
}

function buildStubClip(pts: TearPoint[]): string {
  const bottomCoords = pts
    .slice()
    .reverse()
    .map((p) => `${p.x.toFixed(1)}% ${p.y.toFixed(1)}px`);
  return `polygon(0% 0%, 100% 0%, ${bottomCoords.join(', ')})`;
}

function addTornStub(pts: TearPoint[]) {
  if (!stubsEl) return;
  const stub = document.createElement('div');
  stub.className = 'torn-stub';
  stub.style.clipPath = buildStubClip(pts);
  const curlDeg = 6 + Math.random() * 18;
  const bright = (0.93 + Math.random() * 0.09).toFixed(2);
  stub.style.transform = `rotateX(${curlDeg.toFixed(1)}deg)`;
  stub.style.filter = `brightness(${bright}) drop-shadow(0 1px 1.5px rgba(0, 0, 0, 0.25))`;
  stubsEl.appendChild(stub);
  while (stubsEl.children.length > 12) {
    stubsEl.firstElementChild?.remove();
  }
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

/* ---------- State & Double-Sided Thin-Paper Flutter Physics ---------- */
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

function spawnFallingSheet(
  pts: TearPoint[],
  fromLeft: boolean,
  startX: number,
  startY: number,
  startRz: number,
  startRx: number,
  startRy: number,
  vx: number,
  vy: number,
) {
  if (!stackEl || !pageTop || reducedMotion) return;

  const wrap = document.createElement('div');
  wrap.className = 'falling-sheet-wrap';

  // Front face
  const front = pageTop.cloneNode(true) as HTMLElement;
  front.removeAttribute('id');
  front.removeAttribute('tabindex');
  front.classList.remove('page-top', 'is-snapping', 'is-tearing', 'is-half-torn');
  front.classList.add('falling-face-front');
  front.style.transform = '';
  front.style.opacity = '1';
  front.style.clipPath = buildSheetClip(pts, 1, fromLeft);

  // Translucent ink-bled back face
  const back = front.cloneNode(true) as HTMLElement;
  back.classList.remove('falling-face-front');
  back.classList.add('falling-face-back');
  back.style.clipPath = buildMirroredFullSheetClip(pts);

  wrap.appendChild(front);
  wrap.appendChild(back);
  stackEl.appendChild(wrap);

  const dirSign = fromLeft ? 1 : -1;
  let x = startX;
  let y = startY;
  let rz = startRz;
  let rx = startRx;
  let ry = startRy;
  let velX = vx * 0.65 + dirSign * 2.4;
  let velY = Math.max(1.8, vy * 0.45);
  const vrZ = -dirSign * (1.1 + Math.random() * 1.4);
  // Strong enough Y-spin to flip the thin paper and show the ink-bled back mid-air
  const vrY = dirSign * (3.2 + Math.random() * 2.2);
  let alpha = 1;
  let elapsed = 0;
  let last = performance.now();

  function step(now: number) {
    const dt = Math.min(32, now - last);
    last = now;
    const f = dt / 16;
    elapsed += dt;

    // Thin-paper aerodynamics: gentle gravity, air drag, and swaying flutter
    const flutterPhase = elapsed * 0.0095;
    velY = Math.min(11.5, velY + (0.34 + Math.abs(Math.cos(flutterPhase)) * 0.14) * f);
    velX *= 0.962;
    const flutterX = Math.sin(flutterPhase) * 1.85;
    x += (velX + flutterX) * f;
    y += velY * f;
    rz += (vrZ + Math.cos(flutterPhase) * 0.65) * f;
    ry += vrY * f;
    rx = Math.min(54, rx + 0.72 * f);
    alpha = Math.max(0, 1 - Math.max(0, (elapsed - 420) / 520));

    wrap.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 28px) rotateZ(${rz.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
    wrap.style.opacity = alpha.toFixed(3);

    if (alpha > 0.01 && elapsed < 960) {
      requestAnimationFrame(step);
    } else {
      wrap.remove();
    }
  }

  requestAnimationFrame(step);
}

/* ---------- Tear State & Irreversible Partial-Tear Reset ---------- */
let dragging = false;
let startPtrX = 0;
let startPtrY = 0;
let curX = 0;
let curY = 0;
let curRz = 0;
let curRx = 0;
let curRy = 0;
let lastY = 0;
let lastX = 0;
let lastTime = 0;
let velY = 0;
let velX = 0;
let tearFromLeft = true;
let maxTearProgress = 0;
let dragStartTearProgress = 0;
let directionLocked = false;
let activeTearPts: TearPoint[] = [];
let lastHapticMilestone = 0;

function resetActiveTearState() {
  dragging = false;
  maxTearProgress = 0;
  dragStartTearProgress = 0;
  directionLocked = false;
  activeTearPts = [];
  lastHapticMilestone = 0;
  curX = 0;
  curY = 0;
  curRz = 0;
  curRx = 0;
  curRy = 0;
  stopContinuousTearAudio();

  if (activeStubEl) {
    activeStubEl.style.clipPath = 'polygon(0 0, 0 0, 0 0)';
  }
  if (pageTop) {
    pageTop.classList.remove('is-tearing', 'is-half-torn', 'is-snapping');
    pageTop.style.transform = '';
    pageTop.style.clipPath = '';
    pageTop.style.setProperty('--tear-prog', '0');
    pageTop.style.setProperty('--tear-crease', '20%');
  }
}

function tearPage(
  fromLeft = true,
  pts = generateJaggedTear(fromLeft),
  startX = 0,
  startY = 16,
  startRz = 0,
  startRx = 8,
  startRy = 0,
  vx = 0,
  vy = 4,
  snapSoundIntensity = 1,
) {
  stopContinuousTearAudio();
  if (snapSoundIntensity > 0) {
    playPaperTear(snapSoundIntensity);
  }
  if ('vibrate' in navigator) {
    navigator.vibrate(14);
  }
  addTornStub(pts);
  spawnFallingSheet(pts, fromLeft, startX, startY, startRz, startRx, startRy, vx, vy);
  resetActiveTearState();
  dayOffset += 1;
  saveOffset();
  renderSheets();
}

/* ---------- Pointer & Touch Tear Interaction ---------- */
window.addEventListener('touchstart', unlockAudio, { passive: true });
window.addEventListener('touchend', unlockAudio, { passive: true });
window.addEventListener('pointerdown', unlockAudio, { passive: true });
window.addEventListener('click', unlockAudio, { passive: true });

if (pageTop) {
  pageTop.addEventListener('pointerdown', (e) => {
    unlockAudio();
    pageTop.setPointerCapture(e.pointerId);
    pageTop.classList.remove('is-snapping');
    pageTop.classList.add('is-tearing');

    dragging = true;
    startPtrX = e.clientX;
    startPtrY = e.clientY;
    lastX = e.clientX;
    lastY = e.clientY;
    lastTime = performance.now();
    velX = 0;
    velY = 0;

    // If continuing from an existing partial tear, keep the original path & side
    if (!directionLocked || activeTearPts.length === 0) {
      const rect = pageTop.getBoundingClientRect();
      tearFromLeft = e.clientX - rect.left < rect.width * 0.5;
      activeTearPts = generateJaggedTear(tearFromLeft);
      pageTop.style.transformOrigin = tearFromLeft ? '100% 0%' : '0% 0%';
      maxTearProgress = 0;
      lastHapticMilestone = 0;
    }
    dragStartTearProgress = maxTearProgress;
    startContinuousTearAudio();
  });

  pageTop.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const rawDx = e.clientX - startPtrX;
    const rawDy = Math.max(0, e.clientY - startPtrY);

    // Only allow flipping tear side before the paper has actually started ripping
    if (!directionLocked && Math.abs(rawDx) > 12) {
      const nextFromLeft = rawDx > 0;
      if (nextFromLeft !== tearFromLeft) {
        tearFromLeft = nextFromLeft;
        activeTearPts = generateJaggedTear(tearFromLeft);
        pageTop.style.transformOrigin = tearFromLeft ? '100% 0%' : '0% 0%';
      }
    }

    const now = performance.now();
    const dt = Math.max(1, now - lastTime);
    velX = ((e.clientX - lastX) / dt) * 16;
    velY = ((e.clientY - lastY) / dt) * 16;
    lastX = e.clientX;
    lastY = e.clientY;
    lastTime = now;

    const directionalX = tearFromLeft ? Math.max(0, rawDx) : Math.max(0, -rawDx);
    const pullDist = Math.hypot(directionalX, rawDy * 0.85);
    const dragProg = Math.min(1, dragStartTearProgress + pullDist / 205);

    // Irreversible rip: pulling back never heals already torn fibers
    const prevMax = maxTearProgress;
    if (dragProg > maxTearProgress) {
      maxTearProgress = dragProg;
      if (maxTearProgress > 0.04) directionLocked = true;
    }
    const deltaTear = maxTearProgress - prevMax;

    // Continuous velocity-driven paper rip SFX + subtle fiber-snap haptics
    updateContinuousTearAudio(deltaTear, dt);
    const hapticStep = Math.floor(maxTearProgress * 8);
    if (hapticStep > lastHapticMilestone && hapticStep < 8) {
      lastHapticMilestone = hapticStep;
      if ('vibrate' in navigator) {
        navigator.vibrate(4);
      }
    }

    // Pinned-edge kinematics: untorn corner stays anchored until near full detachment
    const dirSign = tearFromLeft ? 1 : -1;
    const detachFactor = Math.pow(maxTearProgress, 3);
    const tensionPull = Math.min(1, pullDist / 160);

    curX = rawDx * (0.06 + detachFactor * 0.44);
    curY = rawDy * (0.05 + detachFactor * 0.52) + maxTearProgress * 5;
    // Negative rotateZ drops left side around top-right pivot; positive drops right side around top-left pivot
    curRz = Math.max(-24, Math.min(24, -dirSign * (maxTearProgress * 15 + tensionPull * 4)));
    curRx = Math.min(24, maxTearProgress * 11 + rawDy * 0.045);
    // Positive rotateY peels left side toward viewer; negative peels right side toward viewer
    curRy = Math.max(-28, Math.min(28, dirSign * (maxTearProgress * 17 + tensionPull * 5)));

    pageTop.style.clipPath = buildSheetClip(activeTearPts, maxTearProgress, tearFromLeft);
    pageTop.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, ${(maxTearProgress * 14).toFixed(1)}px) rotateZ(${curRz.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg) rotateX(${curRx.toFixed(2)}deg)`;
    pageTop.style.setProperty('--tear-prog', maxTearProgress.toFixed(3));
    pageTop.style.setProperty('--tear-angle', tearFromLeft ? '125deg' : '235deg');
    pageTop.style.setProperty('--tear-crease', `${(18 + maxTearProgress * 58).toFixed(1)}%`);

    if (activeStubEl) {
      activeStubEl.style.clipPath = buildActiveStubClip(activeTearPts, maxTearProgress, tearFromLeft);
    }

    // Detach immediately when torn almost all the way through—no need to wait for pointerup
    if (maxTearProgress >= 0.96) {
      const pts = activeTearPts;
      const fl = tearFromLeft;
      tearPage(fl, pts, curX, curY, curRz, curRx, curRy, velX, velY, 0.55);
    }
  });

  const endPull = () => {
    if (!dragging) return;
    dragging = false;
    stopContinuousTearAudio();
    pageTop.classList.remove('is-tearing');

    const fastFlick = (Math.abs(velX) > 11 || velY > 11) && maxTearProgress > 0.25;
    const shouldTear = maxTearProgress >= 0.68 || fastFlick;

    if (shouldTear) {
      const pts = activeTearPts;
      const fl = tearFromLeft;
      const remaining = Math.max(0.45, 1 - maxTearProgress);
      tearPage(fl, pts, curX, curY, curRz, curRx, curRy, velX, velY, remaining);
    } else if (maxTearProgress > 0.04) {
      // Leave the partially torn flap visibly drooping instead of healing it
      const dirSign = tearFromLeft ? 1 : -1;
      const droopRz = -dirSign * maxTearProgress * 4.5;
      const droopRy = dirSign * maxTearProgress * 6.5;
      pageTop.classList.add('is-snapping', 'is-half-torn');
      pageTop.style.transform = `translate3d(0px, ${(maxTearProgress * 3).toFixed(1)}px, 4px) rotateZ(${droopRz.toFixed(2)}deg) rotateY(${droopRy.toFixed(2)}deg)`;
    } else {
      resetActiveTearState();
      pageTop.classList.add('is-snapping');
    }
  };

  pageTop.addEventListener('pointerup', endPull);
  pageTop.addEventListener('pointercancel', endPull);
}

todayBtn?.addEventListener('click', () => {
  dayOffset = 0;
  saveOffset();
  if (stubsEl) stubsEl.innerHTML = '';
  resetActiveTearState();
  renderSheets();
});

window.addEventListener('keydown', (e) => {
  unlockAudio();
  if (e.key === 'ArrowRight') {
    e.preventDefault();
    tearPage(true);
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    tearPage(false);
  } else if (e.key === 'ArrowDown' || e.code === 'Space') {
    e.preventDefault();
    tearPage(Math.random() > 0.5);
  } else if (e.key.toLowerCase() === 'r' && dayOffset !== 0) {
    dayOffset = 0;
    saveOffset();
    if (stubsEl) stubsEl.innerHTML = '';
    resetActiveTearState();
    renderSheets();
  }
});

renderSheets();
