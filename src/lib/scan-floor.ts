export const SCAN_FLOOR = 28;

export const scansShown = (count: number) => Math.ceil(Math.max(count, SCAN_FLOOR) / 10) * 10;
