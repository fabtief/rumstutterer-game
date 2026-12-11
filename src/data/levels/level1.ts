import type { LevelDef } from '../types';

export const level1: LevelDef = {
  no: 1,
  key: 'paint_shop',
  name: 'Paint Shop',
  mission: 'Die Lackierkabine spinnt. Lauf hin und fix das!',
  set: 'paintshop',
  fault: 'booth',
  faultTitle: 'Lackierkabine',
  faultText: 'Ein Drucksensor zeigt Unsinn. Die Kabine drosselt die Absaugung und Farbnebel quillt raus.',
  tools: [
    { tool: 'trace' },
    { tool: 'backup', wrong: { text: 'Backup von 2019 eingespielt. Jetzt wird alles beige lackiert.', effect: 'beige' } },
    { tool: 'service', wrong: { text: 'Hotline: „Bei uns funktioniert’s. Haben Sie es mal aus- und wieder eingeschaltet?“' } },
  ],
  minigame: {
    type: 'trace',
    prompt: 'Tippe auf den Sensor, der aus der Reihe tanzt.',
    unit: 'bar',
    lines: [
      { label: 'Sensor A', value: 2.1 },
      { label: 'Sensor B', value: 2.0 },
      { label: 'Sensor C', value: 2.2 },
      { label: 'Sensor D', value: 2.1 },
    ],
    bad: 3,
    badValue: 8.7,
  },
  fixedLine: 'Sensor D hat gelogen. Die Kabine atmet wieder durch.',
  decoys: {
    tank: 'Vorbehandlung. Blubbert friedlich vor sich hin.',
    whiteboard: '// TODO: Plausibilitätsprüfung einbauen\n– geschrieben 2021',
    oven: 'Trockner, 180 °C. Hier wird nicht debuggt, hier wird gebacken.',
    finish: 'Qualitätskontrolle: Die Kamera findet jeden Kratzer. Bugs leider nicht.',
    coffee: 'Kaffeeautomat: Fehler E-42. Wenigstens ehrlich.',
    duck: 'Rubber-Duck-Debugging: Die Ente hört dir geduldig zu.',
  },
  eggs: ['duck'],
  estopLine: 'Nothalt am Operator Desk! Die ganze Lackierlinie steht.',
  tips: [
    'Tipp: Wenn ein Messwert spinnt, hilft das Scope.',
    'Tipp: Vier Sensoren, einer tanzt aus der Reihe. Schau dir die Verläufe an!',
  ],
  par: { gold: 35, silver: 70 },
};
