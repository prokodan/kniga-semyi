import "server-only";
// #464 / #497: «Собрать главы семьи сейчас» — внутренний инструмент /admin/chapters. Путь тот же, что у таймера
// (/api/cron/kick → fireChapter → /api/cron/assemble → runChapterUnit, шаг за шагом в своих функциях), но без окна
// «история готова за последние 48 ч» и без ожидания 10 минут: берём все разделы семьи, где есть готовая история.
// Языки — те же, что у таймера (языки книги семьи, job.ts). Повторный запуск ничего не ломает: тот же хэш историй →
// шаг пропускается или берётся из ai_cache. Флаг book_assembler выключен у семьи — шаг ничего не делает (как у таймера).
import type { SupabaseClient } from "@supabase/supabase-js";
import { fireChapter } from "@/lib/book/assemble/fire";
import type { ChapterKey } from "@/lib/book/assemble/job";
import { bookLangs } from "@/lib/book/texts";
import { flag } from "@/lib/flags";
import { familyTitle } from "@/lib/privacy/label";
import { pseudoSalt } from "@/lib/privacy/pseudo";
import { LIFE_BLOCKS, type BookChapter, type BookLang, type LifeBlock } from "@/lib/types";

/** Столько разделов запускаем разом — как таймер за один заход (ASSEMBLE_MAX_PER_RUN). */
export const FIRE_BATCH = 4;

export interface FamilyOption {
  id: string;
  /** А1е: имя — демо и раскрытым; остальным — псевдоним «fam-…» */
  name: string;
  langs: BookLang[];
  /** Разделов с готовой историей (по всем рассказчикам) */
  sections: number;
  stories: number;
  /** Строк book_chapters со статусом ready */
  ready: number;
  flagOn: boolean;
  newest: string;
}

type StoryRow = { family_id: string; storyteller_id: string; block: LifeBlock | null; updated_at: string };

const isBlock = (b: unknown): b is LifeBlock => typeof b === "string" && (LIFE_BLOCKS as readonly string[]).includes(b);

/** Разделы семьи, где есть готовая история, — ключи глав в порядке карты жизни. Чистая функция — проверяется тестом. */
export function chapterKeys(rows: readonly { family_id: string; storyteller_id: string; block: string | null }[]): ChapterKey[] {
  const seen = new Map<string, ChapterKey>();
  for (const r of rows) {
    if (!isBlock(r.block)) continue;
    const id = `${r.family_id}|${r.storyteller_id}|${r.block}`;
    if (!seen.has(id)) seen.set(id, { familyId: r.family_id, storytellerId: r.storyteller_id, block: r.block });
  }
  return [...seen.values()].sort(
    (a, b) => a.storytellerId.localeCompare(b.storytellerId) || LIFE_BLOCKS.indexOf(a.block) - LIFE_BLOCKS.indexOf(b.block),
  );
}

/**
 * Что сбросить перед запуском «заново»: русским строкам обнуляем хэш источников (шаг 1 соберёт главу снова — ответ
 * модели из ai_cache, если истории и промпт те же), переводы удаляем (их пересоздаст шаг перевода).
 * Без `force` — ничего: готовое и отклонённое остаётся как есть.
 */
export function resetPlan(rows: readonly Pick<BookChapter, "id" | "lang">[], force: boolean): { rehash: string[]; remove: string[] } {
  if (!force) return { rehash: [], remove: [] };
  return { rehash: rows.filter((r) => r.lang === "ru").map((r) => r.id), remove: rows.filter((r) => r.lang !== "ru").map((r) => r.id) };
}

/** Семьи, у которых есть готовые истории с разделом, — для выпадающего списка (последние первыми). */
export async function familyOptions(
  db: SupabaseClient,
  privacy: { revealed: ReadonlySet<string>; salt: string | undefined } = { revealed: new Set(), salt: pseudoSalt() },
): Promise<FamilyOption[]> {
  const { data, error } = await db
    .from("stories")
    .select("family_id, storyteller_id, block, updated_at")
    .eq("status", "ready")
    .is("parent_story_id", null)
    .not("block", "is", null)
    .order("updated_at", { ascending: false })
    .limit(3000);
  if (error) throw new Error(`stories: ${error.message}`);
  const rows = (data ?? []) as StoryRow[];
  const by = new Map<string, StoryRow[]>();
  for (const r of rows) by.set(r.family_id, [...(by.get(r.family_id) ?? []), r]);
  const ids = [...by.keys()].slice(0, 200);
  if (!ids.length) return [];
  const fams = await db.from("families").select("id, name, labs, book_langs, is_demo").in("id", ids);
  if (fams.error) throw new Error(`families: ${fams.error.message}`);
  const chapters = await db.from("book_chapters").select("family_id, status").in("family_id", ids).eq("status", "ready");
  const ready = new Map<string, number>();
  for (const c of (chapters.data ?? []) as { family_id: string }[]) ready.set(c.family_id, (ready.get(c.family_id) ?? 0) + 1);
  const out: FamilyOption[] = [];
  for (const f of (fams.data ?? []) as { id: string; name: string; labs?: string[] | null; book_langs?: BookLang[] | null; is_demo?: boolean | null }[]) {
    const mine = by.get(f.id) ?? [];
    out.push({
      id: f.id,
      name: familyTitle(f, privacy.revealed, privacy.salt),
      langs: bookLangs(f),
      sections: chapterKeys(mine).length,
      stories: mine.length,
      ready: ready.get(f.id) ?? 0,
      flagOn: flag("book_assembler", { familyId: f.id, labs: f.labs ?? [] }),
      newest: mine[0]?.updated_at ?? "",
    });
  }
  return out.sort((a, b) => b.newest.localeCompare(a.newest));
}

export interface AssembleNowResult {
  ok: boolean;
  message: string;
  fired: number;
}

/**
 * Запустить сборку всех разделов семьи тем же путём, что таймер. Ответа шагов не ждём: каждая глава идёт своей
 * цепочкой функций (сборка → повтор → оценщик → перевод на каждый язык книги), итог — в списке глав ниже.
 */
export async function assembleFamilyNow(
  db: SupabaseClient,
  familyId: string,
  o: { origin: string; secret: string; force?: boolean; fire?: typeof fireChapter },
): Promise<AssembleNowResult> {
  const fam = await db.from("families").select("id, name, labs, book_langs, is_demo").eq("id", familyId).maybeSingle();
  if (fam.error) throw new Error(`families: ${fam.error.message}`);
  const family = fam.data as { id: string; name: string; labs?: string[] | null; book_langs?: BookLang[] | null; is_demo?: boolean | null } | null;
  if (!family) return { ok: false, message: "Семья не найдена.", fired: 0 };
  // А1е: в сообщении (оно уходит в адрес страницы) — имя только у демо, иначе псевдоним
  const title = familyTitle(family, new Set(), pseudoSalt());
  if (!flag("book_assembler", { familyId: family.id, labs: family.labs ?? [] }))
    return { ok: false, message: `У семьи «${title}» флаг book_assembler выключен — включите его в «Семьи» и нажмите ещё раз.`, fired: 0 };

  const stories = await db
    .from("stories")
    .select("family_id, storyteller_id, block")
    .eq("family_id", familyId)
    .eq("status", "ready")
    .is("parent_story_id", null)
    .not("block", "is", null);
  if (stories.error) throw new Error(`stories: ${stories.error.message}`);
  const keys = chapterKeys((stories.data ?? []) as StoryRow[]);
  if (!keys.length) return { ok: false, message: `У семьи «${title}» нет готовых историй с разделом — собирать нечего.`, fired: 0 };

  let reset = 0;
  if (o.force) {
    const rows = await db.from("book_chapters").select("id, lang").eq("family_id", familyId);
    if (rows.error) throw new Error(`book_chapters: ${rows.error.message}`);
    const plan = resetPlan((rows.data ?? []) as Pick<BookChapter, "id" | "lang">[], true);
    if (plan.remove.length) {
      const del = await db.from("book_chapters").delete().in("id", plan.remove);
      if (del.error) throw new Error(`book_chapters: ${del.error.message}`);
    }
    if (plan.rehash.length) {
      const upd = await db.from("book_chapters").update({ source_hash: "" }).in("id", plan.rehash);
      if (upd.error) throw new Error(`book_chapters: ${upd.error.message}`);
    }
    reset = plan.rehash.length;
  }

  const fire = o.fire ?? fireChapter;
  for (let i = 0; i < keys.length; i += FIRE_BATCH) {
    await Promise.all(keys.slice(i, i + FIRE_BATCH).map((k) => fire(o.origin, o.secret, k)));
  }
  const langs = bookLangs(family);
  console.log(`[admin/chapters] собрать сейчас: ${family.id.slice(0, 8)} разделов ${keys.length}${o.force ? `, заново ${reset}` : ""}`);
  return {
    ok: true,
    fired: keys.length,
    message:
      `«${title}»: запущено разделов — ${keys.length}, языки главы — ${langs.join(", ")}` +
      (o.force ? `, собранных заново — ${reset}` : "") +
      ". Глава идёт шагами (сборка → проверки → оценщик → перевод) — обновите страницу через 2–3 минуты. " +
      "Если строка застряла или «ИИ недоступен» — нажмите ещё раз: готовые шаги повторно не оплачиваются.",
  };
}
