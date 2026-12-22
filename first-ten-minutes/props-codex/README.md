# Fall 1 · Die erloschene Laterne

[Alle 17 Modelle ansehen](vorschau.webp). Die Vorschau zeigt jedes Modell einzeln vergrößert.

Aus einem Modul in `first-ten-minutes/src/` nach `npm ci` im Projektordner laden:

```js
import {createProp} from '../props-codex/index.js';

const prop = createProp('gin_bottle', material);
prop.position.set(47.4, 0.01, 9.2);
prop.rotation.y = 0.7;
world.root.add(prop);
```

Die ID im Beispiel durch die gewünschte ID ersetzen. `material` ist das vorhandene Straßenmaterial mit Vertexfarben und `finish`. Ohne zweiten Parameter verwendet das Mesh ein gemeinsames Phong-Material ohne Leuchteffekt. Beide benötigen Szenenlicht. Eine Einheit entspricht einem Meter, Y zeigt nach oben, die Standfläche liegt bei Y ≈ 0.

| ID | Modell |
| --- | --- |
| `frosted_lamp` | Vereister Laternenkopf mit Docht, ohne Mast |
| `wax_seal` | Schwarzes Augensiegel |
| `dropped_pole` | Liegende Anzünderstange, Haken in Richtung +X |
| `wall_scratches` | Zwei Gruppen Kratzspuren für die Mauerkrone |
| `footprints` | Vier nasse Fußabdrücke in Richtung −Z |
| `wet_coat` | Elias’ Mantel mit Aufhänger und Pfütze, ohne Gitter |
| `gin_bottle` | Verstaubte Ginflasche, liegend |
| `kit_coins` | Neun Kupfermünzen und Mantelfetzen entlang X |
| `pawn_ledger` | Offenes Pfandbuch mit stilisierter Schrift |
| `lamp_logbook` | Geschlossenes Dienstbuch mit Laternenprägung |
| `lamp_key` | Silberner Laternenschlüssel |
| `spazierstock` | Eichenstock mit Messingknauf |
| `verband` | Leinenrolle mit losem Ende |
| `tonikum` | Fenwicks Tonikum |
| `bannsalz` | Gefalteter Salzbeutel |
| `medkit` | Verbandskasten aus dem Revier |
| `lantern` | Handlaterne für den Kampf |

## Einbau und Leistung

Einmal beim Szenenaufbau erzeugen. Vorhandene Platzhalter ersetzen. Sichtbarkeit für Geistsicht und Fallfortschritt über `prop.visible` im Spiel steuern. Für Bodenspuren wenige Millimeter Abstand zum Untergrund lassen.

Alle Modelle zusammen haben 20.170 Dreiecke. Pro Mesh fällt ein Draw Call je Renderdurchgang an. Keine zusätzlichen Texturen, Lichtquellen oder Schattenwerfer. Für gemeinsam sichtbare, statische Teile die Geometrie direkt in einen vorhandenen `Carve`-Puffer schreiben:

```js
import {appendProp} from '../props-codex/index.js';

g.at(0, 0, 0, 0, () => appendProp(g, 'pawn_ledger'));
g.at(0.35, 0, 0, 0.3, () => appendProp(g, 'lamp_key'));
// Anschließend wie gewohnt einmal g.make(material, world.root, false).
```

Geometrieprüfung im Projektordner mit `node props-codex/check.mjs`. Die Bildrate auf der UHD 620 muss in der integrierten Szene gemessen werden.
