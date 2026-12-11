# Changelog

Alle wichtigen Änderungen an **THE RUMSTUTTERER – The Hunt for the Bug**.
Format angelehnt an [Keep a Changelog](https://keepachangelog.com/de/1.1.0/), Versionierung nach [SemVer](https://semver.org/lang/de/).

## [0.4.0] – 2026-12-11

### Hinzugefügt
- **Level 2 – Gigapress:** Presse arbeitet viel zu schnell, nur Schrott. Lösung: Backup, Soll/Ist-Vergleich (Taktzeit 0,9 s statt 90 s).
- **Level 3 – Serverraum:** Kabelsalat im Netzwerk-Rack, ein Kabel steckt falsch. Lösung: Service, der die Belegung kennt. Neues Minispiel „Kabel“.
- **Level 4 – Cybertruck:** Schweißroboter fährt wild umher. Lösung: am Laptop einen Breakpoint auf die fehlerhafte Programmzeile setzen. Neues Minispiel „Code“.
- **Level 5 – Finale: Party:** Torte, Fassbier, Tanzfläche, Discokugel und Beat. Kaffee holen, Verwandlung zum Super-Bugfixer, Siegerehrung „Rumstutter Master“.
- **Operator Desk** mit Nothalt in jedem Level; Untersuchen löst den Nothalt aus (+15 s), mit eigenem Spruch je Level.
- Gemeinsamer Hallen-Baukasten (`src/sets/common.ts`): Wand, Boden, Türen, Andon-Ampel, Symptom-Blase, Kaffeeautomat, Quietscheente.
- Partygäste mit Tanzanimation, party-eigene Sprüche der roten Kollegen.

### Geändert
- Spielfigur nach Foto neu gezeichnet: Seitenscheitel, dunkle Brauen, blau-graue Augen, dunkelblauer Anzug mit Krawatte.
- Figuren in doppelter Auflösung und 20 % größer, damit sie am Handy besser zu erkennen sind.
- Siegerehrung zeigt den Super-Bugfixer und zählt nur die Bug-Level.

## [0.3.0] – 2026-12-10

### Geändert
- Zurück zur Seitenansicht mit Laufen und Springen; Pixel-Art detailreicher.
- Level 1 als durchgehende Lackierlinie: Einlauf, Vorbehandlung, Lackierkabine, Trockner, Finish; Karossen auf dem Band.
- Deutlich einfacheres Prinzip: eine sichtbare Störung pro Level, drei Werkzeuge, ein Tipp im Minispiel.

### Hinzugefügt
- Kollegen zum Überspringen: rot hält fest (+8 s), blau gibt Tipps; immer nur einer gleichzeitig, durch Türen.
- Arbeitsplatz mit Nothalt als Insider-Gag.
- Hilfen: Symbol des passenden Werkzeugs über der Anlage, Hinweispfeil, Leuchten des richtigen Werkzeugs nach Fehlversuch.

## [0.2.0] – 2026-12-09

### Geändert
- Versuch einer Escape-Room-Ansicht (Ein-Raum-Perspektive) mit flächiger Grafik; später zugunsten der Seitenansicht verworfen.
- Setting auf „Cyberfab“ (Autofabrik) umgestellt, allgemeine Programmierer-Sprüche statt personalisierter Zitate.

### Hinzugefügt
- Werkzeug-Minispiele Trace, Backup-Vergleich und Breakpoint-Timing.
- Erste Version der Kollegen (rot/blau).

## [0.1.0] – 2026-12-05

### Hinzugefügt
- Projektgerüst mit Phaser 3, TypeScript und Vite.
- Datengetriebene Level, Timer mit Zeitstrafen, Speicherstand, Bestenliste (Supabase oder lokal).
- Menü, Hilfe, Finale mit Namenseintrag, Touch-Steuerung.
- GitHub-Actions-Workflow für GitHub Pages.
