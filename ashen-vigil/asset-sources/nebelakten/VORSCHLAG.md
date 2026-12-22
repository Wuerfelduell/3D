# Ashen Vigil in der Welt von Nebelakten

Vorschlag für Arena, Held und Boss. Bildübersicht: `uebersicht.png` (oben Arena, Mitte Boss, unten Held).

Quelle: `Wuerfelduell/Nebelakten` (öffentlich), Commit `85d9d705b4f20a92ff23187509fd145400e01d14` vom 21.12.2026.
Alle Pfade unten gelten relativ zu diesem Repo. Die Kopien liegen mit denselben Pfaden unter `repo/`, alle 64 stimmen per Prüfsumme mit diesem Commit überein.

## Kurzfassung

| Teil | Heute | Vorschlag |
|---|---|---|
| Arena | Kathedralenhof | **Schwellenring** bei Dunscar: Kalkplatz, Signalmasten, Gaslaternen, Lokschuppen, Bahnhof im Nebel |
| Held | Ritter mit Schwert | **Der Ermittler**: Schiebermütze, langer Mantel, Schal, Tasche, Stock mit Messingknauf |
| Boss | Gehörnter Ritter | **Der Schwellenwächter**: Koloss aus Kalk und alten Bahnsignalen, ohne Gesicht, offene Brust |

Der Schwellenwächter passt zum fairen Kampf. In Nebelakten ist er eine Prüfung: Er steht still, bis man ihn angreift, kündigt an und sagt „Zeig mir, was du selbst verantwortest.“

Nebelakten ist ein 2D-Pixelspiel. Es gibt dort keine 3D-Modelle zum Übernehmen. Übernehmen lassen sich Entwürfe, Farben, Texte, Musik und Geräusche. Die Modelle müssen neu gebaut werden.

## Arena: Schwellenring

Vorlagen: `public/sprites/battle/bg_hg_schwelle.png` (Hauptvorlage), `bg_ds_schwellenring_night.png`, `bg_ds_schwellenring.png`, `bg_ds_schwellenring_bu.png`, `bg_ds_endbahnhof_nacht.png`.

- **Maße behalten:** Kampfradius 18 m. Die 16 Säulen werden an denselben Stellen zu Signalmasten, dann bleibt `camera_collision` in `arena.json` gültig. Zu prüfen: Die Masten sind schlanker als die Säulen.
- **Licht:** Die 8 Feuer werden zu 8 Gaslaternen an denselben Stellen. Warmes Bernstein `#f0c060` gegen kühles Nebelgrau. Die Feuer kosten im jetzigen Spiel am meisten Rechenzeit, also nicht mehr Lichter setzen.
- **Boden:** helle, gesprungene Kalkplatten mit Moos. In der Mitte der Rand einer alten Drehscheibe mit eingelassenen Schienen, bündig, damit niemand hängen bleibt.
- **Hinten:** Lokschuppen mit vier Toren, dahinter flache Silhouetten von Förderturm, Schloten und Bahnhofshalle mit leuchtendem Bogenfenster. Das gibt Tiefe für wenig Leistung.
- **Himmel:** Mond hinter Wolken, violett-graue Wolken, Bodennebel. Die tiefe goldene Sonne kann als Abendfassung bleiben.
- **Farben:** `#586c78 #425360 #71858b #8b8870 #665572 #303b49 #493d59 #494b3a`

## Held: der Ermittler

Vorlagen: `public/sprites/battle/battle_player.png`, `battle_player_skills.png`, `battle_player_weapons.png`.

- Dunkler, knöchellanger Mantel in Oliv und Petrol, brauner Schal, breite Schiebermütze, Ledertasche an der Hüfte.
- Waffe: Gehstock mit Messingknauf. Vorschlag für mehr Wucht: ein Stockdegen, der beim Kampfbeginn gezogen wird. Das ist meine Ergänzung, in den Vorlagen schlägt er mit dem Stock.
- Schild: entfällt optisch. Geblockt und pariert wird mit dem quer gehaltenen Stock, dafür ist die Haltung der Block-Animation anzupassen.
- Heilung: kleines Fläschchen aus der Tasche.
- Kleine Laterne am Gürtel, passend zum Pfad der Laterne.
- **Farben:** `#252b38 #1a1c2c #494b3a #686850 #58433c #413433 #245b59 #e0c9a1`

Codex hat denselben Ermittler schon in 3D gebaut, mit blauem Mantel. Die Dateien `src/cast.js`, `src/cast-mesh.js` und `src/cast-outfit.js` in `Nebelakten-3D` sind eine gute Bauvorlage, Bild dazu: `qa/duel-aim.jpg`.

## Boss: der Schwellenwächter

Vorlagen: `public/sprites/battle/hg_schwellenwaechter.png` (alle Bewegungen), `hg_schwellenwaechter__w_laterne.png`, `public/sprites/ui/FD_boss_hg_schwellenwaechter_laterne.png` (Büste).

- Massige Kalkblöcke, kantiger Kopf ohne Gesicht, rostige Bänder, zerfetztes braunes Tuch. Auf dem Rücken ein Signalmast mit rot-weißem Signalarm. In der Brust ein leerer Eisenrahmen.
- **Waffe:** der Signalarm, geführt wie ein Großschwert. Deshalb passen die vorhandenen Animationen und Reichweiten.
- **Farben:** `#8b8870 #95a5a5 #686850 #494b3a #58433c #715648 #425360`, Leuchten in der Brust Türkis `#6fe0d0`, sonst nirgends.

Knochen, Clip-Namen, Längen, Trefferfenster und Schaden bleiben, damit der Kampf so fair bleibt wie jetzt.

| Vorhandener Angriff | Neuer Name | Sichtbar |
|---|---|---|
| `attack_slash` | Signalschlag | weiter Hieb mit dem Signalarm |
| `attack_combo` | Dreifaches Signal | drei Hiebe, Signallampe blinkt vor jedem |
| `attack_thrust` | Weichenstoß | gerader Stoß |
| `attack_slam` | Kalkstaub-Welle | beide Arme sinken, der Boden wird vor der Welle hell |
| `attack_leap` | Fallendes Gewicht | Sprung, Kalkbrocken beim Aufprall |

„Signalschlag“ und „Kalkstaub-Welle“ stammen aus Nebelakten, die drei anderen Namen sind neu.

- **Phase 2 (wie jetzt bei 50 %):** Die Brust öffnet sich, Türkis leuchtet, mehr Staub.
- **Aus dem Gleichgewicht:** Die Brust steht offen, dort trifft der Gegenschlag.
- **Tod:** Er zerfällt zu einem Kalkhaufen, der Signalmast bleibt stecken.
- **Nicht übernehmen:** die Selbstheilung und die Phase, in der er nur kontert. Beides würde den Kampf verändern.

## Texte (aus `src/data/packs/halbgott/encounters.json`)

- Beginn: „Der Wächter trägt dein Pfadsiegel vor der Brust. Er wartet auf deinen ersten Angriff.“
- Phase 1: „Zeig mir, was du selbst verantwortest.“
- Phase 2: „Du hast die Prüfung bewegt. Nun trägt sie zurück.“
- Fast besiegt: „Jetzt. Dein Zeichen, nicht deine Ausrede.“
- Sieg: „Der Wächter zerfällt ohne Körper darin. Dein Siegel bleibt in der Luft stehen.“
- Niederlage, gekürzt: „Du erwachst am Rand. Der Wächter wartet wieder.“
- Lesestück vor dem Kampf: „Dienstzettel am Schwellenring“ (`hg_lese_kalk` in `src/data/packs/halbgott/lesestuecke.json`). Es erklärt die Angriffe als Hinweis.

## Ton

Geräusche in `public/audio/sfx/` (laut `docs/audio/README-sfx.md` selbst erzeugt, ohne fremde Samples):

- Boss: `hg_schwellenwaechter_schlag.mp3`, `hg_schwellenwaechter_kalk.mp3`, `hg_schwellenwaechter_zerfall.mp3`
- Kampf: `kf_klinge_1-3`, `kf_parade_1-2`, `kf_ausweichen_1-3`, `kf_gegenschlag_1-2`, `kf_warn_unparierbar`
- Schritte: `schritt_kalk_1-3`, `schritt_kies_1-3`, `schritt_metall_1-3`
- Umgebung: `atmo_wind_nebel`, `ds_geruest_wind`, `ds_kalk_rieseln_1-2`, `glocke_fern`, `ds_schichtglocke`

Musik: `public/audio/musik/hg_engelswaechter.json` und `hg_grenzwaechter.json` sind Noten, abgespielt von `src/core/MusicSynth.js`. Angehört habe ich weder Musik noch Geräusche.
Die MP3-Musikstücke in `public/audio/musik/` habe ich nicht kopiert, weil ich ihre Herkunft nicht klären konnte.

## Was es nur auf dem Laptop gibt

- Für diesen Vorschlag: nichts. Alle 64 Dateien liegen auch auf GitHub.
- Codex' 3D-Fassung liegt schon mit Quellcode in `Wuerfelduell/3D` (dort `src/cast.js` usw.). Nur auf dem Laptop, im Ordner `qa` von Codex, sind die Bildschirmfotos, auch `duel-aim.jpg`.
- Diese Datei, `uebersicht.png` und die Bauskripte unter `asset-sources/` (`arena/src`, `characters/src`, `audio-ui/src`). Für die Arbeit in der Cloud müssen sie ins Repo.
- Die Ordner `Archiv`, `Werkstatt` und `mysterie` habe ich nur oberflächlich angesehen.

## Reihenfolge

1. Texte, Namen und Geräusche tauschen
2. Arena umbauen
3. Boss-Modell bauen
4. Held bauen
