import "server-only";
// В1b (#1493, флаг book_editions): версия книги семьи для сборщика и книги — тем же правилом, что у интервью (В1a,
// lib/interview/index.ts): флаг у семьи и право на заказ (entitlements: book.<версия>, upgrade.<от>.<до>). Флаг выключен,
// права нет или сбой чтения — null: книга и сборка как до В1 (байт в байт). Версия решает только главы из нескольких
// разделов и допы книги — сбой чтения не ломает сборку, а оставляет её прежней.
import { editionOf, profileOf, type Edition, type EditionProfile } from "@/content/editions";
import { serverPayments } from "@/lib/payments/server";
import { flagFor } from "@/lib/source-flag";
import type { FamilySource } from "@/lib/source-rules";
import type { BookRepo, ChapterKey } from "@/lib/db/book";
import { staleHeads } from "./edition";

export interface EditionFamily {
  id: string;
  labs?: readonly string[] | null;
  source: FamilySource;
}

/** Версия книги семьи (null — без версии). */
export async function familyEdition(fam: EditionFamily): Promise<Edition | null> {
  const ctx = { familyId: fam.id, labs: [...(fam.labs ?? [])], source: fam.source };
  if (!flagFor("book_editions", ctx)) return null;
  try {
    return editionOf({ entitlements: await serverPayments().store.entitlementsOf(fam.id) });
  } catch (e) {
    console.warn(`[book] ${fam.id.slice(0, 8)}: версия книги — ${e instanceof Error ? e.message : e}`);
    return null;
  }
}

/** Профиль версии семьи (null — без версии). */
export async function familyProfile(fam: EditionFamily): Promise<EditionProfile | null> {
  return profileOf(await familyEdition(fam));
}

/**
 * Главы семьи, которые надо пересобрать после смены версии (staleHeads): ключи разделов-«голов» — у КАЖДОГО рассказчика
 * (П2 #1604, решение Данила по #1537: версия покупается на книгу, все рассказчики пользуются ею). Флаг выключен, версии нет,
 * рассказчиков нет — пусто. Только чтение.
 */
export async function regroupKeys(repo: Pick<BookRepo, "assembleFamily" | "storytellerIds" | "tellerChapterScores">, familyId: string): Promise<ChapterKey[]> {
  const fam = await repo.assembleFamily(familyId);
  if (!fam) return [];
  const profile = await familyProfile({ id: fam.id, labs: fam.labs, source: fam.source });
  if (!profile) return [];
  const ids = await repo.storytellerIds(familyId);
  if (!ids.length) return [];
  const rows = (await repo.tellerChapterScores(ids)).filter((r) => r.family_id === familyId);
  return ids.flatMap((id) =>
    staleHeads(
      rows.filter((r) => r.storyteller_id === id),
      profile,
    ).map((block) => ({ familyId, storytellerId: id, block })),
  );
}
