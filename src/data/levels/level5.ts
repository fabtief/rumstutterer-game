import type { LevelDef } from '../types';

export const level5: LevelDef = {
  no: 5,
  key: 'party',
  name: 'Finale: Party',
  mission: 'Party! Es ist schon spät. Hol dir einen Kaffee!',
  set: 'party',
  kind: 'coffee',
  fault: 'coffee',
  faultTitle: 'Kaffeeautomat',
  faultText: 'Es ist 23:47. Torte, Fassbier, Tanz … aber ein Bugfixer braucht jetzt vor allem eins: Kaffee.',
  tools: [],
  fixedLine: 'Koffein-Level: 100 %. Du bist jetzt der SUPER-BUGFIXER!',
  decoys: {
    cake: 'Die Geburtstagstorte. Erst der Kaffee, dann das zweite Stück.',
    clock: '23:47. Für einen Bugfixer ist das quasi Mittag.',
    dj: 'DJ: „Nur noch ein Lied!“ Seit drei Stunden.',
    dance: 'Einer tanzt wie der Schweißroboter aus Zelle 1. Vor dem Fix.',
    beer: 'Fassbier. Heute keine Commits mehr!',
  },
  estopLine: 'Nothalt! Die Musik ist aus. 200 Leute schauen dich an.',
  redLines: ['Noch ein Bier?', 'Komm tanzen!', 'Hast du schon Torte?', 'Lass uns mal kurz über Montag reden …', 'Machst du noch ein Gruppenfoto?'],
  tips: ['Tipp: Der Kaffeeautomat steht ganz hinten rechts!', 'Tipp: Kaffee gibt’s rechts. Und der funktioniert sogar!'],
  par: { gold: 25, silver: 45 },
};
