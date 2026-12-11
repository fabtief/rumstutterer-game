import { bodyshop } from './bodyshop';
import { gigapress } from './gigapress';
import { paintshop } from './paintshop';
import { party } from './party';
import { serverroom } from './serverroom';
import type { SetDef } from './types';

export const SETS: Record<string, SetDef> = { paintshop, gigapress, serverroom, bodyshop, party };
