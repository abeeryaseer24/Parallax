import type { View } from '../frame';
import { Kit } from '../kit';
import { LABS } from '../labs';
import type { Run, Settings } from '../labs/types';
import { digits, lang, say } from '../lang';
import { Stage } from '../stage';
import { button, choice, fill, h, pickList, slider } from '../ui';
import { chooser } from './chooser';
const bn = +(lang === 'bn'), L = { pause: ['Pause', 'থামাও'], on: ['Carry on', 'চালাও'], again: ['Start again', 'আবার শুরু'], reset: ['Reset the settings', 'আগের মান ফেরাও'], full: ['Full screen', 'পুরো পর্দা'], drag: ['Drag to look around, scroll to move closer.', 'টেনে চারপাশ দেখো, স্ক্রল করে কাছে যাও।'] };
/** One experiment: the scene, its controls and what it measures. */
export const lab = (id: string): View => (stage, panel, tool) => {
  const l = LABS.find(q => q.id === id)!, first = (): Settings => Object.fromEntries(l.ctl.map(c => [c.id, c.value])); let s = first(), kit: Kit | null = null, run!: Run, t = 0, live = true, seen = 1, late = 0;
  tool.classList.add('lab'); const view = h('div', { class: 'view' }), bar = h('div', { class: 'bar' }), acts = h('div', { class: 'row' }), read = h('dl', { class: 'readings' }), ctl = h('div', { class: 'stack' }); stage.append(view, bar);
  const st = new Stage(view); st.setMood(l.mood); st.shade(l.shade ?? 14, ...l.look); st.see(l.eye, l.look, { fov: l.fov, low: true, near: 0.1, far: 200 });
  const start = () => { run?.stop?.(); kit?.clear(); kit = new Kit(st); t = 0; run = l.make(kit, s); run.tick(1 / 60, 0); seen = 1; const extra = (run.acts ?? []).map(([n, f]) => button(say(n), () => { f(); sync(); })); fill(acts, play, again, extra, document.fullscreenEnabled ? full : null); };
  const play = button(L.pause[bn], () => { live = !live; play.textContent = (live ? L.pause : L.on)[bn]; }), again = button(L.again[bn], () => start()), full = button(L.full[bn], () => void view.requestFullscreen());
  const kids: { id: string; set: (v: string | number) => void }[] = [], sync = () => kids.forEach(k => k.set(s[k.id]));
  const change = (key: string, v: string | number, now?: boolean) => { s[key] = v; if (now) return; clearTimeout(late); late = window.setTimeout(start, 90); };
  const controls = () => { kids.length = 0; fill(ctl, l.ctl.map(c => { if (c.options) { const o = c.options.map(([v, n]) => [v, say(n)] as const), set = o.length > 5 ? pickList(say(c.name), o, String(s[c.id]), v => change(c.id, v, c.live)) : choice(say(c.name), o, String(s[c.id]), v => change(c.id, v, c.live)); kids.push({ id: c.id, set: v => set.set(String(v)) }); return set.el; } const q = slider({ label: say(c.name), min: c.min!, max: c.max!, step: c.step!, value: +s[c.id], show: v => (c.show ? c.show(v) : `${digits(v)}${c.unit ?? ''}`), on: v => change(c.id, v, c.live) }); kids.push({ id: c.id, set: v => q.set(+v) }); return q.el; })); };
  panel.append(chooser(id), h('div', null, h('h2', null, say(l.title)), h('p', null, say(l.text))), ctl, read, h('p', null, l.tap ? `${say(l.tap)} ` : '', L.drag[bn]), h('div', { class: 'row' }, button(L.reset[bn], () => { s = first(); controls(); start(); }))); bar.append(acts); controls(); start();
  // A tap is a press that hardly moves, so that turning the view does not set things off.
  let down: [number, number] | null = null; const c = st.ren.domElement; c.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; }); c.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) run.tap?.(e, st); down = null; });
  st.frame = dt => { const d = live ? Math.min(dt, 0.05) : 0; if (d) { t += d; run.tick(d, t); kit?.tick(t, d); } seen += dt; if (seen > 0.15) { seen = 0; const r = run.read?.() ?? []; read.hidden = !r.length; fill(read, r.map(([n, v]) => h('div', null, h('dt', null, say(n)), v ? h('dd', null, v.includes(' / ') ? v.split(' / ')[bn] : v) : null))); } };
  return () => { clearTimeout(late); run.stop?.(); kit?.clear(); st.dispose(); };
};
