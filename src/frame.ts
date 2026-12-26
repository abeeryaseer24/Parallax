import '@fontsource-variable/source-sans-3';
import './site.css';
import '@fontsource-variable/noto-sans-bengali';
import { h } from './ui';
import { lang, setLang } from './lang';
const EN = ['How it works', 'Behind the simulation', 'Things to try', 'What it leaves out', 'Topics', 'Skip to the tool', 'Controls', 'বাংলা'], W = lang === 'bn' ? ['কীভাবে কাজ করে', 'সিমুলেশনের ভেতরে', 'চেষ্টা করে দেখো', 'যা বাদ পড়েছে', 'বিষয়সমূহ', 'মূল অংশে যাও', 'নিয়ন্ত্রণ', 'English'] : EN;
/** The page around every view: title band, menu, the tool itself, notes under it and a footer. */
export type View = (stage: HTMLElement, panel: HTMLElement, tool: HTMLElement) => () => void;
export interface Notes { how: string[]; tries: string[]; limits: string[] }
export interface Section { id: string; name: string; load: (id: string) => Promise<{ default: View }>; notes: (id: string) => Notes; /** Pages kept under this one, and their names. */ has?: Record<string, string> }
export function frame(o: { name: string; about: string; strip: string; foot: string; sections: Section[] }) {
  const links = o.sections.map(s => h('a', { href: `#${s.id}` }, s.name)), notes = h('section', { class: 'notes', id: 'notes' }), tool = h('main', { class: 'tool', id: 'tool', tabindex: -1 });
  const jump = h('a', { href: '#notes', onclick: (e: Event) => { e.preventDefault(); notes.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } }, W[0]), other = h('a', { href: '#', lang: lang === 'bn' ? 'en' : 'bn', onclick: (e: Event) => { e.preventDefault(); setLang(lang === 'bn' ? 'en' : 'bn'); } }, W[7]), top = h('header', null, h('div', { class: 'strip' }, h('div', null, h('span', null, o.strip), h('span', { style: 'display:flex;gap:24px' }, other, jump))), h('div', { class: 'title' }, h('h1', null, h('a', { href: `#${o.sections[0].id}` }, o.name)), h('p', null, o.about)), h('nav', { class: 'menu', 'aria-label': W[4] }, h('a', { class: 'home', href: `#${o.sections[0].id}` }, o.name), h('ul', null, links.map(a => h('li', null, a))), other.cloneNode(true)));
  { const t = top.querySelector('.menu > a:last-child')!; t.className = 'tongue'; t.addEventListener('click', e => { e.preventDefault(); setLang(lang === 'bn' ? 'en' : 'bn'); }); }
  document.getElementById('app')!.append(h('a', { class: 'skip', href: '#tool', onclick: (e: Event) => { e.preventDefault(); tool.focus(); } }, W[5]), top, tool, notes, h('footer', { class: 'foot' }, h('p', null, o.foot)));
  new ResizeObserver(() => document.documentElement.style.setProperty('--top', `${top.offsetHeight}px`)).observe(top);
  let close = () => {}, turn = 0;
  const show = async () => {
    const id = location.hash.slice(1).split('?')[0], k = Math.max(0, o.sections.findIndex(s => s.id === id || s.has?.[id])), s = o.sections[k], mine = ++turn; document.body.classList.toggle('inside', !!s.has?.[id]); links.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'))); { const a = links[k], box = a.closest('ul') ?? a.parentElement!, n = [box, box.parentElement!].find(e => e.scrollWidth > e.clientWidth + 1); if (n) n.scrollLeft += a.getBoundingClientRect().left - n.getBoundingClientRect().left - 40; } document.title = `${s.has?.[id] ?? s.name} | ${o.name}`;
    const { default: view } = await s.load(id); await Promise.all([document.fonts.load('600 40px "Source Sans 3 Variable"'), document.fonts.load('600 40px "Noto Sans Bengali Variable"', 'আ')]); if (mine !== turn) return;
    close(); close = () => {}; const stage = h('div', { class: 'stage' }), panel = h('aside', { class: 'panel', 'aria-label': W[6] }); tool.className = 'tool'; tool.replaceChildren(stage, panel); scrollTo(0, 0);
    const col = (name: string, x: string[], list: boolean) => h('div', null, h('h3', null, name), list ? h('ul', null, x.map(t => h('li', null, t))) : x.map(t => h('p', null, t))); const note = s.notes(id); notes.replaceChildren(h('h2', null, W[1]), h('div', null, col(W[0], note.how, false), col(W[2], note.tries, true), col(W[3], note.limits, true)));
    try { close = view(stage, panel, tool); } catch (e) { console.error(e); stage.replaceChildren(h('p', { class: 'fail' }, 'This browser could not open a 3D view. Turn on hardware acceleration in its settings, or use a recent Chrome, Edge, Firefox or Safari.')); }
  };
  addEventListener('hashchange', show); void show();
}
