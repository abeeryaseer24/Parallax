import { existsSync } from 'node:fs';
import { expect, test } from 'vitest';
import { LABS } from '../labs';
import { LAB_NOTES } from '../labs/notes';
import { GROUPS, ITEMS } from './catalog';
import { PROBLEMS } from './problems';
test('everything is in exactly one group, under its own name', () => { expect(ITEMS.length).toBe(LABS.length + PROBLEMS.length); const ids = [...GROUPS.map(g => g.id), ...ITEMS.map(i => i.id)]; expect(new Set(ids).size).toBe(ids.length); });
test('every experiment has a picture, notes and both languages', () => { for (const i of ITEMS) expect(existsSync(`public/shots/${i.id}.webp`), i.id).toBe(true); for (const l of LABS) { expect(LAB_NOTES[l.id], l.id).toBeTruthy(); for (const t of [l.title, l.text, ...l.ctl.map(c => c.name)]) expect(t.bn && t.en, l.id).toBeTruthy(); } });
