import path from "node:path";
import { fileURLToPath } from "node:url";
import express, { type NextFunction, type Request, type Response } from "express";
import { masterDataRouter } from "./routes/master-data";
import { ordersRouter } from "./routes/orders";
import { requisitionsRouter } from "./routes/requisitions";
import { createStore, type Store } from "./store";

/* Project folder (one level above backend/) */
const projectRoot = fileURLToPath(new URL("../../", import.meta.url));

export function createApp(store: Store = createStore()) {
    const app = express();

    /* Reads JSON from request bodies into req.body */
    app.use(express.json());

    /* API */
    app.get("/api/health", (_req, res) => {
        res.json({ status: "ok" });
    });
    app.use("/api", masterDataRouter(store));
    app.use("/api/orders", ordersRouter(store));
    app.use("/api/requisitions", requisitionsRouter(store));
    app.use("/api", (_req, res) => {
        res.status(404).json({ error: "Unknown API route" });
    });

    /* Frontend: only the public folders, never backend/ or node_modules/ */
    app.get("/", (_req, res) => {
        res.sendFile(path.join(projectRoot, "index.html"));
    });
    app.get("/favicon.svg", (_req, res) => {
        res.sendFile(path.join(projectRoot, "favicon.svg"));
    });
    for (const folder of ["html", "css", "ts"]) {
        app.use("/" + folder, express.static(path.join(projectRoot, folder)));
    }

    /* Error handler: Express recognizes it by its four parameters */
    app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
        const status =
            typeof error === "object" && error !== null && "status" in error && typeof error.status === "number"
                ? error.status
                : 500;
        res.status(status).json({ error: status === 500 ? "Internal server error" : "Bad request" });
    });

    return app;
}
