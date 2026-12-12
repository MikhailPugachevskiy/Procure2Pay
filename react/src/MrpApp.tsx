import { useState, type ChangeEvent } from "react";
import { materials, requisitions as sampleRequisitions } from "../../ts/sample-data";
import type { PurchaseRequisition } from "../../ts/types";

export function MrpApp() {
    const [materialId, setMaterialId] = useState(materials[0].id);
    const [stock, setStock] = useState(20);
    const [safetyStock, setSafetyStock] = useState(10);
    const [demand, setDemand] = useState(100);
    const [onOrder, setOnOrder] = useState(50);
    const [neededBy, setNeededBy] = useState("2026-12-31");
    const [proposals, setProposals] = useState<PurchaseRequisition[]>(sampleRequisitions);
    const [message, setMessage] = useState("");

    /* Requirement = what we must have, minus what we have or have ordered */
    const shortage = Math.max(0, demand + safetyStock - stock - onOrder);
    const materialName = (id: string) => materials.find((m) => m.id === id)?.description ?? id;

    function runPlanning() {
        if (shortage === 0) {
            setMessage("No shortage: stock and open orders cover the demand.");
            return;
        }
        const id = String(10000001 + proposals.length);
        setProposals([...proposals, { id, status: "open", items: [{ materialId, quantity: shortage, deliveryDate: neededBy }] }]);
        setMessage(`Planning run created purchase requisition ${id} for ${shortage} units.`);
    }

    const number = (setter: (value: number) => void) => (e: React.ChangeEvent<HTMLInputElement>) =>
        setter(Math.max(0, Number(e.target.value)));

    return (
        <div className="app">
            <div className="app-form">
                <label>
                    Material
                    <select value={materialId} onChange={(e) => setMaterialId(e.target.value)}>
                        {materials.map((m) => <option key={m.id} value={m.id}>{m.id}, {m.description}</option>)}
                    </select>
                </label>
                <label>Planned demand<input type="number" min={0} value={demand} onChange={number(setDemand)} /></label>
                <label>Stock on hand<input type="number" min={0} value={stock} onChange={number(setStock)} /></label>
                <label>Safety stock<input type="number" min={0} value={safetyStock} onChange={number(setSafetyStock)} /></label>
                <label>Already on order<input type="number" min={0} value={onOrder} onChange={number(setOnOrder)} /></label>
                <label>Needed by<input type="date" value={neededBy} onChange={(e) => setNeededBy(e.target.value)} /></label>
                <p className="app-preview">
                    {demand} demand + {safetyStock} safety stock - {stock} in stock - {onOrder} on order = <strong>{shortage} missing</strong>
                </p>
                <button type="button" onClick={runPlanning}>Run planning</button>
            </div>

            <p className="app-message" role="status">{message}</p>

            <table>
                <caption>Purchase requisitions (sample data and proposals from your runs)</caption>
                <thead>
                    <tr>
                        <th scope="col">Requisition</th>
                        <th scope="col">Material</th>
                        <th scope="col">Quantity</th>
                        <th scope="col">Needed by</th>
                        <th scope="col">Status</th>
                    </tr>
                </thead>
                <tbody>
                    {proposals.map((r) => (
                        <tr key={r.id}>
                            <th scope="row">{r.id}</th>
                            <td>{materialName(r.items[0].materialId)}</td>
                            <td>{r.items[0].quantity}</td>
                            <td>{r.items[0].deliveryDate}</td>
                            <td><span className={"badge badge-" + (r.status === "open" ? "ordered" : "invoiced")}>{r.status === "open" ? "Open" : "Ordered"}</span></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
