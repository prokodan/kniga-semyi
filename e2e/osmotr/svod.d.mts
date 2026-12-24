// Типы для svod.mjs (сводку собирает job без npm ci, поэтому скрипт — обычный JS).
import type { ScenarioRow } from "./stand";
type Item = { row: Omit<ScenarioRow, "status"> & { status: string }; dir: string };
export function collect(root: string): Item[];
export function totals(all: Item[]): { items: Item[]; passed: Item[]; failed: Item[]; retried: Item[] };
export function render(all: Item[], head?: Record<string, string | undefined>): string;
