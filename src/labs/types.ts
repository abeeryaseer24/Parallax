import type { Kit } from '../kit';
import type { Two } from '../lang';
import type { Mood, Stage } from '../stage';
export interface Control { id: string; name: Two; value: number | string; min?: number; max?: number; step?: number; unit?: string; show?: (v: number) => string; options?: [string, Two][]; /** Can change while it runs, without starting again. */ live?: boolean }
export type Settings = Record<string, number | string>;
/** One of the ideal classics: what is assumed, and its notes, are written with it. */
export interface Ideal { given: [Two, string][]; how: Two; tries: Two[] }
export interface Run { tick: (dt: number, now: number) => void; read?: () => [Two, string][]; tap?: (e: PointerEvent, st: Stage) => void; acts?: [Two, () => void][]; /** Undo anything set up outside the scene. */ stop?: () => void }
export interface Lab { ideal?: Ideal; id: string; group: string; title: Two; text: Two; tap?: Two; ctl: Control[]; mood: Mood; eye: [number, number, number]; look: [number, number, number]; shade?: number; fov?: number; near?: number; far?: number; /** Seconds to run before its picture is taken. */ warm?: number; make: (k: Kit, s: Settings) => Run }
export const two = (en: string, bn: string): Two => ({ en, bn });
export const num = (s: Settings, id: string) => +s[id];
export const range = (id: string, en: string, bn: string, min: number, max: number, step: number, value: number, unit = '', live = true, show?: (v: number) => string): Control => ({ id, name: two(en, bn), min, max, step, value, unit, live, show });
export const pick = (id: string, en: string, bn: string, value: string, options: [string, string, string][], live = false): Control => ({ id, name: two(en, bn), value, options: options.map(o => [o[0], two(o[1], o[2])]), live });
