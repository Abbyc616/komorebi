// Garage: cars to buy and choose, paint and rim colours. Every step is applied to the live car at once.
import { h, icon, points } from '../dom.js';
import { t } from '../lang.js';
import { hayate, ICONS, carMark } from '../brand.js';
import { PAINTS, RIMS, SEATS, CUSTOM_PAINT, SPARKLES, customPaint } from '../data.js';
import { choice, slider, hints } from '../widgets.js';

const toHsl = hex => {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  let h = 0, s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [Math.round(h) % 360, Math.round(s * 100), Math.round(l * 100)];
};
const toHex = (deg, sat, lit) => {
  const s = sat / 100, l = lit / 100, a = s * Math.min(l, 1 - l);
  const channel = n => {
    const k = (n + deg / 30) % 12, v = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0');
  };
  return '#' + channel(0) + channel(8) + channel(4);
};

export function garage(ctx) {
  const now = ctx.garage(), cars = ctx.cars(), owned = ctx.owned();
  const title = h('h1'), desc = h('p.sub'), facts = h('dl.facts');
  const walletNum = h('span'), wallet = h('p.wallet.s-wallet', { 'aria-label': 'Coins' }, icon(ICONS.coin), walletNum);
  const showWallet = () => { walletNum.textContent = points(ctx.coins()); };
  const emitGarage = changed => ctx.emit('garage', { paint: now.paint, rim: now.rim, custom: now.custom, sparkle: now.sparkle, seat: now.seat, changed });

  function preview(c) {
    title.textContent = t(c.name);
    desc.textContent = t(c.text || '');
    desc.classList.remove('is-warn');
    facts.replaceChildren(...c.specs.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))));
  }

  const cards = cars.map(c => {
    const status = h('span.status');
    const el = h('button.carpick', { type: 'button', role: 'radio', 'data-f': true, 'data-noh': true, 'data-group': 'car', 'data-id': c.id, 'aria-label': c.name, onclick: () => choose(c) },
      h('span.mark', { html: carMark(c.style) }), h('span.name', {}, c.name), h('span.type', {}, c.type), status);
    el._car = c; el._status = status; el._focus = () => { preview(c); ctx.emit('carPreview', { style: c.style }); };
    return el;
  });
  function drawCards() {
    for (const el of cards) {
      const c = el._car, own = owned.has(c.id), sel = now.car === c.id;
      el.setAttribute('aria-checked', sel);
      el._status.textContent = sel ? t('Selected') : own ? t('Owned') : t('{0} coins', points(c.price));
      el.classList.toggle('is-locked', !own && ctx.coins() < c.price);
    }
  }
  function choose(c) {
    const own = owned.has(c.id);
    if (!own) {
      if (!ctx.spend(c.price)) { desc.textContent = t('Not enough coins. Keep driving.'); desc.classList.add('is-warn'); return; }
      ctx.own(c.id);
    }
    if (now.car !== c.id) { now.car = c.id; ctx.store.set('garage', { ...now }); ctx.emit('car', { id: c.id }); }
    showWallet(); drawCards(); preview(c);
  }

  // Paint shelf, with the custom colour mixer at the end.
  let mix = toHsl(now.custom);
  const paintName = h('b'), paintLine = h('span.line');
  const paintText = (a, id) => {
    paintName.textContent = t(a.name);
    paintLine.textContent = id === CUSTOM_PAINT ? `${t(a.text)} · ${a.srgb.toUpperCase()}` : t(a.text || '');
  };
  const initialCustom = customPaint(now.custom);
  const customChip = h('button.chip.is-custom', {
    type: 'button', role: 'radio', 'data-f': true, 'data-noh': true, 'data-group': 'paint', 'data-id': CUSTOM_PAINT, 'aria-label': 'Custom colour',
    style: `--c:${initialCustom.srgb};--f:${initialCustom.flake}`, onclick: () => pickPaint(CUSTOM_PAINT),
  }, h('i'));
  const paintChips = PAINTS.map(c => {
    const el = h('button.chip', {
      type: 'button', role: 'radio', 'data-f': true, 'data-noh': true, 'data-group': 'paint', 'data-id': c.id, 'aria-label': c.name,
      style: `--c:${c.srgb};--f:${c.flake || c.srgb}`, onclick: () => pickPaint(c),
    }, h('i'));
    el._focus = () => pickPaint(c);
    return el;
  });
  paintChips.push(customChip);
  customChip._focus = () => pickPaint(CUSTOM_PAINT);

  const hue = slider({ label: 'Hue', min: 0, max: 359, step: 1, value: mix[0], format: v => v + '°', onInput: v => setMix(0, v) });
  const saturation = slider({ label: 'Saturation', min: 0, max: 100, step: 1, value: mix[1], format: v => v + ' %', onInput: v => setMix(1, v) });
  const lightness = slider({ label: 'Lightness', min: 0, max: 100, step: 1, value: mix[2], format: v => v + ' %', onInput: v => setMix(2, v) });
  const mixer = h('div.mixer', { role: 'group', 'aria-label': 'Custom colour' },
    h('div.mixes', {},
      h('div.mix', {}, h('span', {}, 'Hue'), hue),
      h('div.mix', {}, h('span', {}, 'Saturation'), saturation),
      h('div.mix', {}, h('span', {}, 'Lightness'), lightness)));

  function pickPaint(what, first) {
    const id = what === CUSTOM_PAINT ? CUSTOM_PAINT : what.id;
    const a = id === CUSTOM_PAINT ? customPaint(now.custom) : what;
    paintText(a, id);
    for (const e of paintChips) e.setAttribute('aria-checked', e.dataset.id === id);
    mixer.classList.toggle('is-open', id === CUSTOM_PAINT);
    if (first || now.paint === id) return;
    now.paint = id;
    ctx.store.set('garage', { ...now });
    emitGarage('paint');
  }
  function setMix(i, v) {
    mix[i] = v;
    const a = customPaint(toHex(mix[0], mix[1], mix[2]));
    now.custom = a.srgb; now.paint = CUSTOM_PAINT;
    customChip.style.setProperty('--c', a.srgb);
    customChip.style.setProperty('--f', a.flake);
    for (const e of paintChips) e.setAttribute('aria-checked', e.dataset.id === CUSTOM_PAINT);
    paintText(a, CUSTOM_PAINT);
    mixer.classList.add('is-open');
    ctx.store.set('garage', { ...now });
    emitGarage('paint');
  }

  function shelf(title, all, key) {
    const name = h('b'), line = h('span.line');
    const chips = all.map(c => {
      const el = h('button.chip', { type: 'button', role: 'radio', 'data-f': true, 'data-noh': true, 'data-group': key, 'data-id': c.id, 'aria-label': c.name, style: `--c:${c.srgb};--f:${c.flake || c.srgb}`, onclick: () => pick(c) }, h('i'));
      el._focus = () => pick(c);
      return el;
    });
    function pick(c, first) {
      name.textContent = t(c.name); line.textContent = t(c.text || '');
      chips.forEach(e => e.setAttribute('aria-checked', e.dataset.id === c.id));
      if (first || now[key] === c.id) return;
      now[key] = c.id;
      ctx.store.set('garage', { ...now });
      emitGarage(key);
    }
    pick(all.find(c => c.id === now[key]) || all[0], true);
    return h('div.shelf', { role: 'radiogroup', 'aria-label': title }, h('p.pick', {}, h('span', {}, title), name, line), h('div.chips', { 'data-n': all.length }, chips));
  }

  const paint = h('div.shelf.s-paint', {},
    h('p.pick', {}, h('span', {}, 'Paint'), paintName, paintLine),
    h('div.chips', { role: 'radiogroup', 'aria-label': 'Paint', 'data-n': paintChips.length }, paintChips),
    mixer);
  const seats = shelf('Seats', SEATS, 'seat'); seats.classList.add('s-seats');
  const rim = shelf('Rims', RIMS, 'rim');
  const sparkleName = h('b');
  const drawSparkle = () => { sparkleName.textContent = t((SPARKLES.find(([id]) => id === now.sparkle) || SPARKLES[2])[1]); };
  const sparkleChoice = choice({ label: 'Sparkle', options: SPARKLES, value: now.sparkle, onInput: v => {
    now.sparkle = v; drawSparkle();
    ctx.store.set('garage', { ...now });
    emitGarage('sparkle');
  } });
  drawSparkle();
  const sparkle = h('div.shelf.s-sparkle', {},
    h('p.pick', {}, h('span', {}, 'Sparkle'), sparkleName),
    h('div.chips-sparkle', {}, sparkleChoice));
  pickPaint(now.paint === CUSTOM_PAINT ? CUSTOM_PAINT : PAINTS.find(c => c.id === now.paint) || PAINTS[0], true);
  const current = cars.find(c => c.id === now.car) || cars[0];
  showWallet(); drawCards(); preview(current);
  const el = h('section.screen.s-garage', { 'aria-label': 'Garage' },
    h('header', {}, h('div.badge', { html: hayate() }), title, desc, facts), wallet,
    h('div.dock', {},
      h('div.carlist', { role: 'radiogroup', 'aria-label': 'Cars' }, cards),
      h('div.shelves', {}, paint, h('div.side', {}, seats, rim, sparkle))),
    hints(['change', 'Choose'], ['ok', 'Select'], ['back', 'Done']));
  el.addEventListener('focusin', e => { if (!e.target.closest('.carlist')) ctx.emit('carPreview', { style: null }); });
  return { el, first: cards.find(e => e._car.id === now.car) || cards[0], back: () => ctx.go('menu', { focus: 4 }),
    dispose: () => ctx.emit('carPreview', { style: null }) };
}
