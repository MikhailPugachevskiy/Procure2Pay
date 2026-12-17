/* Small helpers to check the data that arrives in a request body */

export type Body = Record<string, unknown>;

export function isBody(value: unknown): value is Body {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isPositiveInteger(value: unknown): value is number {
    return typeof value === "number" && Number.isInteger(value) && value > 0;
}

/* Accepts "2026-12-31" and rejects "2026-13-45" */
export function isIsoDate(value: unknown): value is string {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + "T00:00:00Z");
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}
