import type { Kit } from '../kit';
import type { Mood } from '../stage';
/** What a problem's scene gets to draw from at each moment. */
export interface Now { t: number; x: ArrayLike<number>; field: Float32Array; speeds: Float32Array; done: boolean; got: number; trace: number }
export type Store = 'height' | 'motion' | 'spin' | 'spring' | 'heat' | 'field' | 'light';
export interface Scene { mood: Mood; eye: [number, number, number]; look: [number, number, number]; shade?: number; fov?: number; tick: (s: Now, now: number) => void; bars?: (s: Now) => [Store, number][] }
/** Gets the given numbers, the visitor's answer (or null) and the true answer. */
export type Make = (k: Kit, v: number[], guess: number | null, truth: number) => Scene;
export const R = Math.PI / 180, G = 9.8, PURPLE = 0x643079, RED = 0xc62f24, BLUE = 0x1f62b5, GREEN = 0x2a8a4a, AMBER = 0xc47a00;
