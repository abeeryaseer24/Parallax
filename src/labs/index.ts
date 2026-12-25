import type { Lab } from './types';
import { FIELD_LABS } from './fields';
import { QUANTUM } from './quantum';
import { CHEMISTRY } from './chemistry';
import { SPACE } from './space';
import { WAVE_LABS } from './waves';
export const LABS: Lab[] = [...SPACE, ...WAVE_LABS, ...FIELD_LABS, ...QUANTUM, ...CHEMISTRY];
