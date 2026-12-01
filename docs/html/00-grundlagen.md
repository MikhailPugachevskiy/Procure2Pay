# Schritt 1: HTML

Alle Seiten liegen in `html/`. Sie haben dasselbe Gerüst, nur der Inhalt in `<main>` unterscheidet sich.

## 1. Das Gerüst einer Seite

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Launchpad | Procure2Pay</title>
    <link rel="icon" href="../favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="../css/base.css">
</head>
```

| Zeile | Bedeutung |
| --- | --- |
| `<!DOCTYPE html>` | Sagt dem Browser: moderner HTML-Standard. |
| `<html lang="en">` | Sprache der Seite (Englisch, weil die Oberfläche englisch ist). Wichtig für Screenreader. |
| `meta charset="utf-8"` | Zeichensatz, damit Sonderzeichen richtig angezeigt werden. |
| `meta viewport` | Auf dem Handy wird die Seite in Gerätebreite dargestellt, nicht verkleinert. |
| `<title>` | Text im Browser-Tab. Aufbau: Seitenname, dann Projektname. |
| `link rel="icon"` | Das P2P-Logo als Tab-Symbol. `../` bedeutet: einen Ordner nach oben, denn die Seite liegt in `html/`. |
| `link rel="stylesheet"` | Bindet das CSS ein (kam in Schritt 2 dazu). |

## 2. Der Aufbau im `<body>`

- `<header>`: Logo, Suchfeld, Hilfe-Button und Menü. Auf jeder Seite gleich.
- `<main>`: der eigentliche Inhalt der Seite.
- `<footer>`: Hinweis „unofficial learning project, not affiliated with SAP SE“.

## 3. Semantische Elemente: was wofür?

| Element | Einsatz im Projekt |
| --- | --- |
| `<nav aria-label="Main">` | Hauptmenü. Das Label unterscheidet es für Screenreader von anderen Menüs. |
| `<section aria-labelledby="...">` | Ein Abschnitt, dessen Überschrift per `id` verknüpft ist. |
| `<article>` | Eine Kachel im Launchpad: ein in sich abgeschlossener Block. |
| `<dl>`, `<dt>`, `<dd>` | Begriff und Erklärung (Seite „Enterprise structure“). |
| `<table>`, `<caption>`, `<th scope>` | Tabellen mit Beschriftung und eindeutigen Kopfzellen. |
| `<ol>` | Nummerierte Schritte im Beschaffungsprozess. Die Reihenfolge ist wichtig. |

## 4. Kleine Details mit Wirkung

- **Aktuelle Seite im Menü:** `aria-current="page"` markiert den aktiven Link. Das CSS nutzt es später für die Hervorhebung.
- **Suchfeld:** Das `<label for="search">` ist nötig, auch wenn man es später per CSS unsichtbar macht. Ohne Label kann ein Screenreader das Feld nicht benennen.
- **Hilfe-Button:** `aria-label="Help"`, weil er nur ein „?“ zeigt.
- **Kacheln als Links:** Der Link `<a>` umschließt das ganze `<article>`, damit die ganze Kachel klickbar ist.
- **Sprungmarken:** Links wie `procurement-process.html#order` springen direkt zur Überschrift mit `id="order"`.

## 5. `index.html`

Liegt im Hauptordner und leitet mit `<meta http-equiv="refresh" content="0; url=html/launchpad.html">` sofort zum Launchpad weiter. So reicht ein Doppelklick auf eine Datei, um das Projekt zu starten.
