const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Parses a recorded date. A date-only string ("2026-12-02") becomes local
 * midnight of that calendar day, so it displays and compares as the day that
 * was recorded. `new Date("2026-12-02")` is UTC midnight, which is Dec 1
 * evening in Toronto. Full timestamps keep normal instant semantics.
 */
export function parseCalendarDate(value: string): Date {
    const m = DATE_ONLY.exec(value);
    if (!m) return new Date(value);
    const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
    const date = new Date(y, mo - 1, d);
    // Reject overflow like 2026-02-31 rolling into March
    return date.getMonth() === mo - 1 && date.getDate() === d ? date : new Date(NaN);
}

export function startOfToday(now = new Date()): Date {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Expired only once the recorded day has fully passed. */
export function isExpired(value: string, now = new Date()): boolean {
    return parseCalendarDate(value) < startOfToday(now);
}

export function formatCalendarDate(value: string): string {
    const date = parseCalendarDate(value);
    if (Number.isNaN(date.getTime())) return "Unknown";
    return date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}