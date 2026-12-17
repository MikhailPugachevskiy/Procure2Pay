# Procure2Pay

**SAP S/4HANA procurement, rebuilt as a fullstack learning project.**

Procure2Pay is an unofficial learning project, not affiliated with SAP SE. It recreates the idea of a launchpad with apps for procurement (requisition, order, goods receipt, invoice verification, master data). All data is sample data.

## Status

- Frontend: **HTML**, **CSS**, **JavaScript**, **TypeScript** and **React** are done.
- Backend: step 1 is done, an **Express** API with the sample data in memory. Next: MongoDB, then connecting the frontend to the API.

## Pages

| Page | Topic |
| --- | --- |
| `launchpad.html` | Start page with app tiles |
| `enterprise-structure.html` | Organizational units |
| `master-data.html` | Business partner, material, info record |
| `procurement-process.html` | Requisition to invoice verification |
| `stock-vs-consumable.html`, `advanced.html` | Placeholders |
| `self-service.html`, `mrp.html`, `reporting.html` | Short placeholders, content follows |

## Run it

**Frontend only:** open `index.html` in a browser. No server and no installation needed. Tip: press `/` to search, `F1` for help.

**With the backend:** see the Backend section below. The server also serves the pages at `http://localhost:3000`.

## TypeScript

Source files are in `ts/*.ts`. The compiled `ts/*.js` files are committed, so the pages run without a build. To compile after changes: `npx tsc` in the project folder.

## React

The interactive apps (purchase order demo, planning run) are in `react/src`. The bundles in `ts/order-app.js` and `ts/mrp-app.js` are committed. To rebuild after changes: `cd react`, `npm install` (once), `npm run build`.

## Backend

An Express API written in TypeScript, in `backend/`. For now the data lives in the server's memory and is reset on every restart.

```
cd backend
npm install
npm start
```

Then open `http://localhost:3000`. Useful routes:

| Route | Meaning |
| --- | --- |
| `GET /api/health` | Server check |
| `GET /api/suppliers`, `/api/materials`, `/api/info-records` | Master data |
| `GET /api/orders`, `GET /api/orders/:id` | Read purchase orders |
| `POST /api/orders` | Create a purchase order |
| `POST /api/orders/:id/advance` | Goods receipt, then invoice verification |
| `GET /api/requisitions`, `POST /api/requisitions` | Purchase requisitions |

`npm run dev` restarts the server on every change, `npm test` runs the API tests, `npm run typecheck` checks the types.