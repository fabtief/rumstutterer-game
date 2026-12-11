/** Alle Stellschrauben fürs Balancing an einem Ort. */
export const BALANCE = {
  walkSpeed: 220,
  jumpSpeed: 540,
  gravity: 1350,
  interactRange: 80,

  /** Zeitstrafen (Sekunden). */
  wrongToolS: 10,
  wrongTapS: 3,
  colleagueS: 8,
  estopS: 15,

  /** Kollegen: höchstens einer gleichzeitig. */
  colleagueGapMs: [6000, 11000] as [number, number],
  firstColleagueMs: 7000,
  redChance: 0.8,
  colleagueSpeed: 85,
  /** Wie lange ein roter Kollege dich festhält. */
  holdMs: 2200,

  /** Hilfen: Anlage markieren bzw. richtiges Werkzeug hervorheben. */
  hintFaultMs: 15000,
  hintToolMs: 40000,

  minPlausiblePerLevelMs: 10_000,
} as const;
