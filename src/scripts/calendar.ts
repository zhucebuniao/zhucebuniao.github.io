const STORAGE_KEY = 'space_calendar_offset_v1';
const STRIP_COUNT = 10;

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
const underShadowEl = document.getElementById('under-shadow');
const pageTop = document.getElementById('page-top');
const pageUnder = document.getElementById('page-under');
const todayBtn = document.getElementById('today-btn') as HTMLButtonElement | null;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface TearPoint {
  x: number; // 0..100 (%)
  y: number; // px from top
}

interface MeshStrip {
  el: HTMLElement;
  frontEl: HTMLElement;
  shadeEl: HTMLElement;
  backEl: HTMLElement;
  x0: number; // % left bound (with seam overlap)
  x1: number; // % right bound (with seam overlap)
  beta: number; // current rotateY (rad)
  alpha: number; // current skewY (rad)
}

interface TearMesh {
  wrap: HTMLElement;
  strips: MeshStrip[];
  width: number;
  height: number;
  fromLeft: boolean;
  pts: TearPoint[];
  phase1: number;
  phase2: number;
  lastAnchorX: number;
  lastAnchorY: number;
  lastAnchorZ: number;
  lastWrinkleAmp: number;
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
    const speed = deltaTear / Math.max(8, dt);
    const targetGain = Math.min(0.44, 0.055 + speed * 44);
    const targetFreq = Math.min(3700, 1250 + speed * 27000 + (Math.random() - 0.5) * 380);
    tearGain.gain.setTargetAtTime(targetGain, now, 0.014);
    tearFilter.frequency.setTargetAtTime(targetFreq, now, 0.018);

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
    const dur = intensity < 0.7 ? 0.16 : 0.3;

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
    gain.gain.linearRampToValueAtTime(peak, now + 0.028);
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

/* ---------- Jagged Tear Geometry & Per-Strip Seam-Free Clips ---------- */
function generateJaggedTear(fromLeft: boolean): TearPoint[] {
  const segments = 24;
  const pts: TearPoint[] = [];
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

function buildStripVertices(
  pts: TearPoint[],
  progress: number,
  fromLeft: boolean,
  x0: number,
  x1: number,
): Array<[number, string]> {
  const verts: Array<[number, string]> = [];
  const fullTorn = progress >= 0.999;
  const cutX = fromLeft ? progress * 100 : (1 - progress) * 100;

  if (fullTorn || (fromLeft && x1 <= cutX) || (!fromLeft && x0 >= cutX)) {
    verts.push([x0, `${sampleTearY(pts, x0).toFixed(1)}px`]);
    for (const p of pts) {
      if (p.x > x0 && p.x < x1) verts.push([p.x, `${p.y.toFixed(1)}px`]);
    }
    verts.push([x1, `${sampleTearY(pts, x1).toFixed(1)}px`]);
  } else if (progress <= 0.001 || (fromLeft && x0 >= cutX) || (!fromLeft && x1 <= cutX)) {
    verts.push([x0, '0px']);
    verts.push([x1, '0px']);
  } else if (fromLeft) {
    verts.push([x0, `${sampleTearY(pts, x0).toFixed(1)}px`]);
    for (const p of pts) {
      if (p.x > x0 && p.x < cutX) verts.push([p.x, `${p.y.toFixed(1)}px`]);
    }
    verts.push([cutX, `${sampleTearY(pts, cutX).toFixed(1)}px`]);
    verts.push([cutX, '0px']);
    verts.push([x1, '0px']);
  } else {
    verts.push([x0, '0px']);
    verts.push([cutX, '0px']);
    verts.push([cutX, `${sampleTearY(pts, cutX).toFixed(1)}px`]);
    for (const p of pts) {
      if (p.x > cutX && p.x < x1) verts.push([p.x, `${p.y.toFixed(1)}px`]);
    }
    verts.push([x1, `${sampleTearY(pts, x1).toFixed(1)}px`]);
  }

  verts.push([x1, '100%']);
  verts.push([x0, '100%']);
  return verts;
}

function verticesToPolygon(verts: Array<[number, string]>, mirrorX = false): string {
  const list = mirrorX ? verts.slice().reverse() : verts;
  const coords = list.map(([x, y]) => `${(mirrorX ? 100 - x : x).toFixed(2)}% ${y}`);
  return `polygon(${coords.join(', ')})`;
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

/* ---------- 3D Segmented Curved & Wrinkled Paper Mesh Engine ---------- */
function createTearMesh(fromLeft: boolean, pts: TearPoint[]): TearMesh | null {
  if (!stackEl || !pageTop) return null;

  const rect = pageTop.getBoundingClientRect();
  const width = rect.width || 360;
  const height = rect.height || 490;
  const stripW = width / STRIP_COUNT;
  const dayText = pageTop.querySelector('[data-field="dayNum"]')?.textContent ?? '';
  const isWeekend = pageTop.dataset.weekend ?? 'false';

  const wrap = document.createElement('div');
  wrap.className = 'tear-mesh';

  const strips: MeshStrip[] = [];
  for (let k = 0; k < STRIP_COUNT; k++) {
    const stripEl = document.createElement('div');
    stripEl.className = 'mesh-strip';
    const originX = fromLeft ? (k + 1) * stripW : k * stripW;
    stripEl.style.transformOrigin = `${originX.toFixed(2)}px 0px`;

    const frontEl = pageTop.cloneNode(true) as HTMLElement;
    frontEl.removeAttribute('id');
    frontEl.removeAttribute('tabindex');
    frontEl.classList.remove('page-top', 'is-mesh-active');
    frontEl.classList.add('strip-front');

    const wrinklesEl = document.createElement('div');
    wrinklesEl.className = 'strip-wrinkles';
    const shadeEl = document.createElement('div');
    shadeEl.className = 'strip-shade';
    frontEl.appendChild(wrinklesEl);
    frontEl.appendChild(shadeEl);

    const backEl = document.createElement('div');
    backEl.className = 'strip-back';
    backEl.dataset.weekend = isWeekend;
    backEl.innerHTML = `<div class="back-ghost"><div class="back-ghost-num">${dayText}</div><div class="back-ghost-grid"></div></div>`;

    stripEl.appendChild(frontEl);
    stripEl.appendChild(backEl);
    wrap.appendChild(stripEl);

    const x0 = Math.max(0, (k / STRIP_COUNT) * 100 - 0.35);
    const x1 = Math.min(100, ((k + 1) / STRIP_COUNT) * 100 + 0.35);
    strips.push({ el: stripEl, frontEl, shadeEl, backEl, x0, x1, beta: 0, alpha: 0 });
  }

  stackEl.appendChild(wrap);
  return {
    wrap,
    strips,
    width,
    height,
    fromLeft,
    pts,
    phase1: Math.random() * Math.PI * 2,
    phase2: Math.random() * Math.PI * 2,
    lastAnchorX: fromLeft ? width : 0,
    lastAnchorY: 0,
    lastAnchorZ: 0,
    lastWrinkleAmp: 0,
  };
}

function applyMeshChain(mesh: TearMesh, anchorX: number, anchorY: number, anchorZ: number) {
  const stripW = mesh.width / STRIP_COUNT;
  mesh.lastAnchorX = anchorX;
  mesh.lastAnchorY = anchorY;
  mesh.lastAnchorZ = anchorZ;

  if (mesh.fromLeft) {
    let curX = anchorX;
    let curY = anchorY;
    let curZ = anchorZ;

    for (let k = STRIP_COUNT - 1; k >= 0; k--) {
      const s = mesh.strips[k];
      const tx = curX - (k + 1) * stripW;
      const ty = curY;
      const tz = curZ;
      s.el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) rotateY(${s.beta.toFixed(4)}rad) skewY(${s.alpha.toFixed(4)}rad)`;

      curX -= stripW * Math.cos(s.beta);
      curY -= stripW * Math.tan(s.alpha);
      curZ += stripW * Math.sin(s.beta);
    }
  } else {
    let curX = anchorX;
    let curY = anchorY;
    let curZ = anchorZ;

    for (let k = 0; k < STRIP_COUNT; k++) {
      const s = mesh.strips[k];
      const tx = curX - k * stripW;
      const ty = curY;
      const tz = curZ;
      s.el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) rotateY(${s.beta.toFixed(4)}rad) skewY(${s.alpha.toFixed(4)}rad)`;

      curX += stripW * Math.cos(s.beta);
      curY += stripW * Math.tan(s.alpha);
      curZ -= stripW * Math.sin(s.beta);
    }
  }

  // Update per-strip 3D bend highlights & crease valley shadows
  for (let k = 0; k < STRIP_COUNT; k++) {
    const s = mesh.strips[k];
    const neighbor = mesh.fromLeft
      ? mesh.strips[Math.min(STRIP_COUNT - 1, k + 1)]
      : mesh.strips[Math.max(0, k - 1)];
    const curvature = s.beta - neighbor.beta;
    const tiltMag = Math.abs(s.beta) + Math.abs(s.alpha) * 1.4;

    const ridge = Math.min(0.32, Math.max(0, Math.abs(curvature) * 1.15 + Math.max(0, Math.sin(Math.abs(s.beta) * 2)) * 0.12));
    const valley = Math.min(0.34, Math.max(0, tiltMag * 0.22 + Math.abs(curvature) * 0.85));
    const specPos = 50 + Math.max(-32, Math.min(32, curvature * 95));

    s.shadeEl.style.setProperty('--ridge-a', ridge.toFixed(3));
    s.shadeEl.style.setProperty('--valley-a', valley.toFixed(3));
    s.shadeEl.style.setProperty('--spec-pos', `${specPos.toFixed(1)}%`);
  }
}

function updateTearMesh(
  mesh: TearMesh,
  progress: number,
  pullTension: number,
  pullDy: number,
  pinchX: number,
  pinchY: number,
) {
  const dirSign = mesh.fromLeft ? 1 : -1;
  const cutX = mesh.fromLeft ? progress * 100 : (1 - progress) * 100;
  const cutY = sampleTearY(mesh.pts, cutX);

  // Update radiating tension wrinkles centered at the tear notch & fingertip pinch
  const wrinkleAmp = Math.min(1, progress * 0.72 + pullTension * 0.58);
  mesh.lastWrinkleAmp = wrinkleAmp;
  const angleDeg = (Math.atan2(pinchY * 4.5 - cutY, pinchX - cutX) * 180) / Math.PI + 55;
  mesh.wrap.style.setProperty('--cut-x', `${cutX.toFixed(1)}%`);
  mesh.wrap.style.setProperty('--cut-y', `${cutY.toFixed(1)}px`);
  mesh.wrap.style.setProperty('--pinch-x', `${pinchX.toFixed(1)}%`);
  mesh.wrap.style.setProperty('--pinch-y', `${pinchY.toFixed(1)}%`);
  mesh.wrap.style.setProperty('--wrinkle-amp', wrinkleAmp.toFixed(3));
  mesh.wrap.style.setProperty('--wrinkle-angle', `${angleDeg.toFixed(1)}deg`);

  // Update each strip's jagged clip & 3D buckling angles
  const droopStrength = Math.min(0.42, progress * 0.19 + (pullDy / mesh.height) * 0.34);

  for (let k = 0; k < STRIP_COUNT; k++) {
    const s = mesh.strips[k];
    const verts = buildStripVertices(mesh.pts, progress, mesh.fromLeft, s.x0, s.x1);
    s.frontEl.style.clipPath = verticesToPolygon(verts, false);
    s.backEl.style.clipPath = verticesToPolygon(verts, true);

    const centerNorm = (k + 0.5) / STRIP_COUNT;
    const stripPos = mesh.fromLeft ? centerNorm : 1 - centerNorm; // 0 = torn edge, 1 = untorn anchor
    const distBehindCut = progress - stripPos; // > 0 means torn, < 0 means still attached

    if (distBehindCut <= -0.14) {
      // Untorn region far from crack stays completely flat against the calendar block
      s.beta = 0;
      s.alpha = 0;
    } else if (distBehindCut <= 0) {
      // Narrow tension band right ahead of the tearing crack puckers slightly before snapping
      const preStress = (1 + distBehindCut / 0.14) * pullTension;
      s.beta = dirSign * (0.045 * preStress + 0.03 * preStress * Math.sin(k * 2.1 + mesh.phase1));
      s.alpha = -dirSign * 0.025 * preStress;
    } else {
      // Torn flap: curls smoothly off the pad with realistic multi-frequency paper buckling
      const exposure = Math.min(1, distBehindCut / Math.max(0.18, progress));
      // S-curve curl: steep peel right at the tear notch, softening toward the loose edge
      const peelCurve =
        (0.24 + 0.34 * pullTension) * Math.sin(exposure * Math.PI * 0.72) +
        0.16 * progress * exposure;
      // Physical paper wrinkles / ripples along the bent sheet
      const buckleWave =
        (0.06 + 0.14 * pullTension) *
        exposure *
        (Math.sin(k * 1.7 + mesh.phase1 + progress * 4.2) * 0.7 +
          Math.cos(k * 2.85 + mesh.phase2) * 0.45);
      s.beta = dirSign * Math.max(-0.55, Math.min(0.82, peelCurve + buckleWave));

      const droopRipple = 0.045 * pullTension * exposure * Math.cos(k * 1.9 + mesh.phase2);
      s.alpha = -dirSign * (droopStrength * (0.35 + 0.65 * exposure) + droopRipple);
    }
  }

  // Keep untorn anchor firmly pinned until tearing nears completion
  const detachShift = Math.pow(progress, 3.2);
  const anchorX = (mesh.fromLeft ? mesh.width : 0) + dirSign * detachShift * 14;
  const anchorY = detachShift * 16;
  const anchorZ = 0.5 + detachShift * 6;
  applyMeshChain(mesh, anchorX, anchorY, anchorZ);

  // Sync underlying contact shadow onto next day's page
  if (underShadowEl) {
    underShadowEl.style.opacity = Math.min(1, progress * 1.15).toFixed(3);
    underShadowEl.style.setProperty('--sh-dir', mesh.fromLeft ? '90deg' : '270deg');
    underShadowEl.style.setProperty('--sh-cut', `${(progress * 100).toFixed(1)}%`);
  }
}

/* ---------- Natural Falling-Leaf Flight (Zero-Jump Handoff, Full Off-Screen Exit) ---------- */
const activeFallingMeshes: HTMLElement[] = [];

function launchFallingMesh(mesh: TearMesh, releaseVx: number, releaseVy: number) {
  if (reducedMotion) {
    mesh.wrap.remove();
    return;
  }

  mesh.wrap.classList.add('is-falling');
  activeFallingMeshes.push(mesh.wrap);
  while (activeFallingMeshes.length > 3) {
    activeFallingMeshes.shift()?.remove();
  }

  // Ensure every strip has its full torn jagged top clip before free flight
  for (const s of mesh.strips) {
    const verts = buildStripVertices(mesh.pts, 1, mesh.fromLeft, s.x0, s.x1);
    s.frontEl.style.clipPath = verticesToPolygon(verts, false);
    s.backEl.style.clipPath = verticesToPolygon(verts, true);
  }

  const dirSign = mesh.fromLeft ? 1 : -1;
  const startBetas = mesh.strips.map((s) => s.beta);
  const startAlphas = mesh.strips.map((s) => s.alpha);
  const startAnchorX = mesh.lastAnchorX;
  const startAnchorY = mesh.lastAnchorY;
  const startAnchorZ = mesh.lastAnchorZ;
  const startWrinkle = mesh.lastWrinkleAmp;

  // Start at exact identity transform so there is ZERO discontinuity on detachment
  let x = 0;
  let y = 0;
  let z = 0;
  let rx = 0;
  let ry = 0;
  let rz = 0;

  // Inherit realistic pointer release momentum (gentle & airy, not launched like a brick)
  let vx = Math.max(-14, Math.min(14, releaseVx * 0.42 + dirSign * 2.2));
  let vy = Math.max(-3.5, Math.min(10, releaseVy * 0.36 + 1.4));
  const vRxBase = 0.28 + Math.random() * 0.22;
  const vRyBase = dirSign * (0.45 + Math.random() * 0.45);
  const swayFreq = 0.0038 + Math.random() * 0.0014;
  const swayAmp = 0.16 + Math.random() * 0.08;
  const swayDir = Math.random() > 0.5 ? 1 : -1;

  const rect = stackEl?.getBoundingClientRect();
  const exitBottom = window.innerHeight - (rect?.top ?? 80) + mesh.height * 0.95;
  const exitSide = window.innerWidth * 0.85 + mesh.width * 0.7;

  let elapsed = 0;
  let last = performance.now();

  function step(now: number) {
    const dt = Math.min(32, now - last);
    last = now;
    const f = dt / 16;
    elapsed += dt;

    // Falling-leaf aerodynamics: pendulum glide + variable air drag + gentle flutter
    const phase = elapsed * swayFreq;
    const sway = Math.sin(phase) * swayDir;
    const swayDeriv = Math.cos(phase) * swayDir;

    // Gravity softens as paper catches air horizontally
    const gravity = 0.22 + Math.abs(swayDeriv) * 0.08;
    const maxFallSpeed = 6.8 + Math.abs(swayDeriv) * 3.4;
    vy = Math.min(maxFallSpeed, vy + gravity * f);
    vx = vx * Math.pow(0.975, f) + sway * swayAmp * f;

    x += vx * f;
    y += vy * f;
    // Gently lift clear of the calendar stubs in early flight, then drift slightly away
    z = Math.min(36, z + (elapsed < 180 ? 0.9 : 0.15) * f);

    // Coupled leaf-rocking roll & gentle tumbling pitch/yaw
    rz += (swayDeriv * 0.85 - dirSign * 0.18) * f;
    rx += (vRxBase + sway * 0.22) * f;
    ry += (vRyBase + sway * 0.38) * f;

    // Smoothly relax harsh tear-tension wrinkles into soft wind-billowing paper waves
    const relax = Math.min(1, elapsed / 380);
    const waveTime = elapsed * 0.0065;
    for (let k = 0; k < STRIP_COUNT; k++) {
      const s = mesh.strips[k];
      const normK = k / (STRIP_COUNT - 1) - 0.5;
      const targetBeta =
        dirSign * (0.14 * Math.cos(normK * Math.PI) + 0.08 * Math.sin(waveTime + k * 0.55));
      const targetAlpha = 0.05 * Math.sin(waveTime * 0.8 + k * 0.4) * swayDir;

      s.beta = startBetas[k] * (1 - relax) + targetBeta * relax;
      s.alpha = startAlphas[k] * (1 - relax) + targetAlpha * relax;
    }

    const baseAnchorX = mesh.fromLeft ? mesh.width : 0;
    const ax = startAnchorX * (1 - relax) + baseAnchorX * relax;
    const ay = startAnchorY * (1 - relax);
    const az = startAnchorZ * (1 - relax);
    applyMeshChain(mesh, ax, ay, az);

    const wAmp = Math.max(0.18, startWrinkle * (1 - relax * 0.72));
    mesh.wrap.style.setProperty('--wrinkle-amp', wAmp.toFixed(3));

    // Keep full opacity while visible on screen—no premature ghost fading!
    mesh.wrap.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateZ(${rz.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;

    const offScreen = y > exitBottom || Math.abs(x) > exitSide;
    if (!offScreen && elapsed < 3600) {
      requestAnimationFrame(step);
    } else {
      const idx = activeFallingMeshes.indexOf(mesh.wrap);
      if (idx !== -1) activeFallingMeshes.splice(idx, 1);
      mesh.wrap.remove();
    }
  }

  requestAnimationFrame(step);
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

/* ---------- State & Interactive Tear Controller ---------- */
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

let dragging = false;
let autoRipping = false;
let startPtrX = 0;
let startPtrY = 0;
let lastX = 0;
let lastY = 0;
let lastTime = 0;
let velX = 0;
let velY = 0;
let pinchX = 20;
let pinchY = 55;
let curPullTension = 0;
let curPullDy = 0;
let tearFromLeft = true;
let maxTearProgress = 0;
let dragStartTearProgress = 0;
let directionLocked = false;
let activeTearPts: TearPoint[] = [];
let activeMesh: TearMesh | null = null;
let relaxRafId: number | null = null;
let lastHapticMilestone = 0;

function cancelRelaxAnim() {
  if (relaxRafId !== null) {
    cancelAnimationFrame(relaxRafId);
    relaxRafId = null;
  }
}

function destroyActiveMesh() {
  cancelRelaxAnim();
  if (activeMesh) {
    activeMesh.wrap.remove();
    activeMesh = null;
  }
  if (pageTop) {
    pageTop.classList.remove('is-mesh-active');
  }
  if (activeStubEl) {
    activeStubEl.style.clipPath = 'polygon(0 0, 0 0, 0 0)';
  }
  if (underShadowEl) {
    underShadowEl.style.opacity = '0';
  }
}

function resetActiveTearState(removeMesh = true) {
  dragging = false;
  autoRipping = false;
  maxTearProgress = 0;
  dragStartTearProgress = 0;
  directionLocked = false;
  curPullTension = 0;
  curPullDy = 0;
  activeTearPts = [];
  lastHapticMilestone = 0;
  stopContinuousTearAudio();

  if (removeMesh) {
    destroyActiveMesh();
  } else {
    cancelRelaxAnim();
    activeMesh = null;
    if (pageTop) pageTop.classList.remove('is-mesh-active');
    if (activeStubEl) activeStubEl.style.clipPath = 'polygon(0 0, 0 0, 0 0)';
    if (underShadowEl) underShadowEl.style.opacity = '0';
  }
}

function ensureActiveMesh(fromLeft: boolean, pts: TearPoint[]): TearMesh | null {
  if (activeMesh && activeMesh.fromLeft === fromLeft && activeMesh.pts === pts) {
    return activeMesh;
  }
  destroyActiveMesh();
  activeMesh = createTearMesh(fromLeft, pts);
  if (activeMesh && pageTop) {
    pageTop.classList.add('is-mesh-active');
  }
  return activeMesh;
}

function commitDetach(mesh: TearMesh, releaseVx: number, releaseVy: number, snapIntensity: number) {
  stopContinuousTearAudio();
  if (snapIntensity > 0) {
    playPaperTear(snapIntensity);
  }
  if ('vibrate' in navigator) {
    navigator.vibrate(14);
  }
  addTornStub(mesh.pts);

  // Hand off the exact active 3D mesh to free-flight physics before resetting state
  resetActiveTearState(false);
  dayOffset += 1;
  saveOffset();
  renderSheets();

  launchFallingMesh(mesh, releaseVx, releaseVy);
}

// Smoothly zip the remaining tear crack across before detaching (used for fast flicks & keyboard)
function animateFinishRip(
  fromLeft: boolean,
  pts: TearPoint[],
  startProg: number,
  releaseVx: number,
  releaseVy: number,
  durationMs: number,
  snapIntensity: number,
) {
  if (reducedMotion) {
    if (snapIntensity > 0) playPaperTear(snapIntensity);
    addTornStub(pts);
    resetActiveTearState(true);
    dayOffset += 1;
    saveOffset();
    renderSheets();
    return;
  }

  const mesh = ensureActiveMesh(fromLeft, pts);
  if (!mesh) return;

  autoRipping = true;
  cancelRelaxAnim();
  if (snapIntensity > 0) {
    playPaperTear(snapIntensity);
  }

  const startTime = performance.now();
  const baseTension = Math.max(0.55, curPullTension);
  const baseDy = Math.max(38, curPullDy);
  const pX = fromLeft ? 28 : 72;
  const pY = 58;

  function step(now: number) {
    if (!mesh) return;
    const t = Math.min(1, (now - startTime) / durationMs);
    // Ease-out crack propagation
    const prog = startProg + (1 - startProg) * (1 - Math.pow(1 - t, 2));
    updateTearMesh(mesh, prog, baseTension * (1 - t * 0.25), baseDy + t * 28, pX, pY);
    if (activeStubEl) {
      activeStubEl.style.clipPath = buildActiveStubClip(pts, prog, fromLeft);
    }

    if (t < 1) {
      relaxRafId = requestAnimationFrame(step);
    } else {
      relaxRafId = null;
      // Already played the rip sound at start of zip
      commitDetach(mesh, releaseVx, releaseVy, 0);
    }
  }

  relaxRafId = requestAnimationFrame(step);
}

function animateRelaxDroop(mesh: TearMesh, targetProg: number) {
  cancelRelaxAnim();
  const startTension = curPullTension;
  const startDy = curPullDy;
  const restTension = Math.min(0.22, targetProg * 0.35);
  const restDy = targetProg * 18;
  const startTime = performance.now();
  const dur = 260;

  function step(now: number) {
    const t = Math.min(1, (now - startTime) / dur);
    const ease = 1 - Math.pow(1 - t, 3);
    curPullTension = startTension + (restTension - startTension) * ease;
    curPullDy = startDy + (restDy - startDy) * ease;

    updateTearMesh(mesh, targetProg, curPullTension, curPullDy, pinchX, pinchY);
    if (t < 1) {
      relaxRafId = requestAnimationFrame(step);
    } else {
      relaxRafId = null;
    }
  }

  relaxRafId = requestAnimationFrame(step);
}

/* ---------- Pointer & Touch Tear Interaction ---------- */
window.addEventListener('touchstart', unlockAudio, { passive: true });
window.addEventListener('touchend', unlockAudio, { passive: true });
window.addEventListener('pointerdown', unlockAudio, { passive: true });
window.addEventListener('click', unlockAudio, { passive: true });

if (pageTop) {
  pageTop.addEventListener('pointerdown', (e) => {
    if (autoRipping) return;
    unlockAudio();
    cancelRelaxAnim();
    pageTop.setPointerCapture(e.pointerId);

    dragging = true;
    startPtrX = e.clientX;
    startPtrY = e.clientY;
    lastX = e.clientX;
    lastY = e.clientY;
    lastTime = performance.now();
    velX = 0;
    velY = 0;

    const rect = pageTop.getBoundingClientRect();
    pinchX = Math.max(8, Math.min(92, ((e.clientX - rect.left) / (rect.width || 360)) * 100));
    pinchY = Math.max(12, Math.min(92, ((e.clientY - rect.top) / (rect.height || 490)) * 100));

    // Continue along original tear path if sheet was left partially torn
    if (!directionLocked || activeTearPts.length === 0) {
      tearFromLeft = pinchX < 50;
      activeTearPts = generateJaggedTear(tearFromLeft);
      maxTearProgress = 0;
      lastHapticMilestone = 0;
    }
    dragStartTearProgress = maxTearProgress;
    startContinuousTearAudio();
  });

  pageTop.addEventListener('pointermove', (e) => {
    if (!dragging || autoRipping) return;
    const rawDx = e.clientX - startPtrX;
    const rawDy = Math.max(0, e.clientY - startPtrY);

    // Allow flipping tear side only before fibers have actually ripped
    if (!directionLocked && Math.abs(rawDx) > 12) {
      const nextFromLeft = rawDx > 0;
      if (nextFromLeft !== tearFromLeft) {
        tearFromLeft = nextFromLeft;
        activeTearPts = generateJaggedTear(tearFromLeft);
        if (activeMesh) destroyActiveMesh();
      }
    }

    const now = performance.now();
    const dt = Math.max(1, now - lastTime);
    velX = ((e.clientX - lastX) / dt) * 16;
    velY = ((e.clientY - lastY) / dt) * 16;
    lastX = e.clientX;
    lastY = e.clientY;
    lastTime = now;

    const rect = pageTop.getBoundingClientRect();
    const sheetW = rect.width || 360;
    pinchX = Math.max(5, Math.min(95, ((e.clientX - rect.left) / sheetW) * 100));
    pinchY = Math.max(12, Math.min(94, ((e.clientY - rect.top) / (rect.height || 490)) * 100));

    const directionalX = tearFromLeft ? Math.max(0, rawDx) : Math.max(0, -rawDx);
    const pullDist = Math.hypot(directionalX, rawDy * 0.85);
    const tearSpan = Math.max(175, sheetW * 0.58);
    const dragProg = Math.min(1, dragStartTearProgress + pullDist / tearSpan);

    // Irreversible rip: pulling back never heals already torn fibers
    const prevMax = maxTearProgress;
    if (dragProg > maxTearProgress) {
      maxTearProgress = dragProg;
      if (maxTearProgress > 0.035) directionLocked = true;
    }
    const deltaTear = maxTearProgress - prevMax;

    // Velocity-driven continuous tear sound + subtle fiber-snap haptics
    updateContinuousTearAudio(deltaTear, dt);
    const hapticStep = Math.floor(maxTearProgress * 8);
    if (hapticStep > lastHapticMilestone && hapticStep < 8) {
      lastHapticMilestone = hapticStep;
      if ('vibrate' in navigator) {
        navigator.vibrate(4);
      }
    }

    // Activate 3D curved wrinkled strip mesh once movement starts
    if (pullDist > 3 || maxTearProgress > 0.01) {
      const mesh = ensureActiveMesh(tearFromLeft, activeTearPts);
      curPullTension = Math.min(1, pullDist / 135 + maxTearProgress * 0.35);
      curPullDy = rawDy;
      if (mesh) {
        updateTearMesh(mesh, maxTearProgress, curPullTension, curPullDy, pinchX, pinchY);
      }
      if (activeStubEl) {
        activeStubEl.style.clipPath = buildActiveStubClip(activeTearPts, maxTearProgress, tearFromLeft);
      }

      // Detach immediately when torn all the way through—no need to wait for pointerup
      if (maxTearProgress >= 0.96 && mesh) {
        commitDetach(mesh, velX, velY, 0.5);
      }
    }
  });

  const endPull = () => {
    if (!dragging || autoRipping) return;
    dragging = false;
    stopContinuousTearAudio();

    const fastFlick = (Math.abs(velX) > 10.5 || velY > 10.5) && maxTearProgress > 0.22;
    const shouldTear = maxTearProgress >= 0.65 || fastFlick;

    if (shouldTear) {
      const remaining = Math.max(0.45, 1 - maxTearProgress);
      const zipMs = Math.max(45, Math.min(115, (1 - maxTearProgress) * 180));
      animateFinishRip(tearFromLeft, activeTearPts, maxTearProgress, velX, velY, zipMs, remaining);
    } else if (maxTearProgress > 0.035 && activeMesh) {
      // Leave the partially torn flap visibly curled & wrinkled instead of healing it
      animateRelaxDroop(activeMesh, maxTearProgress);
    } else {
      resetActiveTearState(true);
    }
  };

  pageTop.addEventListener('pointerup', endPull);
  pageTop.addEventListener('pointercancel', endPull);
}

todayBtn?.addEventListener('click', () => {
  dayOffset = 0;
  saveOffset();
  if (stubsEl) stubsEl.innerHTML = '';
  resetActiveTearState(true);
  renderSheets();
});

window.addEventListener('keydown', (e) => {
  if (autoRipping) return;
  unlockAudio();
  if (e.key === 'ArrowRight') {
    e.preventDefault();
    const pts = generateJaggedTear(true);
    animateFinishRip(true, pts, 0, 5.5, 2.2, 155, 1);
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    const pts = generateJaggedTear(false);
    animateFinishRip(false, pts, 0, -5.5, 2.2, 155, 1);
  } else if (e.key === 'ArrowDown' || e.code === 'Space') {
    e.preventDefault();
    const fl = Math.random() > 0.5;
    const pts = generateJaggedTear(fl);
    animateFinishRip(fl, pts, 0, fl ? 4.5 : -4.5, 3.2, 155, 1);
  } else if (e.key.toLowerCase() === 'r' && dayOffset !== 0) {
    dayOffset = 0;
    saveOffset();
    if (stubsEl) stubsEl.innerHTML = '';
    resetActiveTearState(true);
    renderSheets();
  }
});

renderSheets();
