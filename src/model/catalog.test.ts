import { existsSync } from 'node:fs';
import { expect, test } from 'vitest';
import { LABS } from '../labs';
import { CAPTIONS } from '../labs/captions';
import { LAB_NOTES } from '../labs/notes';
import { GROUPS, ITEMS } from './catalog';
test('everything is in exactly one group, under its own name', () => { expect(ITEMS.length).toBe(LABS.length); const ids = [...GROUPS.map(g => g.id), ...ITEMS.map(i => i.id)]; expect(new Set(ids).size).toBe(ids.length); });
test('every experiment has a picture, notes and both languages', () => { for (const l of LABS) { expect(existsSync(`public/shots/${l.id}.webp`), l.id).toBe(true); expect(l.ideal ?? (LAB_NOTES[l.id] && CAPTIONS[l.id]), l.id).toBeTruthy(); for (const t of [l.title, l.text, ...l.ctl.map(c => c.name), ...(l.ideal ? [l.ideal.how, ...l.ideal.tries, ...l.ideal.given.map(q => q[0])] : [])]) expect(t.bn && t.en, l.id).toBeTruthy(); } });
