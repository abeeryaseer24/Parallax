import { lang, say } from '../lang';
import { GROUPS, ITEMS } from '../model/catalog';
import { h } from '../ui';
const bn = +(lang === 'bn');
/** The way back to the pictures of this group, and to its neighbours. */
export function chooser(id: string) {
  const g = ITEMS.find(i => i.id === id)!.group, all = ITEMS.filter(i => i.group === g), k = all.findIndex(i => i.id === id), at = (d: number) => all[(k + d + all.length) % all.length], link = (d: number, name: string) => h('a', { href: `#${at(d).id}`, title: say(at(d).title) }, name);
  return h('div', { class: 'which' }, h('a', { href: `#${g}` }, say(GROUPS.find(q => q.id === g)!.name)), h('span', null, link(-1, ['Previous', 'আগেরটি'][bn]), link(1, ['Next', 'পরেরটি'][bn])));
}
