# Backend, Schritt 1: Express-API

Bisher läuft alles im Browser, und die Daten sind nach dem Neuladen weg. Das Backend ist ein Programm auf dem Server, das die Daten verwaltet und über eine **API** anbietet. Das Frontend fragt dort nach, statt eigene Daten zu halten.

In diesem Schritt liegen die Daten noch im Arbeitsspeicher des Servers (Neustart = zurück auf Beispieldaten). MongoDB folgt im nächsten Schritt.

## 1. Befehle

Im Terminal, im Ordner `backend/`:

| Befehl | Wirkung |
| --- | --- |
| `npm install` | Einmalig: lädt Express, TypeScript, tsx in `backend/node_modules/` |
| `npm start` | Startet den Server auf `http://localhost:3000` |
| `npm run dev` | Wie `start`, startet aber bei jeder Änderung neu (wie nodemon im Kurs) |
| `npm test` | Führt die API-Tests aus |
| `npm run typecheck` | Prüft die Typen |

`tsx` führt TypeScript-Dateien direkt aus. Einen Build-Schritt wie bei `ts/` gibt es im Backend nicht.

## 2. Ordner

| Datei | Aufgabe |
| --- | --- |
| `src/server.ts` | Startet den Server (Port 3000 oder die Umgebungsvariable `PORT`) |
| `src/app.ts` | Baut die Express-App zusammen: Middleware, Routen, Frontend-Dateien, Fehlerbehandlung |
| `src/store.ts` | Der Datenspeicher im Arbeitsspeicher, gefüllt mit den Beispieldaten |
| `src/validate.ts` | Kleine Prüffunktionen für eingehende Daten |
| `src/routes/master-data.ts` | Lieferanten, Materialien, Infosätze (nur lesen) |
| `src/routes/orders.ts` | Bestellungen |
| `src/routes/requisitions.ts` | Bestellanforderungen |
| `test/api.test.ts` | Tests, die den Server starten und die API aufrufen |

## 3. Die Routen (REST)

Wie in Section 35 des Kurses: Die Adresse nennt die Sache, die HTTP-Methode die Aktion.

| Methode und Adresse | Aktion | Erfolg |
| --- | --- | --- |
| `GET /api/orders` | alle Bestellungen | 200 |
| `GET /api/orders/:id` | eine Bestellung | 200, sonst 404 |
| `POST /api/orders` | Bestellung anlegen | 201 |
| `POST /api/orders/:id/advance` | nächster Prozessschritt (Wareneingang, dann Rechnungsprüfung) | 200, am Ende 409 |
| `GET /api/requisitions`, `POST /api/requisitions` | Bestellanforderungen | 200 / 201 |
| `GET /api/suppliers`, `/api/materials` | Stammdaten | 200 |
| `GET /api/info-records?materialId=...` | Infosätze, optional gefiltert | 200 |

Der Schritt „advance“ ist ein `POST` auf eine eigene Adresse, weil er keine Bestellung ersetzt, sondern eine Aktion auslöst.

## 4. Statuscodes: was sie sagen

| Code | Wann |
| --- | --- |
| 200 | Alles gut |
| 201 | Etwas Neues wurde angelegt (mit der Adresse im Header `Location`) |
| 400 | Die Anfrage ist falsch aufgebaut: kein JSON, Menge 0, Datum unmöglich |
| 404 | Bestellung oder Route gibt es nicht |
| 409 | Passt nicht zum aktuellen Zustand: Bestellung ist schon abgeschlossen |
| 422 | Anfrage ist technisch in Ordnung, aber fachlich nicht erlaubt: Lieferant hat keinen Infosatz für das Material |
| 500 | Fehler im Server |

## 5. Wie `app.ts` arbeitet

1. `express.json()` liest den JSON-Text einer Anfrage und legt ihn als Objekt in `req.body`. Ohne diese Zeile wäre `req.body` leer.
2. `app.use("/api/orders", ordersRouter(store))` hängt die Bestell-Routen unter diese Adresse. Im Router steht dann nur `/` und `/:id`.
3. Danach kommt ein Auffangnetz für unbekannte API-Adressen (404 als JSON).
4. Das Frontend wird mit `express.static` ausgeliefert, aber nur die Ordner `html`, `css` und `ts` sowie `index.html` und `favicon.svg`. Der Ordner `backend/` bleibt unerreichbar (der Test prüft das).
5. Am Ende steht die Fehlerbehandlung. Express erkennt sie an den **vier** Parametern `(error, req, res, next)`. Kaputtes JSON im Body landet hier und wird zu 400.

`createApp(store)` bekommt den Speicher als Parameter. Dadurch startet jeder Test mit frischen Daten.

## 6. Daten prüfen

Alles, was von außen kommt, kann falsch sein. Deshalb prüft der Server selbst, auch wenn das Frontend schon prüft. In `POST /api/orders`:

1. Hat der Body die richtige Form und die richtigen Typen? Wenn nicht: 400 mit einer Liste der Probleme.
2. Gibt es Lieferant und Material? Gibt es einen Infosatz für diese Kombination? Wenn nicht: 422.
3. Erst dann wird die Bestellung angelegt. Die Nummer vergibt der Server (`nextId`: höchste Nummer plus 1), nie der Client.

## 7. Geteilte Typen

```ts
import type { PurchaseOrder } from "../../../ts/types";
```

Das Backend nutzt dieselben Typen und dieselben Beispieldaten wie das Frontend (`ts/types.ts`, `ts/sample-data.ts`). `structuredClone` macht in `store.ts` eine Kopie der Beispieldaten, damit Änderungen die Originale nicht berühren.

## 8. Ausprobieren

GET-Adressen kannst du direkt im Browser öffnen:

- `http://localhost:3000/api/health`
- `http://localhost:3000/api/orders`
- `http://localhost:3000/api/info-records?materialId=PC-CPU-01`

Für `POST` brauchst du ein Werkzeug, zum Beispiel `curl` in Git Bash:

```
curl -X POST http://localhost:3000/api/orders -H "Content-Type: application/json" -d '{"supplierId":"1000001","materialId":"PC-CPU-01","quantity":50,"deliveryDate":"2026-12-31"}'
```

Dann `http://localhost:3000/api/orders` neu laden: Die neue Bestellung ist da. Nach einem Neustart des Servers ist sie wieder weg.

## 9. Typische Fehler

| Meldung oder Problem | Ursache |
| --- | --- |
| `Cannot find module 'express'` | `npm install` fehlt im Ordner `backend/` (nicht im Hauptordner) |
| `EADDRINUSE: address already in use :::3000` | Ein anderer Server läuft schon auf Port 3000, zum Beispiel in einem zweiten Terminal. Beenden mit `Strg+C`, oder mit `PORT=3001 npm start` einen anderen Port nehmen |
| `400` bei einem `POST`, obwohl das JSON stimmt | Der Header `Content-Type: application/json` fehlt, dann bleibt `req.body` leer |
| Änderungen im Code wirken nicht | Mit `npm start` startet der Server nicht neu. Nimm `npm run dev` |
| Die Daten sind weg | Gewollt in diesem Schritt: Sie liegen nur im Arbeitsspeicher |

## 10. Unterschied zum Kurs: Express 5

Hier läuft Express 5. Für dieses Projekt wichtig: Fehler in `async`-Routen landen automatisch in der Fehlerbehandlung, und Platzhalter wie `*` in Adressen funktionieren anders als in Express 4. Das Projekt nutzt beides noch nicht.
