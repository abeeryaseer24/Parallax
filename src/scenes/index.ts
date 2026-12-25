import { ELECTRIC } from './electric';
import { LIGHT } from './light';
import { MATTER } from './matter';
import { MECHANICS } from './mechanics';
import { WAVES } from './waves';
import type { Make } from './types';
export type { Now, Scene, Store } from './types';
export const SCENES: Record<string, Make> = { ...MECHANICS, ...WAVES, ...MATTER, ...ELECTRIC, ...LIGHT };
