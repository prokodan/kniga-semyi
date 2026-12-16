"use server";
// Л2c (#1336, #1322; флаг book_any_lang): правка семьёй абзаца главы на любом языке книги. Сохраняется как ручная правка
// (Л2b-1: колонка book_chapters.manual, saveManualEdit) — пересборка и перевод её не перетирают. Правка оригинала —
// отметка сборщику раздела (переводы соберутся заново, кроме ручных абзацев). Право — через lib/authz (edit), флаг — семьи.
// Работает и без JavaScript: форма → правка → возврат на страницу раздела с подтверждением.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { familyForAction } from "@/lib/authz/server";
import { requestOrigin } from "@/lib/book/chapter";
import { markAndFire } from "@/lib/book/assemble/refresh";
import { ManualEditError, saveManualEdit } from "@/lib/book/assemble/manual";
import { BLOCKS } from "@/content/questions/blocks";
import { bookRepoOrNull } from "@/lib/db/book";
import { flagFor } from "@/lib/source-flag";
import { ALL_BOOK_LANGS } from "@/lib/pipeline/langs";
import type { BookLang, LifeBlock } from "@/lib/types";

/** Ответ правки: ok — сохранено (с флажком «проверьте»), иначе — код причины для словаря на экране. */
export type ParagraphEditResult = { ok: true } | { ok: false; reason: "forbidden" | "bad" | "missing" | "error" };

const MAX = 4_000;

export async function editParagraph(input: { token: string; block: string; lang: string; paragraph: number; text: string }): Promise<ParagraphEditResult> {
  const view = input.token ? await familyForAction(input.token, "edit") : null; // право правки — через lib/authz
  if (!view?.storyteller) return { ok: false, reason: "forbidden" };
  const { family, storyteller } = view;
  if (!flagFor("book_any_lang", { familyId: family.id, labs: family.labs, source: family.source })) return { ok: false, reason: "forbidden" };
  const block = BLOCKS.find((b) => b.id === input.block)?.id as LifeBlock | undefined;
  const lang = ALL_BOOK_LANGS.find((l) => l === input.lang) as BookLang | undefined;
  const text = typeof input.text === "string" ? input.text.trim() : "";
  if (!block || !lang || !Number.isInteger(input.paragraph) || input.paragraph < 0 || text.length > MAX) return { ok: false, reason: "bad" };
  const repo = bookRepoOrNull();
  if (!repo) return { ok: false, reason: "error" };
  const key = { familyId: family.id, storytellerId: storyteller.id, block };
  try {
    const saved = await saveManualEdit(repo, key, { lang, paragraph: input.paragraph, text });
    // правка оригинала → переводы главы заново (manualKey во входе перевода) — отметка с окном тишины, как у «Решений»
    if (saved.origin) markAndFire(await requestOrigin(), key, "edit");
  } catch (e) {
    if (e instanceof ManualEditError) return { ok: false, reason: "missing" };
    console.warn(`[manual-edit] ${family.id.slice(0, 8)}: ${e instanceof Error ? e.message : e}`);
    return { ok: false, reason: "error" };
  }
  revalidatePath(`/f/${input.token}/chapter/${block}`);
  revalidatePath(`/f/${input.token}`);
  return { ok: true };
}

/** Без JavaScript: форма абзаца → правка → возврат к разделу. */
export async function editParagraphForm(fd: FormData): Promise<void> {
  const token = String(fd.get("token") ?? "").trim();
  const block = String(fd.get("block") ?? "");
  const res = await editParagraph({ token, block, lang: String(fd.get("lang") ?? ""), paragraph: Number(fd.get("paragraph")), text: String(fd.get("text") ?? "") });
  if (!token) redirect("/");
  redirect(`/f/${encodeURIComponent(token)}/chapter/${encodeURIComponent(block)}?${new URLSearchParams({ edited: res.ok ? "1" : res.reason }).toString()}#chapter-edit`);
}
