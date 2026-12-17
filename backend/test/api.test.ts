import assert from "node:assert/strict";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import test from "node:test";
import { createApp } from "../src/app";

/* Starts a fresh server on a free port, runs the test, stops the server */
async function withServer(run: (base: string) => Promise<void>): Promise<void> {
    const server = createApp().listen(0);
    await once(server, "listening");
    const { port } = server.address() as AddressInfo;
    try {
        await run(`http://localhost:${port}`);
    } finally {
        server.closeAllConnections();
        server.close();
    }
}

/* res.json() returns "unknown"; this tells TypeScript what shape we expect */
const json = async <T>(res: Response): Promise<T> => (await res.json()) as T;

interface Doc {
    id: string;
    status: string;
}

const post = (url: string, body: unknown) =>
    fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

const validOrder = { supplierId: "1000001", materialId: "PC-CPU-01", quantity: 10, deliveryDate: "2026-12-31" };

test("health check answers ok", () =>
    withServer(async (base) => {
        const res = await fetch(base + "/api/health");
        assert.equal(res.status, 200);
        assert.deepEqual(await json<unknown>(res), { status: "ok" });
    }));

test("lists suppliers, materials and filtered info records", () =>
    withServer(async (base) => {
        assert.equal((await json<Doc[]>(await fetch(base + "/api/suppliers"))).length, 2);
        assert.equal((await json<Doc[]>(await fetch(base + "/api/materials"))).length, 2);
        const records = await json<unknown[]>(await fetch(base + "/api/info-records?materialId=PC-RAM-16"));
        assert.equal(records.length, 1);
    }));

test("creates an order and numbers it after the sample order", () =>
    withServer(async (base) => {
        const res = await post(base + "/api/orders", validOrder);
        assert.equal(res.status, 201);
        const order = await json<Doc>(res);
        assert.equal(order.id, "4500000002");
        assert.equal(order.status, "ordered");
        assert.equal(res.headers.get("location"), "/api/orders/4500000002");
        assert.equal((await json<Doc[]>(await fetch(base + "/api/orders"))).length, 2);
    }));

test("rejects invalid orders", () =>
    withServer(async (base) => {
        const bad = await post(base + "/api/orders", { ...validOrder, quantity: 0, deliveryDate: "2026-13-45" });
        assert.equal(bad.status, 400);
        assert.equal((await json<{ problems: string[] }>(bad)).problems.length, 2);

        /* Rheinland Electronics has no info record for the memory module */
        const noRecord = await post(base + "/api/orders", { ...validOrder, supplierId: "1000002", materialId: "PC-RAM-16" });
        assert.equal(noRecord.status, 422);

        const notJson = await fetch(base + "/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "{broken"
        });
        assert.equal(notJson.status, 400);
    }));

test("moves an order through the process and stops at the end", () =>
    withServer(async (base) => {
        const id = "4500000001";
        const first = await json<Doc>(await post(`${base}/api/orders/${id}/advance`, {}));
        assert.equal(first.status, "received");
        const second = await json<Doc>(await post(`${base}/api/orders/${id}/advance`, {}));
        assert.equal(second.status, "invoiced");
        assert.equal((await post(`${base}/api/orders/${id}/advance`, {})).status, 409);
    }));

test("answers 404 for unknown orders and routes", () =>
    withServer(async (base) => {
        assert.equal((await fetch(base + "/api/orders/999")).status, 404);
        assert.equal((await post(base + "/api/orders/999/advance", {})).status, 404);
        assert.equal((await fetch(base + "/api/unknown")).status, 404);
    }));

test("creates a requisition", () =>
    withServer(async (base) => {
        const res = await post(base + "/api/requisitions", { materialId: "PC-CPU-01", quantity: 40, deliveryDate: "2026-12-31" });
        assert.equal(res.status, 201);
        assert.equal((await json<Doc>(res)).id, "10000002");
        assert.equal((await post(base + "/api/requisitions", { materialId: "nope", quantity: 1, deliveryDate: "2026-12-31" })).status, 422);
    }));

test("serves the frontend but not the backend folder", () =>
    withServer(async (base) => {
        assert.equal((await fetch(base + "/")).status, 200);
        assert.equal((await fetch(base + "/html/launchpad.html")).status, 200);
        assert.equal((await fetch(base + "/css/base.css")).status, 200);
        assert.equal((await fetch(base + "/backend/package.json")).status, 404);
    }));
