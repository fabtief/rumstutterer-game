import type { LevelDef } from '../types';

export const level3: LevelDef = {
  no: 3,
  key: 'serverroom',
  name: 'Serverraum',
  mission: 'Netzwerk down! Im Serverraum herrscht Kabelsalat.',
  set: 'serverroom',
  fault: 'rack',
  faultTitle: 'Netzwerk-Rack',
  faultText: 'Kabelsalat im Rack. Ein Kabel steckt in der falschen Buchse. Aber welches gehört wohin?',
  tools: [
    { tool: 'breakpoint', wrong: { text: 'Breakpoint im Netzwerk gesetzt. Jetzt steht auch noch das WLAN. Alle schauen böse.', effect: 'blackout' } },
    { tool: 'backup', wrong: { text: 'Backup eingespielt. Das Kabel steckt trotzdem falsch. Hardware lässt sich schlecht zurückspielen.' } },
    { tool: 'service' },
  ],
  minigame: {
    type: 'cables',
    prompt: 'Der Service kennt die Belegung. Tippe auf das falsch gesteckte Kabel.',
    hotline: 'Service: „Port 1 Rot, 2 Gelb, 3 Grün, 4 Blau, 5 Lila, 6 Weiß. Das steht doch in der Doku!“',
    ports: [
      { color: 0xe31937, name: 'Rot' },
      { color: 0xffc53d, name: 'Gelb' },
      { color: 0x3ddc84, name: 'Grün' },
      { color: 0xff7a1a, name: 'Orange' },
      { color: 0xb06bff, name: 'Lila' },
      { color: 0xffffff, name: 'Weiß' },
    ],
    bad: 3,
  },
  fixedLine: 'In Port 4 steckte das orange Kabel. Das gehört zur Kaffeemaschine! Jetzt ist alles wieder online.',
  decoys: {
    racks: 'Server läuft seit 2019 ohne Neustart. Niemand traut sich.',
    racks2: 'Hier blinkt alles grün. Verdächtig ruhig.',
    aircon: 'Klimaschrank: 18 °C. Pulli empfohlen.',
    dns: 'It’s always DNS. Diesmal ausnahmsweise nicht.',
  },
  eggs: ['dns'],
  estopLine: 'Nothalt! Alle Server fahren runter. Die IT ruft schon an.',
  tips: ['Tipp: Der Service hat die Doku zur Kabelbelegung.', 'Tipp: Ruf den Service an, die kennen jede Buchse.'],
  par: { gold: 30, silver: 60 },
};
