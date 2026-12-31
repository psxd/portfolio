/*
 * Floating debris field: ink fragments drift on slow Kepler orbits across the whole
 * viewport, on every page. The canvas is fixed behind the page content. No planets,
 * no satellites, no orbit rings.
 */

interface DebrisDot {
  a: number;
  e: number;
  inc: number;
  cosR: number;
  sinR: number;
  cosP: number;
  sinP: number;
  b: number;
  m0: number;
  n: number;
  size: number;
  alpha: number;
  twinkle: number;
  accent: boolean;
  // Interactive offset from the orbit path, in px. The pointer nudges dots away.
  ox: number;
  oy: number;
  vx: number;
  vy: number;
}

const TAU = Math.PI * 2;
const INK = '10, 10, 10';
const ACCENT = '213, 85, 46';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Solve Kepler's equation M = E - e sin E with a few Newton steps. */
function solveKepler(meanAnomaly: number, e: number): number {
  let E = meanAnomaly;
  for (let i = 0; i < 3; i += 1) {
    const f = E - e * Math.sin(E) - meanAnomaly;
    const fp = 1 - e * Math.cos(E);
    if (Math.abs(fp) < 1e-6) break;
    E -= f / fp;
  }
  return E;
}

/** Position (px) of a debris dot on its tilted, rotated ellipse at a mean anomaly. */
function orbitPoint(body: DebrisDot, meanAnomaly: number, cx: number, cy: number): { x: number; y: number } {
  const E = solveKepler(meanAnomaly, body.e);
  const xOrb = body.a * (Math.cos(E) - body.e);
  const yOrb = body.b * Math.sin(E);
  const xp = xOrb * body.cosP - yOrb * body.sinP;
  const yp = (xOrb * body.sinP + yOrb * body.cosP) * body.inc;
  return {
    x: cx + xp * body.cosR - yp * body.sinR,
    y: cy + xp * body.sinR + yp * body.cosR,
  };
}

function initField(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  let width = 0;
  let height = 0;
  let dpr = 1;
  let cx = 0;
  let cy = 0;
  let bodies: DebrisDot[] = [];
  let raf = 0;
  let last = 0;
  let time = 0;
  let pageVisible = !document.hidden;
  let targetX = 0;
  let targetY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let resizeTimer: number | undefined;
  const pointer = { x: 0, y: 0, vx: 0, vy: 0, active: false, lastX: 0, lastY: 0, lastT: 0 };

  const build = () => {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    // Cap the backing store at about 6 megapixels so large retina screens stay light.
    dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(6_000_000 / (width * height)));
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    cx = width / 2;
    cy = height / 2;

    const maxR = Math.hypot(width, height) * 0.52;
    // Fewer, larger fragments read as debris. Many tiny dots look like screen dust.
    const count = Math.round(Math.min(84, Math.max(24, (width * height) / 15000)));
    const rand = mulberry32(20261227);
    const refA = maxR * 0.5;

    bodies = [];
    for (let i = 0; i < count; i += 1) {
      // Spread the shells so dots float across the whole viewport, corners included.
      const a = maxR * (0.1 + Math.pow(rand(), 0.7) * 0.95);
      const e = rand() * rand() * 0.35;
      const inc = 0.25 + rand() * 0.75;
      const rot = rand() * Math.PI;
      const argP = rand() * TAU;
      // Mean motion from Kepler's third law: inner dots drift faster than outer dots.
      const n = 0.05 * Math.pow(refA / a, 1.5) * (rand() < 0.12 ? -1 : 1);
      bodies.push({
        a,
        e,
        inc,
        cosR: Math.cos(rot),
        sinR: Math.sin(rot),
        cosP: Math.cos(argP),
        sinP: Math.sin(argP),
        b: a * Math.sqrt(1 - e * e),
        m0: rand() * TAU,
        n,
        // Mostly medium fragments with a few small chips and a few large pieces.
        size: 1.5 + Math.pow(rand(), 1.7) * 2.4,
        alpha: 0.3 + rand() * 0.36,
        twinkle: rand() * TAU,
        accent: rand() < 0.09,
        ox: 0,
        oy: 0,
        vx: 0,
        vy: 0,
      });
    }
  };

  const draw = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    const still = reduceMotion.matches || document.documentElement.classList.contains('a11y-reduce-motion');
    if (!still) time += dt;
    pointerX += (targetX - pointerX) * 0.05;
    pointerY += (targetY - pointerY) * 0.05;
    const px = still ? 0 : pointerX * 10;
    const py = still ? 0 : pointerY * 8;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // Pointer velocity fades out when the pointer stops moving.
    const drag = Math.exp(-6 * dt);
    pointer.vx *= drag;
    pointer.vy *= drag;

    const spring = 5.5;
    const damp = Math.exp(-2.4 * dt);
    const radius = 135;

    bodies.forEach((d) => {
      const p = orbitPoint(d, d.m0 + d.n * time, cx + px, cy + py);
      if (still) {
        d.ox = 0;
        d.oy = 0;
      } else {
        const x = p.x + d.ox;
        const y = p.y + d.oy;
        let ax = -d.ox * spring;
        let ay = -d.oy * spring;
        if (pointer.active) {
          const rx = x - pointer.x;
          const ry = y - pointer.y;
          const dist = Math.hypot(rx, ry);
          if (dist < radius) {
            const f = 1 - dist / radius;
            const near = f * f;
            const inv = dist > 0.001 ? 1 / dist : 0;
            // Soft push away from the pointer.
            ax += rx * inv * near * 420;
            ay += ry * inv * near * 420;
            // Carry dots a little with the pointer motion.
            ax += pointer.vx * near * 1.4;
            ay += pointer.vy * near * 1.4;
          }
        }
        d.vx = (d.vx + ax * dt) * damp;
        d.vy = (d.vy + ay * dt) * damp;
        d.ox += d.vx * dt;
        d.oy += d.vy * dt;
      }
      const dx = p.x + d.ox;
      const dy = p.y + d.oy;
      if (dx < -8 || dy < -8 || dx > width + 8 || dy > height + 8) return;
      const twinkle = still ? 1 : 0.8 + 0.2 * Math.sin(now / 1600 + d.twinkle);
      ctx.beginPath();
      ctx.arc(dx, dy, d.size, 0, TAU);
      ctx.fillStyle = d.accent
        ? `rgba(${ACCENT}, ${d.alpha.toFixed(3)})`
        : `rgba(${INK}, ${(d.alpha * twinkle).toFixed(3)})`;
      ctx.fill();
    });
  };

  const loop = (now: number) => {
    draw(now);
    if (!reduceMotion.matches && !document.documentElement.classList.contains('a11y-reduce-motion') && pageVisible) {
      raf = window.requestAnimationFrame(loop);
    } else {
      raf = 0;
    }
  };

  const start = () => {
    if (raf) return;
    last = 0;
    raf = window.requestAnimationFrame(loop);
  };

  const stop = () => {
    if (!raf) return;
    window.cancelAnimationFrame(raf);
    raf = 0;
  };

  const refresh = () => {
    if (reduceMotion.matches || !pageVisible) {
      stop();
      draw(performance.now());
      return;
    }
    start();
  };

  const rebuild = () => {
    build();
    stop();
    draw(performance.now());
    refresh();
  };

  const scheduleRebuild = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(rebuild, 120);
  };

  document.addEventListener('visibilitychange', () => {
    pageVisible = !document.hidden;
    // A hidden tab can miss resize events. Rebuild if the viewport size changed while away.
    if (pageVisible && (Math.abs(window.innerWidth - width) > 1 || Math.abs(window.innerHeight - height) > 1)) {
      rebuild();
      return;
    }
    refresh();
  });

  window.addEventListener('resize', scheduleRebuild, { passive: true });

  if (finePointer.matches) {
    window.addEventListener(
      'pointermove',
      (event) => {
        targetX = (event.clientX / Math.max(width, 1)) * 2 - 1;
        targetY = (event.clientY / Math.max(height, 1)) * 2 - 1;
        if (event.pointerType === 'touch') return;
        const now = performance.now();
        if (pointer.active && pointer.lastT) {
          const dtm = Math.min(0.1, Math.max(0.004, (now - pointer.lastT) / 1000));
          const vx = Math.max(-2400, Math.min(2400, (event.clientX - pointer.lastX) / dtm));
          const vy = Math.max(-2400, Math.min(2400, (event.clientY - pointer.lastY) / dtm));
          pointer.vx += (vx - pointer.vx) * 0.35;
          pointer.vy += (vy - pointer.vy) * 0.35;
        }
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        pointer.lastX = event.clientX;
        pointer.lastY = event.clientY;
        pointer.lastT = now;
        pointer.active = true;
      },
      { passive: true },
    );
    const release = () => {
      pointer.active = false;
    };
    window.addEventListener('pointerout', (event) => {
      if (!event.relatedTarget) release();
    });
    window.addEventListener('blur', release);
  }

  if (typeof reduceMotion.addEventListener === 'function') {
    reduceMotion.addEventListener('change', refresh);
  }

  rebuild();
}

function initAllDebris(): void {
  document.querySelectorAll<HTMLCanvasElement>('canvas[data-debris]').forEach((canvas) => {
    if (canvas.dataset.debrisReady === 'true') return;
    canvas.dataset.debrisReady = 'true';
    initField(canvas);
  });
}

initAllDebris();
