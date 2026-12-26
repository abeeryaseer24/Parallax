import * as T from 'three';
import type { Kit, P3 } from './kit';
import { lang, say } from './lang';
import type { Two } from './lang';
import type { Stage } from './stage';
import { fill, h } from './ui';
import { tr } from './words';
/** One colour for each kind of thing, the same on every page. */
export const C = { v: 0x4cc3ff, f: 0xff6a55, a: 0xffc93c, p: 0x62d98b, e: 0xb79aff, w: 0xf4f1fa, dim: 0x9a9ea7, line: 0x6a6e76 };
export const css = (c: number) => `#${c.toString(16).padStart(6, '0')}`;
/** Writes a formula: {a|b} is a fraction, _x and ^x are small letters (use _(ab) for several), <v:text> colours text like the arrow of that kind. */
export function maths(s: string): Node[] {
  const out: Node[] = []; let i = 0, plain = ''; const flush = () => { if (plain) out.push(document.createTextNode(plain)); plain = ''; };
  const till = (open: string, close: string) => { let d = 1, j = i + 1; for (; j < s.length && d; j++) d += s[j] === open ? 1 : s[j] === close ? -1 : 0; const r = s.slice(i + 1, j - 1); i = j; return r; };
  while (i < s.length) { const c = s[i];
    if (c === '{') { flush(); const q = till('{', '}'); let d = 0, k = 0; for (; k < q.length; k++) { if (q[k] === '{') d++; else if (q[k] === '}') d--; else if (q[k] === '|' && !d) break; } out.push(h('span', { class: 'frac' }, h('span', null, maths(q.slice(0, k))), h('span', null, maths(q.slice(k + 1))))); }
    else if ((c === '_' || c === '^') && i + 1 < s.length) { flush(); i++; let q: string; if (s[i] === '(') q = till('(', ')'); else { q = s[i]; i++; } out.push(h(c === '_' ? 'sub' : 'sup', null, maths(q))); }
    else if (c === '<' && s[i + 2] === ':') { flush(); const key = s[i + 1] as keyof typeof C, j = s.indexOf('>', i); out.push(h('b', { style: `color:${css(C[key])}` }, maths(s.slice(i + 3, j)))); i = j + 1; }
    else { plain += c; i++; } }
  flush(); return out;
}
interface Mark { el: HTMLElement; p: T.Vector3; dx: number; dy: number; w: number }
/** The parts of a page drawn by the browser over and under the scene. The view gives them a place; in tests and pictures there is none. */
export const page: { over: HTMLElement | null; law: HTMLElement | null; plot: HTMLElement | null; say: HTMLElement | null; marks: Mark[]; plots: (() => void)[] } = { over: null, law: null, plot: null, say: null, marks: [], plots: [] };
export function wipe() { page.marks = []; page.plots = []; page.over?.replaceChildren(); page.law?.replaceChildren(); page.plot?.replaceChildren(); if (page.law) page.law.hidden = true; if (page.plot) page.plot.hidden = true; if (page.say) { page.say.replaceChildren(); page.say.hidden = true; } said = ''; ruled = ''; }
const V = new T.Vector3();
/** Moves every label to where its point is on the screen. */
export function place(st: Stage) { const w = st.host.clientWidth, hh = st.host.clientHeight; st.cam.updateMatrixWorld(); for (const m of page.marks) { V.copy(m.p).project(st.cam); const on = V.z < 1 && Math.abs(V.x) < 1.1 && Math.abs(V.y) < 1.1; m.el.style.visibility = on ? '' : 'hidden'; if (!on) continue; m.w ||= m.el.offsetWidth; const e = Math.min(w / 2, m.w / 2 + 6); m.el.style.transform = `translate(-50%, -50%) translate(${Math.max(e, Math.min(w - e, ((V.x + 1) / 2) * w + m.dx)).toFixed(1)}px, ${(((1 - V.y) / 2) * hh - m.dy).toFixed(1)}px)`; } }
/** A label that follows a point in the scene. dx and dy are pixels, dy upwards. */
export function mark(color = C.w, big = false) { const el = page.over ? h('div', { class: big ? 'mark big' : 'mark', style: `color:${css(color)}` }) : null, m: Mark | null = el ? { el, p: new T.Vector3(), dx: 0, dy: 0, w: 0 } : null; let was = '\0'; if (el) { page.over!.append(el); page.marks.push(m!); }
  return { set: (text: string, p: P3, dx = 0, dy = 0) => { if (!m || !el) return; if (text !== was) { was = text; el.replaceChildren(...maths(tr(text))); el.hidden = !text; m.w = 0; } m.p.copy(p); m.dx = dx; m.dy = dy; } }; }
export const label = (text: string, p: P3, color = C.w, dx = 0, dy = 0, big = false) => { const m = mark(color, big); m.set(text, p, dx, dy); return m; };
/** An arrow with its name at the tip. */
export function vec(k: Kit, color: number, name = '', r = 0.055) { const a = k.arrow(color, r), m = name ? mark(color) : null, tip = new T.Vector3(); return { set: (p: P3, d: P3, text = name) => { a.set(p, d); const l = d.length(); tip.copy(p).addScaledVector(d, l > 0.05 ? 1 + 0.2 / l : 1); const n = text.replace(/[{}^_()|]|<.:|>/g, '').length * 4.6; m?.set(l > 0.12 ? text : '', tip, l > 0 ? (d.x / l) * (n + 4) : 0, l > 0 ? (d.y / l) * 9 : 0); }, hide: () => { a.g.visible = false; m?.set('', tip); } }; }
let said = '', ruled = '';
/** One short sentence about what is happening right now. */
export function tell(t: Two | null) { const s = t ? say(t) : ''; if (s === said || !page.say) return; said = s; page.say.textContent = s; page.say.hidden = !s; }
/** The law, and the same law with this moment's numbers in it. */
export function law(sym: string, nums = '') { const key = sym + '\n' + nums; if (key === ruled || !page.law) return; ruled = key; page.law.hidden = false; fill(page.law, h('p', null, maths(tr(sym))), nums ? h('p', null, maths(tr(nums))) : null); }
/** Bars side by side for energy, momentum and so on. */
export function bars(names: [string, number][], unit: string, d = 1) { const max = { v: 1e-9 }, rows = names.map(([n, c]) => { const i = h('i', { style: `background:${css(c)}` }), o = h('span'); return { el: h('div', null, h('span', null, maths(tr(n))), h('span', { class: 'track' }, i), o), i, o }; }); if (page.over) page.over.append(h('div', { class: 'bars' }, rows.map(r => r.el)));
  return { set: (...v: number[]) => { for (const x of v) max.v = Math.max(max.v, Math.abs(x)); v.forEach((x, i) => { rows[i].i.style.width = `${(Math.abs(x) / max.v) * 100}%`; rows[i].o.textContent = `${nice(x, d)} ${unit}`; }); } }; }
/** A number the way it is written in this language. */
export const nice = (v: number, d = 2) => (Number.isFinite(v) ? (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−') : '∞');
const trim = (v: number, d: number) => nice(v, Math.min(d, Math.max(0, (String(+v.toFixed(d)).split('.')[1] ?? '').length)));
/** A number with about three figures, or in powers of ten when very large or small. */
export const sig = (v: number, n = 3): string => { if (!Number.isFinite(v)) return '∞'; if (v === 0) return nice(0, 0); const e = Math.floor(Math.log10(Math.abs(v))); return e > 5 || e < -3 ? `${nice(v / 10 ** e, n - 1)} × ${nice(10, 0)}^(${nice(e, 0)})` : trim(v, Math.max(0, n - 1 - e)); };
export interface Line { name?: string; color: number; dash?: boolean }
/** A graph under the scene. Time graphs roll along; curves stay, with a dot on them. */
export function plot(o: { x: string; y: string; lines: Line[]; span?: number; x0?: number; x1?: number; lo?: number; hi?: number }) {
  const data = o.lines.map(() => [] as [number, number][]), dots: [number, number, number][] = []; if (!page.plot) return { add: () => {}, curve: () => {}, dot: () => {}, clear: () => {}, range: () => {} } as unknown as Plot;
  o = { ...o, x: tr(o.x), y: tr(o.y), lines: o.lines.map(l => ({ ...l, name: l.name && tr(l.name) })) }; const cv = h('canvas', { class: 'plot', role: 'img', 'aria-label': `${o.y}, ${o.x}` }), g = cv.getContext('2d')!; page.plot.hidden = false; page.plot.append(cv); let dirty = true, lo0 = o.lo, hi0 = o.hi, x0 = o.x0 ?? 0, x1 = o.x1 ?? o.span ?? 1, ww = 0, hw = 0; const font = "'Source Sans 3 Variable', 'Noto Sans Bengali Variable', sans-serif";
  const step = (r: number) => { const p = 10 ** Math.floor(Math.log10(r)), q = r / p; return (q > 5 ? 2 : q > 2 ? 1 : q > 1 ? 0.5 : 0.2) * p; }, dec = (s: number) => Math.max(0, Math.ceil(-Math.log10(s) - 1e-9));
  const draw = () => { const r = Math.min(2, devicePixelRatio), w = cv.clientWidth, H = cv.clientHeight; if (!w || (!dirty && w === ww && H === hw)) return; ww = w; hw = H; dirty = false; if (cv.width !== Math.round(w * r)) cv.width = Math.round(w * r); if (cv.height !== Math.round(H * r)) cv.height = Math.round(H * r); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, H);
    let a = lo0 ?? Infinity, b = hi0 ?? -Infinity; for (const l of data) for (const [x, y] of l) if (x >= x0 && x <= x1) { if (y < a) a = y; if (y > b) b = y; } if (!(b > a)) { a = (Number.isFinite(a) ? a : 0) - 0.5; b = a + 1; } if (lo0 === undefined || a < lo0) a -= (b - a) * 0.08; if (hi0 === undefined || b > hi0) b += (b - a) * 0.08;
    g.font = `15px ${font}`; const sy = step((b - a) * 0.9), ny = dec(sy), ys: number[] = []; for (let y = Math.ceil(a / sy - 1e-6) * sy; y <= b + sy * 1e-6; y += sy) ys.push(y); const L = 12 + Math.max(...ys.map(y => g.measureText(nice(y, ny)).width), 10), R = w - 12, U = 26, D = H - 25, X = (x: number) => L + ((x - x0) / (x1 - x0)) * (R - L), Y = (y: number) => D - ((y - a) / (b - a)) * (D - U);
    g.strokeStyle = '#dedede'; g.lineWidth = 1; g.fillStyle = '#444'; g.textBaseline = 'middle'; g.textAlign = 'right'; for (const y of ys) { g.beginPath(); g.moveTo(L, Math.round(Y(y)) + 0.5); g.lineTo(R, Math.round(Y(y)) + 0.5); g.stroke(); g.fillText(nice(y, ny), L - 6, Y(y)); } g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const sx = step(((x1 - x0) * 0.9 * 3) / Math.max(3, w / 110)), nx = dec(sx), right = g.measureText(o.x).width; for (let x = Math.ceil(x0 / sx - 1e-6) * sx; x <= x1 + sx * 1e-6; x += sx) if (X(x) < R - right - 16 && x >= 0 - 1e-9 + Math.min(0, x0)) g.fillText(nice(x, nx), X(x), H - 7); g.textAlign = 'right'; g.fillStyle = '#111'; g.fillText(o.x, R, H - 7); g.textAlign = 'left'; g.fillText(o.y, 2, 15); let nxp = 2 + g.measureText(o.y).width + 20;
    o.lines.forEach((l, i) => { const c = css(l.color); g.strokeStyle = c; g.lineWidth = 2.6; g.setLineDash(l.dash ? [6, 5] : []); g.save(); g.beginPath(); g.rect(L - 2, U - 6, R - L + 6, D - U + 12); g.clip(); g.beginPath(); let on = false; for (const [x, y] of data[i]) { if (!Number.isFinite(y)) { on = false; continue; } on ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); on = true; } g.stroke(); g.restore(); if (l.name) { g.beginPath(); g.moveTo(nxp, 10); g.lineTo(nxp + 20, 10); g.stroke(); g.setLineDash([]); g.fillStyle = '#111'; g.fillText(l.name, nxp + 26, 15); nxp += 26 + g.measureText(l.name).width + 18; } g.setLineDash([]); });
    for (const [x, y, c] of dots) { if (!Number.isFinite(y) || x < x0 || x > x1) continue; g.fillStyle = css(c); g.strokeStyle = '#111'; g.lineWidth = 1.5; g.beginPath(); g.arc(X(x), Y(y), 5.5, 0, 7); g.fill(); g.stroke(); } }; page.plots.push(draw);
  return { add: (x: number, ...y: number[]) => { const span = o.span ?? x1 - x0; if (x > x1 && o.span) { x1 = x; x0 = x - span; } y.forEach((v, i) => { const l = data[i]; if (l.length && x - l[l.length - 1][0] < span / 500) return; l.push([x, v]); while (l.length && l[0][0] < x0 - span * 0.02) l.shift(); }); dirty = true; }, curve: (i: number, p: [number, number][]) => { data[i] = p; dirty = true; }, dot: (i: number, x: number, y: number, c = o.lines[0].color) => { dots[i] = [x, y, c]; dirty = true; }, clear: () => { data.forEach(l => (l.length = 0)); x0 = o.x0 ?? 0; x1 = o.x1 ?? o.span ?? 1; dirty = true; }, range: (a: number, b: number, lo?: number, hi?: number) => { x0 = a; x1 = b; lo0 = lo; hi0 = hi; dirty = true; } };
}
export interface Plot { add(x: number, ...y: number[]): void; curve(i: number, p: [number, number][]): void; dot(i: number, x: number, y: number, c?: number): void; clear(): void; range(a: number, b: number, lo?: number, hi?: number): void }
export const sample = (a: number, b: number, n: number, f: (x: number) => number): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [x, f(x)]; });
/** The floor every classic experiment stands on: a plain matt sheet that fades into the backdrop. */
export function floor(k: Kit, y = 0) { const m = new T.MeshStandardMaterial({ color: 0x3a3d43, roughness: 0.96, transparent: true, envMapIntensity: 0.35 }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 fp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfp = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 fp;').replace('#include <opaque_fragment>', 'diffuseColor.a *= smoothstep(17.0, 5.0, length(fp.xz));\n#include <opaque_fragment>'); }; const f = k.mesh(new T.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), m, 0, y - 0.004, 0); f.castShadow = false; return f; }
/** Smooth, slightly shiny plastic in one plain colour. */
export const gloss = (color: number, rough = 0.32, metal = 0) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, envMapIntensity: 1.1 });
export const steel = () => new T.MeshStandardMaterial({ color: 0x8a9099, roughness: 0.42, metalness: 0.5, envMapIntensity: 0.9 });
/** A length with small ends and its name in the middle. */
export function ruler(k: Kit, color = C.dim) { const l = k.lines(2, 3, color), m = mark(C.w); return { set: (a: P3, b: P3, text: string, side: P3 = new T.Vector3(0, 0.12, 0), dx = 0, dy = 14) => { l.seg(0, a, b); l.seg(1, a.clone().add(side), a.clone().sub(side)); l.seg(2, b.clone().add(side), b.clone().sub(side)); l.show(3); m.set(text, a.clone().lerp(b, 0.5), dx, dy); } }; }
/** An arc between two directions, with the angle written inside. */
export function angle(k: Kit, color = C.a) { const l = k.lines(2.5, 40, color), m = mark(color); return { set: (at: P3, r: number, a: number, b: number, text: string, u = new T.Vector3(1, 0, 0), v = new T.Vector3(0, 1, 0)) => { const p = (q: number, s = r) => at.clone().addScaledVector(u, Math.cos(q) * s).addScaledVector(v, Math.sin(q) * s); for (let i = 0; i < 40; i++) l.seg(i, p(a + ((b - a) * i) / 40), p(a + ((b - a) * (i + 1)) / 40)); l.show(Math.abs(b - a) > 0.01 ? 40 : 0); m.set(text, p((a + b) / 2, r * 1.32)); } }; }
