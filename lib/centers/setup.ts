// Ц3 (docs/v3/CENTERS.md §12.5): мастер первых шагов. Шаг сделан, когда есть данные, а не когда нажали кнопку: зашли в раздел сами —
// галочка тоже появится. Чистый модуль, данные приносит страница.
import type { OrgAction } from "@/lib/authz/types";
import { skipped, type SetupSkip } from "@/lib/db/centers/apply/types";

export interface SetupFacts {
  setupStep: number;
  logo: boolean;
  langs: number;
  members: number;
  invites: number;
  tablets: number;
  books: number;
  /** Сколько книг на балансе; null — баланс центру не нужен (АКНЦ) */
  left: number | null;
}

export type StepId = "look" | "langs" | "people" | "tablet" | "book";

export interface SetupStep {
  id: StepId;
  href: string;
  /** Право раздела: у кого его нет, тому показываем шаг без кнопки */
  need: OrgAction;
  done: boolean;
  /** Прошли мимо: шаг можно открыть и позже */
  skipped: boolean;
  skip: SetupSkip | null;
  /** Баланс пуст: планшет новую книгу не начнёт, поэтому шаг ведёт к покупке книг */
  empty: boolean;
}

export function setupSteps(f: SetupFacts): SetupStep[] {
  const step = (id: StepId, href: string, need: OrgAction, done: boolean, skip: SetupSkip | null = null): SetupStep => ({ id, href, need, done, skip, skipped: !done && skip !== null && skipped(f.setupStep, skip), empty: false });
  const empty = f.books === 0 && f.left === 0;
  return [
    step("look", "/center/settings/brand?setup=1", "org_brand", f.logo, "logo"),
    step("langs", "/center/settings/brand?setup=1#langs", "org_brand", f.langs > 0),
    step("people", "/center/settings/people?setup=1", "org_people", f.members > 1 || f.invites > 0, "people"),
    step("tablet", "/center/tablets?setup=1", "org_tablets", f.tablets > 0),
    empty ? { ...step("book", "/center/balance", "org_money", false), empty } : step("book", "/center/books?setup=1", "org_books", f.books > 0),
  ];
}

/** Где остановились: первый шаг, который не сделан и не пропущен. Нет такого — мастер пройден. */
export const currentStep = (steps: readonly SetupStep[]): SetupStep | null => steps.find((s) => !s.done && !s.skipped) ?? null;
