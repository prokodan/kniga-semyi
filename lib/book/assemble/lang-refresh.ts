// [Л9a] #1417 (хвост Л8a, A-03): после «Добавить язык» собранная глава раздела должна появиться и на новом языке. Переводы
// историй встают в очередь (writeBookLangs), а глава — нет: готовность перевода истории раздел не отмечает, если строки
// chapter_refresh ещё нет (hookStoryReady), а таймер (dueChapters) видит только истории за 48 ч. Поэтому после записи
// языков отмечаем разделы, у которых готовая глава есть, а строки на одном из языков книги нет. Шаг главы (runChapterUnit)
// пересобирать текст не будет: хэш источника — оригиналы историй, он не изменился; он переводит главу только на недостающие
// языки. Разделы, где глава уже на всех языках, не отмечаются — лишних вызовов ИИ нет. Чистая функция + порт RefreshStore.
import type { BookChapter, BookLang, LifeBlock } from "@/lib/types";
import { keyId, type RefreshKey, type RefreshStore } from "./refresh-core";

type ChapterRow = Pick<BookChapter, "family_id" | "storyteller_id" | "block" | "lang" | "status" | "scores">;

/** Язык главной строки главы: у главы из оригинала не по-русски — scores.origin (#495), иначе ru. */
const originOf = (r: ChapterRow): BookLang | null => {
  const o = (r.scores as { origin?: unknown } | null)?.origin;
  return typeof o === "string" ? (o as BookLang) : r.lang === "ru" && !(r.scores as { from?: unknown } | null)?.from ? "ru" : null;
};

/**
 * Разделы, у которых глава готова (главная строка ready), но на каком-то языке книги строки главы нет. Отклонённые главы
 * (читатель видит рассказы) и главы в работе не берём: первые не переводятся, вторые и так дойдут до перевода.
 */
export function sectionsMissingLangs(rows: readonly ChapterRow[], langs: readonly BookLang[]): RefreshKey[] {
  const bySection = new Map<string, ChapterRow[]>();
  for (const r of rows) {
    const id = keyId({ familyId: r.family_id, storytellerId: r.storyteller_id, block: r.block });
    bySection.set(id, [...(bySection.get(id) ?? []), r]);
  }
  const out: RefreshKey[] = [];
  for (const list of bySection.values()) {
    const main = list.find((r) => originOf(r) === r.lang) ?? list.find((r) => r.lang === "ru");
    if (!main || main.status !== "ready") continue;
    const have = new Set(list.map((r) => r.lang));
    if (langs.some((l) => !have.has(l))) out.push({ familyId: main.family_id, storytellerId: main.storyteller_id, block: main.block as LifeBlock });
  }
  return out;
}

/** Отметить такие разделы на пересборку (причина «ready», без окна — сразу). Возвращает отмеченные ключи. */
export async function markLangRefresh(store: RefreshStore, rows: readonly ChapterRow[], langs: readonly BookLang[], now = Date.now()): Promise<RefreshKey[]> {
  const keys = sectionsMissingLangs(rows, langs);
  for (const k of keys) await store.mark(k, "ready", 0, now);
  return keys;
}
