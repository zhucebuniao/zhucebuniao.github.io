const viewport = document.getElementById('space-viewport');
const world = document.getElementById('space-world');
const exhibits = Array.from(document.querySelectorAll<HTMLElement>('.exhibit'));

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobileQuery = window.matchMedia('(max-width: 768px)');

let focusedId: string | null = null;
let mobileActiveIdx = 0;
let isCleanMode = false;

// Smooth damped camera state
const target = { x: 0, y: 0, z: 0, rx: 0, ry: 0 };
const current = { x: 0, y: 0, z: 0, rx: 0, ry: 0 };
let rafId = 0;

function isMobile(): boolean {
  return isMobileQuery.matches;
}

function applyMobileQueue() {
  const n = exhibits.length;
  exhibits.forEach((el, idx) => {
    const offset = (idx - mobileActiveIdx + n) % n;
    const isActive = offset === 0;
    el.dataset.active = String(isActive);
    el.setAttribute('aria-pressed', String(isActive));

    if (offset === 0) {
      el.style.setProperty('--m-x', '0vw');
      el.style.setProperty('--m-y', '0vh');
      el.style.setProperty('--m-z', '0px');
      el.style.setProperty('--m-ry', '0deg');
      el.style.setProperty('--m-op', '1');
      el.style.setProperty('--m-dim', '1');
      el.style.setProperty('--m-z-index', '30');
    } else if (offset === 1) {
      el.style.setProperty('--m-x', '27vw');
      el.style.setProperty('--m-y', '-3vh');
      el.style.setProperty('--m-z', '-210px');
      el.style.setProperty('--m-ry', '-12deg');
      el.style.setProperty('--m-op', '0.94');
      el.style.setProperty('--m-dim', '0.62');
      el.style.setProperty('--m-z-index', '20');
    } else {
      el.style.setProperty('--m-x', '-27vw');
      el.style.setProperty('--m-y', '2vh');
      el.style.setProperty('--m-z', '-380px');
      el.style.setProperty('--m-ry', '12deg');
      el.style.setProperty('--m-op', '0.82');
      el.style.setProperty('--m-dim', '0.42');
      el.style.setProperty('--m-z-index', '10');
    }
  });
}

function setCleanMode(clean: boolean) {
  isCleanMode = clean;
  if (viewport) {
    viewport.dataset.clean = String(clean);
  }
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
    target.x = 0;
    target.y = 0;
    target.z = 0;
    target.rx = 0;
    target.ry = 0;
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
}

// Mobile touch swipe along Z-axis
let touchStartX = 0;
let touchStartY = 0;
let isSwiping = false;

viewport?.addEventListener(
  'touchstart',
  (e) => {
    if (!isMobile() || e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    isSwiping = true;
  },
  { passive: true },
);

viewport?.addEventListener(
  'touchmove',
  (e) => {
    if (!isMobile() || !isSwiping || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - touchStartX;
    const dy = e.touches[0].clientY - touchStartY;
    target.x = dx * 0.16;
    target.ry = dx * 0.04;
    target.z = dy * 0.35;
  },
  { passive: true },
);

viewport?.addEventListener(
  'touchend',
  (e) => {
    if (!isMobile() || !isSwiping) return;
    isSwiping = false;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;

    target.x = 0;
    target.ry = 0;
    target.z = 0;

    if (Math.abs(dx) > 38 || Math.abs(dy) > 38) {
      const forward = Math.abs(dx) >= Math.abs(dy) ? dx < 0 : dy < 0;
      const n = exhibits.length;
      mobileActiveIdx = forward
        ? (mobileActiveIdx + 1) % n
        : (mobileActiveIdx - 1 + n) % n;
      setCleanMode(false);
      applyMobileQueue();
    }
  },
  { passive: true },
);

exhibits.forEach((el, idx) => {
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isMobile()) {
      if (idx === mobileActiveIdx) {
        setCleanMode(!isCleanMode);
      } else {
        mobileActiveIdx = idx;
        setCleanMode(false);
        applyMobileQueue();
      }
      return;
    }
    setDesktopFocus(el.dataset.id ?? null);
  });
});

viewport?.addEventListener('click', (e) => {
  if (isMobile()) {
    if (isCleanMode) setCleanMode(false);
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
    } else if (focusedId) {
      setDesktopFocus(null);
    }
    return;
  }

  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    const n = exhibits.length;
    if (!n) return;
    if (isMobile()) {
      mobileActiveIdx =
        e.key === 'ArrowRight'
          ? (mobileActiveIdx + 1) % n
          : (mobileActiveIdx - 1 + n) % n;
      setCleanMode(false);
      applyMobileQueue();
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
      mobileActiveIdx = num - 1;
      setCleanMode(false);
      applyMobileQueue();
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
    applyMobileQueue();
  } else {
    setCleanMode(false);
    exhibits.forEach((el) => {
      el.removeAttribute('data-active');
    });
  }
}

isMobileQuery.addEventListener('change', syncLayoutMode);
syncLayoutMode();

window.addEventListener('beforeunload', () => {
  if (rafId) cancelAnimationFrame(rafId);
});
