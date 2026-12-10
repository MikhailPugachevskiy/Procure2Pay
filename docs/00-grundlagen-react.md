# Schritt 5: React

Zwei interaktive Apps, die die Beispieldaten und Typen aus Schritt 4 verwenden:

| App | Seite | Was sie zeigt |
| --- | --- | --- |
| `OrderApp` | `procurement-process.html` | Bestellung anlegen, dann Wareneingang und Rechnungsprüfung buchen |
| `MrpApp` | `mrp.html` | Planungslauf: fehlende Menge berechnen und eine Bestellanforderung erzeugen |

## 1. Ordner `react/`

| Datei | Aufgabe |
| --- | --- |
| `package.json` | Abhängigkeiten (React, esbuild, TypeScript) und die Befehle `build` und `typecheck` |
| `build.mjs` | Bündelt den React-Code mit esbuild in je eine normale Skript-Datei in `ts/` |
| `tsconfig.json` | TypeScript-Einstellungen für React (`jsx: react-jsx`, `noEmit`: nur prüfen, nichts erzeugen) |
| `.gitignore` | Hält `node_modules/` aus dem Repository |
| `src/orderMain.tsx`, `src/mrpMain.tsx` | Einstiegspunkte: finden das Element auf der Seite und starten die App darin |
| `src/OrderApp.tsx`, `src/MrpApp.tsx` | Die Apps selbst |

Die gebündelten Dateien `ts/order-app.js` und `ts/mrp-app.js` enthalten React mit und werden eingecheckt. So laufen die Seiten auch per Doppelklick.

## 2. Befehle im Terminal

Voraussetzung: Node.js (`node -v` zeigt die Version). Im Ordner `react/`:

```
npm install
npm run build
npm run typecheck
```

- `npm install` lädt React & Co. in `react/node_modules/` (einmalig, nicht im Repository).
- `npm run build` erzeugt die beiden Dateien in `ts/` neu. Nötig nur, wenn du etwas in `react/src` änderst.
- `npm run typecheck` prüft die Typen, ohne etwas zu erzeugen.

## 3. Wie die Seite die App findet

In der HTML-Seite steht ein Platzhalter:

```html
<div id="p2p-order-app"><p>The interactive demo needs JavaScript.</p></div>
```

`orderMain.tsx` sucht dieses Element und rendert die App hinein. Ohne JavaScript bleibt der Hinweis stehen. Auf allen anderen Seiten wird das Skript nicht geladen.

## 4. React-Grundlagen in `OrderApp`

- **State:** `useState` hält Werte, die sich ändern (Material, Menge, Bestellliste). Ändert sich ein State, zeichnet React die Komponente neu. Das ist dieselbe Idee wie `render()` im Launchpad aus Schritt 3, nur automatisch.
- **Abgeleitete Werte:** Das passende Angebot (`offer`) und der Nettowert werden bei jedem Zeichnen aus dem State berechnet, nicht extra gespeichert. So können sie nicht auseinanderlaufen.
- **Gesteuerte Eingaben:** Jedes Feld hat `value` und `onChange`. Der State ist die einzige Wahrheit.
- **Lieferanten je Material:** Zur Auswahl stehen nur Lieferanten, die einen Infosatz für das Material haben. Wechselt man das Material, passt sich die Liste an.
- **Prozessschritte:** `NEXT` ordnet jedem Status den nächsten Schritt zu: `ordered` führt zu „Post goods receipt“, `received` zu „Verify invoice“. Ist kein nächster Schritt da, steht „Done“.
- **Listen:** `orders.map(...)` baut die Tabellenzeilen, `key` hilft React, die Zeilen zu unterscheiden.
- **Unveränderlichkeit:** State wird nie verändert, sondern ersetzt: `setOrders([...orders, order])`.
- **Ansage für Screenreader:** Die Meldung unter dem Formular hat `role="status"`.

## 5. `MrpApp`: die Rechnung

```
Fehlmenge = Bedarf + Sicherheitsbestand - Lagerbestand - bereits bestellt
```

Ist das Ergebnis größer als 0, legt „Run planning“ eine Bestellanforderung mit dieser Menge an. Sonst erscheint die Meldung „No shortage“. `Math.max(0, ...)` verhindert negative Mengen.

## 6. Typen aus Schritt 4

Beide Apps importieren `ts/sample-data.ts` und `ts/types.ts`. Weil Bestellung und Anforderung dieselben Typen haben wie später im Backend, muss das Datenmodell nur einmal gepflegt werden.

## 7. Ausprobieren

1. Auf der Seite „Procurement process“ das Material wechseln: Die Lieferantenliste ändert sich.
2. Bestellung anlegen, dann „Post goods receipt“ und „Verify invoice“ klicken: Der Status wechselt von Ordered zu Goods received zu Invoice verified.
3. Auf „Automated procurement“ den Bedarf auf 10 setzen: „Run planning“ meldet keine Fehlmenge.
4. Die Daten sind nur im Speicher: Nach dem Neuladen der Seite beginnt alles wieder bei den Beispieldaten. Dauerhaft speichern wird erst das Backend.
