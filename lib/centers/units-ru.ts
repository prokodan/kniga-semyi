// Ц7: «12 книг и 3 аудиокниги» — для админки команды (она только на русском). Чистый модуль.
import type { BalanceUnit } from "@/lib/types";
import { BALANCE_UNITS } from "@/lib/types";
import type { Units } from "./units";

const FORMS: Readonly<Record<BalanceUnit, readonly [string, string, string]>> = {
  book: ["книга", "книги", "книг"],
  print: ["печатная книга", "печатные книги", "печатных книг"],
  audio: ["аудиокнига", "аудиокниги", "аудиокниг"],
  tale: ["сказка", "сказки", "сказок"],
  lang: ["язык книги", "языка книги", "языков книги"],
};
const RULES = new Intl.PluralRules("ru");

export const countRu = (unit: BalanceUnit, n: number): string => {
  const rule = RULES.select(Math.abs(n));
  return `${n} ${FORMS[unit][rule === "one" ? 0 : rule === "few" ? 1 : 2]}`;
};

export function unitsRu(units: Units): string {
  const parts = BALANCE_UNITS.flatMap((u) => (units[u] ? [countRu(u, units[u])] : []));
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} и ${parts.at(-1)}` : (parts[0] ?? "");
}
