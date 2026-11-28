const viewport = document.getElementById('space-viewport');
const world = document.getElementById('space-world');
const ambientEl = document.getElementById('space-ambient');
const exhibits = Array.from(document.querySelectorAll<HTMLElement>('.exhibit'));

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobileQuery = window.matchMedia('(max-width: 768px)');

let focusedId: string | null = null;
let isCleanMode = false;

// Mobile continuous Z-axis queue state
let mobileTarget = 0;
let mobilePos = 0;
let dragOffset = 0;
let isDragging = false;
let suppressNextClick = false;

// Smooth damped camera state (desktop mouse + mobile gyro)
const target = { x: 0, y: 0, z: 0, rx: 0, ry: 0 };
const current = { x: 0, y: 0, z: 0, rx: 0, ry: 0 };
let rafId = 0;

function isMobile(): boolean {
  return isMobileQuery.matches;
}

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function setAmbient(rgb: string | undefined) {
  if (!ambientEl || !rgb) return;
  ambientEl.style.setProperty('--ambient-color', `rgba(${rgb}, 0.14)`);
}

function setCleanMode(clean: boolean) {
  isCleanMode = clean;
  if (viewport) {
    viewport.dataset.clean = String(clean);
  }
}

function renderMobileQueue() {
  const n = exhibits.length;
  if (!n) return;

  const pos = mobilePos + dragOffset;
  const activeIdx = mod(mobileTarget, n);

  exhibits.forEach((el, idx) => {
    let d = mod(idx - pos, n);
    if (d > n - 0.95) {
      d -= n;
    }

    const isActive = idx === activeIdx;
    el.dataset.active = String(isActive);
    el.setAttribute('aria-pressed', String(isActive));

    if (d < -0.95 || d > 2.4) {
      el.style.setProperty('--m-vis', 'hidden');
      el.style.setProperty('--m-op', '0');
      el.style.setProperty('--m-z-index', '0');
      return;
    }

    el.style.setProperty('--m-vis', 'visible');

    let x = 0;
    let y = 0;
    let z = 0;
    let ry = 0;
    let op = 1;
    let dim = 1;

    if (d < 0) {
      const t = -d;
      x = -12 * t;
      y = 2 * t;
      z = 180 * t;
      ry = 6 * t;
      op = Math.max(0, 1 - t / 0.72);
      dim = 1;
    } else if (d <= 1) {
      x = 27 * d;
      y = -3 * d;
      z = -210 * d;
      ry = -12 * d;
      op = 1 - 0.06 * d;
      dim = 1 - 0.38 * d;
    } else {
      const t = d - 1;
      const clampT = Math.min(t, 1);
      x = 27 - 54 * clampT;
      y = -3 + 5 * clampT;
      z = -210 - 170 * t;
      ry = -12 + 24 * clampT;
      dim = Math.max(0.28, 0.62 - 0.2 * t);
      op = d > 2.0 ? Math.max(0, 0.8 * (1 - (d - 2.0) / 0.4)) : 0.94 - 0.14 * t;
    }

    if (isCleanMode) {
      if (isActive) {
        z += 60;
      } else {
        op *= 0.16;
      }
    }

    el.style.setProperty('--m-x', `${x.toFixed(2)}vw`);
    el.style.setProperty('--m-y', `${y.toFixed(2)}vh`);
    el.style.setProperty('--m-z', `${z.toFixed(1)}px`);
    el.style.setProperty('--m-ry', `${ry.toFixed(2)}deg`);
    el.style.setProperty('--m-op', op.toFixed(3));
    el.style.setProperty('--m-dim', dim.toFixed(3));
    el.style.setProperty('--m-z-index', String(Math.round(100 - d * 20)));
  });
}

function setDesktopFocus(id: string | null) {
  focusedId = focusedId === id ? null : id;

  if (viewport) {
    viewport.dataset.hasFocus = focusedId ? 'true' : 'false';
  }

  exhibits.forEach((el) => {
    const match = el.dataset.id === focusedId;
    el.classList.toggle('is-focused', match);
    el.setAttribute('aria-pressed', String(match));
  });

  if (focusedId) {
    const activeEl = exhibits.find((el) => el.dataset.id === focusedId);
    setAmbient(activeEl?.dataset.ambient);
    target.x = 0;
    target.y = 0;
    target.z = 0;
    target.rx = 0;
    target.ry = 0;
  } else {
    setAmbient(exhibits[0]?.dataset.ambient);
  }
}

function tick() {
  const ease = 0.095;
  current.x += (target.x - current.x) * ease;
  current.y += (target.y - current.y) * ease;
  current.z += (target.z - current.z) * ease;
  current.rx += (target.rx - current.rx) * ease;
  current.ry += (target.ry - current.ry) * ease;

  if (world) {
    world.style.setProperty('--cam-x', `${current.x.toFixed(2)}px`);
    world.style.setProperty('--cam-y', `${current.y.toFixed(2)}px`);
    world.style.setProperty('--cam-z', `${current.z.toFixed(2)}px`);
    world.style.setProperty('--cam-rx', `${current.rx.toFixed(3)}deg`);
    world.style.setProperty('--cam-ry', `${current.ry.toFixed(3)}deg`);
  }

  if (isMobile() && !isDragging) {
    const diff = mobileTarget - mobilePos;
    if (Math.abs(diff) > 0.0008) {
      mobilePos += diff * 0.14;
    } else {
      mobilePos = mobileTarget;
    }
    renderMobileQueue();
  }

  rafId = requestAnimationFrame(tick);
}

if (!reducedMotion && world) {
  rafId = requestAnimationFrame(tick);

  window.addEventListener(
    'pointermove',
    (e) => {
      if (isMobile() || focusedId || e.pointerType === 'touch') return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      target.ry = nx * 4.5;
      target.rx = -ny * 3.2;
      target.x = -nx * 24;
      target.y = -ny * 16;
    },
    { passive: true },
  );

  window.addEventListener(
    'pointerleave',
    () => {
      if (isMobile()) return;
      target.x = 0;
      target.y = 0;
      target.rx = 0;
      target.ry = 0;
    },
    { passive: true },
  );

  window.addEventListener(
    'wheel',
    (e) => {
      if (isMobile() || focusedId) return;
      e.preventDefault();
      target.z = Math.max(-220, Math.min(240, target.z - e.deltaY * 0.45));
    },
    { passive: false },
  );

  // Subtle gyroscope parallax on mobile devices that allow passive orientation events
  let baseBeta: number | null = null;
  let baseGamma: number | null = null;

  window.addEventListener(
    'deviceorientation',
    (e) => {
      if (!isMobile() || isDragging || e.beta === null || e.gamma === null) return;
      if (baseBeta === null || baseGamma === null) {
        baseBeta = e.beta;
        baseGamma = e.gamma;
        return;
      }
      const dGamma = Math.max(-20, Math.min(20, e.gamma - baseGamma));
      const dBeta = Math.max(-20, Math.min(20, e.beta - baseBeta));
      target.ry = (dGamma / 20) * 3.5;
      target.rx = -(dBeta / 20) * 2.5;
      target.x = -(dGamma / 20) * 12;
      target.y = -(dBeta / 20) * 8;
    },
    { passive: true },
  );
}

// Desktop hover ambient shift
exhibits.forEach((el) => {
  el.addEventListener('pointerenter', (e) => {
    if (isMobile() || focusedId || e.pointerType === 'touch') return;
    setAmbient(el.dataset.ambient);
  });
  el.addEventListener('pointerleave', (e) => {
    if (isMobile() || focusedId || e.pointerType === 'touch') return;
    setAmbient(exhibits[0]?.dataset.ambient);
  });
});

// Mobile continuous touch swipe along Z-axis
let touchStartX = 0;
let touchStartY = 0;
let lastDelta = 0;
let lastTime = 0;
let velocity = 0;
let swipeAxis: 'x' | 'y' | null = null;

viewport?.addEventListener(
  'touchstart',
  (e) => {
    if (!isMobile() || e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    lastDelta = 0;
    lastTime = performance.now();
    velocity = 0;
    swipeAxis = null;
    dragOffset = 0;
    isDragging = true;
    suppressNextClick = false;
  },
  { passive: true },
);

viewport?.addEventListener(
  'touchmove',
  (e) => {
    if (!isMobile() || !isDragging || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - touchStartX;
    const dy = e.touches[0].clientY - touchStartY;

    if (!swipeAxis && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      swipeAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      suppressNextClick = true;
    }

    if (!swipeAxis) return;

    const primary = swipeAxis === 'x' ? dx : dy;
    const span = swipeAxis === 'x' ? window.innerWidth * 0.65 : window.innerHeight * 0.42;
    const now = performance.now();
    const dt = Math.max(1, now - lastTime);
    velocity = (primary - lastDelta) / dt;
    lastDelta = primary;
    lastTime = now;

    dragOffset = Math.max(-1.2, Math.min(1.2, -primary / span));
    renderMobileQueue();
  },
  { passive: true },
);

viewport?.addEventListener(
  'touchend',
  () => {
    if (!isMobile() || !isDragging) return;
    isDragging = false;

    mobilePos += dragOffset;
    dragOffset = 0;

    let step = 0;
    if (Math.abs(velocity) > 0.35) {
      step = velocity < 0 ? 1 : -1;
    } else if (Math.abs(mobilePos - mobileTarget) > 0.22) {
      step = mobilePos > mobileTarget ? 1 : -1;
    }

    if (step !== 0) {
      mobileTarget += step;
      setCleanMode(false);
      const activeIdx = mod(mobileTarget, exhibits.length);
      setAmbient(exhibits[activeIdx]?.dataset.ambient);
    }

    if (reducedMotion) {
      mobilePos = mobileTarget;
      renderMobileQueue();
    }
  },
  { passive: true },
);

function goMobileStep(step: number) {
  mobileTarget += step;
  setCleanMode(false);
  const activeIdx = mod(mobileTarget, exhibits.length);
  setAmbient(exhibits[activeIdx]?.dataset.ambient);
  if (reducedMotion) {
    mobilePos = mobileTarget;
    renderMobileQueue();
  }
}

exhibits.forEach((el, idx) => {
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    if (isMobile()) {
      const n = exhibits.length;
      const activeIdx = mod(mobileTarget, n);
      if (idx === activeIdx) {
        setCleanMode(!isCleanMode);
        if (reducedMotion) renderMobileQueue();
      } else {
        let delta = mod(idx - activeIdx, n);
        if (delta > n / 2) delta -= n;
        goMobileStep(delta);
      }
      return;
    }
    setDesktopFocus(el.dataset.id ?? null);
  });
});

viewport?.addEventListener('click', (e) => {
  if (isMobile()) {
    if (isCleanMode) {
      setCleanMode(false);
      if (reducedMotion) renderMobileQueue();
    }
    return;
  }
  if (focusedId && (e.target === viewport || e.target === world)) {
    setDesktopFocus(null);
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (isMobile() && isCleanMode) {
      setCleanMode(false);
      if (reducedMotion) renderMobileQueue();
    } else if (focusedId) {
      setDesktopFocus(null);
    }
    return;
  }

  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    const n = exhibits.length;
    if (!n) return;
    if (isMobile()) {
      goMobileStep(e.key === 'ArrowRight' ? 1 : -1);
      return;
    }
    const ids = exhibits.map((el) => el.dataset.id ?? '');
    const idx = focusedId ? ids.indexOf(focusedId) : -1;
    const nextIdx =
      e.key === 'ArrowRight' ? (idx + 1) % n : (idx - 1 + n) % n;
    setDesktopFocus(ids[nextIdx]);
    return;
  }

  const num = Number(e.key);
  if (num >= 1 && num <= exhibits.length) {
    if (isMobile()) {
      const n = exhibits.length;
      const activeIdx = mod(mobileTarget, n);
      let delta = mod(num - 1 - activeIdx, n);
      if (delta > n / 2) delta -= n;
      goMobileStep(delta);
      return;
    }
    const targetEl = exhibits[num - 1];
    if (targetEl?.dataset.id) setDesktopFocus(targetEl.dataset.id);
  }
});

function syncLayoutMode() {
  if (isMobile()) {
    focusedId = null;
    viewport?.setAttribute('data-has-focus', 'false');
    exhibits.forEach((el) => el.classList.remove('is-focused'));
    const activeIdx = mod(mobileTarget, exhibits.length);
    setAmbient(exhibits[activeIdx]?.dataset.ambient);
    renderMobileQueue();
  } else {
    setCleanMode(false);
    exhibits.forEach((el) => {
      el.removeAttribute('data-active');
      el.style.removeProperty('--m-vis');
      el.style.removeProperty('--m-op');
      el.style.removeProperty('--m-z-index');
    });
    const activeEl = focusedId ? exhibits.find((el) => el.dataset.id === focusedId) : exhibits[0];
    setAmbient(activeEl?.dataset.ambient);
  }
}

isMobileQuery.addEventListener('change', syncLayoutMode);
syncLayoutMode();

window.addEventListener('beforeunload', () => {
  if (rafId) cancelAnimationFrame(rafId);
});
