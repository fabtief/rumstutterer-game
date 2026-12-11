import type { LevelDef } from '../types';
import { level1 } from './level1';
import { level2 } from './level2';
import { level3 } from './level3';
import { level4 } from './level4';
import { level5 } from './level5';

export const LEVELS: LevelDef[] = [level1, level2, level3, level4, level5];
/** Anzahl der Bug-Level (ohne Party-Finale). */
export const BUG_LEVELS = LEVELS.filter((l) => l.kind !== 'coffee').length;
