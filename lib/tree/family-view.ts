// Р3в (флаг family_tree, docs/v3/ROD.md §3.2, §6): что экраны слоя «семья» показывают из готовых данных lib/tree/family-layer.ts —
// подписи книг, пометка «связано само» / «вы связали», кого разъединять. Чистые функции: прав и базы здесь нет.
import type { LinkRow } from "@/lib/db/links/store";
import type { FamilyCard, PersonRef } from "./layers";

export interface BookName {
  familyId: string;
  name: string;
  /** Рассказчик книги — чтобы отличить две книги с одним названием */
  narrator?: string | null;
}

/** Подпись книги: название; у двух книг оно одно — с именем рассказчика. Названия нет — имя рассказчика. */
export function bookCaptions(books: readonly BookName[]): Record<string, string> {
  const key = (s: string) => s.trim().toLowerCase();
  const times = new Map<string, number>();
  for (const b of books) times.set(key(b.name), (times.get(key(b.name)) ?? 0) + 1);
  return Object.fromEntries(
    books.map((b) => {
      const [name, narrator] = [b.name.trim(), b.narrator?.trim() || null];
      if (!name) return [b.familyId, narrator ?? "…"];
      return [b.familyId, times.get(key(b.name))! > 1 && narrator ? `${name} · ${narrator}` : name];
    }),
  );
}

/**
 * Кто связал этого человека. Есть хоть одна скрепка руками — «вы связали»; только автоматика — «связано само». Скрепки нашлись
 * не прямо (внутри книги людей объединили) — null: пометку не пишем, чем писать неверную.
 */
export function linkOrigin(group: readonly PersonRef[], rows: readonly LinkRow[]): "auto" | "manual" | null {
  const ids = new Set(group.map((p) => p.personId));
  const own = rows.filter((l) => l.state === "active" && ids.has(l.person_a) && ids.has(l.person_b));
  if (!own.length) return null;
  return own.some((l) => l.origin === "manual") ? "manual" : "auto";
}

/** Кого отделить кнопкой «Разъединить»: в двух книгах — одного (не из открытой), в трёх и больше — человека любой книги. */
export function splitTargets<T extends PersonRef>(people: readonly T[], openFamilyId?: string | null): T[] {
  if (people.length < 2) return [];
  if (people.length > 2) return [...people];
  return [people.find((p) => p.familyId !== openFamilyId) ?? people[1]!]; // пара распадётся, кого из двоих ни отдели
}

/** Где править этого человека: его запись в открытой книге, а нет — в книге, откуда карточка. */
export function editPlace(card: FamilyCard, openFamilyId: string): PersonRef {
  const at = card.from ?? openFamilyId;
  return card.books.find((b) => b.familyId === at) ?? card.books[0]!;
}

/** «Мария Сергеевна, 1931 — сестра» — человек в списке выбора. */
export const personLine = (p: { name: string; years: string | null }, kin: string | null | undefined): string => `${[p.name, p.years].filter(Boolean).join(", ")}${kin ? ` — ${kin}` : ""}`;
