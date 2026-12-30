import "server-only";
// П0 (docs/v3/PRINT.md §8): ОДНА память печати на процесс — e2e и локальная работа без базы. Массивы строк таблиц print_* и book_photos:
// хранилища разных чатов (цена, кабинет, админка, файлы, расчёты) видят одни и те же данные. В Production сюда не попадают.
import { randomUUID } from "node:crypto";
import type { Selectable } from "kysely";
import type { DB } from "../sql/schema";

// print_deliveries — старая таблица адресов: у неё своё хранилище в lib/db/payments
type PrintTable = Exclude<Extract<keyof DB, `print_${string}` | "book_photos">, "print_deliveries">;
export type Row<T extends PrintTable> = Selectable<DB[T]>;
export type PrintMemory = { [T in PrintTable]: Row<T>[] } & {
  /** Следующий номер для bigint identity */
  seq(): number;
};

const now = () => new Date().toISOString();

/** Стартовые правила цены — как в миграции 20261230200000. Сторож совпадения — orders.test.ts. */
function seedRules(): Row<"print_price_rules">[] {
  const base = {
    country: "KZ",
    version: 1,
    mode: "fixed",
    copy_profit_kzt: 3_700,
    acquiring_bp: 250,
    turnover_bp: 300,
    vat_mode: "none",
    vat_bp: 1_600,
    round_step: 1_000,
    round_tail: 900,
    quote_days: 7,
    rate_days: 30,
    valid_from: new Date(0).toISOString(),
    author: "П0",
    note: "Стартовые значения 30.12",
    reverts: null,
    created_at: new Date(0).toISOString(),
  };
  return [
    { ...base, id: randomUUID(), scope: "family", kind: "standard", fixed_kzt: 33_900, fixed_copy_kzt: 17_900, profit_kzt: 14_000, digital_cost_kzt: 1_750, min_price_kzt: 19_900, max_price_kzt: 79_900, min_profit_kzt: 7_500, package_pages: null, set_extra_kzt: null },
    { ...base, id: randomUUID(), scope: "family", kind: "full", fixed_kzt: 42_900, fixed_copy_kzt: 24_900, profit_kzt: 15_000, digital_cost_kzt: 2_750, min_price_kzt: 24_900, max_price_kzt: 99_900, min_profit_kzt: 7_500, package_pages: null, set_extra_kzt: null },
    { ...base, id: randomUUID(), scope: "center", kind: "standard", fixed_kzt: 27_900, fixed_copy_kzt: 17_900, profit_kzt: 9_200, digital_cost_kzt: 1_750, min_price_kzt: 14_900, max_price_kzt: 69_900, min_profit_kzt: 5_000, package_pages: 160, set_extra_kzt: 5_000 },
  ];
}

export function newPrintMemory(): PrintMemory {
  let n = 0;
  return {
    print_partners: [],
    print_partner_countries: [],
    print_members: [],
    print_invites: [],
    print_tariffs: [],
    print_price_rules: seedRules(),
    print_rates: [],
    print_files: [],
    print_quotes: [],
    print_orders: [],
    print_order_money: [],
    print_order_events: [],
    print_messages: [],
    print_surcharges: [],
    print_payouts: [],
    print_warnings: [],
    print_access: [],
    print_log: [],
    print_interest: [],
    book_photos: [],
    seq: () => ++n,
  };
}

const g = globalThis as { __printMemory?: PrintMemory };
/** Общая память процесса (globalThis: dev-сервер собирает модули по нескольку раз). */
export const printMemory = (): PrintMemory => (g.__printMemory ??= newPrintMemory());
/** Только тесты: начать с чистой памяти. */
export function resetPrintMemory(): PrintMemory {
  return (g.__printMemory = newPrintMemory());
}

/** Строка партнёра с умолчаниями базы — для памяти и тестов. */
export function partnerRow(o: Partial<Row<"print_partners">> = {}): Row<"print_partners"> {
  return {
    id: randomUUID(),
    name: "Тестовая типография",
    status: "active",
    pause_reason: null,
    currency: "KZT",
    page_multiple: 4,
    bleed_mm: "3.0",
    trim_width_mm: 148,
    trim_height_mm: 210,
    sheet_um: 120,
    cover_um: 600,
    image_dpi: 300,
    file_note: null,
    created_by: null,
    created_at: now(),
    updated_at: now(),
    ...o,
  };
}
