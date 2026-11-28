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
}

interface RenderFace {
  pts: Array<{ x: number; y: number }>;
  stickerPts?: Array<{ x: number; y: number }>;
  stickerColor?: [number, number, number];
  shade: number;
  spec: number;
  depth: number;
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

function rotMat(axis: Axis, angle: number): Mat3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  if (axis === 'x') return [1, 0, 0, 0, c, -s, 0, s, c];
  if (axis === 'y') return [c, 0, s, 0, 1, 0, -s, 0, c];
  return [c, -s, 0, s, c, 0, 0, 0, 1];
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

/** Crisp ease-in-out for scrambling */
function easeScramble(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/** Magnetic detent easing: ~2.8deg overshoot then damped settle */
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

if (canvas && ctx) {
  const cubies = buildCubies();

  type Phase = 'SOLVED_PAUSE' | 'SCRAMBLING' | 'THINK_PAUSE' | 'SOLVING' | 'MOVE_GAP';
  let phase: Phase = 'SOLVED_PAUSE';
  let nextPhaseAfterGap: Phase = 'SCRAMBLING';
  let phaseTimer = 650;
  let scrambleMoves: Move[] = [];
  let solveMoves: Move[] = [];
  let activeMove: Move | null = null;
  let moveElapsed = 0;
  let moveDuration = 160;

  // Solved pulse & expanding deep-space ring
  let solvedPulse = 0; // 1 -> 0 decay after solve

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

  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    isDragging = true;
    lastPtrX = e.clientX;
    lastPtrY = e.clientY;
    velRx = 0;
    velRy = 0;
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPtrX;
    const dy = e.clientY - lastPtrY;
    lastPtrX = e.clientX;
    lastPtrY = e.clientY;
    const sensitivity = 0.0065;
    velRy = dx * sensitivity;
    velRx = -dy * sensitivity;
    viewRy += velRy;
    viewRx += velRx;
  });

  const endDrag = () => {
    isDragging = false;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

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

  function startNextScrambleMove() {
    if (scrambleMoves.length === 0) {
      phase = 'THINK_PAUSE';
      phaseTimer = 500;
      activeMove = null;
      return;
    }
    activeMove = scrambleMoves.shift()!;
    moveElapsed = 0;
    moveDuration = 155;
    applyRecoil(activeMove, 0.0042);
  }

  function startNextSolveMove() {
    if (solveMoves.length === 0) {
      phase = 'SOLVED_PAUSE';
      phaseTimer = 1750;
      activeMove = null;
      solvedPulse = 1;
      return;
    }
    activeMove = solveMoves.shift()!;
    moveElapsed = 0;
    const rem = solveMoves.length;
    // Slight deliberate deceleration on final 2 moves
    moveDuration = rem === 0 ? 330 : rem === 1 ? 280 : 235;
    applyRecoil(activeMove, 0.0032);
  }

  let lastTime = performance.now();
  let floatTime = 0;

  function frame(now: number) {
    const dt = Math.min(48, now - lastTime);
    lastTime = now;

    if (!reducedMotion) {
      floatTime += dt * 0.001;

      if (!isDragging) {
        viewRx += velRx;
        viewRy += velRy;
        velRx *= 0.94;
        velRy *= 0.94;
        // Weightless deep-space orbital drift
        viewRy += dt * 0.00022;
        viewRx += Math.cos(floatTime * 0.45) * dt * 0.00004;
      }

      // Damped spring for angular recoil
      const springK = 0.008;
      const damping = 0.86;
      recoilVelRx = (recoilVelRx - recoilRx * springK * (dt / 16)) * damping;
      recoilVelRy = (recoilVelRy - recoilRy * springK * (dt / 16)) * damping;
      recoilRx += recoilVelRx;
      recoilRy += recoilVelRy;

      if (solvedPulse > 0) {
        solvedPulse = Math.max(0, solvedPulse - dt / 1100);
      }

      if (phase === 'SOLVED_PAUSE') {
        phaseTimer -= dt;
        if (phaseTimer <= 0) {
          scrambleMoves = generateScramble(14);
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
      } else if (activeMove) {
        moveElapsed += dt;
        if (moveElapsed >= moveDuration) {
          commitMove(activeMove);
          activeMove = null;
          nextPhaseAfterGap = phase;
          phase = 'MOVE_GAP';
          phaseTimer = nextPhaseAfterGap === 'SCRAMBLING' ? 32 : 42;
        }
      }
    }

    renderScene();
    requestAnimationFrame(frame);
  }

  function renderScene() {
    ctx!.clearRect(0, 0, width, height);

    const minDim = Math.min(width, height);
    const pulseProgress = 1 - solvedPulse;
    const breathScale =
      solvedPulse > 0 ? 1 + Math.sin(pulseProgress * Math.PI) * 0.032 * solvedPulse : 1;
    const cubeScale = minDim * 0.145 * breathScale;
    const fov = cubeScale * 8.2;
    const camDist = cubeScale * 7.8;
    const cx = width * 0.5;
    const cy = height * 0.5 + (reducedMotion ? 0 : Math.sin(floatTime * 0.85) * 6);

    // Subtle deep-space ambient core glow + solved ring
    const ambientRadius = minDim * 0.44;
    const ambientAlpha = 0.16 + solvedPulse * 0.12;
    const bgGlow = ctx!.createRadialGradient(cx, cy, 0, cx, cy, ambientRadius);
    bgGlow.addColorStop(0, `rgba(54, 78, 128, ${ambientAlpha.toFixed(3)})`);
    bgGlow.addColorStop(1, 'rgba(3, 4, 7, 0)');
    ctx!.fillStyle = bgGlow;
    ctx!.fillRect(0, 0, width, height);

    if (solvedPulse > 0) {
      const ringRadius = minDim * (0.2 + pulseProgress * 0.24);
      const ringAlpha = Math.sin(pulseProgress * Math.PI) * 0.18;
      if (ringAlpha > 0.005) {
        ctx!.beginPath();
        ctx!.arc(cx, cy, ringRadius, 0, Math.PI * 2);
        ctx!.strokeStyle = `rgba(220, 232, 255, ${ringAlpha.toFixed(3)})`;
        ctx!.lineWidth = 1;
        ctx!.stroke();
      }
    }

    const viewMat = mulMat(rotMat('x', viewRx + recoilRx), rotMat('y', viewRy + recoilRy));

    let sliceMat: Mat3 | null = null;
    let sliceExpand = 0;
    if (activeMove) {
      const t = Math.min(1, moveElapsed / moveDuration);
      const eased =
        phase === 'SOLVING' ? easeMagneticOvershoot(t) : easeScramble(t);
      const angle = activeMove.dir * (Math.PI / 2) * eased;
      sliceMat = rotMat(activeMove.axis, angle);
      // Mechanical slice micro-expansion peaking at mid-turn
      sliceExpand = Math.sin(Math.min(1, t) * Math.PI) * 0.045 * activeMove.layer;
    }

    const faces: RenderFace[] = [];
    const bodyHalf = 0.475;
    const stickerHalf = 0.395;
    const stickerLift = 0.478;

    for (const c of cubies) {
      let worldMat = c.mat;
      let worldPos: Vec3 = { x: c.pos[0], y: c.pos[1], z: c.pos[2] };

      if (activeMove && sliceMat) {
        const idx = activeMove.axis === 'x' ? 0 : activeMove.axis === 'y' ? 1 : 2;
        if (c.pos[idx] === activeMove.layer) {
          worldMat = mulMat(sliceMat, c.mat);
          worldPos = mulVec(sliceMat, worldPos);
          if (activeMove.axis === 'x') worldPos.x += sliceExpand;
          else if (activeMove.axis === 'y') worldPos.y += sliceExpand;
          else worldPos.z += sliceExpand;
        }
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
        });
      }
    }

    faces.sort((a, b) => b.depth - a.depth);

    for (const face of faces) {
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
  }

  requestAnimationFrame(frame);
}
