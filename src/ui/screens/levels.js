// Level choice: nine timed laps that get harder every step. Finishing a level unlocks the next one.
import { h, icon, time, points } from '../dom.js';
import { t } from '../lang.js';
import { ICONS } from '../brand.js';
import { LEVELS, CONDITIONS } from '../data.js';
import { entry, hints } from '../widgets.js';
import { routeDrawing, profile } from '../map.js';

/** data: { level: id that gets the focus } */
export function levels(ctx, { level } = {}) {
  const map = ctx.map(), progress = ctx.levels(), routeOf = lv => map.routes.find(r => r.id === lv.route) || map.routes[0];
  const conds = Object.fromEntries(CONDITIONS.map(c => [c.id, c]));
  const unlocked = lv => lv.id <= progress.unlocked;
  const draw = h('div.drawing'), facts = h('dl.facts'), note = h('p.note');
  const title = h('h2'), sub = h('p.sub');
  let selected = LEVELS.find(lv => lv.id === level && unlocked(lv))
    || LEVELS.find(lv => lv.id === progress.unlocked)
    || LEVELS.find(unlocked) || LEVELS[0];

  const fact = (k, v) => h('div', {}, h('dt', {}, k), h('dd', {}, v));

  function pick(lv) {
    selected = lv;
    const r = routeOf(lv), c = conds[lv.conditions] || CONDITIONS[0], best = progress.best[lv.id];
    title.textContent = t('Level {0}', lv.id);
    sub.textContent = `${t(r.name)} · ${t(c.name)}`;
    note.textContent = `${t(c.text)}. ${t('Each level gives less time and a little less grip than the one before.')}`;
    draw.innerHTML = routeDrawing(map, r, { w: 620, h: 400, pad: 30 }) + profile(r);
    facts.replaceChildren(
      fact('Time limit', time(lv.time)),
      fact('Reward', t('{0} coins', points(lv.reward))),
      fact('Best', best == null ? 'None yet' : time(best)),
    );
    ctx.emit('route', { id: r.id, preview: true });
  }

  const start = lv => ctx.send('play', { mode: 'level', level: lv.id, route: lv.route, conditions: lv.conditions });

  const rows = LEVELS.map(lv => {
    const open = unlocked(lv), best = progress.best[lv.id];
    const status = best != null ? time(best) : open ? t('Open') : t('Locked');
    const el = entry(t('Level {0}', lv.id), () => start(lv), { focus: () => pick(lv) });
    el.append(h('span.best', {}, status));
    if (!open) { el.disabled = true; el.removeAttribute('data-f'); el.classList.add('is-locked'); }
    el._level = lv;
    return el;
  });
  const first = rows.find(el => el._level.id === selected.id) || rows[0];
  pick(selected);

  const go = h('button.go', { type: 'button', 'data-f': true, onclick: () => start(selected) }, h('span', {}, 'Drive'), icon(ICONS.arrow));

  const el = h('section.screen.s-levels', { 'aria-label': 'Levels' },
    h('header', {}, h('h1', {}, 'Levels'), h('p.sub', {}, 'Timed runs, one harder than the last')),
    h('p.wallet.s-wallet', { 'aria-label': 'Coins' }, icon(ICONS.coin), h('span', {}, points(ctx.coins()))),
    h('nav.list', {}, rows),
    h('div.detail', {}, h('div.levelhead', {}, title, sub), draw, note, h('div.row', {}, facts)),
    go,
    hints(['change', 'Choose'], ['ok', 'Drive'], ['back', 'Back']));
  return { el, first, back: () => ctx.go('menu', { focus: 3 }) };
}
