type Axis = 'x' | 'y' | 'z';
type Mat3 = [number, number, number, number, number, number, number, number, number];

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Move {
  axis: Axis;
  layer: -1 | 0 | 1;
  dir: 1 | -1;
}

interface Cubie {
  pos: [number, number, number];
  mat: Mat3;
  stickers: Partial<Record<'px' | 'nx' | 'py' | 'ny' | 'pz' | 'nz', [number, number, number]>>;
  shatterVel?: Vec3;
  shatterAxis?: Vec3;
  shatterSpin?: number;
}

interface RenderFace {
  pts: Array<{ x: number; y: number }>;
  stickerPts?: Array<{ x: number; y: number }>;
  stickerColor?: [number, number, number];
  shade: number;
  spec: number;
  depth: number;
  alpha: number;
}

const COLORS: Record<'px' | 'nx' | 'py' | 'ny' | 'pz' | 'nz', [number, number, number]> = {
  py: [238, 241, 246], // Top: Cool Ivory
  ny: [226, 168, 50],  // Bottom: Warm Amber
  pz: [47, 143, 107],  // Front: Deep Emerald
  nz: [58, 111, 216],  // Back: Cobalt Blue
  px: [214, 69, 69],   // Right: Crimson
  nx: [224, 120, 52],  // Left: Burnt Orange
};

const BODY_COLOR: [number, number, number] = [12, 14, 20];

const FACE_DEFS: Array<{
  key: 'px' | 'nx' | 'py' | 'ny' | 'pz' | 'nz';
  normal: Vec3;
  u: Vec3;
  v: Vec3;
}> = [
  { key: 'px', normal: { x: 1, y: 0, z: 0 }, u: { x: 0, y: 1, z: 0 }, v: { x: 0, y: 0, z: 1 } },
  { key: 'nx', normal: { x: -1, y: 0, z: 0 }, u: { x: 0, y: -1, z: 0 }, v: { x: 0, y: 0, z: 1 } },
  { key: 'py', normal: { x: 0, y: -1, z: 0 }, u: { x: 1, y: 0, z: 0 }, v: { x: 0, y: 0, z: 1 } },
  { key: 'ny', normal: { x: 0, y: 1, z: 0 }, u: { x: 1, y: 0, z: 0 }, v: { x: 0, y: 0, z: -1 } },
  { key: 'pz', normal: { x: 0, y: 0, z: 1 }, u: { x: 1, y: 0, z: 0 }, v: { x: 0, y: 1, z: 0 } },
  { key: 'nz', normal: { x: 0, y: 0, z: -1 }, u: { x: -1, y: 0, z: 0 }, v: { x: 0, y: 1, z: 0 } },
];

/* ---------- Mobile-Ready Web Audio Synthesizer ---------- */
let audioCtx: AudioContext | null = null;
let masterNode: AudioNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let audioUnlocked = false;

function initAudioContext(): AudioContext | null {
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
      const len = Math.floor(audioCtx.sampleRate * 0.25);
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
  const ac = initAudioContext();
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
  const ac = initAudioContext();
  if (!ac || !masterNode) return;
  if (ac.state === 'running') {
    fn(ac, masterNode);
  } else if (ac.state === 'suspended') {
    void ac
      .resume()
      .then(() => {
        if (ac.state === 'running' && masterNode) {
          fn(ac, masterNode);
        }
      })
      .catch(() => {});
  }
}

function playTick(isSolving: boolean) {
  withAudio((ac, dest) => {
    const now = ac.currentTime;

    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isSolving ? 320 : 380, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.045);
    gain.gain.setValueAtTime(isSolving ? 0.22 : 0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.06);

    if (noiseBuffer) {
      const src = ac.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = isSolving ? 1600 : 2200;
      filter.Q.value = 1.8;
      const nGain = ac.createGain();
      nGain.gain.setValueAtTime(0.12, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(dest);
      src.start(now);
      src.stop(now + 0.036);
    }
  });
}

function playCharge() {
  withAudio((ac, dest) => {
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.2);
    gain.gain.setValueAtTime(0.005, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.16);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.23);
  });
}

function playShatter() {
  withAudio((ac, dest) => {
    const now = ac.currentTime;

    // Punchy mid-low impact audible on phone speakers
    const punch = ac.createOscillator();
    const punchGain = ac.createGain();
    punch.type = 'sine';
    punch.frequency.setValueAtTime(220, now);
    punch.frequency.exponentialRampToValueAtTime(64, now + 0.42);
    punchGain.gain.setValueAtTime(0.42, now);
    punchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    punch.connect(punchGain);
    punchGain.connect(dest);
    punch.start(now);
    punch.stop(now + 0.48);

    // Crisp transient noise burst
    if (noiseBuffer) {
      const src = ac.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1100;
      filter.Q.value = 1.0;
      const nGain = ac.createGain();
      nGain.gain.setValueAtTime(0.28, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(dest);
      src.start(now);
      src.stop(now + 0.24);
    }

    // Scattered crystalline fragment pings
    const freqs = [820, 1140, 1480, 1880, 2360];
    freqs.forEach((f, idx) => {
      const delay = idx * 0.036;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + delay);
      osc.frequency.exponentialRampToValueAtTime(f * 0.76, now + delay + 0.2);
      g.gain.setValueAtTime(0.09, now + delay);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.24);
      osc.connect(g);
      g.connect(dest);
      osc.start(now + delay);
      osc.stop(now + delay + 0.26);
    });
  });
}

/* ---------- 3D Math Helpers ---------- */
function rotMat(axis: Axis, angle: number): Mat3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  if (axis === 'x') return [1, 0, 0, 0, c, -s, 0, s, c];
  if (axis === 'y') return [c, 0, s, 0, 1, 0, -s, 0, c];
  return [c, -s, 0, s, c, 0, 0, 0, 1];
}

function rotAxisAngle(axis: Vec3, angle: number): Mat3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const t = 1 - c;
  const { x, y, z } = axis;
  return [
    t * x * x + c,     t * x * y - s * z, t * x * z + s * y,
    t * x * y + s * z, t * y * y + c,     t * y * z - s * x,
    t * x * z - s * y, t * y * z + s * x, t * z * z + c,
  ];
}

function mulMat(a: Mat3, b: Mat3): Mat3 {
  return [
    a[0] * b[0] + a[1] * b[3] + a[2] * b[6],
    a[0] * b[1] + a[1] * b[4] + a[2] * b[7],
    a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
    a[3] * b[0] + a[4] * b[3] + a[5] * b[6],
    a[3] * b[1] + a[4] * b[4] + a[5] * b[7],
    a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
    a[6] * b[0] + a[7] * b[3] + a[8] * b[6],
    a[6] * b[1] + a[7] * b[4] + a[8] * b[7],
    a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
  ];
}

function mulVec(m: Mat3, v: Vec3): Vec3 {
  return {
    x: m[0] * v.x + m[1] * v.y + m[2] * v.z,
    y: m[3] * v.x + m[4] * v.y + m[5] * v.z,
    z: m[6] * v.x + m[7] * v.y + m[8] * v.z,
  };
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function buildCubies(): Cubie[] {
  const list: Cubie[] = [];
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue;
        const stickers: Cubie['stickers'] = {};
        if (x === 1) stickers.px = COLORS.px;
        if (x === -1) stickers.nx = COLORS.nx;
        if (y === -1) stickers.py = COLORS.py;
        if (y === 1) stickers.ny = COLORS.ny;
        if (z === 1) stickers.pz = COLORS.pz;
        if (z === -1) stickers.nz = COLORS.nz;
        list.push({
          pos: [x, y, z],
          mat: [1, 0, 0, 0, 1, 0, 0, 0, 1],
          stickers,
        });
      }
    }
  }
  return list;
}

function generateScramble(length: number): Move[] {
  const axes: Axis[] = ['x', 'y', 'z'];
  const layers: Array<-1 | 0 | 1> = [-1, 0, 1];
  const dirs: Array<1 | -1> = [1, -1];
  const moves: Move[] = [];
  let prevAxis: Axis | null = null;

  for (let i = 0; i < length; i++) {
    const candidates = axes.filter((a) => a !== prevAxis);
    const axis = candidates[Math.floor(Math.random() * candidates.length)];
    const layer = layers[Math.floor(Math.random() * layers.length)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    moves.push({ axis, layer, dir });
    prevAxis = axis;
  }
  return moves;
}

function easeScramble(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function easeMagneticOvershoot(t: number): number {
  if (t >= 1) return 1;
  const c1 = 1.18;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function drawRoundedQuad(
  ctx: CanvasRenderingContext2D,
  pts: Array<{ x: number; y: number }>,
  radiusRatio: number,
) {
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const prev = pts[(i + 3) % 4];
    const curr = pts[i];
    const next = pts[(i + 1) % 4];
    const p1x = curr.x + (prev.x - curr.x) * radiusRatio;
    const p1y = curr.y + (prev.y - curr.y) * radiusRatio;
    const p2x = curr.x + (next.x - curr.x) * radiusRatio;
    const p2y = curr.y + (next.y - curr.y) * radiusRatio;
    if (i === 0) {
      ctx.moveTo(p1x, p1y);
    } else {
      ctx.lineTo(p1x, p1y);
    }
    ctx.quadraticCurveTo(curr.x, curr.y, p2x, p2y);
  }
  ctx.closePath();
}

const canvas = document.getElementById('cube-canvas') as HTMLCanvasElement | null;
const ctx = canvas?.getContext('2d');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const nextUrl = canvas?.dataset.nextUrl || '/2048/';

if (canvas && ctx) {
  const cubies = buildCubies();

  type Phase = 'INTRO_PAUSE' | 'SCRAMBLING' | 'THINK_PAUSE' | 'SOLVING' | 'MOVE_GAP' | 'READY' | 'CHARGE' | 'SHATTER';
  let phase: Phase = reducedMotion ? 'READY' : 'INTRO_PAUSE';
  let nextPhaseAfterGap: Phase = 'SCRAMBLING';
  let phaseTimer = 400;
  let scrambleMoves: Move[] = [];
  let solveMoves: Move[] = [];
  let activeMove: Move | null = null;
  let moveElapsed = 0;
  let moveDuration = 145;
  let shatterElapsed = 0;
  const SHATTER_DURATION = 780;
  let fadeStarted = false;
  let navigated = false;

  // View rotation & pointer drag inertia
  let viewRx = -0.46;
  let viewRy = 0.62;
  let velRx = 0;
  let velRy = 0;
  let recoilRx = 0;
  let recoilRy = 0;
  let recoilVelRx = 0;
  let recoilVelRy = 0;
  let isDragging = false;
  let lastPtrX = 0;
  let lastPtrY = 0;
  let dragDist = 0;

  // Dual lighting
  const lightMain = normalize({ x: -0.48, y: -0.72, z: 0.65 });
  const lightFill = normalize({ x: 0.62, y: 0.35, z: 0.42 });

  let width = 0;
  let height = 0;
  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas!.width = Math.round(width * dpr);
    canvas!.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize);

  // Unlock Web Audio reliably on iOS/Android
  window.addEventListener('touchstart', unlockAudio, { passive: true });
  window.addEventListener('touchend', unlockAudio, { passive: true });
  window.addEventListener('pointerdown', unlockAudio, { passive: true });
  window.addEventListener('click', unlockAudio, { passive: true });
  window.addEventListener('keydown', unlockAudio, { passive: true });

  canvas.addEventListener('pointerdown', (e) => {
    unlockAudio();
    canvas.setPointerCapture(e.pointerId);
    isDragging = true;
    lastPtrX = e.clientX;
    lastPtrY = e.clientY;
    dragDist = 0;
    velRx = 0;
    velRy = 0;
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPtrX;
    const dy = e.clientY - lastPtrY;
    dragDist += Math.hypot(dx, dy);
    lastPtrX = e.clientX;
    lastPtrY = e.clientY;
    const sensitivity = 0.0065;
    velRy = dx * sensitivity;
    velRx = -dy * sensitivity;
    viewRy += velRy;
    viewRx += velRx;
  });

  function triggerOpen() {
    if (reducedMotion) {
      window.location.href = nextUrl;
      return;
    }
    if (phase !== 'READY') return;
    phase = 'CHARGE';
    phaseTimer = 220;
    playCharge();
  }

  canvas.addEventListener('pointerup', () => {
    if (isDragging && dragDist < 10) {
      triggerOpen();
    }
    isDragging = false;
  });
  canvas.addEventListener('pointercancel', () => {
    isDragging = false;
  });

  function applyRecoil(move: Move, strength: number) {
    if (move.axis === 'x') recoilVelRx += move.dir * strength;
    else if (move.axis === 'y') recoilVelRy += move.dir * strength;
    else recoilVelRx += move.dir * strength * 0.45;
  }

  function commitMove(move: Move) {
    const m90 = rotMat(move.axis, move.dir * (Math.PI / 2));
    for (const c of cubies) {
      const idx = move.axis === 'x' ? 0 : move.axis === 'y' ? 1 : 2;
      if (c.pos[idx] !== move.layer) continue;
      const rotated = mulVec(m90, { x: c.pos[0], y: c.pos[1], z: c.pos[2] });
      c.pos = [Math.round(rotated.x), Math.round(rotated.y), Math.round(rotated.z)];
      const nextMat = mulMat(m90, c.mat);
      c.mat = nextMat.map((v) => Math.round(v)) as Mat3;
    }
  }

  function startShatter() {
    phase = 'SHATTER';
    shatterElapsed = 0;
    playShatter();
    for (const c of cubies) {
      const radial = normalize({
        x: c.pos[0] + (Math.random() - 0.5) * 0.45,
        y: c.pos[1] + (Math.random() - 0.5) * 0.45,
        z: c.pos[2] + (Math.random() - 0.5) * 0.45,
      });
      const speed = 4.2 + Math.random() * 4.8;
      c.shatterVel = {
        x: radial.x * speed,
        y: radial.y * speed,
        z: radial.z * speed,
      };
      c.shatterAxis = normalize({
        x: Math.random() - 0.5,
        y: Math.random() - 0.5,
        z: Math.random() - 0.5,
      });
      c.shatterSpin = (Math.random() > 0.5 ? 1 : -1) * (4 + Math.random() * 6);
    }
  }

  function startNextScrambleMove() {
    if (scrambleMoves.length === 0) {
      phase = 'THINK_PAUSE';
      phaseTimer = 320;
      activeMove = null;
      return;
    }
    activeMove = scrambleMoves.shift()!;
    moveElapsed = 0;
    moveDuration = 145;
    applyRecoil(activeMove, 0.0042);
    playTick(false);
  }

  function startNextSolveMove() {
    if (solveMoves.length === 0) {
      phase = 'READY';
      activeMove = null;
      return;
    }
    activeMove = solveMoves.shift()!;
    moveElapsed = 0;
    const rem = solveMoves.length;
    moveDuration = rem === 0 ? 300 : rem === 1 ? 250 : 205;
    applyRecoil(activeMove, 0.0032);
    playTick(true);
  }

  let lastTime = performance.now();
  let floatTime = 0;

  function frame(now: number) {
    const dt = Math.min(48, now - lastTime);
    lastTime = now;

    if (!reducedMotion) {
      floatTime += dt * 0.001;

      if (!isDragging && phase !== 'SHATTER') {
        viewRx += velRx;
        viewRy += velRy;
        velRx *= 0.94;
        velRy *= 0.94;
        viewRy += dt * 0.00022;
        viewRx += Math.cos(floatTime * 0.45) * dt * 0.00004;
      }

      const springK = 0.008;
      const damping = 0.86;
      recoilVelRx = (recoilVelRx - recoilRx * springK * (dt / 16)) * damping;
      recoilVelRy = (recoilVelRy - recoilRy * springK * (dt / 16)) * damping;
      recoilRx += recoilVelRx;
      recoilRy += recoilVelRy;

      if (phase === 'INTRO_PAUSE') {
        phaseTimer -= dt;
        if (phaseTimer <= 0) {
          scrambleMoves = generateScramble(10);
          solveMoves = scrambleMoves
            .slice()
            .reverse()
            .map((m) => ({ axis: m.axis, layer: m.layer, dir: (m.dir * -1) as 1 | -1 }));
          phase = 'SCRAMBLING';
          startNextScrambleMove();
        }
      } else if (phase === 'THINK_PAUSE') {
        phaseTimer -= dt;
        if (phaseTimer <= 0) {
          phase = 'SOLVING';
          startNextSolveMove();
        }
      } else if (phase === 'MOVE_GAP') {
        phaseTimer -= dt;
        if (phaseTimer <= 0) {
          phase = nextPhaseAfterGap;
          if (phase === 'SCRAMBLING') startNextScrambleMove();
          else startNextSolveMove();
        }
      } else if (phase === 'CHARGE') {
        phaseTimer -= dt;
        if (phaseTimer <= 0) {
          startShatter();
        }
      } else if (phase === 'SHATTER') {
        shatterElapsed += dt;
        if (shatterElapsed >= 480 && !fadeStarted) {
          fadeStarted = true;
          canvas!.classList.add('is-fading');
        }
        if (shatterElapsed >= SHATTER_DURATION && !navigated) {
          navigated = true;
          window.location.href = nextUrl;
          return;
        }
      } else if (activeMove) {
        moveElapsed += dt;
        if (moveElapsed >= moveDuration) {
          commitMove(activeMove);
          activeMove = null;
          nextPhaseAfterGap = phase;
          phase = 'MOVE_GAP';
          phaseTimer = nextPhaseAfterGap === 'SCRAMBLING' ? 28 : 36;
        }
      }
    }

    renderScene();
    requestAnimationFrame(frame);
  }

  function renderScene() {
    ctx!.clearRect(0, 0, width, height);

    const minDim = Math.min(width, height);
    const readyBreath =
      phase === 'READY' && !reducedMotion ? 1 + Math.sin(floatTime * 1.8) * 0.012 : 1;
    const cubeScale = minDim * 0.145 * readyBreath;
    const fov = cubeScale * 8.2;
    const camDist = cubeScale * 7.8;

    let tremorX = 0;
    let tremorY = 0;
    let chargeGap = 1;
    if (phase === 'CHARGE') {
      const cp = 1 - Math.max(0, phaseTimer) / 220;
      tremorX = (Math.random() - 0.5) * 4.5 * cp;
      tremorY = (Math.random() - 0.5) * 4.5 * cp;
      chargeGap = 1 + cp * 0.08;
    }

    const cx = width * 0.5 + tremorX;
    const cy = height * 0.5 + (reducedMotion ? 0 : Math.sin(floatTime * 0.85) * 6) + tremorY;

    const ambientRadius = minDim * 0.44;
    const shatterFade =
      phase === 'SHATTER' ? Math.max(0, 1 - shatterElapsed / SHATTER_DURATION) : 1;
    const bgGlow = ctx!.createRadialGradient(cx, cy, 0, cx, cy, ambientRadius);
    bgGlow.addColorStop(0, `rgba(54, 78, 128, ${(0.16 * shatterFade).toFixed(3)})`);
    bgGlow.addColorStop(1, 'rgba(3, 4, 7, 0)');
    ctx!.fillStyle = bgGlow;
    ctx!.fillRect(0, 0, width, height);

    const viewMat = mulMat(rotMat('x', viewRx + recoilRx), rotMat('y', viewRy + recoilRy));

    let sliceMat: Mat3 | null = null;
    let sliceExpand = 0;
    if (activeMove) {
      const t = Math.min(1, moveElapsed / moveDuration);
      const eased = phase === 'SOLVING' ? easeMagneticOvershoot(t) : easeScramble(t);
      const angle = activeMove.dir * (Math.PI / 2) * eased;
      sliceMat = rotMat(activeMove.axis, angle);
      sliceExpand = Math.sin(Math.min(1, t) * Math.PI) * 0.045 * activeMove.layer;
    }

    const shatterT = phase === 'SHATTER' ? shatterElapsed / 1000 : 0;
    const shatterEase = phase === 'SHATTER' ? Math.min(1, shatterElapsed / SHATTER_DURATION) : 0;
    const cubieAlpha =
      phase === 'SHATTER' ? Math.max(0, 1 - Math.max(0, (shatterEase - 0.35) / 0.65)) : 1;

    const faces: RenderFace[] = [];
    const bodyHalf = 0.475;
    const stickerHalf = 0.395;
    const stickerLift = 0.478;

    for (const c of cubies) {
      let worldMat = c.mat;
      let worldPos: Vec3 = {
        x: c.pos[0] * chargeGap,
        y: c.pos[1] * chargeGap,
        z: c.pos[2] * chargeGap,
      };

      if (activeMove && sliceMat) {
        const idx = activeMove.axis === 'x' ? 0 : activeMove.axis === 'y' ? 1 : 2;
        if (c.pos[idx] === activeMove.layer) {
          worldMat = mulMat(sliceMat, c.mat);
          worldPos = mulVec(sliceMat, worldPos);
          if (activeMove.axis === 'x') worldPos.x += sliceExpand;
          else if (activeMove.axis === 'y') worldPos.y += sliceExpand;
          else worldPos.z += sliceExpand;
        }
      } else if (phase === 'SHATTER' && c.shatterVel && c.shatterAxis && c.shatterSpin) {
        worldPos = {
          x: worldPos.x + c.shatterVel.x * shatterT,
          y: worldPos.y + c.shatterVel.y * shatterT,
          z: worldPos.z + c.shatterVel.z * shatterT,
        };
        const spinMat = rotAxisAngle(c.shatterAxis, c.shatterSpin * shatterT);
        worldMat = mulMat(spinMat, worldMat);
      }

      const finalMat = mulMat(viewMat, worldMat);
      const finalPos = mulVec(viewMat, worldPos);

      for (const f of FACE_DEFS) {
        const n = normalize(mulVec(finalMat, f.normal));
        const faceCenter: Vec3 = {
          x: (finalPos.x + n.x * bodyHalf) * cubeScale,
          y: (finalPos.y + n.y * bodyHalf) * cubeScale,
          z: (finalPos.z + n.z * bodyHalf) * cubeScale,
        };

        if (camDist - faceCenter.z < 50) continue;

        const toCam = {
          x: -faceCenter.x,
          y: -faceCenter.y,
          z: camDist - faceCenter.z,
        };
        if (dot(n, toCam) <= 0) continue;

        const uAxis = mulVec(finalMat, f.u);
        const vAxis = mulVec(finalMat, f.v);

        const projectCorner = (su: number, sv: number, lift: number) => {
          const wx = (finalPos.x + n.x * lift + uAxis.x * su + vAxis.x * sv) * cubeScale;
          const wy = (finalPos.y + n.y * lift + uAxis.y * su + vAxis.y * sv) * cubeScale;
          const wz = (finalPos.z + n.z * lift + uAxis.z * su + vAxis.z * sv) * cubeScale;
          const p = fov / Math.max(40, camDist - wz);
          return { x: cx + wx * p, y: cy + wy * p };
        };

        const pts = [
          projectCorner(-bodyHalf, -bodyHalf, bodyHalf),
          projectCorner(bodyHalf, -bodyHalf, bodyHalf),
          projectCorner(bodyHalf, bodyHalf, bodyHalf),
          projectCorner(-bodyHalf, bodyHalf, bodyHalf),
        ];

        const diffMain = Math.max(0, dot(n, lightMain));
        const diffFill = Math.max(0, dot(n, lightFill));
        const shade = Math.min(1.08, 0.36 + diffMain * 0.62 + diffFill * 0.22);

        const viewDir = normalize(toCam);
        const halfVec = normalize({
          x: lightMain.x + viewDir.x,
          y: lightMain.y + viewDir.y,
          z: lightMain.z + viewDir.z,
        });
        const spec = Math.pow(Math.max(0, dot(n, halfVec)), 28) * 0.28;

        const stickerColor = c.stickers[f.key];
        const stickerPts = stickerColor
          ? [
              projectCorner(-stickerHalf, -stickerHalf, stickerLift),
              projectCorner(stickerHalf, -stickerHalf, stickerLift),
              projectCorner(stickerHalf, stickerHalf, stickerLift),
              projectCorner(-stickerHalf, stickerHalf, stickerLift),
            ]
          : undefined;

        faces.push({
          pts,
          stickerPts,
          stickerColor,
          shade,
          spec,
          depth: Math.hypot(faceCenter.x, faceCenter.y, camDist - faceCenter.z),
          alpha: cubieAlpha,
        });
      }
    }

    faces.sort((a, b) => b.depth - a.depth);

    for (const face of faces) {
      if (face.alpha <= 0.01) continue;
      ctx!.globalAlpha = face.alpha;

      const br = Math.round(BODY_COLOR[0] * face.shade);
      const bg = Math.round(BODY_COLOR[1] * face.shade);
      const bb = Math.round(BODY_COLOR[2] * face.shade);

      drawRoundedQuad(ctx!, face.pts, 0.12);
      ctx!.fillStyle = `rgb(${br},${bg},${bb})`;
      ctx!.fill();
      ctx!.strokeStyle = 'rgba(0, 0, 0, 0.6)';
      ctx!.lineWidth = 0.75;
      ctx!.stroke();

      if (face.stickerPts && face.stickerColor) {
        const [r, g, b] = face.stickerColor;
        const hiR = Math.min(255, Math.round(r * Math.min(1.14, face.shade + 0.08) + 255 * face.spec));
        const hiG = Math.min(255, Math.round(g * Math.min(1.14, face.shade + 0.08) + 255 * face.spec));
        const hiB = Math.min(255, Math.round(b * Math.min(1.14, face.shade + 0.08) + 255 * face.spec));

        const loR = Math.min(255, Math.round(r * Math.max(0.28, face.shade - 0.08)));
        const loG = Math.min(255, Math.round(g * Math.max(0.28, face.shade - 0.08)));
        const loB = Math.min(255, Math.round(b * Math.max(0.28, face.shade - 0.08)));

        const p0 = face.stickerPts[0];
        const p2 = face.stickerPts[2];
        const grad = ctx!.createLinearGradient(p0.x, p0.y, p2.x, p2.y);
        grad.addColorStop(0, `rgb(${hiR},${hiG},${hiB})`);
        grad.addColorStop(1, `rgb(${loR},${loG},${loB})`);

        drawRoundedQuad(ctx!, face.stickerPts, 0.16);
        ctx!.fillStyle = grad;
        ctx!.fill();
        ctx!.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx!.lineWidth = 0.6;
        ctx!.stroke();
      }
    }
    ctx!.globalAlpha = 1;
  }

  requestAnimationFrame(frame);
}
