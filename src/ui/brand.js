import { HAYATE } from '../assets/car/fittings/mark.js';
// Own marks and icons, all drawn as paths. One idea runs through them: the leaf-shaped gap that lets light through the canopy.

/** Lens with two pointed ends, the leaf gap. (cx, cy) centre, len tip to tip, sag half width, deg tilt. */
export function leafPath(cx, cy, len, sag, deg, reverse = false) {
  const a = deg * Math.PI / 180, dx = Math.cos(a) * len / 2, dy = Math.sin(a) * len / 2;
  const r = +((len * len / 4 + sag * sag) / (2 * sag)).toFixed(3), f = n => +n.toFixed(3), s = reverse ? 0 : 1;
  return `M${f(cx - dx)} ${f(cy - dy)}A${r} ${r} 0 0 ${s} ${f(cx + dx)} ${f(cy + dy)}A${r} ${r} 0 0 ${s} ${f(cx - dx)} ${f(cy - dy)}Z`;
}
const disc = (cx, cy, r) => `M${cx - r} ${cy}A${r} ${r} 0 1 1 ${cx + r} ${cy}A${r} ${r} 0 1 1 ${cx - r} ${cy}Z`;

// Capitals on a 100 unit cap height. Solid masses, every counter is a leaf gap with the same tilt.
const TILT = -58;
const GLYPHS = {
  K: { w: 88, d: 'M0 0H25V100H0ZM30 50 62 0H91L58 50 93 100H63Z' },
  O: { w: 106, d: disc(53, 50, 53) + leafPath(53, 50, 74, 13, TILT) },
  M: { w: 116, d: 'M0 100V0H30L58 52 86 0H116V100H92V38L64 92H52L24 38V100Z' },
  R: { w: 86, d: 'M0 0H50A34 34 0 0 1 60 66.5L88 100H57L34 70H25V100H0Z' + leafPath(46, 35, 40, 8, TILT) },
  E: { w: 66, d: 'M0 0H66V21H25V39.5H60V60.5H25V79H66V100H0Z' },
  B: { w: 82, d: 'M0 0H48A27 27 0 0 1 66 47A28 28 0 0 1 54 100H0Z' + leafPath(41, 27, 30, 6.5, TILT) + leafPath(44, 73, 34, 7.5, TILT) },
  I: { w: 25, d: 'M0 0H25V100H0Z' },
  A: { w: 88, d: 'M0 100 34 0H54L88 100H63L56 80H32L25 100Z' + leafPath(44, 50, 24, 5, TILT) },
  Y: { w: 84, d: 'M0 0H26L42 42 58 0H84L55 62V100H29V62Z' },
  S: { w: 80, d: 'M0 0H80V24H26V36H80V100H0V76H54V64H0Z' },
  D: { w: 92, d: 'M0 0H44A50 50 0 0 1 44 100H0Z' + leafPath(46, 50, 62, 13, TILT) },
  C: { w: 98, d: 'M88.3 17.9A50 50 0 1 0 88.3 82.1L69.9 66.7A26 26 0 1 1 69.9 33.3Z' },
  "'": { w: 18, d: 'M0 0H18V34L9 46 0 34Z' },
};
const KERN = { KO: 2, OM: 13, MO: 13, OR: 13, RE: 9, EB: 14, BI: 13, AD: 8, DA: 10, OA: 8, AB: 6, BB: 10, BY: 8, RO: 6, AC: 8 };

const svg = (w, h, body, cls = '', label = '') =>
  `<svg class="${cls}" viewBox="0 0 ${w} ${h}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} focusable="false">${body}</svg>`;

const twinkle = (cx, cy, r) => `M${cx} ${cy - r}Q${cx + r * .2} ${cy - r * .2} ${cx + r} ${cy}Q${cx + r * .2} ${cy + r * .2} ${cx} ${cy + r}Q${cx - r * .2} ${cy + r * .2} ${cx - r} ${cy}Q${cx - r * .2} ${cy - r * .2} ${cx} ${cy - r}Z`;

/** Wordmark ABBY'S ROAD RACE, set on two lines in the same cut-leaf capitals. */
export function wordmark(cls = 'wordmark') {
  const lines = ["ABBY'S", 'ROAD RACE'];
  let y = 0, body = '', wide = 0, widths = [];
  for (const line of lines) {
    let x = 0;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i], g = GLYPHS[ch];
      if (!g) { x += 42; continue; }
      body += `<path fill-rule="evenodd" transform="translate(${x} ${y})" d="${g.d}"/>`;
      x += g.w + (KERN[ch + line[i + 1]] ?? 12);
    }
    widths.push(x); wide = Math.max(wide, x); y += 122;
  }
  body += `<path class="twinkle" d="${twinkle(widths[0] + 34, 22, 22)}"/>`;
  body += `<path class="twinkle" d="${twinkle(widths[0] + 74, 68, 12)}"/>`;
  body += `<path class="twinkle" d="${twinkle(wide - 26, 112, 14)}"/>`;
  return `<svg class="${cls}" viewBox="0 -3 ${wide + 16} ${y + 3}" role="img" aria-label="Abby's Road Race" focusable="false">${body}</svg>`;
}

/** The O of the wordmark on its own, used as app mark. */
export const mark = (cls = 'mark') => svg(106, 106, `<path fill-rule="evenodd" d="${disc(53, 53, 53) + leafPath(53, 53, 74, 13, TILT)}"/>`, cls);

/** Hayate, the car brand: a leaf cut by a gust of wind, the same outline as on the car. */
export const hayate = (cls = 'hayate') => svg(60, 60,
  HAYATE.map(s => `<path d="M${s.map(([x, y]) => `${(30 + x * 30).toFixed(2)} ${(30 - y * 30).toFixed(2)}`).join('L')}Z"/>`).join(''), cls, 'Hayate');

/** Medal: the mark as a struck disc, split along the leaf into a light and a shaded half. */
export const medal = (kind, cls = 'medal') => svg(120, 120,
  `<circle class="m-ring" cx="60" cy="60" r="58.5" fill="none" stroke-width="1.5"/><path class="m-lit" fill-rule="evenodd" d="${disc(60, 60, 50) + leafPath(60, 60, 70, 12, TILT)}"/>` +
  `<path class="m-shade" d="${halfDisc(60, 60, 50, TILT)}"/>`, `${cls} is-${kind || 'none'}`);

// Right half of a disc along a tilted axis, minus the leaf gap on that side.
function halfDisc(cx, cy, r, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), f = n => +n.toFixed(2);
  const L = 70, g = 12, lr = f((L * L / 4 + g * g) / (2 * g)), at = d => `${f(cx + c * d)} ${f(cy + s * d)}`;
  return `M${at(-r)}A${r} ${r} 0 0 0 ${at(r)}L${at(L / 2)}A${lr} ${lr} 0 0 1 ${at(-L / 2)}Z`;
}

// Line icons on a 24 grid. Straight ends, one stroke weight, colour comes from the text.
const line = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" focusable="false"><path d="${d}"/>${extra}</svg>`;
export const ICONS = {
  arrow: line('M3 12H20M14 6 20 12 14 18'),
  chevronLeft: line('M15 4 7 12 15 20'),
  chevronRight: line('M9 4 17 12 9 20'),
  pause: line('M8.5 5V19M15.5 5V19'),
  camera: line('M3 7.5H7.5L9 5H15L16.5 7.5H21V18.5H3Z', '<circle cx="12" cy="12.75" r="3.25"/>'),
  lantern: line('M12 2.5V5M4.5 8.5 12 5 19.5 8.5H4.5M7.5 8.5V14.5H16.5V8.5M5.5 14.5H18.5M10 14.5V20.5M14 14.5V20.5M7 20.5H17'),
  turn: line('M5 21V9.5A5.5 5.5 0 0 1 16 9.5V19M11 14.5 16 19.5 21 14.5'),
  handbrake: line('M10 16.5V7.5H12.8A2.6 2.6 0 0 1 12.8 12.7H10M4.6 5.5A9.6 9.6 0 0 0 4.6 18.5M19.4 5.5A9.6 9.6 0 0 1 19.4 18.5', '<circle cx="12" cy="12" r="7"/>'),
  rotate: line('M3.5 6.5H12V22H3.5ZM6.5 19.5H9M11 2.5H13.5A6 6 0 0 1 19.5 8.5V13M16.5 10.5 19.5 13.5 22.5 10.5'),
  reset: line('M5 12A7 7 0 1 0 8 6.3M8 2.5V6.7H12.2'),
  coin: line('M12 3.5A8.5 8.5 0 1 0 12 20.5A8.5 8.5 0 1 0 12 3.5', '<path d="M12 7.2V16.8M9.4 9.6C10.4 8.3 13.6 8.3 14.6 9.6M9.4 14.4C10.4 15.7 13.6 15.7 14.6 14.4"/>'),
  sparkle: line('M12 2 13.8 9.2 21 11 13.8 12.8 12 20 10.2 12.8 3 11 10.2 9.2Z', '<circle cx="19" cy="4.5" r="1.2"/><circle cx="5" cy="18.5" r="1"/>'),
  heart: line('M12 20.5 4.8 13.7A4.7 4.7 0 0 1 12 7.6A4.7 4.7 0 0 1 19.2 13.7Z'),
};

/** Side silhouettes for the car types in the garage. */
export const carMark = style => {
  const aero = style === 'rs' ? '<path d="M76 6H98M82 6V16M96 6V15M88 19 98 16M5 28H99"/>'
    : style === 'gt' ? '<path d="M80 8H97M85 8V16M95 8V15M5 28H98"/>'
    : style === 'sport' ? '<path d="M88 15 97 12M6 28H98"/>'
    : '';
  return `<svg viewBox="0 0 100 36" aria-hidden="true" focusable="false"><path d="M7 25 13 19 34 16 48 10 69 10 84 16 95 18 95 25Z"/>${aero}<circle cx="27" cy="26" r="5"/><circle cx="76" cy="26" r="5"/></svg>`;
};
