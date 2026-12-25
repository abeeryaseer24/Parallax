import { lang, say } from '../lang';
import { GROUPS, ITEMS } from '../model/catalog';
import { h } from '../ui';
const bn = +(lang === 'bn');
/** Moves between everything in the same group without going back to the pictures. */
export function chooser(id: string) {
  const g = ITEMS.find(i => i.id === id)!.group, all = ITEMS.filter(i => i.group === g), k = all.findIndex(i => i.id === id), go = (i: string) => { location.hash = i; };
  const part = (name: string, p: boolean) => { const o = all.filter(i => i.problem === p); return o.length ? h('optgroup', { label: name }, o.map(i => h('option', { value: i.id }, say(i.title)))) : null; };
  const s = h('select', { id: 'which', 'aria-label': say(GROUPS.find(q => q.id === g)!.name), onchange: () => go(s.value) }, part(['Experiments', 'পরীক্ষা'][bn], false), part(['Problems', 'সমস্যা'][bn], true)); s.value = id;
  return h('div', { class: 'which' }, h('a', { href: `#${g}` }, ['All of ', ''][bn] + say(GROUPS.find(q => q.id === g)!.name).toLowerCase() + ['', ' এর সব'][bn]), h('div', null, s, h('button', { type: 'button', class: 'btn', onclick: () => go(all[(k + 1) % all.length].id) }, ['Next', 'পরেরটি'][bn])));
}
