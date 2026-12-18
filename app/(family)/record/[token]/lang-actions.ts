"use server";
// Л1d (флаг lang_live): «Вопросы: <язык>» на экране записи — сохранить язык вопросов рассказчика (storytellers.spoken_langs).
// Со следующего вопроса меняются язык вопроса (движок читает язык на каждом вопросе), клипы голоса и подсказка языка для
// распознавания (их читают с той же колонки). Уже записанные истории не трогаем. Права — lib/authz: «record» (рассказчик
// или ссылка без владельца; читателю — нет). Только текст результата, без токенов и имён в ответе и логе.
// Л8d (A-18, решение Данила 18.12): пакет традиций смена языка НЕ меняет — только storytellers.spoken_langs (на /start выбор
// «По-украински» по-прежнему добавляет ua). Вопросы слоёв семьи есть на всех языках (A-19), так что смена языка их не теряет.
import { familyForAction } from "@/lib/authz/server";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { langsDbRepo } from "@/lib/db/api";
import { flagFor } from "@/lib/source-flag";
import { spokenOnFrom } from "@/lib/interview/start-choices";
import { spokenLangsOf } from "./question-lang";

export type SetQuestionLangResult = { ok: true } | { ok: false; reason: "forbidden" | "off" | "bad_choice" | "failed" };

export async function setQuestionLangAction(token: string, storytellerId: string, spokenId: string): Promise<SetQuestionLangResult> {
  const view = await familyForAction(token, "record");
  if (!view) return { ok: false, reason: "forbidden" };
  const ctx = { familyId: view.family.id, labs: view.family.labs ?? null, source: view.family.source };
  if (!flagFor("lang_live", ctx)) return { ok: false, reason: "off" };
  const langs = spokenLangsOf(String(spokenId), spokenOnFrom((f) => flagFor(f, ctx))); // Л2d: + spoken_en / spoken_uk; Л8d: + spoken_ko
  if (!langs) return { ok: false, reason: "bad_choice" };
  if (!view.storytellers.some((s) => s.id === storytellerId)) return { ok: false, reason: "forbidden" };
  try {
    const repo = langsDbRepo(); // Kysely или supabase-js; null — базы нет (локально, mock): память процесса
    if (repo) await repo.setSpokenLangs(view.family.id, storytellerId, langs);
    else {
      const store = getFamilyStore();
      const st = store instanceof MemoryFamilyStore ? store.storytellers.get(storytellerId) : undefined;
      if (!st || st.family_id !== view.family.id) return { ok: false, reason: "failed" };
      st.spoken_langs = langs;
    }
    return { ok: true };
  } catch (e) {
    console.warn("[lang_live] язык вопросов:", e instanceof Error ? e.message : "ошибка");
    return { ok: false, reason: "failed" };
  }
}
