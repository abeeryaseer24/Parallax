/* Development only: draws every scene part-way through its run and saves the pictures used on the home page. */
import '@fontsource-variable/source-sans-3';
import { Kit } from './kit';
import { core, floats, open, state } from './model/core';
import { PROBLEMS } from './model/problems';
import { SCENES } from './scenes';
import { Stage } from './stage';
const q = new URLSearchParams(location.search), want = q.get('ids')?.split(','), at = +(q.get('at') ?? 0.62), save = q.has('save'), grid = document.getElementById('g')!, host = document.getElementById('v')!;
await document.fonts.load('600 40px "Source Sans 3 Variable"');
const put = async (id: string, src: string) => { const i = new Image(); i.src = src; i.title = id; const f = document.createElement('figure'); f.style.margin = '0'; f.append(i, id); grid.append(f); if (save) await fetch(`/__shot?id=${id}`, { method: 'POST', body: src }); };
for (const p of PROBLEMS.filter(p => !want || want.includes(p.id))) {
  try {
    const st = new Stage(host); cancelAnimationFrame((st as unknown as { raf: number }).raf); const v = p.given.map(g => g.value), t = p.answer(v), kit = new Kit(st, 'Your answer'), sc = SCENES[p.id](kit, v, null, t);
    st.setMood(sc.mood); st.shade(sc.shade ?? 16, ...sc.look); st.see(sc.eye, sc.look, { fov: sc.fov }); open(p.kind, v, t); const n = Math.max(1, Math.round((p.rate * 0.02) / p.h)); let total = 0; for (let i = 0; i < 6000; i++) { core.step(n, p.h); total = state().t; if (state().done) break; } open(p.kind, v, t); const chunk = Math.max(1, Math.round((total * at) / 90 / p.h));
    for (let i = 0; i <= 90; i++) { const s = state(); sc.tick({ t: s.t, x: s.x, field: floats(core.field(), 9000), speeds: floats(core.speeds(), 9000), done: s.done, got: s.got, trace: s.trace }, 3 + i / 40); kit.tick(3 + i / 40, 1 / 40); if (i < 90) core.step(chunk, p.h); }
    await put(p.id, st.still(720, 450)); kit.clear(); st.dispose();
  } catch (e) { grid.append(`${p.id}: ${e}`); console.error(p.id, e); }
  await new Promise(r => setTimeout(r));
}
document.title = 'Shots done';
