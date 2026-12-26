import { LABS } from '../labs';
import type { Two } from '../lang';
/** Everything on the site, sorted into the groups in the menu. */
export interface Item { id: string; group: string; title: Two; words: string }
const t = (en: string, bn: string): Two => ({ en, bn });
export const GROUPS: { id: string; name: Two }[] = [{ id: 'mechanics', name: t('Motion and forces', 'গতি ও বল') }, { id: 'waves', name: t('Waves and light', 'তরঙ্গ ও আলো') }, { id: 'heat', name: t('Fluids and heat', 'প্রবাহী ও তাপ') }, { id: 'electric', name: t('Electricity', 'তড়িৎ') }, { id: 'quantum', name: t('Atoms', 'পরমাণু') }, { id: 'space', name: t('Space', 'মহাকাশ') }, { id: 'reactions', name: t('Reactions', 'বিক্রিয়া') }, { id: 'molecules', name: t('Molecules', 'অণু') }];
export const ITEMS: Item[] = GROUPS.flatMap(g => LABS.filter(l => l.group === g.id).map(l => ({ id: l.id, group: g.id, title: l.title, words: `${l.title.en} ${l.title.bn} ${l.text.en} ${g.name.en}`.toLowerCase() })));
