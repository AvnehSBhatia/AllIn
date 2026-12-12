/**
 * Gold-foil confetti and sparkle glints on a throwaway canvas. No dependencies.
 * Foil pieces flutter (their height follows cos(tilt)) and show a darker back when they turn over.
 */

type Shape = "foil" | "ribbon" | "spark";

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vr: number;
  tilt: number;
  vt: number;
  wobble: number;
  vw: number;
  face: string;
  back: string;
  shape: Shape;
  age: number;
  ttl: number;
  gravity: number;
  drag: number;
}

const FOILS: [string, string][] = [
  ["#f6e7b0", "#b8902f"],
  ["#d4af37", "#8c6a1c"],
  ["#f3d98a", "#a47b26"],
  ["#e8c3b9", "#b76e79"],
  ["#f9f6f0", "#cfc4b0"],
  ["#e2c070", "#7a5a1a"],
];

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let pieces: Piece[] = [];
let raf = 0;
let last = 0;
let dpr = 1;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function resize() {
  if (!canvas) return;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}

function ensureCanvas() {
  if (canvas) return;
  canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "200",
  });
  document.body.appendChild(canvas);
  ctx = canvas.getContext("2d");
  resize();
  window.addEventListener("resize", resize);
}

function teardown() {
  cancelAnimationFrame(raf);
  raf = 0;
  window.removeEventListener("resize", resize);
  canvas?.remove();
  canvas = null;
  ctx = null;
}

function drawSpark(c: CanvasRenderingContext2D, p: Piece, alpha: number) {
  const r = p.w * (0.6 + 0.4 * Math.abs(Math.sin(p.wobble * 2)));
  c.globalAlpha = alpha;
  c.globalCompositeOperation = "lighter";
  c.fillStyle = p.face;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rr = i % 2 === 0 ? r : r * 0.22;
    c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  c.closePath();
  c.fill();
  c.globalCompositeOperation = "source-over";
}

function frame(now: number) {
  if (!ctx || !canvas) return;
  const dt = Math.min((now - (last || now)) / 16.667, 3);
  last = now;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const h = window.innerHeight;
  pieces = pieces.filter((p) => p.age < p.ttl && p.y < h + 60);

  for (const p of pieces) {
    p.age += dt * 16.667;
    p.vx *= Math.pow(p.drag, dt);
    p.vy = p.vy * Math.pow(p.drag, dt) + p.gravity * dt;
    p.wobble += p.vw * dt;
    p.x += (p.vx + Math.sin(p.wobble) * (p.shape === "spark" ? 0.2 : 0.9)) * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
    p.tilt += p.vt * dt;

    const fade = Math.min(1, (p.ttl - p.age) / 600);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    if (p.shape === "spark") {
      drawSpark(ctx, p, fade);
    } else {
      const s = Math.cos(p.tilt);
      ctx.globalAlpha = fade;
      ctx.scale(1, Math.max(Math.abs(s), 0.08) * Math.sign(s || 1));
      ctx.fillStyle = s > 0 ? p.face : p.back;
      if (p.shape === "ribbon") {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else {
        ctx.beginPath();
        ctx.moveTo(-p.w / 2, -p.h / 2);
        ctx.lineTo(p.w / 2, -p.h / 2);
        ctx.lineTo(p.w / 2 - p.w * 0.15, p.h / 2);
        ctx.lineTo(-p.w / 2 + p.w * 0.1, p.h / 2);
        ctx.closePath();
        ctx.fill();
      }
      // a bright edge so the foil catches the light
      if (s > 0.7) {
        ctx.fillStyle = "rgba(255,250,230,0.65)";
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, Math.max(0.6, p.h * 0.18));
      }
    }
    ctx.restore();
  }

  if (pieces.length) raf = requestAnimationFrame(frame);
  else teardown();
}

function start() {
  if (!raf) {
    last = 0;
    raf = requestAnimationFrame(frame);
  }
}

function makePiece(x: number, y: number, angle: number, speed: number, shape: Shape): Piece {
  const [face, back] = shape === "spark" ? ["#fff1c2", "#fff1c2"] : pick(FOILS);
  const big = shape === "ribbon";
  return {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    w: shape === "spark" ? rand(3, 7) : big ? rand(3, 4.5) : rand(6, 11),
    h: shape === "spark" ? 0 : big ? rand(12, 20) : rand(4, 7),
    rot: rand(0, Math.PI * 2),
    vr: rand(-0.12, 0.12),
    tilt: rand(0, Math.PI * 2),
    vt: rand(0.08, 0.25),
    wobble: rand(0, Math.PI * 2),
    vw: rand(0.03, 0.09),
    face,
    back,
    shape,
    age: 0,
    ttl: shape === "spark" ? rand(700, 1500) : rand(3200, 5200),
    gravity: shape === "spark" ? 0.02 : rand(0.1, 0.16),
    drag: shape === "spark" ? 0.93 : rand(0.955, 0.975),
  };
}

/** A fountain of foil from a point (e.g. the submit button). */
export function burst({ x, y, count = 150, spread = 75, power = 1 }: { x: number; y: number; count?: number; spread?: number; power?: number }) {
  ensureCanvas();
  const n = reduced() ? Math.round(count * 0.25) : count;
  for (let i = 0; i < n; i++) {
    const angle = ((-90 + rand(-spread, spread)) * Math.PI) / 180;
    const shape: Shape = Math.random() < 0.18 ? "spark" : Math.random() < 0.22 ? "ribbon" : "foil";
    pieces.push(makePiece(x, y, angle, rand(7, 17) * power, shape));
  }
  start();
}

/** Foil drifting down from the top of the screen. */
export function shower(count = 120) {
  if (reduced()) return;
  ensureCanvas();
  const w = window.innerWidth;
  for (let i = 0; i < count; i++) {
    const p = makePiece(rand(0, w), rand(-200, -10), Math.PI / 2, rand(0.5, 2.5), Math.random() < 0.25 ? "ribbon" : "foil");
    p.ttl = rand(4500, 7000);
    p.gravity = rand(0.04, 0.07);
    p.drag = 0.985;
    pieces.push(p);
  }
  start();
}

/** A ring of short-lived glints, used when the wax seal breaks. */
export function glints(x: number, y: number, count = 36) {
  ensureCanvas();
  const n = reduced() ? 8 : count;
  for (let i = 0; i < n; i++) {
    const angle = rand(0, Math.PI * 2);
    const p = makePiece(x, y, angle, rand(2, 8), Math.random() < 0.6 ? "spark" : "foil");
    if (p.shape === "foil") {
      p.w *= 0.6;
      p.h *= 0.6;
      p.ttl = rand(900, 1600);
      p.gravity = 0.12;
    }
    pieces.push(p);
  }
  start();
}
