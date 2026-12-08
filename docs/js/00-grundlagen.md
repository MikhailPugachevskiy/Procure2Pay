# Schritt 3: JavaScript

> Hinweis: Seit Schritt 4 liegt derselbe Code als TypeScript in `ts/` (siehe [docs/ts](../ts/00-grundlagen.md)). Der Ordner `js/` entfällt. Diese Seite erklärt die Logik, die unverändert geblieben ist.

Drei Dateien in `js/`. Sie ergänzen das HTML, ohne es umzubauen: Die Elemente (Suchfeld, Hilfe-Button, Kacheln) gab es schon, JavaScript macht sie lebendig.

| Datei | Eingebunden in | Aufgabe |
| --- | --- | --- |
| `help.js` | alle Seiten | Hilfe-Dialog, Tasten `F1` und `/` |
| `launchpad.js` | nur `launchpad.html` | Live-Suche, Kacheln ein- und ausblenden |
| `search-redirect.js` | alle anderen Seiten | Suche leitet zum Launchpad weiter |

## 1. Einbindung

```html
<script src="../js/help.js" defer></script>
```

`defer` lädt das Skript parallel und führt es erst aus, wenn das HTML fertig gelesen ist. So findet `document.querySelector(...)` alle Elemente.

## 2. Aufbau jeder Datei: die IIFE

```js
(function () {
    ...
})();
```

Eine sofort ausgeführte Funktion. Alle Variablen bleiben darin und kollidieren nicht mit anderen Skripten.

## 3. `help.js`

- **Dialog:** Mit `document.createElement('dialog')` wird ein natives `<dialog>`-Element gebaut und an `body` gehängt. `showModal()` öffnet es, dunkelt den Hintergrund ab und fängt die Tastatur im Dialog. `Esc` schließt es ohne eigenen Code.
- **Schließen-Knopf:** Ein `<form method="dialog">` schließt den Dialog beim Klick von allein.
- **`F1`:** `event.preventDefault()` verhindert, dass der Browser seine eigene Hilfe öffnet.
- **`/`:** Springt ins Suchfeld, aber nur, wenn der Fokus nicht schon in einem Eingabefeld liegt. Sonst könnte man keinen Schrägstrich mehr tippen.

## 4. `launchpad.js`

**Live-Suche:** Bei jeder Eingabe (`input`-Ereignis) läuft `render()`. Es vergleicht den Suchbegriff (klein geschrieben) mit dem Text jeder Kachel und setzt `li.hidden`. Eine Gruppe ohne sichtbare Kachel wird ebenfalls ausgeblendet. Unter dem Text steht, wie viele Treffer es gibt (`role="status"` sorgt dafür, dass Screenreader es vorlesen).

**Suche von anderen Seiten:** `launchpad.html?q=begriff`. Beim Laden liest `URLSearchParams` den Begriff aus der Adresse.

**Kacheln ausblenden:**
1. „Customize“ schaltet `editing` um. Dann zeigt jede Kachel einen Knopf „Hide tile“ bzw. „Show tile“.
2. Ausgeblendete Kacheln stehen als `Set` (eindeutig: der Link der Kachel) im Speicher.
3. `localStorage` merkt sich die Auswahl im Browser, auch nach dem Schließen. Gespeichert wird als Text: `JSON.stringify` beim Speichern, `JSON.parse` beim Laden.
4. Alles um `localStorage` steht in `try/catch`, weil der Zugriff z. B. im privaten Modus fehlschlagen kann. Die Seite funktioniert dann trotzdem.

**Wichtig zum Verständnis:** Es gibt nur eine Funktion, `render()`, die den ganzen Zustand auf die Seite zeichnet. Jede Aktion (tippen, klicken, zurücksetzen) ändert zuerst die Daten und ruft dann `render()` auf. Dieses Muster kommt in React wieder.

## 5. Das `hidden`-Attribut

JavaScript setzt `hidden`, statt Stile zu ändern. Damit das nie von anderem CSS überstimmt wird, steht in `base.css` die Regel `[hidden] { display: none !important; }`.

## 6. Ausprobieren

1. Launchpad öffnen, „order“ ins Suchfeld tippen: Es bleiben die passenden Kacheln übrig.
2. `/` drücken: Der Cursor springt ins Suchfeld.
3. `F1` drücken: Der Hilfe-Dialog öffnet sich.
4. „Customize“, dann „Hide tile“ bei einer Kachel, „Done“, Seite neu laden: Die Kachel bleibt weg. „Show all tiles“ holt sie zurück.
5. Auf einer anderen Seite etwas suchen und Enter drücken: Du landest im Launchpad mit dem Filter.
