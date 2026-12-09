# Schritt 4: TypeScript

TypeScript ist JavaScript mit Typen. Der Browser versteht nur JavaScript, deshalb übersetzt der Compiler `tsc` die `.ts`-Dateien in `.js`-Dateien.

## 1. Was sich im Projekt ändert

- Der Ordner `js/` entfällt. Der Code liegt jetzt in `ts/`: `help.ts`, `launchpad.ts`, `search-redirect.ts`. Die Logik ist gleich geblieben, nur typisiert.
- Neben jeder `.ts`-Datei liegt die übersetzte `.js`-Datei. Beide werden eingecheckt, damit die Seiten ohne Build laufen (wie bei GoOne).
- Die HTML-Seiten laden jetzt `../ts/help.js` usw.
- Neu: `ts/types.ts` und `ts/sample-data.ts` (Datenmodell, siehe unten).

## 2. `tsconfig.json`

| Einstellung | Bedeutung |
| --- | --- |
| `target: ES2020` | Welche JavaScript-Version erzeugt wird. |
| `lib: ES2020, DOM` | Welche Typen bekannt sind: Sprache plus Browser (`document`, `HTMLElement` ...). |
| `strict: true` | Strenge Prüfung. Zum Beispiel muss man prüfen, ob ein Element wirklich gefunden wurde. |
| `rootDir` / `outDir: ts` | Quellen und Ergebnis liegen im selben Ordner. |
| `include: ts/*.ts` | Welche Dateien übersetzt werden. |

Übersetzen: im Projektordner `npx tsc` ausführen. Das braucht einmalig Node.js. Oder `tsc -p .`, wenn TypeScript global installiert ist.

## 3. Typen in den Skripten

```ts
const input = document.querySelector<HTMLInputElement>('#search');
```

`querySelector` kann `null` liefern. Mit `<HTMLInputElement>` sagt man, welches Element erwartet wird. Dank `strict` zwingt TypeScript dazu, den `null`-Fall zu behandeln:

```ts
if (!input) return;
```

In `launchpad.ts` gibt es dafür die Hilfsfunktion `need<T>()`. Sie sucht ein Element und wirft einen klaren Fehler, wenn es fehlt. `<T extends Element>` heißt: Der Aufrufer legt fest, welcher Elementtyp zurückkommt.

Weitere Beispiele:
- `(event: KeyboardEvent): void` beschreibt, was die Funktion bekommt und dass sie nichts zurückgibt.
- `const hiddenTiles: Set<string>`: eine Menge von Texten.
- `JSON.parse` liefert unbekannte Daten. Deshalb steht dort `unknown` und eine Prüfung mit `Array.isArray` und `typeof`, bevor die Daten verwendet werden.
- `??` liefert den rechten Wert, wenn links `null` oder `undefined` steht.

## 4. Das Datenmodell: `types.ts`

Hier stehen die Begriffe des Beschaffungsprozesses als `interface`:

| Typ | Bedeutung |
| --- | --- |
| `BusinessPartner` | Lieferant, mit Kategorie `person`, `group` oder `organization` |
| `Material` | Produkt oder Bauteil |
| `InfoRecord` | Preis und Lieferzeit je Lieferant und Material |
| `PurchaseRequisition`, `PurchaseOrder` | Bestellanforderung und Bestellung mit Positionen |

Ein Typ wie `OrderStatus = 'ordered' | 'received' | ...` erlaubt nur genau diese Werte. Ein Tippfehler wird schon beim Übersetzen gefunden.

Die Typen werden später von React und vom Backend geteilt, damit beide dieselbe Sprache sprechen.

## 5. Beispieldaten: `sample-data.ts`

Erfundene Lieferanten, Materialien, Infosätze, eine Anforderung und eine Bestellung. Die Funktion `orderNetValue(order)` rechnet Menge mal Preis aus dem passenden Infosatz: 50 Prozessoren zu 120 EUR ergeben 6000 EUR. `import type` holt nur Typen und erzeugt keinen Code.

Diese beiden Dateien sind ES-Module (`export`). Die HTML-Seiten laden sie noch nicht, sie werden erst in Schritt 5 von React eingebunden.

## 6. Prüfen

1. `npx tsc` ausführen: Es soll ohne Fehlermeldung enden.
2. Absichtlich einen Fehler einbauen, zum Beispiel in `types.ts` den Status `'shipped'` für eine Bestellung verwenden, und die Meldung ansehen.
3. Die Seiten im Browser öffnen: Suche, Hilfe und Anpassen funktionieren wie vorher.
