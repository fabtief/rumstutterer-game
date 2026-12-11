export type ToolId = 'trace' | 'backup' | 'breakpoint' | 'service';

export const TOOL_LABEL: Record<ToolId, string> = {
  trace: 'Scope', backup: 'Backup', breakpoint: 'Breakpoint', service: 'Service',
};

export interface WrongReaction {
  text: string;
  /** Effekt des Sets, z. B. 'beige'. 'estop' ist allgemein verfügbar. */
  effect?: string;
  penaltyS?: number;
}

export interface ToolOption { tool: ToolId; wrong?: WrongReaction }

export type Minigame =
  | { type: 'trace'; prompt: string; unit: string; lines: { label: string; value: number }[]; bad: number; badValue: number }
  | { type: 'compare'; prompt: string; rows: { label: string; soll: string; ist: string }[] }
  | { type: 'timing'; prompt: string; states: string[]; bad: number }
  /** Service nennt die richtige Belegung, ein Kabel steckt falsch. */
  | { type: 'cables'; prompt: string; hotline: string; ports: { color: number; name: string }[]; bad: number }
  /** Programmzeilen; die fehlerhafte antippen = Breakpoint setzen. */
  | { type: 'code'; prompt: string; lines: string[]; bad: number };

export interface LevelDef {
  no: number;
  key: string;
  name: string;
  /** Ein Satz im HUD. */
  mission: string;
  set: string;
  /** 'bug' = Anlage debuggen, 'coffee' = Finale (Kaffee holen und verwandeln). */
  kind?: 'bug' | 'coffee';
  /** Hotspot-ID der gestörten Anlage (bzw. des Kaffeeautomaten im Finale). */
  fault: string;
  /** Titel des Werkzeugdialogs. */
  faultTitle: string;
  /** Ein bis zwei kurze Sätze im Werkzeugdialog. */
  faultText: string;
  tools: ToolOption[];
  minigame?: Minigame;
  /** Eigener Satz beim Nothalt am Operator Desk. */
  estopLine?: string;
  /** Eigene Sätze der roten Kollegen. */
  redLines?: string[];
  /** Ein lustiger Satz nach dem Fix. */
  fixedLine: string;
  /** Texte für die übrigen Objekte (Gags). */
  decoys: Record<string, string>;
  eggs?: string[];
  tips: string[];
  par: { gold: number; silver: number };
}
