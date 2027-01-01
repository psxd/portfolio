/*
 * Floating background field: ink debris dots and gray hand-drawn space objects
 * (satellites, planets, comets, rockets, moons, stars) plus astronaut cats, dogs,
 * dolphins, and horses drift on slow Kepler orbits across the whole viewport, on
 * every page. The canvas is fixed behind the page content.
 */

interface OrbitBody {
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
}

interface DragBody extends OrbitBody {
  // Interactive offset from the orbit path, in px. The pointer nudges or drags bodies.
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  // Last drawn screen position, in px, used for pointer hit tests.
  sx: number;
  sy: number;
  dragging: boolean;
  // A dragged body stays where the user dropped it: its orbit freezes at parkT.
  parked: boolean;
  parkT: number;
}

interface DebrisDot extends DragBody {
  size: number;
  alpha: number;
  twinkle: number;
  accent: boolean;
}

interface DriftDrawing extends DragBody {
  kind: number;
  size: number;
  alpha: number;
  spin: number;
  spinSpeed: number;
  twinkle: number;
  seed: number;
}

const TAU = Math.PI * 2;
const INK = '10, 10, 10';
const ACCENT = '213, 85, 46';
// Muted gray keeps the drawn objects in the background, behind the ink page content.
const GRAY = '118, 118, 126';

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

/** Position (px) of a body on its tilted, rotated ellipse at a mean anomaly. */
function orbitPoint(body: OrbitBody, meanAnomaly: number, cx: number, cy: number): { x: number; y: number } {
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

/* ---------- Hand-drawn space drawings (gray line art) ---------- */

// Drawing kinds, in pick order: satellite, comet, ringed planet, rocket, moon, star,
// then astronaut cat, dog, dolphin, and horse.
const KIND_EXTENT = [13, 9, 11, 10, 6.5, 6.5, 14, 14.5, 16, 15];
const KIND_SCALE = [1, 0.85, 0.95, 0.8, 0.75, 0.6, 1.05, 1.05, 1, 1.05];

function fract(x: number): number {
  return x - Math.floor(x);
}

/** Stable pseudo-random value in [0, 1) for a seed and index, so the line wobble never flickers. */
function wob(seed: number, i: number): number {
  return fract(Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453);
}

/** A hand-drawn line: a straight segment with a small, fixed bow. */
function sketchLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seed: number,
  i: number,
): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const off = (wob(seed, i) - 0.5) * Math.min(2.2, len * 0.2);
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2 - (dy / len) * off, (y1 + y2) / 2 + (dx / len) * off, x2, y2);
}

function sketchRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
  i: number,
): void {
  ctx.beginPath();
  sketchLine(ctx, x, y, x + w, y, seed, i);
  sketchLine(ctx, x + w, y, x + w, y + h, seed, i + 1);
  sketchLine(ctx, x + w, y + h, x, y + h, seed, i + 2);
  sketchLine(ctx, x, y + h, x, y, seed, i + 3);
  ctx.stroke();
}

function drawSatellite(ctx: CanvasRenderingContext2D, seed: number): void {
  // Core body and camera line.
  sketchRect(ctx, -4, -3, 8, 6, seed, 0);
  ctx.beginPath();
  sketchLine(ctx, -2.6, 1.2, 2.6, 1.2, seed, 6);
  ctx.stroke();
  // Solar panels on both sides, with a divider line each.
  sketchRect(ctx, -13, -2.8, 8, 5.6, seed, 10);
  sketchRect(ctx, 5, -2.8, 8, 5.6, seed, 20);
  ctx.beginPath();
  sketchLine(ctx, -9, -2.8, -9, 2.8, seed, 30);
  sketchLine(ctx, 9, -2.8, 9, 2.8, seed, 31);
  ctx.stroke();
  // Dish and antenna on top.
  ctx.beginPath();
  ctx.arc(0, -5.4, 2.6, Math.PI, TAU);
  ctx.stroke();
  ctx.beginPath();
  sketchLine(ctx, 0, -5.4, 0, -3, seed, 40);
  sketchLine(ctx, 0, -8, 0, -9.8, seed, 41);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -10.4, 0.7, 0, TAU);
  ctx.stroke();
}

function drawPlanet(ctx: CanvasRenderingContext2D, seed: number): void {
  const tilt = -0.38;
  // Back half of the ring.
  ctx.save();
  ctx.rotate(tilt);
  ctx.beginPath();
  ctx.ellipse(0, 0, 10.5, 2.8, 0, Math.PI, TAU);
  ctx.stroke();
  ctx.restore();
  // Planet circle and surface stripe.
  ctx.beginPath();
  ctx.arc(0, 0, 5.5, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  sketchLine(ctx, -4.4, -1.6, 4.4, -1.6, seed, 20);
  ctx.stroke();
  // Front half of the ring.
  ctx.save();
  ctx.rotate(tilt);
  ctx.beginPath();
  ctx.ellipse(0, 0, 10.5, 2.8, 0, 0, Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawComet(ctx: CanvasRenderingContext2D, seed: number): void {
  // Three tail streaks trailing from the head.
  ctx.beginPath();
  sketchLine(ctx, -9, -1.8, 3.2, -0.4, seed, 0);
  sketchLine(ctx, -7, 0, 2.8, 0, seed, 1);
  sketchLine(ctx, -9, 1.8, 3.2, 0.4, seed, 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(4.6, 0, 2.4, 0, TAU);
  ctx.stroke();
}

function drawRocket(ctx: CanvasRenderingContext2D, seed: number): void {
  ctx.beginPath();
  ctx.moveTo(0, -9.5);
  ctx.quadraticCurveTo(-4.2, -2, -3.4, 5);
  ctx.lineTo(3.4, 5);
  ctx.quadraticCurveTo(4.2, -2, 0, -9.5);
  ctx.stroke();
  // Fins.
  ctx.beginPath();
  sketchLine(ctx, -3.4, 1.5, -6.2, 6, seed, 4);
  sketchLine(ctx, -6.2, 6, -3.4, 5, seed, 5);
  sketchLine(ctx, 3.4, 1.5, 6.2, 6, seed, 6);
  sketchLine(ctx, 6.2, 6, 3.4, 5, seed, 7);
  ctx.stroke();
  // Porthole and flame lines.
  ctx.beginPath();
  ctx.arc(0, -2, 1.7, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  sketchLine(ctx, 0, 6.2, 0, 9, seed, 8);
  sketchLine(ctx, -1.5, 6, -2.2, 8.4, seed, 9);
  sketchLine(ctx, 1.5, 6, 2.2, 8.4, seed, 10);
  ctx.stroke();
}

function drawMoon(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0.75, TAU - 0.75, false);
  ctx.arc(2.6, 0, 5.2, TAU - 0.95, 0.95, true);
  ctx.closePath();
  ctx.stroke();
}

function drawStar(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath();
  ctx.moveTo(0, -7);
  ctx.quadraticCurveTo(1, -1, 6, 0);
  ctx.quadraticCurveTo(1, 1, 0, 7);
  ctx.quadraticCurveTo(-1, 1, -6, 0);
  ctx.quadraticCurveTo(-1, -1, 0, -7);
  ctx.stroke();
}

function drawAstroCat(ctx: CanvasRenderingContext2D, seed: number): void {
  // Helmet bubble and head.
  ctx.beginPath();
  ctx.arc(0, -3, 8.6, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -3, 4.6, 0, TAU);
  ctx.stroke();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(-4.4, -5.2);
  ctx.lineTo(-5.4, -8.4);
  ctx.lineTo(-1.6, -7.2);
  ctx.moveTo(4.4, -5.2);
  ctx.lineTo(5.4, -8.4);
  ctx.lineTo(1.6, -7.2);
  ctx.stroke();
  // Eyes, nose, and whiskers.
  ctx.beginPath();
  ctx.arc(-1.8, -3.2, 0.7, 0, TAU);
  ctx.moveTo(2.5, -3.2);
  ctx.arc(1.8, -3.2, 0.7, 0, TAU);
  ctx.moveTo(-0.9, -1.9);
  ctx.lineTo(0, -1);
  ctx.lineTo(0.9, -1.9);
  sketchLine(ctx, -3, -2.4, -6.4, -2.9, seed, 20);
  sketchLine(ctx, -3, -1.5, -6.4, -0.7, seed, 21);
  sketchLine(ctx, 3, -2.4, 6.4, -2.9, seed, 22);
  sketchLine(ctx, 3, -1.5, 6.4, -0.7, seed, 23);
  ctx.stroke();
  // Suit body, chest panel, and arms.
  ctx.beginPath();
  ctx.moveTo(-4.6, 4.6);
  ctx.quadraticCurveTo(-6, 9.4, -4, 12.4);
  ctx.lineTo(4, 12.4);
  ctx.quadraticCurveTo(6, 9.4, 4.6, 4.6);
  ctx.stroke();
  sketchRect(ctx, -2.4, 6.6, 4.8, 3.2, seed, 5);
  ctx.beginPath();
  sketchLine(ctx, -4.8, 6.2, -8.2, 8.8, seed, 10);
  sketchLine(ctx, 4.8, 6.2, 8.2, 8.8, seed, 11);
  ctx.stroke();
}

function drawAstroDog(ctx: CanvasRenderingContext2D, seed: number): void {
  // Helmet bubble and head.
  ctx.beginPath();
  ctx.arc(0, -3, 8.6, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -3, 4.6, 0, TAU);
  ctx.stroke();
  // Floppy ears.
  ctx.beginPath();
  ctx.moveTo(-4.2, -5.4);
  ctx.quadraticCurveTo(-7.4, -4.2, -6.8, 0.2);
  ctx.quadraticCurveTo(-6.8, 1.6, -5.2, 0.8);
  ctx.moveTo(4.2, -5.4);
  ctx.quadraticCurveTo(7.4, -4.2, 6.8, 0.2);
  ctx.quadraticCurveTo(6.8, 1.6, 5.2, 0.8);
  ctx.stroke();
  // Snout, nose, and eyes.
  ctx.beginPath();
  ctx.ellipse(0, 0.4, 2.4, 1.8, 0, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -0.5, 0.7, 0, TAU);
  ctx.moveTo(-1.1, -3.7);
  ctx.arc(-1.8, -3.7, 0.7, 0, TAU);
  ctx.moveTo(2.5, -3.7);
  ctx.arc(1.8, -3.7, 0.7, 0, TAU);
  ctx.stroke();
  // Suit body, chest panel, and arms.
  ctx.beginPath();
  ctx.moveTo(-4.6, 4.6);
  ctx.quadraticCurveTo(-6, 9.4, -4, 12.4);
  ctx.lineTo(4, 12.4);
  ctx.quadraticCurveTo(6, 9.4, 4.6, 4.6);
  ctx.stroke();
  sketchRect(ctx, -2.4, 6.6, 4.8, 3.2, seed, 6);
  ctx.beginPath();
  sketchLine(ctx, -4.8, 6.2, -8.2, 8.8, seed, 12);
  sketchLine(ctx, 4.8, 6.2, 8.2, 8.8, seed, 13);
  ctx.stroke();
}

function drawAstroDolphin(ctx: CanvasRenderingContext2D, seed: number): void {
  // Helmet bubble around the head.
  ctx.beginPath();
  ctx.arc(8, -2.6, 5.2, 0, TAU);
  ctx.stroke();
  // Back and forehead.
  ctx.beginPath();
  ctx.moveTo(12.2, -1.2);
  ctx.quadraticCurveTo(10.5, -5.8, 5.6, -6.2);
  ctx.quadraticCurveTo(-1, -7.2, -7, -4.2);
  ctx.quadraticCurveTo(-10, -2.8, -12.6, -4.6);
  ctx.stroke();
  // Tail flukes.
  ctx.beginPath();
  ctx.moveTo(-12.6, -4.6);
  ctx.quadraticCurveTo(-14.4, -7.4, -15.6, -6.4);
  ctx.moveTo(-12.6, -4.6);
  ctx.quadraticCurveTo(-13.6, -1.4, -15, -1.2);
  ctx.stroke();
  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-1.6, -6.6);
  ctx.quadraticCurveTo(0.4, -11.2, 3.4, -6.8);
  ctx.stroke();
  // Belly line.
  ctx.beginPath();
  ctx.moveTo(12.2, -1.2);
  ctx.quadraticCurveTo(10.4, 1.4, 6.4, 2.2);
  ctx.quadraticCurveTo(0, 3.6, -5.6, 1.4);
  ctx.quadraticCurveTo(-9.4, 0, -12.6, -4.6);
  ctx.stroke();
  // Flipper.
  ctx.beginPath();
  ctx.moveTo(2.6, 2.2);
  ctx.quadraticCurveTo(2.2, 5.8, 0, 6.8);
  ctx.quadraticCurveTo(-1.6, 4.6, -1.4, 2.8);
  ctx.stroke();
  // Eye and smile.
  ctx.beginPath();
  ctx.arc(8, -2.8, 0.7, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  sketchLine(ctx, 11.4, -0.9, 8.6, -0.8, seed, 3);
  ctx.stroke();
}

function drawAstroHorse(ctx: CanvasRenderingContext2D, seed: number): void {
  // Helmet bubble.
  ctx.beginPath();
  ctx.arc(0, -3, 9, 0, TAU);
  ctx.stroke();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(-3.2, -7);
  ctx.lineTo(-4.4, -10.8);
  ctx.lineTo(-1.2, -8.6);
  ctx.moveTo(3.2, -7);
  ctx.lineTo(4.4, -10.8);
  ctx.lineTo(1.2, -8.6);
  ctx.stroke();
  // Long face.
  ctx.beginPath();
  ctx.moveTo(-4.2, -6.6);
  ctx.quadraticCurveTo(-4.6, -2.4, -2.6, 0.8);
  ctx.quadraticCurveTo(-1.8, 2.2, 0, 2.2);
  ctx.quadraticCurveTo(1.8, 2.2, 2.6, 0.8);
  ctx.quadraticCurveTo(4.6, -2.4, 4.2, -6.6);
  ctx.stroke();
  // Muzzle, eyes, nostrils, and mane strokes.
  ctx.beginPath();
  ctx.ellipse(0, 0.4, 2.2, 1.5, 0, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-2.4, -3.4, 0.7, 0, TAU);
  ctx.moveTo(3.1, -3.4);
  ctx.arc(2.4, -3.4, 0.7, 0, TAU);
  ctx.moveTo(-0.6, 0.4);
  ctx.arc(-1, 0.4, 0.4, 0, TAU);
  ctx.moveTo(1.1, 0.4);
  ctx.arc(0.8, 0.4, 0.3, 0, TAU);
  sketchLine(ctx, -1.4, -8.2, -0.4, -5.2, seed, 30);
  sketchLine(ctx, 0, -8.4, 0.2, -5, seed, 31);
  sketchLine(ctx, 1.4, -8.2, 0.6, -5.2, seed, 32);
  ctx.stroke();
  // Suit collar, body, chest panel, and arms.
  ctx.beginPath();
  ctx.ellipse(0, 5.8, 4.6, 1.4, 0, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-4.6, 6.4);
  ctx.quadraticCurveTo(-6, 10, -4, 12.8);
  ctx.lineTo(4, 12.8);
  ctx.quadraticCurveTo(6, 10, 4.6, 6.4);
  ctx.stroke();
  sketchRect(ctx, -2.4, 8, 4.8, 3, seed, 8);
  ctx.beginPath();
  sketchLine(ctx, -4.8, 7.4, -8.4, 9.6, seed, 14);
  sketchLine(ctx, 4.8, 7.4, 8.4, 9.6, seed, 15);
  ctx.stroke();
}

function drawKind(ctx: CanvasRenderingContext2D, kind: number, seed: number): void {
  if (kind === 0) drawSatellite(ctx, seed);
  else if (kind === 1) drawComet(ctx, seed);
  else if (kind === 2) drawPlanet(ctx, seed);
  else if (kind === 3) drawRocket(ctx, seed);
  else if (kind === 4) drawMoon(ctx);
  else if (kind === 5) drawStar(ctx);
  else if (kind === 6) drawAstroCat(ctx, seed);
  else if (kind === 7) drawAstroDog(ctx, seed);
  else if (kind === 8) drawAstroDolphin(ctx, seed);
  else drawAstroHorse(ctx, seed);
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
  let drawings: DriftDrawing[] = [];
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
  // Drag state: the body held by the pointer, if any.
  let dragBody: DebrisDot | DriftDrawing | null = null;
  let dragId: number | null = null;
  let dragLastX = 0;
  let dragLastY = 0;
  let dragTouch = false;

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
        sx: -9999,
        sy: -9999,
        dragging: false,
        parked: false,
        parkT: 0,
      });
    }

    // Hand-drawn space objects: fewer than the dots, on slower orbits.
    const drawCount = Math.round(Math.min(12, Math.max(6, (width * height) / 110000)));
    drawings = [];
    for (let i = 0; i < drawCount; i += 1) {
      const a = maxR * (0.15 + Math.pow(rand(), 0.6) * 0.78);
      const e = rand() * rand() * 0.25;
      const inc = 0.3 + rand() * 0.7;
      const rot = rand() * Math.PI;
      const argP = rand() * TAU;
      const n = 0.035 * Math.pow(refA / a, 1.5) * (rand() < 0.2 ? -1 : 1);
      const pick = rand();
      // The first four drawings are always the four astronaut animals.
      const kind =
        i < 4
          ? 6 + i
          : pick < 0.32
            ? 0
            : pick < 0.5
              ? 1
              : pick < 0.66
                ? 2
                : pick < 0.8
                  ? 3
                  : pick < 0.9
                    ? 4
                    : 5;
      drawings.push({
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
        kind,
        size: (17 + rand() * 14) * KIND_SCALE[kind],
        alpha: 0.34 + rand() * 0.3,
        spin: rand() * TAU,
        spinSpeed: (rand() - 0.5) * 0.14,
        twinkle: rand() * TAU,
        seed: 1 + Math.floor(rand() * 1_000_000),
        ox: 0,
        oy: 0,
        vx: 0,
        vy: 0,
        sx: -9999,
        sy: -9999,
        dragging: false,
        parked: false,
        parkT: 0,
      });
    }
  };

  const draw = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    const still = reduceMotion.matches || document.documentElement.classList.contains('a11y-reduce-motion');
    if (!still) time += dt;
    // Follow the pointer quickly so the field tilts with small mouse moves.
    const follow = 1 - Math.exp(-10 * dt);
    pointerX += (targetX - pointerX) * follow;
    pointerY += (targetY - pointerY) * follow;
    const px = still ? 0 : pointerX * 26;
    const py = still ? 0 : pointerY * 20;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // Pointer velocity fades out when the pointer stops moving.
    const drag = Math.exp(-6 * dt);
    pointer.vx *= drag;
    pointer.vy *= drag;

    const spring = 5.5;
    const damp = Math.exp(-2.4 * dt);
    const radius = 190;

    // Move a body's pointer offset: hold still while dragged or parked after a drop,
    // and get pushed away when the pointer passes near.
    const stepBody = (d: DragBody, p: { x: number; y: number }) => {
      if (d.dragging || d.parked) {
        d.vx = 0;
        d.vy = 0;
        return;
      }
      if (still) {
        d.ox = 0;
        d.oy = 0;
        d.vx = 0;
        d.vy = 0;
        return;
      }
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
          ax += rx * inv * near * 760;
          ay += ry * inv * near * 760;
          // Carry bodies with the pointer motion.
          ax += pointer.vx * near * 2.6;
          ay += pointer.vy * near * 2.6;
        }
      }
      d.vx = (d.vx + ax * dt) * damp;
      d.vy = (d.vy + ay * dt) * damp;
      d.ox += d.vx * dt;
      d.oy += d.vy * dt;
    };

    // Draw the gray line art first, so the ink dots sit on top of it.
    drawings.forEach((d) => {
      const p = orbitPoint(d, d.m0 + d.n * (d.parked ? d.parkT : time), cx + px, cy + py);
      stepBody(d, p);
      const dx = p.x + d.ox;
      const dy = p.y + d.oy;
      d.sx = dx;
      d.sy = dy;
      if (dx < -60 || dy < -60 || dx > width + 60 || dy > height + 60) return;
      const twinkle = still ? 1 : 0.88 + 0.12 * Math.sin(now / 2400 + d.twinkle);
      const k = (d.size * (d.dragging ? 1.1 : 1)) / KIND_EXTENT[d.kind];
      const alpha = d.alpha * twinkle * (d.dragging ? 1.22 : 1);
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(d.spin + (still ? 0 : d.spinSpeed * time));
      ctx.scale(k, k);
      ctx.lineWidth = 1.7 / k;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = `rgba(${GRAY}, ${Math.min(0.85, alpha).toFixed(3)})`;
      drawKind(ctx, d.kind, d.seed);
      ctx.restore();
    });

    bodies.forEach((d) => {
      const p = orbitPoint(d, d.m0 + d.n * (d.parked ? d.parkT : time), cx + px, cy + py);
      stepBody(d, p);
      const dx = p.x + d.ox;
      const dy = p.y + d.oy;
      d.sx = dx;
      d.sy = dy;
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

  const motionOff = () => reduceMotion.matches || document.documentElement.classList.contains('a11y-reduce-motion');

  // Hit test in screen px. Drawings get a radius around their bounding size; dots a small halo.
  const hitTest = (x: number, y: number): DebrisDot | DriftDrawing | null => {
    let best: DebrisDot | DriftDrawing | null = null;
    let bestScore = Infinity;
    const test = (b: DebrisDot | DriftDrawing, r: number) => {
      const dist = Math.hypot(x - b.sx, y - b.sy);
      const score = dist / r;
      if (score <= 1 && score < bestScore) {
        bestScore = score;
        best = b;
      }
    };
    drawings.forEach((d) => test(d, d.size + 10));
    bodies.forEach((d) => test(d, 20));
    return best;
  };

  window.addEventListener('pointerdown', (event) => {
    if (dragBody || motionOff()) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const hit = hitTest(event.clientX, event.clientY);
    if (!hit) return;
    dragBody = hit;
    dragId = event.pointerId;
    hit.dragging = true;
    dragLastX = event.clientX;
    dragLastY = event.clientY;
    dragTouch = event.pointerType === 'touch';
    document.body.style.cursor = 'grabbing';
    if (event.pointerType !== 'touch') event.preventDefault();
  });

  // On touch, stop the page from scrolling when a drag starts on a body.
  window.addEventListener(
    'touchstart',
    (event) => {
      if (dragTouch && event.cancelable) event.preventDefault();
    },
    { passive: false },
  );

  window.addEventListener(
    'pointermove',
    (event) => {
      if (!dragBody || event.pointerId !== dragId) return;
      const now = performance.now();
      dragBody.ox += event.clientX - dragLastX;
      dragBody.oy += event.clientY - dragLastY;
      dragLastX = event.clientX;
      dragLastY = event.clientY;
      if (motionOff()) draw(now);
    },
    { passive: true },
  );

  const park = (b: DebrisDot | DriftDrawing) => {
    b.dragging = false;
    b.parked = true;
    b.parkT = time;
    b.vx = 0;
    b.vy = 0;
  };

  const endDrag = (event: PointerEvent) => {
    if (!dragBody || event.pointerId !== dragId) return;
    park(dragBody);
    dragBody = null;
    dragId = null;
    dragTouch = false;
    document.body.style.cursor = '';
    const over = hitTest(event.clientX, event.clientY);
    if (finePointer.matches && over) document.body.style.cursor = 'grab';
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  window.addEventListener('blur', () => {
    if (dragBody) {
      park(dragBody);
      dragBody = null;
      dragId = null;
      dragTouch = false;
      document.body.style.cursor = '';
    }
  });

  if (finePointer.matches) {
    window.addEventListener(
      'pointermove',
      (event) => {
        targetX = (event.clientX / Math.max(width, 1)) * 2 - 1;
        targetY = (event.clientY / Math.max(height, 1)) * 2 - 1;
        if (event.pointerType === 'touch') return;
        if (!dragBody && !motionOff()) {
          document.body.style.cursor = hitTest(event.clientX, event.clientY) ? 'grab' : '';
        }
        const now = performance.now();
        if (pointer.active && pointer.lastT) {
          const dtm = Math.min(0.1, Math.max(0.004, (now - pointer.lastT) / 1000));
          const vx = Math.max(-2400, Math.min(2400, (event.clientX - pointer.lastX) / dtm));
          const vy = Math.max(-2400, Math.min(2400, (event.clientY - pointer.lastY) / dtm));
          pointer.vx += (vx - pointer.vx) * 0.55;
          pointer.vy += (vy - pointer.vy) * 0.55;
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
