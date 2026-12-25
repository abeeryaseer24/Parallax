import type { View } from '../frame';
import { Kit } from '../kit';
import { LABS } from '../labs';
import { lang, say } from '../lang';
import { GROUPS, ITEMS, type Item } from '../model/catalog';
import { Stage } from '../stage';
import { fill, h } from '../ui';
const bn = +(lang === 'bn'), W = { find: ['Find something', 'কিছু খোঁজো'], none: ['Nothing matches that. Try a shorter word, such as “light” or “atom”.', 'কিছু মেলেনি। ছোট শব্দ চেষ্টা করো, যেমন “আলো”।'], problem: ['Problem', 'সমস্যা'], open: ['Open this one', 'এটি খোলো'], all: ['Everything', 'সবকিছু'] };
export const done = (): Record<string, 1> => { try { return JSON.parse(localStorage.getItem('parallax.done') ?? '{}'); } catch { return {}; } };
const card = (i: Item, d: Record<string, 1>) => h('li', null, h('a', { href: `#${i.id}` }, h('img', { src: `./shots/${i.id}.webp`, alt: '', width: 720, height: 450, loading: 'lazy', decoding: 'async' }), h('span', null, say(i.title)), i.problem ? h('small', null, d[i.id] ? (bn ? 'সমাধান হয়েছে' : 'Solved') : W.problem[bn]) : null));
/** The front page and each group's page: real pictures of every scene. The front page has one running live on top. */
export const gallery = (group?: string): View => (_stage, _panel, tool) => {
  tool.className = 'tool gallery'; const d = done(), grid = h('div', { class: 'shelves' }), mine = ITEMS.filter(i => !group || i.group === group);
  const draw = (q = '') => { const w = q.trim().toLowerCase().split(/\s+/).filter(Boolean), hit = mine.filter(i => w.every(x => i.words.includes(x))); fill(grid, hit.length ? GROUPS.filter(g => hit.some(i => i.group === g.id)).map(g => h('section', null, h('h2', null, group ? say(g.name) : h('a', { href: `#${g.id}` }, say(g.name))), h('ul', null, hit.filter(i => i.group === g.id).map(i => card(i, d))))) : h('p', { class: 'none' }, W.none[bn])); };
  let st: Stage | null = null, kit: Kit | null = null;
  if (!group) {
    const lab = LABS.find(l => l.id === 'blackhole')!, view = h('div', { class: 'view live' }), inp = h('input', { type: 'search', id: 'find', autocomplete: 'off', oninput: () => draw(inp.value) });
    tool.replaceChildren(h('div', { class: 'live-row' }, view, h('p', null, h('a', { href: `#${lab.id}` }, say(lab.title)), ' ', say(lab.text).split(/(?<=[.।]) /)[0])), h('div', { class: 'find' }, h('label', { for: 'find' }, W.find[bn]), inp), grid);
    st = new Stage(view); st.setMood(lab.mood); st.shade(14, ...lab.look); st.see(lab.eye, lab.look, { fov: lab.fov, low: true, near: 0.1, far: 200 }); st.controls.enabled = false; kit = new Kit(st); const run = lab.make(kit, Object.fromEntries(lab.ctl.map(c => [c.id, c.value]))), still = matchMedia('(prefers-reduced-motion: reduce)').matches; let t = 0; st.frame = dt => { t += still && t > 0.1 ? 0 : Math.min(dt, 0.05); run.tick(still ? 0 : Math.min(dt, 0.05), t); };
  } else tool.replaceChildren(grid);
  draw(); return () => { kit?.clear(); st?.dispose(); };
};
