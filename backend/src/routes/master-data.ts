import { Router } from "express";
import type { Store } from "../store";

/* Read-only reference data: GET /api/suppliers, /api/materials, /api/info-records */
export function masterDataRouter(store: Store): Router {
    const router = Router();

    router.get("/suppliers", (_req, res) => {
        res.json(store.suppliers);
    });

    router.get("/materials", (_req, res) => {
        res.json(store.materials);
    });

    /* Optional filters: /api/info-records?materialId=PC-CPU-01&supplierId=1000001 */
    router.get("/info-records", (req, res) => {
        const { materialId, supplierId } = req.query;
        const records = store.infoRecords.filter(
            (record) =>
                (typeof materialId !== "string" || record.materialId === materialId) &&
                (typeof supplierId !== "string" || record.supplierId === supplierId)
        );
        res.json(records);
    });

    return router;
}
