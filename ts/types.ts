// Shared data model for Procure2Pay (used later by React and the backend).
// Names follow the procurement process: requisition, order, goods receipt, invoice.

export type PartnerCategory = 'person' | 'group' | 'organization';

export interface BusinessPartner {
    id: string;
    name: string;
    category: PartnerCategory;
    city: string;
    country: string;
}

export interface Material {
    id: string;
    description: string;
    unit: string; // unit of measure, for example "PC"
}

export interface InfoRecord {
    supplierId: string;
    materialId: string;
    price: number; // net price per unit
    currency: string;
    deliveryDays: number;
}

export interface DocumentItem {
    materialId: string;
    quantity: number;
    deliveryDate: string; // ISO date, for example "2026-12-20"
}

export type RequisitionStatus = 'open' | 'ordered';
export type OrderStatus = 'ordered' | 'partly-received' | 'received' | 'invoiced';

export interface PurchaseRequisition {
    id: string;
    items: DocumentItem[];
    status: RequisitionStatus;
}

export interface PurchaseOrder {
    id: string;
    supplierId: string;
    requisitionId?: string; // the order may come from a requisition
    items: DocumentItem[];
    status: OrderStatus;
}
