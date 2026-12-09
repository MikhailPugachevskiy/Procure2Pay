/* Bundles both React apps into plain scripts, so the pages also work when opened from disk */
import { build } from "esbuild";

const shared = {
    bundle: true,
    minify: true,
    format: "iife",
    target: "es2020",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
    legalComments: "none"
};

/* "Create purchase order" on procurement-process.html */
await build({ ...shared, entryPoints: ["src/orderMain.tsx"], outfile: "../ts/order-app.js" });

/* Planning run on mrp.html */
await build({ ...shared, entryPoints: ["src/mrpMain.tsx"], outfile: "../ts/mrp-app.js" });

console.log("Built ../ts/order-app.js and ../ts/mrp-app.js");
