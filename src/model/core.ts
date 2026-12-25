import data from './core.wasm?inline';
/** Loads the Rust core. Source is in /core, rebuilt with "npm run core". */
interface Core { memory: WebAssembly.Memory; reserve(bytes: number): void; params(): number; open(kind: number): void; step(count: number, h: number): void; state(): number; field(): number; speeds(): number }
const bytes = Uint8Array.from(atob(data.slice(data.indexOf(',') + 1)), c => c.charCodeAt(0));
export const core = (await WebAssembly.instantiate(bytes)).instance.exports as unknown as Core;
core.reserve(4 << 20); // growing later would cut off arrays shared with the page
export const floats = (at: number, n: number) => new Float32Array(core.memory.buffer, at, n);
export const doubles = (at: number, n: number) => new Float64Array(core.memory.buffer, at, n);
/** Sets up a problem. The last number is the visitor's own answer, for problems that try it out. */
export const open = (kind: number, given: number[], guess = 0) => { const p = doubles(core.params(), 8); p.fill(0); given.forEach((v, i) => { p[i] = v; }); p[7] = guess; core.open(kind); };
export const state = () => { const s = doubles(core.state(), 29); return { t: s[0], done: !!s[1], got: s[2], verdict: s[3], trace: s[4], x: s.subarray(5) }; };
