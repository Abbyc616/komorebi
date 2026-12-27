// Result after a timed run or a drift run.
import { h, icon, time, delta, points } from '../dom.js';
import { t } from '../lang.js';
import { medal, ICONS } from '../brand.js';
import { MEDALS } from '../data.js';
import { entry, hints } from '../widgets.js';

/**
 * time:  { mode: 'time', route, name, time, best (old one or null), medal, sections: [{ name, time, delta }], next: { medal, value } }
 * drift: { mode: 'drift', route, name, score, best, medal, next, facts: [[label, value], ...] }
 */
export function result(ctx, d = {}) {
  const drift = d.mode === 'drift', value = drift ? d.score : d.time, fmt = drift ? points : time;
  const done = Number.isFinite(value), raw = d.best == null || !done ? null : value - d.best;
  const diff = raw !== null && Math.abs(raw) < 0.005 ? 0 : raw, better = diff == null ? done && !(drift && !value) : drift ? diff > 0 : diff < 0;
  const plain = s => (Math.abs(s) < 60 ? delta(s).slice(1) + ' s' : time(Math.abs(s)));
  const news = !done ? '' : drift && !value ? 'Points start when the tail steps out'
    : diff === 0 ? (drift ? 'Exactly your best score' : 'Exactly your best time')
    : diff == null ? (drift ? 'Your first best score' : 'Your first best time')
    : better ? (drift ? t('New best score, {0} points more', points(diff)) : t('New best time, {0} faster', plain(diff)))
      : (drift ? t('Best score stays at {0}', points(d.best)) : t('{0} behind your best time', plain(diff)));
  const quit = to => () => { ctx.emit('quit', { to }); ctx.go(to, { mode: d.mode, route: d.route }); };

  const section = s => h('tr', {}, h('th', { scope: 'row' }, s.name), h('td.t', {}, time(s.time)),
    h('td', { class: s.delta > 0 ? 'd is-slow' : 'd' }, s.delta == null ? '' : delta(s.delta)),
    // Bar around a centre line: left is faster, right is slower. Two seconds fill one side.
    h('td.b', {}, s.delta == null ? null : h('i', { class: s.delta > 0 ? 'is-slow' : null, style: `width:${Math.min(50, Math.abs(s.delta) * 25).toFixed(1)}%` })));
  const body = drift
    ? h('dl.facts', {}, (d.facts || []).map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))))
    : h('table.sections', { class: (d.sections || []).some(s => s.delta != null) ? 'sections' : 'sections is-first' }, h('tbody', {}, (d.sections || []).map(section)));

  const el = h('section.screen.s-result', { 'aria-label': 'Result' },
    h('header', {}, h('h1', {}, done ? fmt(value) : 'No result'), h('p.sub', {}, d.name || ''),
      h('p', { class: better ? 'news is-best' : 'news' }, better ? icon(ICONS.sparkle, 'icon news-icon') : null, h('span', {}, news))),
    h('div.prize', {}, icon(medal(d.medal), 'coin'), h('p', {}, h('b', {}, d.medal ? MEDALS[d.medal] : 'No medal yet'), d.next && h('span', {}, t(drift ? '{0} from {1}' : '{0} up to {1}', t(MEDALS[d.next.medal]), fmt(d.next.value))))),
    body,
    h('nav.actions', {}, entry('Again', () => ctx.send('restart')), entry('Other route', quit('routes')), entry('Main menu', quit('menu'))),
    hints(['ok', 'Select']));
  return { el, first: el.querySelector('.actions .entry'), back: quit('menu') };
}

/**
 * level: { level, route, name, time, limit, completed, best, first, improved, reward, next, unlockedNext }
 */
export function levelResult(ctx, d = {}) {
  const lv = d.level || { id: d.id || 1 }, done = !!d.completed, best = d.best;
  const heading = done ? time(d.time) : t('Time up');
  const sub = `${t('Level {0}', lv.id)}${d.name ? ` · ${t(d.name)}` : ''}`;
  const news = !done ? t('The clock ran out. Try again.')
    : d.first ? t('Level {0} cleared. First clear pays {1} coins.', lv.id, points(d.reward))
    : d.improved ? t('New best time for Level {0}.', lv.id)
    : t('Level {0} cleared again.', lv.id);
  const coin = done ? ICONS.coin : ICONS.reset;
  const prize = h('div.prize', {},
    h('span.coin', { html: coin, 'aria-hidden': 'true', style: done ? 'color:#deb254' : null }),
    h('p', {},
      h('b', {}, done ? (d.unlockedNext ? t('Level {0} unlocked', d.unlockedNext) : t('Level {0} cleared', lv.id)) : t('Time limit {0}', time(d.limit))),
      h('span', {}, best != null ? t('Best time {0}', time(best)) : t('None yet'))));
  const facts = [['Time limit', time(d.limit)], ['Best', best == null ? 'None yet' : time(best)]];
  if (done && d.first && d.reward) facts.push(['Reward', t('{0} coins', points(d.reward))]);
  const body = h('dl.facts', {}, facts.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))));
  const quit = to => () => { ctx.emit('quit', { to }); ctx.go(to, to === 'levels' ? { level: lv.id } : { focus: 0 }); };
  const actions = [];
  if (done && d.next) actions.push(entry('Next level', () => ctx.send('play', { mode: 'level', level: d.next })));
  actions.push(entry('Again', () => ctx.send('restart')), entry('Levels', quit('levels')), entry('Main menu', quit('menu')));
  const fresh = done && (d.first || d.improved);
  const el = h('section.screen.s-result', { 'aria-label': 'Result' },
    h('header', {}, h('h1', {}, heading), h('p.sub', {}, sub),
      h('p', { class: fresh ? 'news is-best' : 'news' }, fresh ? icon(ICONS.sparkle, 'icon news-icon') : null, h('span', {}, news))),
    prize, body,
    h('nav.actions', {}, actions),
    hints(['ok', 'Select']));
  return { el, first: actions[0], back: quit('levels') };
}
