import { LABS } from '../labs';
import type { Two } from './problems';
import { PROBLEMS } from './problems';
/** Everything on the site, sorted into the groups in the menu. */
export interface Item { id: string; group: string; title: Two; problem: boolean; words: string }
const t = (en: string, bn: string): Two => ({ en, bn });
export const GROUPS: { id: string; name: Two }[] = [{ id: 'mechanics', name: t('Motion and forces', 'গতি ও বল') }, { id: 'waves', name: t('Waves and light', 'তরঙ্গ ও আলো') }, { id: 'heat', name: t('Fluids and heat', 'প্রবাহী ও তাপ') }, { id: 'electric', name: t('Electricity', 'তড়িৎ') }, { id: 'quantum', name: t('Atoms', 'পরমাণু') }, { id: 'space', name: t('Space', 'মহাকাশ') }, { id: 'reactions', name: t('Reactions', 'বিক্রিয়া') }, { id: 'molecules', name: t('Molecules', 'অণু') }];
const OF: Record<string, string> = { motion: 'mechanics', forces: 'mechanics', energy: 'mechanics', waves: 'waves', matter: 'heat', electric: 'electric', light: 'waves' };
export const ITEMS: Item[] = GROUPS.flatMap(g => [...LABS.filter(l => l.group === g.id).map(l => ({ id: l.id, group: g.id, title: l.title, problem: false, words: `${l.title.en} ${l.title.bn} ${l.text.en} ${g.name.en}`.toLowerCase() })), ...PROBLEMS.filter(p => (p.id === 'photo' ? 'quantum' : OF[p.topic]) === g.id).map(p => ({ id: p.id, group: g.id, title: p.title, problem: true, words: `${p.title.en} ${p.title.bn} ${p.text(p.given.map(q => q.value), String).en} ${g.name.en}`.toLowerCase() }))]);
