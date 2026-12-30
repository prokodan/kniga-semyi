import "server-only";
// 2А (#999): язык книги оплачен → он в книге. Зовут и ручка «Добавить язык», и уведомление банка (onPaid): кто успел первым — тот и
// добавил, второй увидит язык на месте. Согласие здесь не пишем: семья отметила его до оплаты (POST …/langs/add).
import { kickTranslations, writeBookLangs } from "@/app/api/families/[token]/langs/change";
import { markBookOutdated } from "@/lib/book/build";
import { familyById } from "@/lib/book/view/load";
import { env } from "@/lib/env";
import { effectiveBookLangs, type BookLangFlags } from "@/lib/pipeline/langs";
import { flagFor } from "@/lib/source-flag";
import type { BookLang, Family } from "@/lib/types";
import { purchasableLang, withAddedLang } from "./langs";
import type { OrderRow } from "./store";

/** Какие языки этой семье можно: те же флаги, что у ручки покупки. */
export function langFlagsOf(family: Pick<Family, "id" | "labs" | "source">): BookLangFlags {
  const ctx = { familyId: family.id, labs: family.labs, source: family.source };
  return { kk: true, any: flagFor("book_any_lang", ctx), tr: flagFor("lang_tr", ctx) };
}

/** Язык — в конец языков книги, готовые главы — на перевод. Уже в книге — ничего не меняет. */
export async function addPaidLang(familyId: string, lang: string, origin?: string): Promise<{ langs: BookLang[]; queued: string[] } | null> {
  const view = await familyById(familyId);
  if (!view) return null;
  const flags = langFlagsOf(view.family);
  const before = effectiveBookLangs(view.family, flags);
  if (before.includes(lang as BookLang) || !purchasableLang(lang, flags)) return { langs: before, queued: [] };
  const langs = withAddedLang(before, lang);
  const queued = await writeBookLangs(familyId, langs, flags); // Л3a: перевод — по языкам с book_any_lang
  await markBookOutdated(familyId).catch(() => undefined);
  const site = origin || env.prodUrl();
  if (site && view.family.access_token) kickTranslations(new Request(site), view.family.access_token, queued);
  return { langs, queued };
}

/** После оплаты заказа (onPaid): языки из его строк. */
export async function langsAfterPaid(order: Pick<OrderRow, "family_id" | "items">, origin?: string): Promise<{ langs: BookLang[]; queued: string[] } | null> {
  let done: { langs: BookLang[]; queued: string[] } | null = null;
  for (const l of order.items) if (l.sku === "extra.lang" && l.meta?.lang) done = await addPaidLang(order.family_id, l.meta.lang, origin);
  return done;
}
