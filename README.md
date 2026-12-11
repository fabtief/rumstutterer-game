# THE RUMSTUTTERER – The Hunt for the Bug

Geburtstags-Spiel für Smartphone (Querformat, nur Touch) und PC. Escape-Room-Ansicht: Jedes Level ist ein Raum der „Cyberfab“. Finde die gestörte Anlage, wähle das **eine** richtige Debug-Werkzeug, löse das kurze Werkzeug-Rätsel, spiel den Fix ein. Ranking nach Gesamtzeit.

Stack: Phaser 3 · TypeScript · Vite · Supabase (optional) · GitHub Pages.

```bash
npm install
npm run dev      # Entwicklung (am Handy: http://<PC-IP>:5173 im selben WLAN, mit `npm run dev -- --host`)
npm run build    # Typecheck + Build nach dist/
```

## Spielprinzip (Seitenansicht, Pixel-Art)
Pro Level eine einfache Aufgabe in 30–60 Sekunden:
1. Durch die Halle zur sichtbar gestörten Anlage laufen (Rauch, rote Ampel, wilder Roboter).
2. Antippen oder E: ein Satz zum Problem, drei Werkzeuge. Das Symbol über der Anlage verrät das richtige.
3. Kurzes Minispiel (ein Tipp), Fix, Sterne.

- **Kollegen**: höchstens einer gleichzeitig, kommt aus einer Tür und läuft auf dich zu. Rot (80 %) hält dich fest (+8 s), wenn du nicht drüberspringst. Blau gibt einen Tipp.
- **Arbeitsplatz mit Nothalt** (Insider): Wer ihn untersucht, löst den Nothalt aus. Die Linie steht, +15 s.
- **Hilfen**: Pfeil über der Anlage, nach einem Fehlversuch leuchtet das richtige Werkzeug.
- Steuerung: PC A/D oder Pfeile, Leertaste, E · Handy Touch-Tasten oder Objekt antippen (die Figur läuft hin).

## Level
| # | Halle | Aufgabe | Werkzeug | Minispiel |
|---|---|---|---|---|
| 1 | Paint Shop | Ein Drucksensor zeigt Unsinn, Farbnebel quillt | Scope | rote Kurve antippen |
| 2 | Gigapress | Presst viel zu schnell, alles Schrott (Konfiguration) | Backup | falschen Soll/Ist-Wert antippen |
| 3 | Serverraum | Kabelsalat, ein Kabel in falscher Buchse | Service | Hotline nennt Belegung, falsches Kabel antippen |
| 4 | Cybertruck | Schweißroboter fährt wild umher, Laptop daneben | Breakpoint | fehlerhafte Programmzeile antippen |
| 5 | Finale: Party | Torte, Fassbier, Tanz – es ist 23:47 | Kaffee | Kaffee trinken → Super-Bugfixer → Rumstutter Master |

Der **Operator Desk** mit Nothalt-Pilz steht in jedem Level: Wer ihn untersucht, löst den Nothalt aus (+15 s).
Die Spielfigur ist nach dem Foto gezeichnet (`HERO` in `src/art/sprites.ts`), in doppelter Auflösung gegenüber der Halle.

## Struktur
```
src/data/levels/levelN.ts  Texte, Werkzeuge (+ Fehlfolgen), Minispiel, Gags, Tipps, Sterne-Zeiten
src/sets/<name>.ts         Hallengrafik (Pixel-Art im Code), Linie, sichtbarer Fehler, Effekte, Fix
src/art/sprites.ts         Spielfigur, Kollegen, Karossen, Roboter, Icons
src/scenes/LevelScene.ts   Laufen/Springen, Untersuchen, Kollegen, Nothalt, Ablauf
src/scenes/UIScene.ts      HUD, Touch-Steuerung, Dialoge
src/config/balance.ts      Zeitstrafen, Sprunghöhe, Kollegen-Häufigkeit, Hilfen
```

## Logo
Das Wandschild zeigt „CYBERFAB“. Liegt eine Datei `public/logo.png` vor, wird sie automatisch links im Schild angezeigt. Bitte vor einer öffentlichen Veröffentlichung klären, ob Firmenlogos verwendet werden dürfen.

## Highscore (Supabase) und Deployment
`supabase/schema.sql` im Supabase-SQL-Editor ausführen; `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` als `.env` bzw. GitHub-Secrets setzen. Ohne Konfiguration läuft die Liste lokal. GitHub Pages: *Settings → Pages → Source: GitHub Actions*, Workflow liegt bei.

## Tests
`?canvas` an der URL erzwingt den Canvas-Renderer (für automatisierte Tests in Umgebungen ohne GPU).
