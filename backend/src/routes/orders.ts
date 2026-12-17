import { Router } from "express";
import { nextId, type Store } from "../store";
import { isBody, isIsoDate, isPositiveInteger } from "../validate";
import type { OrderStatus, PurchaseOrder } from "../../../ts/types";

/* Process steps: which status follows which */
const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
    ordered: "received",
    received: "invoiced"
};

export function ordersRouter(store: Store): Router {
    const router = Router();

    /* GET /api/orders */
    router.get("/", (_req, res) => {
        res.json(store.orders);
    });

    /* GET /api/orders/4500000001 */
    router.get("/:id", (req, res) => {
        const order = store.orders.find((o) => o.id === req.params.id);
        if (!order) {
            res.status(404).json({ error: "Order not found" });
            return;
        }
        res.json(order);
    });

    /* POST /api/orders   body: { supplierId, materialId, quantity, deliveryDate } */
    router.post("/", (req, res) => {
        const body: unknown = req.body;
        if (!isBody(body)) {
            res.status(400).json({ error: "Request body must be a JSON object" });
            return;
        }
        const { supplierId, materialId, quantity, deliveryDate } = body;

        const problems: string[] = [];
        if (typeof supplierId !== "string") problems.push("supplierId must be a text");
        if (typeof materialId !== "string") problems.push("materialId must be a text");
        if (!isPositiveInteger(quantity)) problems.push("quantity must be a whole number above 0");
        if (!isIsoDate(deliveryDate)) problems.push("deliveryDate must look like 2026-12-31");
        if (problems.length > 0) {
            res.status(400).json({ error: "Invalid order", problems });
            return;
        }

        /* The checks above guarantee the types; TypeScript needs them repeated once */
        const supplier = store.suppliers.find((s) => s.id === supplierId);
        const material = store.materials.find((m) => m.id === materialId);
        const hasInfoRecord = store.infoRecords.some(
            (r) => r.supplierId === supplierId && r.materialId === materialId
        );
        if (!supplier || !material) {
            res.status(422).json({ error: "Unknown supplier or material" });
            return;
        }
        if (!hasInfoRecord) {
            res.status(422).json({ error: "This supplier has no info record for this material" });
            return;
        }

        const order: PurchaseOrder = {
            id: nextId(store.orders, 4500000001),
            supplierId: supplier.id,
            status: "ordered",
            items: [{ materialId: material.id, quantity: quantity as number, deliveryDate: deliveryDate as string }]
        };
        store.orders.push(order);
        res.status(201).location(`/api/orders/${order.id}`).json(order);
    });

    /* POST /api/orders/4500000001/advance  moves the order to the next process step */
    router.post("/:id/advance", (req, res) => {
        const order = store.orders.find((o) => o.id === req.params.id);
        if (!order) {
            res.status(404).json({ error: "Order not found" });
            return;
        }
        const next = NEXT_STATUS[order.status];
        if (!next) {
            res.status(409).json({ error: `Order is already "${order.status}" and has no next step` });
            return;
        }
        order.status = next;
        res.json(order);
    });

    return router;
}
