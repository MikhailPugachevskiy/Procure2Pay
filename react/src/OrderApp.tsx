import { useState, type FormEvent } from "react";
import { infoRecords, materials, orderNetValue, orders as sampleOrders, suppliers } from "../../ts/sample-data";
import type { OrderStatus, PurchaseOrder } from "../../ts/types";

const STATUS_LABEL: Record<OrderStatus, string> = {
    ordered: "Ordered",
    "partly-received": "Partly received",
    received: "Goods received",
    invoiced: "Invoice verified"
};

/* The next process step for an order, if there is one */
const NEXT: Partial<Record<OrderStatus, { status: OrderStatus; label: string }>> = {
    ordered: { status: "received", label: "Post goods receipt" },
    received: { status: "invoiced", label: "Verify invoice" }
};

const money = (value: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR" }).format(value);

export function OrderApp() {
    const [materialId, setMaterialId] = useState(materials[0].id);
    const [supplierId, setSupplierId] = useState("");
    const [quantity, setQuantity] = useState(50);
    const [deliveryDate, setDeliveryDate] = useState("2026-12-31");
    const [orders, setOrders] = useState<PurchaseOrder[]>(sampleOrders);
    const [message, setMessage] = useState("");

    /* Only suppliers with an info record for the material can be chosen */
    const offers = infoRecords.filter((record) => record.materialId === materialId);
    const offer = offers.find((record) => record.supplierId === supplierId) ?? offers[0];
    const supplierName = (id: string) => suppliers.find((s) => s.id === id)?.name ?? id;
    const materialName = (id: string) => materials.find((m) => m.id === id)?.description ?? id;

    function createOrder(event: FormEvent) {
        event.preventDefault();
        if (!offer || quantity < 1) return;
        const id = String(4500000001 + orders.length);
        const order: PurchaseOrder = {
            id,
            supplierId: offer.supplierId,
            status: "ordered",
            items: [{ materialId, quantity, deliveryDate }]
        };
        setOrders([...orders, order]);
        setMessage(`Purchase order ${id} created.`);
    }

    function advance(order: PurchaseOrder) {
        const next = NEXT[order.status];
        if (!next) return;
        setOrders(orders.map((o) => (o.id === order.id ? { ...o, status: next.status } : o)));
        setMessage(`Order ${order.id}: ${STATUS_LABEL[next.status]}.`);
    }

    return (
        <div className="app">
            <form className="app-form" onSubmit={createOrder}>
                <label>
                    Material
                    <select value={materialId} onChange={(e) => setMaterialId(e.target.value)}>
                        {materials.map((m) => (
                            <option key={m.id} value={m.id}>{m.id}, {m.description}</option>
                        ))}
                    </select>
                </label>
                <label>
                    Supplier
                    <select value={offer?.supplierId ?? ""} onChange={(e) => setSupplierId(e.target.value)}>
                        {offers.map((r) => (
                            <option key={r.supplierId} value={r.supplierId}>{supplierName(r.supplierId)}</option>
                        ))}
                    </select>
                </label>
                <label>
                    Quantity
                    <input type="number" min={1} value={quantity}
                        onChange={(e) => setQuantity(Number(e.target.value))} />
                </label>
                <label>
                    Delivery date
                    <input type="date" value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} />
                </label>
                <p className="app-preview">
                    {offer
                        ? `Info record: ${money(offer.price)} per ${materials.find((m) => m.id === materialId)?.unit}, delivery in ${offer.deliveryDays} days. Net value: ${money(offer.price * quantity)}.`
                        : "No info record for this material."}
                </p>
                <button type="submit" disabled={!offer || quantity < 1}>Create purchase order</button>
            </form>

            <p className="app-message" role="status">{message}</p>

            <table>
                <caption>Purchase orders (sample data)</caption>
                <thead>
                    <tr>
                        <th scope="col">Order</th>
                        <th scope="col">Supplier</th>
                        <th scope="col">Material</th>
                        <th scope="col">Net value</th>
                        <th scope="col">Status</th>
                        <th scope="col">Next step</th>
                    </tr>
                </thead>
                <tbody>
                    {orders.map((order) => {
                        const next = NEXT[order.status];
                        const item = order.items[0];
                        return (
                            <tr key={order.id}>
                                <th scope="row">{order.id}</th>
                                <td>{supplierName(order.supplierId)}</td>
                                <td>{item.quantity} x {materialName(item.materialId)}</td>
                                <td>{money(orderNetValue(order))}</td>
                                <td><span className={"badge badge-" + order.status}>{STATUS_LABEL[order.status]}</span></td>
                                <td>
                                    {next ? <button type="button" onClick={() => advance(order)}>{next.label}</button> : "Done"}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
