// Типы для plan.mjs (job plan идёт без npm ci, поэтому сам скрипт — обычный JS).
export const PLACES: string[];
export const LIVE_WORD: string;
export const MAX_PARTS: number;
export const otdelno: (name: string) => boolean;
export function scenarioNames(dir?: string): string[];
export function plan(
  input: { place?: string; devices?: string; scenarios?: string; parts?: string | number; confirm?: string; flags?: string },
  known?: string[],
): { place: string; scenarios: string[]; flags: string; matrix: { include: { device: string; title: string; part: number; parts: number }[] } };
