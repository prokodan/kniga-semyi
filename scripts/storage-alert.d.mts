export const LIMIT_MB: number;
export const FREE_MB: number;
export function storageAlert(e: { prod?: string | number | null; staging?: string | number | null; tidy?: string | null; test?: boolean }): { alert: boolean; text: string; summary: string };
