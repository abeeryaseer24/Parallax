export type Lang = 'en' | 'bn';
export type Two = Record<Lang, string>;
/** The page is built in one language. Changing it reloads the page. */
export const lang: Lang = (() => { try { return localStorage.getItem('parallax.lang') === 'bn' ? 'bn' : 'en'; } catch { return 'en'; } })();
export const setLang = (l: Lang) => { try { localStorage.setItem('parallax.lang', l); } catch { /* the page then stays in English */ } location.reload(); };
export const say = (t: Two) => t[lang];
export const digits = (v: number) => (lang === 'bn' ? v.toLocaleString('bn-BD', { maximumFractionDigits: 4 }) : v.toLocaleString('en-GB', { maximumFractionDigits: 4 })).replace('-', '−');
if (typeof document !== 'undefined') document.documentElement.lang = lang;
