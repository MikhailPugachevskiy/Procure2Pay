# Procure2Pay

**SAP S/4HANA procurement, rebuilt as a fullstack learning project.**

Procure2Pay is an unofficial learning project, not affiliated with SAP SE. It recreates the idea of a launchpad with apps for procurement (requisition, order, goods receipt, invoice verification, master data). All data is sample data.

## Status

Frontend step 2 of 5: **HTML**, **CSS**, **JavaScript** and **TypeScript** done. Next: React. The backend follows afterwards.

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

Open `index.html` in a browser. Tip: press `/` to search, `F1` for help. No server and no installation needed.

## TypeScript

Source files are in `ts/*.ts`. The compiled `ts/*.js` files are committed, so the pages run without a build. To compile after changes: `npx tsc` in the project folder.

## React

The interactive apps (purchase order demo, planning run) are in `react/src`. The bundles in `ts/order-app.js` and `ts/mrp-app.js` are committed. To rebuild after changes: `cd react`, `npm install` (once), `npm run build`.
