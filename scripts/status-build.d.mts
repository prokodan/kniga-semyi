// Типы для scripts/status-build.mjs (сводка docs/STATUS.md из docs/status/<код>.md; тест — на TypeScript).
export const ZONES: readonly (readonly [string, string])[];
export const RECENT: number;
export interface StatusEntry {
  code: string;
  zone: string;
  date: string;
  title: string;
  flag: string;
  issues: string;
  body: string;
}
export function parseEntry(file: string, text: string): { ok: true; entry: StatusEntry } | { ok: false; error: string };
export function loadEntries(root: string): { entries: StatusEntry[]; errors: string[] };
export function sortEntries(entries: StatusEntry[]): StatusEntry[];
export function renderStatus(input: { entries: StatusEntry[]; intro: string; footer: string; archive?: string[]; recent?: number }): string;
export function buildStatus(root: string): { errors: string[]; text: string };
