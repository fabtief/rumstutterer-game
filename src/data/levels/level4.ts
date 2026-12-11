import type { LevelDef } from '../types';

export const level4: LevelDef = {
  no: 4,
  key: 'cybertruck',
  name: 'Cybertruck',
  mission: 'Der Schweißroboter fährt wild umher. Schau ins Programm!',
  set: 'bodyshop',
  fault: 'laptop',
  faultTitle: 'Roboter-Laptop',
  faultText: 'Auf dem Laptop läuft das Roboterprogramm. Irgendwo darin steckt der Fehler. Halte das Programm an der richtigen Stelle an.',
  tools: [
    { tool: 'breakpoint' },
    { tool: 'backup', wrong: { text: 'Backup eingespielt. Jetzt schweißt er die Tür zu. Von innen.' } },
    { tool: 'service', wrong: { text: 'Hotline: „Bei uns tanzt der nicht. Haben Sie Musik an?“' } },
  ],
  minigame: {
    type: 'code',
    prompt: 'Tippe auf die fehlerhafte Zeile, um dort einen Breakpoint zu setzen.',
    lines: [
      'MOVE  home',
      'WELD  naht_A   speed=40',
      'WELD  naht_B   speed=40',
      'MOVE  ÜBERALL  speed=9999   // YOLO',
      'MOVE  home',
    ],
    bad: 3,
  },
  fixedLine: '„MOVE ÜBERALL speed=9999 // YOLO“: gefunden und rausgeworfen. Der Roboter schweißt wieder brav.',
  decoys: {
    robot: 'Der Roboter tanzt Tango. Was steht wohl in seinem Programm? Der Laptop steht gleich daneben.',
    cell2: 'Zelle 2 schweißt brav vor sich hin. Streber.',
    duck: 'Die Ente trägt eine Schweißerbrille. Sicherheit geht vor.',
  },
  eggs: ['duck'],
  estopLine: 'Nothalt! Beide Schweißzellen stehen. Der wilde Roboter sieht fast erleichtert aus.',
  tips: ['Tipp: Geh zum Laptop neben dem Roboter und halte das Programm an.', 'Tipp: Ein Breakpoint stoppt das Programm genau an der kaputten Zeile.'],
  par: { gold: 30, silver: 60 },
};
