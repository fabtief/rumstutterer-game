import type { LevelDef } from '../types';

export const level2: LevelDef = {
  no: 2,
  key: 'gigapress',
  name: 'Gigapress',
  mission: 'Die Gigapress presst viel zu schnell. Alles ist Schrott!',
  set: 'gigapress',
  fault: 'press',
  faultTitle: 'Gigapress',
  faultText: 'Die Presse hämmert im Sekundentakt und jedes Teil ist Schrott. Irgendwer hat die Konfiguration verstellt.',
  tools: [
    { tool: 'trace', wrong: { text: 'Scope sagt: Die Presse presst. Sehr schnell. Danke, Scope.' } },
    { tool: 'backup' },
    { tool: 'service', wrong: { text: 'Hotline: „Bei uns presst die genau richtig. Haben Sie mal mehr Aluminium nachgefüllt?“' } },
  ],
  minigame: {
    type: 'compare',
    prompt: 'Backup eingespielt. Tippe auf den Wert, der nicht stimmt.',
    rows: [
      { label: 'Presskraft', soll: '6100 t', ist: '6100 t' },
      { label: 'Taktzeit', soll: '90 s', ist: '0,9 s' },
      { label: 'Formtemperatur', soll: '250 °C', ist: '250 °C' },
      { label: 'Werkzeug', soll: 'Unterboden v3', ist: 'Unterboden v3' },
    ],
  },
  fixedLine: 'Taktzeit 0,9 s statt 90 s. Ein Komma zu viel verrutscht. Jetzt kommen wieder Gutteile raus.',
  decoys: {
    furnace: 'Schmelzofen, 700 °C. Hier wird Aluminium flüssig. Nicht anfassen, nicht debuggen.',
    coffee: 'Kaffeeautomat: Fehler E-42. Auch hier.',
    bin: 'Schrottcontainer: heute schon 214 Teile. Neuer Rekord!',
    duck: 'Wie kommt die Ente da hoch? Rubber-Duck-Debugging auf höchstem Niveau.',
  },
  eggs: ['duck'],
  estopLine: 'Nothalt! Die Gigapress steht. Wenigstens produziert sie jetzt keinen Schrott mehr.',
  tips: ['Tipp: Wenn jemand die Einstellungen verstellt hat, hilft ein Backup.', 'Tipp: Vergleich mal Soll und Ist. Das Backup weiß, wie es richtig war.'],
  par: { gold: 30, silver: 60 },
};
