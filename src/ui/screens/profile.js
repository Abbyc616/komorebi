// Profile: the driver's clothes, hair and gender. Every choice is saved and applied to the live driver at once.
import { h } from '../dom.js';
import { t } from '../lang.js';
import { GENDERS, HAIR_STYLES, HAIR_COLORS, OUTFITS } from '../data.js';
import { choice, hints } from '../widgets.js';

export function profile(ctx) {
  const now = ctx.profile();
  const save = changed => { ctx.store.set('profile', { ...now }); ctx.emit('profile', { ...now, changed }); };

  // Colour shelf for outfits and hair colours, with the same leaning chips as the garage.
  function shelf({ key, label, all, group, cls = '', style, onChange }) {
    const name = h('b'), line = h('span.line');
    const show = c => { name.textContent = t(c.name); line.textContent = t(c.text || ''); };
    const chips = all.map(c => {
      const el = h('button.chip' + (cls ? ' ' + cls : ''), {
        type: 'button', role: 'radio', 'data-f': true, 'data-noh': true, 'data-group': group, 'data-id': c.id, 'aria-label': t(c.name), style: style(c), onclick: () => pick(c),
      }, h('i'));
      el._focus = () => pick(c);
      return el;
    });
    function pick(c, first) {
      show(c);
      chips.forEach(e => e.setAttribute('aria-checked', e.dataset.id === c.id));
      if (first || now[key] === c.id) return;
      now[key] = c.id;
      onChange?.(c);
      save(key);
    }
    pick(all.find(c => c.id === now[key]) || all[0], true);
    return h('div.shelf.s-' + group, { role: 'radiogroup', 'aria-label': t(label) },
      h('p.pick', {}, h('span', {}, label), name, line),
      h('div.chips', { 'data-n': all.length }, chips));
  }

  // Word choice for gender and hair shape.
  function words({ key, label, all, group, onChange, line = true }) {
    const name = h('b'), note = h('span.line');
    const show = c => { name.textContent = t(c.name); if (note) note.textContent = line ? t(c.text || '') : ''; };
    const ctl = choice({
      label: t(label), options: all.map(c => [c.id, t(c.name)]), value: now[key],
      onInput: v => {
        const c = all.find(x => x.id === v); if (!c || now[key] === c.id) return;
        now[key] = c.id; show(c); onChange?.(c); save(key);
      },
    });
    show(all.find(c => c.id === now[key]) || all[0]);
    return h('div.shelf.s-' + group, {}, h('p.pick', {}, h('span', {}, label), name, line && note), ctl);
  }

  const colours = shelf({
    key: 'outfit', label: 'Clothes', all: OUTFITS, group: 'outfit', cls: 'is-outfit',
    style: o => `--c:${o.cloth};--t:${o.trousers};--f:${o.capColor || o.cloth}`,
  });
  const hairColor = shelf({
    key: 'hairColor', label: 'Hair colour', all: HAIR_COLORS, group: 'haircolor',
    style: c => `--c:${c.srgb};--f:${c.srgb}`,
  });
  const hair = words({ key: 'hair', label: 'Hair', all: HAIR_STYLES, group: 'hairstyle' });
  const gender = words({ key: 'gender', label: 'Gender', all: GENDERS.map(([id, name]) => ({ id, name })), group: 'gender', line: false });

  const el = h('section.screen.s-profile', { 'aria-label': 'Profile' },
    h('header', {}, h('h1', {}, 'Profile'), h('p.sub', {}, 'Clothes, hair and gender of the driver. Everything changes on the car at once.')),
    h('div.dock.profile-dock', {},
      h('div.shelves.p-row', {}, colours, hairColor),
      h('div.shelves.p-row', {}, hair, gender)),
    hints(['change', 'Choose'], ['ok', 'Select'], ['back', 'Done']));
  return { el, first: colours.querySelector('[aria-checked=true]') || colours.querySelector('[data-f]'), back: () => ctx.go('menu', { focus: 5 }) };
}
