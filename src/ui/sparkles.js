// Loading picture: a soft pink wash with a few drifting four-point sparkles that brighten with real loading progress.
// The wash lives in CSS (.s-loading); this canvas only draws small pre-rendered sprites, which stays smooth while loading.
import { rng, clamp, lerp } from '../core/rng.js';

const PALETTE = ['#fff6fb', '#ffd9ee', '#ffadd6', '#ff86c0'];
const HALO = 3.2; // sprite edge relative to its star radius, matching the soft glow around each star

function sprite(colour) {
  const S = 48, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), m = S / 2;
  const h = g.createRadialGradient(m, m, 0, m, m, m);
  h.addColorStop(0, colour); h.addColorStop(0.35, 'rgba(255,190,225,.35)'); h.addColorStop(1, 'rgba(255,190,225,0)');
  g.fillStyle = h; g.beginPath(); g.arc(m, m, m, 0, Math.PI * 2); g.fill();
  g.fillStyle = colour;
  const r = m / HALO;
  g.beginPath();
  g.moveTo(m, m - r); g.quadraticCurveTo(m + r * 0.14, m - r * 0.14, m + r, m);
  g.quadraticCurveTo(m + r * 0.14, m + r * 0.14, m, m + r);
  g.quadraticCurveTo(m - r * 0.14, m + r * 0.14, m - r, m);
  g.quadraticCurveTo(m - r * 0.14, m - r * 0.14, m, m - r);
  g.fill();
  return c;
}

export function createSparkles(canvas) {
  const g = canvas.getContext('2d'), r = rng('pink-sparkles'), sprites = PALETTE.map(sprite);
  const stars = Array.from({ length: 80 }, (_, i) => ({
    x: r(), y: r(), size: lerp(0.0025, 0.011, Math.pow(r(), 2)),
    born: i < 20 ? 0 : r() * 0.92, phase: r() * 6.283, speed: r.range(0.9, 3.2),
    drift: r.range(0.004, 0.028), colour: Math.floor(r() * sprites.length),
  }));
  let W = 0, H = 0, goal = 0, shown = 0, last = 0, raf = 0, alive = true;

  function size() {
    const w = Math.max(2, Math.round(canvas.clientWidth / 2)), h = Math.max(2, Math.round(canvas.clientHeight / 2));
    if (w === W && h === H) return;
    canvas.width = W = w; canvas.height = H = h;
  }
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(size) : null;
  if (ro) ro.observe(canvas); else addEventListener('resize', size);

  function draw(time) {
    if (!W) size();
    g.clearRect(0, 0, W, H);
    const lit = clamp(shown);
    for (const s of stars) {
      const f = clamp((lit - s.born) / 0.12); if (f <= 0) continue;
      const y = ((s.y - time * s.drift) % 1 + 1) % 1;
      const twinkle = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
      const d = s.size * H * f * (0.75 + 0.35 * twinkle) * HALO * 2;
      g.globalAlpha = f * twinkle;
      g.drawImage(sprites[s.colour], s.x * W - d / 2, y * H - d / 2, d, d);
    }
    g.globalAlpha = 1;
  }

  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (!last) last = now;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    shown += (goal - shown) * (1 - Math.exp(-dt * 5));
    draw(now / 1000);
  }
  raf = requestAnimationFrame(frame);
  return {
    set(p) { goal = p; },
    jump(p) { goal = shown = p; size(); draw(2); },
    destroy() { alive = false; cancelAnimationFrame(raf); ro?.disconnect(); if (!ro) removeEventListener('resize', size); },
  };
}
