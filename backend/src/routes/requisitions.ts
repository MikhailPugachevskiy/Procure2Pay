import { Router } from "express";
import { nextId, type Store } from "../store";
import { isBody, isIsoDate, isPositiveInteger } from "../validate";
import type { PurchaseRequisition } from "../../../ts/types";

export function requisitionsRouter(store: Store): Router {
    const router = Router();

    /* GET /api/requisitions */
    router.get("/", (_req, res) => {
        res.json(store.requisitions);
    });

    /* POST /api/requisitions   body: { materialId, quantity, deliveryDate } */
    router.post("/", (req, res) => {
        const body: unknown = req.body;
        if (!isBody(body)) {
            res.status(400).json({ error: "Request body must be a JSON object" });
            return;
        }
        const { materialId, quantity, deliveryDate } = body;

        const problems: string[] = [];
        if (typeof materialId !== "string") problems.push("materialId must be a text");
        if (!isPositiveInteger(quantity)) problems.push("quantity must be a whole number above 0");
        if (!isIsoDate(deliveryDate)) problems.push("deliveryDate must look like 2026-12-31");
        if (problems.length > 0) {
            res.status(400).json({ error: "Invalid requisition", problems });
            return;
        }

        const material = store.materials.find((m) => m.id === materialId);
        if (!material) {
            res.status(422).json({ error: "Unknown material" });
            return;
        }

        const requisition: PurchaseRequisition = {
            id: nextId(store.requisitions, 10000001),
            status: "open",
            items: [{ materialId: material.id, quantity: quantity as number, deliveryDate: deliveryDate as string }]
        };
        store.requisitions.push(requisition);
        res.status(201).location(`/api/requisitions/${requisition.id}`).json(requisition);
    });

    return router;
}
