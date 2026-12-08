// Sample data for the PC manufacturer scenario. All values are made up.
import type { BusinessPartner, InfoRecord, Material, PurchaseOrder, PurchaseRequisition } from './types';

export const suppliers: BusinessPartner[] = [
    { id: '1000001', name: 'Nordtech Components GmbH', category: 'organization', city: 'Hamburg', country: 'DE' },
    { id: '1000002', name: 'Rheinland Electronics AG', category: 'organization', city: 'Cologne', country: 'DE' },
];

export const materials: Material[] = [
    { id: 'PC-CPU-01', description: 'Processor, 8 cores', unit: 'PC' },
    { id: 'PC-RAM-16', description: 'Memory module, 16 GB', unit: 'PC' },
];

export const infoRecords: InfoRecord[] = [
    { supplierId: '1000001', materialId: 'PC-CPU-01', price: 120, currency: 'EUR', deliveryDays: 14 },
    { supplierId: '1000002', materialId: 'PC-CPU-01', price: 126, currency: 'EUR', deliveryDays: 7 },
    { supplierId: '1000001', materialId: 'PC-RAM-16', price: 45, currency: 'EUR', deliveryDays: 10 },
];

export const requisitions: PurchaseRequisition[] = [
    { id: '10000001', status: 'ordered', items: [{ materialId: 'PC-CPU-01', quantity: 50, deliveryDate: '2026-12-20' }] },
];

export const orders: PurchaseOrder[] = [
    {
        id: '4500000001',
        supplierId: '1000001',
        requisitionId: '10000001',
        status: 'ordered',
        items: [{ materialId: 'PC-CPU-01', quantity: 50, deliveryDate: '2026-12-20' }],
    },
];

// Net value of an order: quantity times the price from the info record.
export function orderNetValue(order: PurchaseOrder): number {
    return order.items.reduce((sum, item) => {
        const record = infoRecords.find(
            (r) => r.supplierId === order.supplierId && r.materialId === item.materialId,
        );
        return sum + item.quantity * (record ? record.price : 0);
    }, 0);
}
