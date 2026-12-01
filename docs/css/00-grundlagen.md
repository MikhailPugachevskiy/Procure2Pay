# Schritt 2: CSS

Zwei Dateien: `css/base.css` (für alle Seiten) und `css/launchpad.css` (nur Kacheln, nur im Launchpad eingebunden).

## 1. Variablen in `:root`

```css
:root {
    --teal: #0f5c63;
    --amber: #e0a030;
    --paper: #f6f3ec;
}
```

Farben, Radius und Schriften stehen einmal oben. Im Rest der Datei steht nur `var(--teal)` usw. Wer das Design ändern will, ändert nur diese Zeilen.

**Dunkelmodus:** `@media (prefers-color-scheme: dark)` überschreibt dieselben Variablen mit dunklen Werten, wenn das Betriebssystem den Dunkelmodus nutzt. Der restliche Code muss dafür nicht angefasst werden.

## 2. Grundeinstellungen

- `*, *::before, *::after { box-sizing: border-box; }`: Innenabstand und Rahmen zählen zur Breite eines Elements. Das macht Berechnungen einfacher.
- `body`: Hintergrund, Textfarbe und `font: 1rem/1.6 ...` (Schriftgröße, Zeilenhöhe, Schriftart in einer Zeile).
- Die Schriften sind Systemschriften (`--font-body`, `--font-head`). Es wird nichts aus dem Netz geladen.

## 3. Die Kopfzeile mit CSS Grid

```css
header {
    display: grid;
    grid-template-columns: auto 1fr auto;
}
```

Drei Spalten: Logo (so breit wie nötig), Suchfeld (nimmt den Rest), Hilfe-Button. Das Menü bekommt mit `grid-column: 1 / -1` die volle Breite in einer zweiten Zeile.

- **Logo:** Ein kleines Grid aus zwei Spalten. Das Bild geht mit `grid-row: span 2` über zwei Zeilen, daneben stehen Name und „SAP S/4HANA“ übereinander.
- **Label des Suchfelds:** Mit `position: absolute; left: -9999px` verschoben. Es ist nicht sichtbar, bleibt aber für Screenreader lesbar. `display: none` würde es auch dort entfernen.
- **Menü:** `display: flex` und `overflow-x: auto`. Auf schmalen Bildschirmen lässt es sich seitlich wischen, statt umzubrechen.
- **Aktive Seite:** Der Selektor `a[aria-current="page"]` zeichnet den Bernstein-Strich. Hier zahlt sich das Attribut aus dem HTML aus.

## 4. Fokus sichtbar

`:focus-visible` zeigt einen Bernstein-Rahmen, wenn man mit der Tastatur navigiert. Mit der Maus erscheint er nicht. Das ist wichtig für Barrierefreiheit.

## 5. Inhalt

- `main` hat `max-width: 62rem` und `margin: 0 auto`: begrenzte Breite, zentriert.
- `clamp(1.8rem, 4vw, 2.5rem)` bei `h1`: Die Größe wächst mit dem Fenster, bleibt aber zwischen Minimum und Maximum.
- `dl` ist ein Grid mit zwei Spalten (Begriff links, Erklärung rechts).
- Tabellen: `border-collapse: collapse`, Kopfzeile in Petrol.

## 6. Nummerierte Prozessschritte

```css
ol { counter-reset: step; }
ol li { counter-increment: step; }
ol li::before { content: counter(step); }
```

Ein CSS-Zähler nummeriert die Schritte. Die Zahl steht in einem Kreis (`::before` mit `border-radius: 50%`). So bleibt das HTML eine normale Liste.

## 7. Die Kacheln (`launchpad.css`)

```css
grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
```

So viele Spalten, wie mit mindestens 15rem Breite hineinpassen, ohne Media Queries. Bei Hover und Fokus hebt sich die Kachel an (`transform: translateY(-3px)`) und der obere Rand wechselt auf Bernstein. Mit `prefers-reduced-motion: reduce` werden Animationen für Menschen abgeschaltet, die das im System eingestellt haben.

## 8. Handy-Ansicht

Der `@media (max-width: 40rem)`-Block am Ende von `base.css`: Das Suchfeld rutscht in eine eigene Zeile, das Menü darunter, und die Liste im `dl` wird einspaltig.
