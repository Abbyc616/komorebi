// Loading picture: a warm pink wash with four-point sparkles that brighten and multiply with real loading progress.
import { rng, clamp, lerp } from '../core/rng.js';

const PALETTE = ['#fff6fb', '#ffe3f1', '#ffc2e0', '#ff95c8', '#f7b2dc'];

function star(c, x, y, r, a, alpha, colour) {
  c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = alpha;
  // Soft halo, then a sharp four-point star with a bright core.
  const h = c.createRadialGradient(0, 0, 0, 0, 0, r * 3.2);
  h.addColorStop(0, colour); h.addColorStop(0.35, 'rgba(255,190,225,.35)'); h.addColorStop(1, 'rgba(255,190,225,0)');
  c.fillStyle = h; c.beginPath(); c.arc(0, 0, r * 3.2, 0, Math.PI * 2); c.fill();
  c.fillStyle = colour;
  c.beginPath();
  c.moveTo(0, -r); c.quadraticCurveTo(r * 0.14, -r * 0.14, r, 0);
  c.quadraticCurveTo(r * 0.14, r * 0.14, 0, r);
  c.quadraticCurveTo(-r * 0.14, r * 0.14, -r, 0);
  c.quadraticCurveTo(-r * 0.14, -r * 0.14, 0, -r);
  c.fill();
  c.restore();
}

export function createSparkles(canvas) {
  const g = canvas.getContext('2d', { alpha: false }), r = rng('pink-sparkles');
  const stars = Array.from({ length: 150 }, (_, i) => ({
    x: r(), y: r(), size: lerp(0.0025, 0.011, Math.pow(r(), 2)),
    born: i < 26 ? 0 : r() * 0.92, phase: r() * 6.283, speed: r.range(0.9, 3.2),
    drift: r.range(0.004, 0.028), spin: r.range(-0.25, 0.25),
    colour: PALETTE[Math.floor(r() * PALETTE.length)],
  }));
  // Fine grain hides banding in the long pink gradient.
  const tile = document.createElement('canvas'), tg = tile.getContext('2d'), dust = rng('pink-grain');
  tile.width = tile.height = 128;
  const px = tg.createImageData(128, 128);
  for (let i = 0; i < px.data.length; i += 4) { px.data[i] = px.data[i + 1] = px.data[i + 2] = dust() < 0.5 ? 255 : 0; px.data[i + 3] = 5 * dust(); }
  tg.putImageData(px, 0, 0);
  const grain = g.createPattern(tile, 'repeat');
  let W = 0, H = 0, goal = 0, shown = 0, raf = 0, last = 0, alive = true;

  function size() {
    const w = Math.max(2, Math.round(canvas.clientWidth / 2)), h = Math.max(2, Math.round(canvas.clientHeight / 2));
    if (w === W && h === H) return;
    canvas.width = W = w; canvas.height = H = h;
  }

  function draw(time) {
    size();
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    const l = g.createLinearGradient(0, H, W, 0);
    l.addColorStop(0, '#2b1126'); l.addColorStop(0.38, '#6b2b56'); l.addColorStop(0.72, '#b85890'); l.addColorStop(1, '#e58cb9');
    g.fillStyle = l; g.fillRect(0, 0, W, H);
    const glow = g.createRadialGradient(W * 0.82, H * 0.16, 0, W * 0.82, H * 0.16, Math.max(W, H) * 0.78);
    glow.addColorStop(0, 'rgba(255,196,227,.42)'); glow.addColorStop(0.45, 'rgba(255,140,198,.14)'); glow.addColorStop(1, 'rgba(255,140,198,0)');
    g.fillStyle = glow; g.fillRect(0, 0, W, H);
    // Keep the lower left calm so the wordmark, progress bar and tip stay readable.
    const shade = g.createLinearGradient(0, H, W * 0.72, H * 0.35);
    shade.addColorStop(0, 'rgba(28,9,26,.62)'); shade.addColorStop(1, 'rgba(28,9,26,0)');
    g.fillStyle = shade; g.fillRect(0, 0, W, H);
    const lit = clamp(shown);
    for (const s of stars) {
      const f = clamp((lit - s.born) / 0.12); if (f <= 0) continue;
      const y = ((s.y - time * s.drift) % 1 + 1) % 1;
      const twinkle = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
      star(g, s.x * W, y * H, s.size * H * f * (0.75 + 0.35 * twinkle), s.spin * time + s.phase, f * twinkle, s.colour);
    }
    g.fillStyle = grain; g.fillRect(0, 0, W, H);
  }

  // The main thread is busy while loading, so growth catches up in time, not in frames.
  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (now - last < 30) return;
    const dt = Math.min(0.12, (now - last) / 1000);
    last = now;
    shown += (goal - shown) * (1 - Math.exp(-dt * 5));
    draw(now / 1000);
  }
  raf = requestAnimationFrame(frame);
  return {
    set(p) { goal = p; if (performance.now() - last > 90) { shown = lerp(shown, goal, 0.5); draw(performance.now() / 1000); } },
    jump(p) { goal = shown = p; draw(2); },
    destroy() { alive = false; cancelAnimationFrame(raf); },
  };
}
