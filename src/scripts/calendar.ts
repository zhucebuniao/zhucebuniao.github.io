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

const STRIP_COUNT = 9;
const SLANT_PCT = 24; // Slanted crease offset (% of sheet width from top to bottom)
const SEAM_PAD_PCT = 0.42; // Sub-pixel overlap to prevent hairline seams

const stackEl = document.getElementById('cal-stack');
const stubsEl = document.getElementById('torn-stubs');
const activeStubEl = document.getElementById('active-stub');
const tearMeshEl = document.getElementById('tear-mesh');
const pageTop = document.getElementById('page-top');
const pageUnder = document.getElementById('page-under');
const todayBtn = document.getElementById('today-btn') as HTMLButtonElement | null;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface TearPoint {
  x: number; // 0..100 (%)
  y: number; // px from top
}

interface StripRefs {
  node: HTMLElement;
  front: HTMLElement;
  back: HTMLElement;
  shade: HTMLElement;
  shadeBack: HTMLElement;
}

type Mat4 = Float64Array;

/* ---------- 4x4 Column-Major 3D Matrix Math (Exact Rodrigues Seam Chaining) ---------- */
function mat4Identity(): Mat4 {
  const m = new Float64Array(16);
  m[0] = 1;
  m[5] = 1;
  m[10] = 1;
  m[15] = 1;
  return m;
}

function mat4Multiply(a: Mat4, b: Mat4): Mat4 {
  const out = new Float64Array(16);
  for (let col = 0; col < 4; col++) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        a[row] * b0 +
        a[4 + row] * b1 +
        a[8 + row] * b2 +
        a[12 + row] * b3;
    }
  }
  return out;
}

function mat4Translate(tx: number, ty: number, tz: number): Mat4 {
  const m = mat4Identity();
  m[12] = tx;
  m[13] = ty;
  m[14] = tz;
  return m;
}

function mat4RotateAxis(ux: number, uy: number, uz: number, rad: number): Mat4 {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const t = 1 - c;
  const m = mat4Identity();
  m[0] = t * ux * ux + c;
  m[1] = t * ux * uy + s * uz;
  m[2] = t * ux * uz - s * uy;
  m[4] = t * ux * uy - s * uz;
  m[5] = t * uy * uy + c;
  m[6] = t * uy * uz + s * ux;
  m[8] = t * ux * uz + s * uy;
  m[9] = t * uy * uz - s * ux;
  m[10] = t * uz * uz + c;
  return m;
}

function mat4RotateAroundLine(
  px: number,
  py: number,
  ux: number,
  uy: number,
  uz: number,
  rad: number,
): Mat4 {
  if (Math.abs(rad) < 1e-5) return mat4Identity();
  return mat4Multiply(
    mat4Translate(px, py, 0),
    mat4Multiply(mat4RotateAxis(ux, uy, uz, rad), mat4Translate(-px, -py, 0)),
  );
}

function mat4ToCSS(m: Mat4): string {
  const parts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const v = Math.abs(m[i]) < 1e-6 ? 0 : m[i];
    parts.push(v.toFixed(5));
  }
  return `matrix3d(${parts.join(',')})`;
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

/* ---------- Jagged Tear Geometry & Slanted Strip Clipping ---------- */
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
  const cx = Math.max(0, Math.min(100, x));
  if (cx <= pts[0].x) return pts[0].y;
  const last = pts[pts.length - 1];
  if (cx >= last.x) return last.y;

  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (cx >= a.x && cx <= b.x) {
      const t = b.x === a.x ? 0 : (cx - a.x) / (b.x - a.x);
      return a.y + (b.y - a.y) * t;
    }
  }
  return 9;
}

function getStripBounds(index: number, fromLeft: boolean): { xLTop: number; xRTop: number; xLBot: number; xRBot: number } {
  const span = 100 + SLANT_PCT;
  const step = span / STRIP_COUNT;
  if (fromLeft) {
    const xLTop = index * step;
    const xRTop = (index + 1) * step;
    return { xLTop, xRTop, xLBot: xLTop - SLANT_PCT, xRBot: xRTop - SLANT_PCT };
  } else {
    const xLTop = -SLANT_PCT + index * step;
    const xRTop = -SLANT_PCT + (index + 1) * step;
    return { xLTop, xRTop, xLBot: xLTop + SLANT_PCT, xRBot: xRTop + SLANT_PCT };
  }
}

function buildStripPolygons(
  index: number,
  pts: TearPoint[],
  progress: number,
  fromLeft: boolean,
  sheetHeight: number,
): { front: string; back: string } {
  const { xLTop, xRTop, xLBot, xRBot } = getStripBounds(index, fromLeft);
  const slantDir = fromLeft ? -1 : 1;
  const xA = xLTop - SEAM_PAD_PCT;
  const xB = xRTop + SEAM_PAD_PCT;
  const cutX = fromLeft ? progress * 100 : (1 - progress) * 100;
  const fullTorn = progress >= 0.998;

  const isTornAt = (x: number): boolean => {
    if (fullTorn) return true;
    if (progress <= 0.002) return false;
    return fromLeft ? x <= cutX : x >= cutX;
  };

  const verts: Array<[number, string]> = [];
  const yLeft = isTornAt(xA) ? sampleTearY(pts, xA) : 0;
  const xLeftAtY = xA + slantDir * SLANT_PCT * (yLeft / Math.max(1, sheetHeight));
  verts.push([xLeftAtY, `${yLeft.toFixed(1)}px`]);

  // Add interior jagged points and the active tear frontier step
  if (fromLeft) {
    for (const p of pts) {
      if (p.x > xA && p.x < xB && (fullTorn || p.x < cutX)) {
        verts.push([p.x, `${p.y.toFixed(1)}px`]);
      }
    }
    if (!fullTorn && cutX > xA && cutX < xB) {
      const cy = sampleTearY(pts, cutX);
      verts.push([cutX, `${cy.toFixed(1)}px`]);
      verts.push([cutX, '0px']);
    }
  } else {
    if (!fullTorn && cutX > xA && cutX < xB) {
      const cy = sampleTearY(pts, cutX);
      verts.push([cutX, '0px']);
      verts.push([cutX, `${cy.toFixed(1)}px`]);
    }
    for (const p of pts) {
      if (p.x > xA && p.x < xB && (fullTorn || p.x > cutX)) {
        verts.push([p.x, `${p.y.toFixed(1)}px`]);
      }
    }
  }

  const yRight = isTornAt(xB) ? sampleTearY(pts, xB) : 0;
  const xRightAtY = xB + slantDir * SLANT_PCT * (yRight / Math.max(1, sheetHeight));
  verts.push([xRightAtY, `${yRight.toFixed(1)}px`]);

  // Close slanted bottom corners
  verts.push([xRBot + SEAM_PAD_PCT, '100%']);
  verts.push([xLBot - SEAM_PAD_PCT, '100%']);

  const front = `polygon(${verts.map(([x, y]) => `${x.toFixed(2)}% ${y}`).join(', ')})`;
  const back = `polygon(${verts
    .slice()
    .reverse()
    .map(([x, y]) => `${(100 - x).toFixed(2)}% ${y}`)
    .join(', ')})`;

  return { front, back };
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

/* ---------- 3D Strip Mesh Builder & Wrinkle Kinematics ---------- */
let meshStrips: StripRefs[] = [];
let castShadowEl: HTMLElement | null = null;

function createStripBackEl(sourceSheet: HTMLElement): HTMLElement {
  const back = document.createElement('div');
  back.className = 'strip-face strip-back';
  back.dataset.weekend = sourceSheet.dataset.weekend ?? 'false';

  const dayNum = sourceSheet.querySelector('[data-field="dayNum"]')?.textContent ?? '';
  const cnDay = sourceSheet.querySelector('[data-field="cnDay"]')?.textContent ?? '';
  const wdCN = sourceSheet.querySelector('[data-field="wdCN"]')?.textContent ?? '';

  const ghost = document.createElement('div');
  ghost.className = 'strip-back-ghost';
  ghost.innerHTML = `
    <div class="back-ghost-num">${dayNum}</div>
    <div class="back-ghost-banner"><span>${cnDay}</span><span>${wdCN}</span></div>
    <div class="back-ghost-frame"></div>
    <div class="back-ghost-foot"></div>
  `;
  const shadeBack = document.createElement('div');
  shadeBack.className = 'strip-shade-back';

  back.appendChild(ghost);
  back.appendChild(shadeBack);
  return back;
}

function rebuildTearMeshFromTop() {
  if (!tearMeshEl || !pageTop) return;
  tearMeshEl.innerHTML = '';
  meshStrips = [];

  const shadow = document.createElement('div');
  shadow.className = 'tear-cast-shadow';
  tearMeshEl.appendChild(shadow);
  castShadowEl = shadow;

  for (let i = 0; i < STRIP_COUNT; i++) {
    const node = document.createElement('div');
    node.className = 'mesh-strip';

    const front = pageTop.cloneNode(true) as HTMLElement;
    front.removeAttribute('id');
    front.removeAttribute('tabindex');
    front.classList.remove('page-top', 'is-mesh-active');
    front.classList.add('strip-face', 'strip-front');
    front.style.opacity = '1';

    const shade = document.createElement('div');
    shade.className = 'strip-shade';
    front.appendChild(shade);

    const back = createStripBackEl(pageTop);
    const shadeBack = back.querySelector('.strip-shade-back') as HTMLElement;

    node.appendChild(front);
    node.appendChild(back);
    tearMeshEl.appendChild(node);

    meshStrips.push({ node, front, back, shade, shadeBack });
  }
}

interface MeshPoseParams {
  strips: StripRefs[];
  pts: TearPoint[];
  progress: number;
  fromLeft: boolean;
  tension: number; // 0..1 active hand pull tension
  wrinklePhase: number;
  wrinkleAmp: number;
  width: number;
  height: number;
  updateClips: boolean;
  extraAngles?: number[]; // Optional per-strip angular overrides/flutter
  anchorLift?: number; // 0..1 gentle detach strain near end
}

// Compute Rodrigues strip transforms + per-strip 3D crease shading; returns per-seam angles for seamless handoff
function applyWrinkledMeshPose(params: MeshPoseParams): number[] {
  const {
    strips,
    pts,
    progress,
    fromLeft,
    tension,
    wrinklePhase,
    wrinkleAmp,
    width,
    height,
    updateClips,
    extraAngles,
    anchorLift = 0,
  } = params;

  const dirSign = fromLeft ? 1 : -1;
  const slantPx = -dirSign * (SLANT_PCT / 100) * width;
  const axisLen = Math.hypot(slantPx, height);
  const ux = slantPx / axisLen;
  const uy = height / axisLen;

  const cutX = fromLeft ? progress * 100 : (1 - progress) * 100;
  const creaseAngleCss = fromLeft ? '164deg' : '16deg';

  // Overhead top-left directional room light
  const lx = -0.36;
  const ly = -0.38;
  const lz = 0.85;

  const seamAngles = new Array<number>(STRIP_COUNT).fill(0);
  const matrices = new Array<Mat4>(STRIP_COUNT);

  // Subtle base strain only when tearing past 82% so untorn anchor stays rock-solid pinned earlier
  let chainMat = mat4Identity();
  if (anchorLift > 0.001) {
    const px = fromLeft ? width : 0;
    chainMat = mat4Multiply(
      mat4Translate(dirSign * anchorLift * 14, anchorLift * 12, anchorLift * 10),
      mat4RotateAroundLine(px, 0, ux, uy, 0, dirSign * anchorLift * 0.14),
    );
  }

  // Traverse from pinned anchor strip outward to the torn free edge
  for (let step = 0; step < STRIP_COUNT; step++) {
    const idx = fromLeft ? STRIP_COUNT - 1 - step : step;
    const { xLTop, xRTop } = getStripBounds(idx, fromLeft);
    const seamX = fromLeft ? xRTop : xLTop;

    if (step > 0) {
      // Determine how free this seam is relative to the active tear frontier
      const distPastTear = fromLeft ? cutX - seamX : seamX - cutX;
      const freeFactor = Math.max(0, Math.min(1, (distPastTear + 9) / 16));

      let rad = 0;
      if (extraAngles) {
        rad = extraAngles[idx];
      } else if (freeFactor > 0.001) {
        // Peak crease bend right near the tear frontier + smooth paper curl behind it
        const frontierBoost = Math.exp(-Math.pow((distPastTear - 6) / 18, 2));
        const baseCurlDeg = (3.8 + tension * 5.8 + frontierBoost * (4.5 + tension * 5.5)) * freeFactor;

        // Multi-harmonic alternating buckling ridges = physical 3D thin-paper wrinkles!
        const harmonic1 = Math.sin(idx * 2.25 + wrinklePhase);
        const harmonic2 = Math.cos(idx * 3.85 - wrinklePhase * 1.4);
        const buckleDeg =
          (harmonic1 * 0.68 + harmonic2 * 0.42) *
          wrinkleAmp *
          (0.42 + tension * 0.85 + frontierBoost * 0.55) *
          freeFactor;

        rad = dirSign * ((baseCurlDeg + buckleDeg) * Math.PI) / 180;
      }

      seamAngles[idx] = rad;
      if (Math.abs(rad) > 1e-5) {
        const seamPx = (seamX / 100) * width;
        chainMat = mat4Multiply(chainMat, mat4RotateAroundLine(seamPx, 0, ux, uy, 0, rad));
      }
    }

    matrices[idx] = chainMat;
  }

  // Apply transforms, clips, and real-time 3D normal lighting to each strip
  for (let idx = 0; idx < STRIP_COUNT; idx++) {
    const strip = strips[idx];
    const m = matrices[idx];
    strip.node.style.transform = mat4ToCSS(m);

    if (updateClips) {
      const polys = buildStripPolygons(idx, pts, progress, fromLeft, height);
      strip.front.style.clipPath = polys.front;
      strip.back.style.clipPath = polys.back;
    }

    // World surface normal is column 2 of the transform matrix
    const nx = m[8];
    const ny = m[9];
    const nz = m[10];
    const dot = nx * lx + ny * ly + nz * lz;
    const baseDot = lz; // flat sheet normal (0,0,1) dot L
    const delta = dot - baseDot;

    // Emphasize local wrinkle curvature contrast between adjacent strips
    const localCrease = Math.min(1, Math.abs(seamAngles[idx]) / 0.24);
    const { xLTop, xRTop } = getStripBounds(idx, fromLeft);
    const midX = (xLTop + xRTop) * 0.5;
    const nearTear = Math.exp(-Math.pow((midX - cutX) / 22, 2));
    const stressVis = Math.min(1, (localCrease * 0.65 + nearTear * tension * 0.85) * (progress > 0.02 ? 1 : 0));

    const darkAlpha = Math.max(0, Math.min(0.42, -delta * 0.72 + localCrease * 0.14));
    const liteAlpha = Math.max(0, Math.min(0.36, delta * 0.78 + localCrease * 0.12));

    strip.shade.style.setProperty('--wr-angle', creaseAngleCss);
    strip.shade.style.setProperty('--sh-dark', darkAlpha.toFixed(3));
    strip.shade.style.setProperty('--sh-lite', liteAlpha.toFixed(3));
    strip.shade.style.setProperty('--wr-stress', stressVis.toFixed(3));

    // Back-face lighting uses flipped normal (-nx, -ny, -nz)
    const backDelta = -dot - baseDot;
    const backDark = Math.max(0, Math.min(0.36, -backDelta * 0.55 + localCrease * 0.08));
    const backLite = Math.max(0, Math.min(0.28, backDelta * 0.6));
    strip.shadeBack.style.setProperty('--wr-angle', creaseAngleCss);
    strip.shadeBack.style.setProperty('--sh-back-dark', backDark.toFixed(3));
    strip.shadeBack.style.setProperty('--sh-back-lite', backLite.toFixed(3));
  }

  // Update projected shadow on underlying sheet
  if (castShadowEl && !extraAngles) {
    castShadowEl.style.opacity = Math.min(0.95, progress * 1.15).toFixed(3);
    const shX = fromLeft ? Math.max(12, progress * 68) : Math.min(88, 100 - progress * 68);
    castShadowEl.style.setProperty('--sh-x', `${shX.toFixed(1)}%`);
    castShadowEl.style.setProperty('--sh-y', `${(34 + progress * 24).toFixed(1)}%`);
  }

  return seamAngles;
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

/* ---------- State, Seamless Off-Screen Paper Fall & Interactive Kinematics ---------- */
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
  if (!reducedMotion) {
    rebuildTearMeshFromTop();
  }
  if (todayBtn) {
    todayBtn.hidden = dayOffset === 0;
  }
}

function spawnSeamlessFallingMesh(
  pts: TearPoint[],
  fromLeft: boolean,
  initialAngles: number[],
  initialAnchorLift: number,
  vx: number,
  vy: number,
) {
  if (!stackEl || !tearMeshEl || reducedMotion) return;

  const rect = stackEl.getBoundingClientRect();
  const width = rect.width || 360;
  const height = rect.height || 490;

  // Clone the exact deformed 3D strip mesh so detachment has ZERO jump or pivot teleport
  const wrap = document.createElement('div');
  wrap.className = 'falling-mesh-wrap';

  const fallingStrips: StripRefs[] = [];
  for (const s of meshStrips) {
    const nodeClone = s.node.cloneNode(true) as HTMLElement;
    const front = nodeClone.querySelector('.strip-front') as HTMLElement;
    const back = nodeClone.querySelector('.strip-back') as HTMLElement;
    const shade = nodeClone.querySelector('.strip-shade') as HTMLElement;
    const shadeBack = nodeClone.querySelector('.strip-shade-back') as HTMLElement;
    wrap.appendChild(nodeClone);
    fallingStrips.push({ node: nodeClone, front, back, shade, shadeBack });
  }

  // Ensure all strips are clipped to 100% detached jagged top edge
  applyWrinkledMeshPose({
    strips: fallingStrips,
    pts,
    progress: 1,
    fromLeft,
    tension: 0.4,
    wrinklePhase: activeWrinklePhase,
    wrinkleAmp: activeWrinkleAmp,
    width,
    height,
    updateClips: true,
    extraAngles: initialAngles,
    anchorLift: initialAnchorLift,
  });

  stackEl.appendChild(wrap);

  const dirSign = fromLeft ? 1 : -1;
  let x = 0;
  let y = 0;
  let z = 0;
  let roll = 0;
  let pitch = 0;
  let yaw = 0;

  // Inherit hand fling velocity gently, without rigid cannonball launch
  let velX = Math.max(-14, Math.min(14, vx * 0.58)) + dirSign * 1.4;
  let velY = Math.max(1.2, Math.min(12, vy * 0.45 + 1.6));
  const yawSpeed = dirSign * (1.55 + Math.random() * 1.15);
  const flutterFreq = 0.0062 + Math.random() * 0.0018;
  const flutterPhase0 = Math.random() * Math.PI * 2;
  const waveSeed = Math.random() * Math.PI * 2;

  const exitBottomY = window.innerHeight - rect.top + 180;
  const exitSideX = window.innerWidth + 180;

  let elapsed = 0;
  let last = performance.now();

  function step(now: number) {
    const dt = Math.min(32, now - last);
    last = now;
    const f = dt / 16;
    elapsed += dt;

    // Leaf-fall aerodynamics: air drag, buoyant pendulum sway, natural off-screen exit
    const phase = elapsed * flutterFreq + flutterPhase0;
    const swayAccel = Math.sin(phase);
    const liftFactor = 0.65 + 0.35 * Math.abs(Math.cos(phase));

    velY = Math.min(16.5, velY + 0.34 * liftFactor * f);
    velX = velX * Math.pow(0.978, f) + swayAccel * 0.24 * f;

    x += (velX + swayAccel * 2.1) * f;
    y += velY * f;
    z = Math.min(95, z + 0.75 * f);

    // Gentle aerodynamic banking & turning instead of stiff card spin
    roll += (Math.cos(phase) * 0.95 - dirSign * 0.22) * f;
    pitch += (0.48 + Math.sin(phase * 1.3) * 0.32) * f;
    yaw += yawSpeed * f;

    // Living mid-air cloth/paper flutter: sharp tear creases relax into a traveling air wave
    const relax = Math.exp(-elapsed / 440);
    const airWaveAmp = 0.115 * (1 - Math.exp(-elapsed / 220));
    const curAngles = new Array<number>(STRIP_COUNT);
    for (let i = 0; i < STRIP_COUNT; i++) {
      const wave = Math.sin(elapsed * 0.011 - i * 0.58 + waveSeed) * airWaveAmp;
      curAngles[i] = initialAngles[i] * (0.28 + 0.72 * relax) + wave;
    }

    applyWrinkledMeshPose({
      strips: fallingStrips,
      pts,
      progress: 1,
      fromLeft,
      tension: 0.25 * relax,
      wrinklePhase: activeWrinklePhase,
      wrinkleAmp: activeWrinkleAmp,
      width,
      height,
      updateClips: false,
      extraAngles: curAngles,
      anchorLift: initialAnchorLift * relax,
    });

    wrap.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateZ(${roll.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg) rotateX(${pitch.toFixed(2)}deg)`;

    // Keep full opacity while visible; remove once physically fallen completely off-screen
    if (elapsed > 2100) {
      wrap.style.opacity = Math.max(0, 1 - (elapsed - 2100) / 450).toFixed(3);
    }

    const offScreen = y > exitBottomY || Math.abs(x) > exitSideX || elapsed > 2600;
    if (!offScreen) {
      requestAnimationFrame(step);
    } else {
      wrap.remove();
    }
  }

  requestAnimationFrame(step);
}

/* ---------- Interactive State & Rip Animators ---------- */
let dragging = false;
let autoRipping = false;
let startPtrX = 0;
let startPtrY = 0;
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
let activeWrinklePhase = 0;
let activeWrinkleAmp = 8.5;
let lastTension = 0;
let lastSeamAngles: number[] = new Array<number>(STRIP_COUNT).fill(0);
let lastAnchorLift = 0;
let lastHapticMilestone = 0;
let settleRaf: number | null = null;

function cancelSettleAnim() {
  if (settleRaf !== null) {
    cancelAnimationFrame(settleRaf);
    settleRaf = null;
  }
}

function showMeshLayer() {
  if (!tearMeshEl || !pageTop || reducedMotion) return;
  tearMeshEl.classList.add('is-visible');
  pageTop.classList.add('is-mesh-active');
}

function hideMeshLayer() {
  if (!tearMeshEl || !pageTop) return;
  tearMeshEl.classList.remove('is-visible');
  pageTop.classList.remove('is-mesh-active');
  if (castShadowEl) castShadowEl.style.opacity = '0';
}

function resetActiveTearState() {
  cancelSettleAnim();
  dragging = false;
  autoRipping = false;
  maxTearProgress = 0;
  dragStartTearProgress = 0;
  directionLocked = false;
  activeTearPts = [];
  lastTension = 0;
  lastAnchorLift = 0;
  lastSeamAngles = new Array<number>(STRIP_COUNT).fill(0);
  lastHapticMilestone = 0;
  stopContinuousTearAudio();

  if (activeStubEl) {
    activeStubEl.style.clipPath = 'polygon(0 0, 0 0, 0 0)';
  }
  hideMeshLayer();
}

function completeDetachment(
  fromLeft: boolean,
  pts: TearPoint[],
  angles: number[],
  anchorLift: number,
  vx: number,
  vy: number,
  snapSoundIntensity: number,
) {
  stopContinuousTearAudio();
  if (snapSoundIntensity > 0) {
    playPaperTear(snapSoundIntensity);
  }
  if ('vibrate' in navigator) {
    navigator.vibrate(14);
  }

  addTornStub(pts);
  spawnSeamlessFallingMesh(pts, fromLeft, angles, anchorLift, vx, vy);
  resetActiveTearState();

  dayOffset += 1;
  saveOffset();
  renderSheets();
}

// Smoothly zip-rip the remaining top edge (used for fast flicks & keyboard triggers so paper always visibly tears)
function animateRipToDetach(fromLeft: boolean, startVx = 0, startVy = 4, soundIntensity = 0.85) {
  if (autoRipping) return;
  cancelSettleAnim();
  dragging = false;
  stopContinuousTearAudio();

  if (reducedMotion || !stackEl) {
    const pts = activeTearPts.length ? activeTearPts : generateJaggedTear(fromLeft);
    completeDetachment(fromLeft, pts, new Array<number>(STRIP_COUNT).fill(0), 0, startVx, startVy, soundIntensity);
    return;
  }

  autoRipping = true;
  if (activeTearPts.length === 0) {
    tearFromLeft = fromLeft;
    activeTearPts = generateJaggedTear(fromLeft);
    activeWrinklePhase = Math.random() * Math.PI * 2;
    activeWrinkleAmp = 7.5 + Math.random() * 4.5;
  }

  showMeshLayer();
  if (soundIntensity > 0) {
    playPaperTear(soundIntensity);
  }

  const startProg = maxTearProgress;
  const pts = activeTearPts;
  const fl = tearFromLeft;
  const duration = Math.max(95, (1 - startProg) * 210);
  const rect = stackEl.getBoundingClientRect();
  const width = rect.width || 360;
  const height = rect.height || 490;
  const t0 = performance.now();

  function tick(now: number) {
    const u = Math.min(1, (now - t0) / duration);
    // Ease-in acceleration like a quick decisive paper tear
    const eased = u * u * (2 - u);
    const prog = startProg + (1 - startProg) * eased;
    const tension = Math.min(1, 0.55 + eased * 0.45);
    const anchorLift = Math.max(0, (prog - 0.82) / 0.18);

    const angles = applyWrinkledMeshPose({
      strips: meshStrips,
      pts,
      progress: prog,
      fromLeft: fl,
      tension,
      wrinklePhase: activeWrinklePhase,
      wrinkleAmp: activeWrinkleAmp,
      width,
      height,
      updateClips: true,
      anchorLift,
    });

    if (activeStubEl) {
      activeStubEl.style.clipPath = buildActiveStubClip(pts, prog, fl);
    }

    if (u < 1) {
      requestAnimationFrame(tick);
    } else {
      completeDetachment(fl, pts, angles, anchorLift, startVx, startVy, 0);
    }
  }

  requestAnimationFrame(tick);
}

// Smoothly relax a partially torn flap when the user lets go before detaching
function settlePartialTear() {
  if (!stackEl) return;
  cancelSettleAnim();
  const rect = stackEl.getBoundingClientRect();
  const width = rect.width || 360;
  const height = rect.height || 490;
  const startTension = lastTension;
  const targetTension = Math.min(0.32, 0.08 + maxTearProgress * 0.25);
  const startLift = lastAnchorLift;
  const t0 = performance.now();
  const dur = 260;

  function step(now: number) {
    const u = Math.min(1, (now - t0) / dur);
    const ease = 1 - Math.pow(1 - u, 3);
    lastTension = startTension + (targetTension - startTension) * ease;
    lastAnchorLift = startLift * (1 - ease);

    lastSeamAngles = applyWrinkledMeshPose({
      strips: meshStrips,
      pts: activeTearPts,
      progress: maxTearProgress,
      fromLeft: tearFromLeft,
      tension: lastTension,
      wrinklePhase: activeWrinklePhase,
      wrinkleAmp: activeWrinkleAmp,
      width,
      height,
      updateClips: false,
      anchorLift: lastAnchorLift,
    });

    if (u < 1) {
      settleRaf = requestAnimationFrame(step);
    } else {
      settleRaf = null;
    }
  }

  settleRaf = requestAnimationFrame(step);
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
    cancelSettleAnim();
    pageTop.setPointerCapture(e.pointerId);

    dragging = true;
    startPtrX = e.clientX;
    startPtrY = e.clientY;
    lastX = e.clientX;
    lastY = e.clientY;
    lastTime = performance.now();
    velX = 0;
    velY = 0;

    if (!directionLocked || activeTearPts.length === 0) {
      const rect = pageTop.getBoundingClientRect();
      tearFromLeft = e.clientX - rect.left < rect.width * 0.5;
      activeTearPts = generateJaggedTear(tearFromLeft);
      activeWrinklePhase = Math.random() * Math.PI * 2;
      activeWrinkleAmp = 7.5 + Math.random() * 4.5;
      maxTearProgress = 0;
      lastHapticMilestone = 0;
    }
    dragStartTearProgress = maxTearProgress;
    startContinuousTearAudio();
  });

  pageTop.addEventListener('pointermove', (e) => {
    if (!dragging || autoRipping || !stackEl) return;
    const rawDx = e.clientX - startPtrX;
    const rawDy = Math.max(0, e.clientY - startPtrY);

    if (!directionLocked && Math.abs(rawDx) > 12) {
      const nextFromLeft = rawDx > 0;
      if (nextFromLeft !== tearFromLeft) {
        tearFromLeft = nextFromLeft;
        activeTearPts = generateJaggedTear(tearFromLeft);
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
    const dragProg = Math.min(1, dragStartTearProgress + pullDist / 215);

    // Irreversible rip: fibers stay torn even if finger moves back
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

    if (maxTearProgress > 0.015) {
      showMeshLayer();
      const rect = stackEl.getBoundingClientRect();
      const width = rect.width || 360;
      const height = rect.height || 490;

      // Tension responds to active pulling distance & velocity, tightening wrinkles under strain
      const speedBoost = Math.min(0.35, Math.hypot(velX, velY) * 0.018);
      lastTension = Math.min(1, Math.min(0.85, pullDist / 160) + speedBoost);
      lastAnchorLift = Math.max(0, (maxTearProgress - 0.82) / 0.18);

      lastSeamAngles = applyWrinkledMeshPose({
        strips: meshStrips,
        pts: activeTearPts,
        progress: maxTearProgress,
        fromLeft: tearFromLeft,
        tension: lastTension,
        wrinklePhase: activeWrinklePhase,
        wrinkleAmp: activeWrinkleAmp,
        width,
        height,
        updateClips: true,
        anchorLift: lastAnchorLift,
      });

      if (activeStubEl) {
        activeStubEl.style.clipPath = buildActiveStubClip(activeTearPts, maxTearProgress, tearFromLeft);
      }
    }

    // Detach immediately when torn almost all the way through
    if (maxTearProgress >= 0.95) {
      completeDetachment(
        tearFromLeft,
        activeTearPts,
        lastSeamAngles,
        lastAnchorLift,
        velX,
        velY,
        0.5,
      );
    }
  });

  const endPull = () => {
    if (!dragging || autoRipping) return;
    dragging = false;
    stopContinuousTearAudio();

    const fastFlick = (Math.abs(velX) > 10.5 || velY > 10.5) && maxTearProgress > 0.24;
    const shouldTear = maxTearProgress >= 0.68 || fastFlick;

    if (shouldTear) {
      const remainingSound = Math.max(0.45, 1 - maxTearProgress);
      animateRipToDetach(tearFromLeft, velX, velY, remainingSound);
    } else if (maxTearProgress > 0.03) {
      // Relax tension while leaving the wrinkled partially torn flap hanging
      settlePartialTear();
    } else {
      resetActiveTearState();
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
    animateRipToDetach(true, 3.5, 4.5, 0.95);
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    animateRipToDetach(false, -3.5, 4.5, 0.95);
  } else if (e.key === 'ArrowDown' || e.code === 'Space') {
    e.preventDefault();
    const fl = Math.random() > 0.5;
    animateRipToDetach(fl, fl ? 2.5 : -2.5, 5, 0.95);
  } else if (e.key.toLowerCase() === 'r' && dayOffset !== 0) {
    dayOffset = 0;
    saveOffset();
    if (stubsEl) stubsEl.innerHTML = '';
    resetActiveTearState();
    renderSheets();
  }
});

renderSheets();
