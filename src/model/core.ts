import data from './core.wasm?inline';
interface Labs {
  pend_open(n: number, a: number, b: number, spread: number, l: number, m: number): void;
  pend_step(k: number, h: number): void;
  pend_out(): number;
  pend_energy(i: number): number;
  pool_open(w: number, h: number): void;
  pool_u(): number;
  pool_wall(): number;
  pool_src(): number;
  pool_step(k: number, n: number, loss: number): void;
  pool_drop(x: number, y: number, r: number, a: number): void;
  tun_open(w: number, h: number, smoke: number, lanes: number, u0: number): void;
  tun_solid(): number;
  tun_u(): number;
  tun_dye(): number;
  tun_force(i: number): number;
  tun_step(k: number, nu: number, u0: number): void;
  atoms_open(k: number, l: number, t: number): void;
  atoms_step(k: number, t: number, g: number, lid: number): number;
  atoms_x(): number;
  atoms_v(): number;
  atoms_bonds(): number;
  atoms_pot(): number;
  atoms_push(): number;
  psi_open(w: number, h: number): void;
  psi_packet(x0: number, y0: number, s: number, kx: number, ky: number): void;
  psi_re(): number;
  psi_im(): number;
  psi_pot(): number;
  psi_step(k: number, soak: number): void;
  psi_chance(x0: number, x1: number): number;
  gal_open(n: number, ratio: number, miss: number, tilt: number): void;
  gal_step(k: number, h: number): void;
  gal_x(): number;
  gal_v(): number;
  gal_c(): number;
  rea_open(n: number, b: number, product: number): void;
  rea_step(k: number, t: number, up: number, gain: number): void;
  rea_x(): number;
  rea_kind(): number;
  rea_flash(): number;
  rea_hits(): number;
  dish_open(w: number): void;
  dish_u(): number;
  dish_v(): number;
  dish_step(k: number, a: number, b: number, eps: number): void;
}
/** Loads the Rust core. Source is in /core, rebuilt with "npm run core". */
interface Core extends Labs { memory: WebAssembly.Memory; reserve(bytes: number): void; params(): number; open(kind: number): void; step(count: number, h: number): void; state(): number; field(): number; speeds(): number }
const bytes = Uint8Array.from(atob(data.slice(data.indexOf(',') + 1)), c => c.charCodeAt(0));
export const core = (await WebAssembly.instantiate(bytes)).instance.exports as unknown as Core;
core.reserve(32 << 20); // growing later would cut off arrays shared with the page
export const floats = (at: number, n: number) => new Float32Array(core.memory.buffer, at, n);
export const doubles = (at: number, n: number) => new Float64Array(core.memory.buffer, at, n);
/** Sets up a problem. The last number is the visitor's own answer, for problems that try it out. */
export const open = (kind: number, given: number[], guess = 0) => { const p = doubles(core.params(), 8); p.fill(0); given.forEach((v, i) => { p[i] = v; }); p[7] = guess; core.open(kind); };
export const state = () => { const s = doubles(core.state(), 29); return { t: s[0], done: !!s[1], got: s[2], verdict: s[3], trace: s[4], x: s.subarray(5) }; };
export const octets = (at: number, n: number) => new Uint8Array(core.memory.buffer, at, n);
