// [Р-Ф1] Уборка тестовых семей staging (чистые функции; сеть — scripts/staging-tidy.ts).
// Тестовая семья — только та, у которой в families.labs стоит метка TEST_FAMILY_LAB. По имени, почте или дате не угадываем:
// на staging есть книги Данила. Метку ставят осмотр с живым ИИ (osmotr.yml, свои книги прогона) и человек по номеру книги
// (staging-tidy → mark), и только свежей книге: старую чужую книгу опечаткой не пометить.
// Флага с таким именем нет, поэтому поведение книги метка не меняет (как CENTER_EXTRAS_LAB в lib/source-rules.ts).
import { MIN_PREFIX, PROTECTED_IDS } from "../lib/db/family-delete/plan";

export const TEST_FAMILY_LAB = "test_family";
const DAY = 86_400_000;
/** Сколько помеченная семья живёт после создания. */
export const KEEP_DAYS = 7;
/** Пометить можно книгу не старше этого. */
export const MARK_DAYS = 2;
/** Не больше за один запуск: остальное — завтра. */
export const MAX_PER_RUN = 20;

export interface TidyFamily {
  id: string;
  is_demo: boolean;
  created_at: string;
  labs: string[] | null;
}

const marked = (f: TidyFamily) => (f.labs ?? []).includes(TEST_FAMILY_LAB);
const isProtected = (f: TidyFamily) => f.is_demo || PROTECTED_IDS.has(f.id.toLowerCase());
/** Возраст в мс; дата не читается — null: такую семью не удаляем и не помечаем. */
const age = (f: TidyFamily, now: number): number | null => {
  const at = Date.parse(f.created_at);
  return Number.isFinite(at) ? now - at : null;
};

/** Какие семьи удалить сейчас: метка, возраст, не демо. */
export function planFamilies(all: readonly TidyFamily[], now: number): { remove: string[]; young: number; left: number; unmarked: number } {
  const own = all.filter((f) => marked(f) && !isProtected(f));
  const old = own.filter((f) => (age(f, now) ?? 0) > KEEP_DAYS * DAY).sort((a, b) => a.created_at.localeCompare(b.created_at));
  const remove = old.slice(0, MAX_PER_RUN).map((f) => f.id);
  return { remove, young: own.length - old.length, left: old.length - remove.length, unmarked: all.length - own.length };
}

/** Кому поставить метку: короткий номер книги → одна свежая не демо семья. */
export function planMark(prefixes: readonly string[], all: readonly TidyFamily[], now: number): { mark: { id: string; labs: string[] }[]; refused: { prefix: string; why: string }[] } {
  const mark: { id: string; labs: string[] }[] = [];
  const refused: { prefix: string; why: string }[] = [];
  for (const prefix of new Set(prefixes.map((p) => p.trim().toLowerCase()).filter(Boolean))) {
    const no = (why: string) => refused.push({ prefix, why });
    if (prefix.length < MIN_PREFIX || !/^[0-9a-f-]+$/.test(prefix)) {
      no(`нужен номер книги, не короче ${MIN_PREFIX} знаков 0-9 a-f`);
      continue;
    }
    const found = all.filter((f) => f.id.toLowerCase().startsWith(prefix));
    const f = found[0];
    if (!f) no("такой книги нет");
    else if (found.length > 1) no("подходит несколько книг");
    else if (isProtected(f)) no("это демо");
    else if (marked(f)) continue;
    else if ((age(f, now) ?? Infinity) > MARK_DAYS * DAY) no(`книга старше ${MARK_DAYS} дней: удалить её можно через delete-families`);
    else if (!mark.some((m) => m.id === f.id)) mark.push({ id: f.id, labs: [...(f.labs ?? []), TEST_FAMILY_LAB] });
  }
  return { mark, refused };
}

/** Номера книг из отчётов осмотра (steps.json): только живой прогон на staging. */
export function osmotrBooks(reports: readonly unknown[]): string[] {
  const out = new Set<string>();
  for (const r of reports as readonly { place?: unknown; books?: unknown }[]) {
    if (r?.place !== "staging-live" || !Array.isArray(r.books)) continue;
    for (const b of r.books) if (typeof b === "string" && /^[0-9a-f]{8}$/.test(b)) out.add(b);
  }
  return [...out];
}
