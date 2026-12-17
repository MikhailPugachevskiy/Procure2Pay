/* In-memory data store. Step 1 of the backend: the data lives in the server's memory
   and is gone after a restart. MongoDB replaces this in the next step. */
import { infoRecords, materials, orders, requisitions, suppliers } from "../../ts/sample-data";
import type { BusinessPartner, InfoRecord, Material, PurchaseOrder, PurchaseRequisition } from "../../ts/types";

export interface Store {
    suppliers: BusinessPartner[];
    materials: Material[];
    infoRecords: InfoRecord[];
    orders: PurchaseOrder[];
    requisitions: PurchaseRequisition[];
}

/* A fresh copy of the sample data, so changes never touch the shared sample file */
export function createStore(): Store {
    return {
        suppliers: structuredClone(suppliers),
        materials: structuredClone(materials),
        infoRecords: structuredClone(infoRecords),
        orders: structuredClone(orders),
        requisitions: structuredClone(requisitions)
    };
}

/* Next document number: highest existing number plus one */
export function nextId(documents: { id: string }[], firstId: number): string {
    const highest = documents.reduce((max, doc) => Math.max(max, Number(doc.id)), firstId - 1);
    return String(highest + 1);
}
