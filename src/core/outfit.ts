import type { OutfitId } from '../art/sprites';
import { OUTFITS } from '../art/sprites';
import { store } from './storage';

const KEY = 'rumstutterer.outfit';

/** Gewähltes Outfit der Spielfigur (wird im Browser gespeichert). */
export function getOutfit(): OutfitId {
  const v = store.get(KEY);
  return OUTFITS.some((o) => o.id === v) ? (v as OutfitId) : 'suit';
}

export function setOutfit(id: OutfitId): void { store.set(KEY, id); }

export const outfitName = (id: OutfitId): string => OUTFITS.find((o) => o.id === id)?.name ?? id;
