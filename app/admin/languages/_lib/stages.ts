import "server-only";
// Л2e (#1306): лестница языка (off → eval → review → pilot → on) — функции Л2b-1 (lib/book/assemble/native-stage.ts):
// app_settings.lang_stages + журнал lang_stages_log, умолчание и потолок — реестр языков (lib/i18n/languages.ts). Конвейер
// сборки читает те же ступени (на pilot — семьи с book_native_lang в labs, на on — все с book_any_lang).
// Кнопки — только суперадмин (Данил): requireActor("staff", platform_manage) и тот же Actor в setLangStage.
// Причина перехода — у нас (l2e.stage_notes): в журнале Л2b-1 поля причины нет.
import { requireActor } from "@/lib/authz/server";
import type { Actor } from "@/lib/authz/types";
import { LangStageError, langStageLog, readStages, setLangStage as setStage, stageOf } from "@/lib/book/assemble/native-stage";
import { platformStore } from "@/lib/db/staff";
import { nativeStageDef } from "@/lib/i18n/languages";
import type { ReviewTaskLang } from "@/lib/types";
import { kvGet, kvSet } from "./kv";
import { GATED, LANGS, canMove, isStage, stageKey, type Layer, type Stage, type StageEntry } from "./model";

const NOTES_KEY = "stage_notes";

export class StageError extends Error {}

/** Ступени слоя «Книга на языке рассказа» по языкам (ключ stageKey). Хранилища нет — умолчания реестра. */
export async function getStages(): Promise<Map<string, Stage>> {
  const stored = await readStages(platformStore());
  const out = new Map<string, Stage>();
  for (const layer of GATED) for (const lang of LANGS) out.set(stageKey(layer, lang), stageOf(lang, stored));
  return out;
}

/** Потолок ступени языка в реестре кода (выше админка не поднимет) и почему. */
export function stageCeiling(lang: ReviewTaskLang): { ceiling: Stage; note: string | null } {
  const d = nativeStageDef(lang);
  return { ceiling: d.ceiling, note: d.note ?? null };
}

export async function stageLog(filter?: { layer?: Layer; lang?: ReviewTaskLang }): Promise<StageEntry[]> {
  if (filter?.layer && !GATED.has(filter.layer)) return [];
  const notes = (await kvGet<Record<string, string>>(NOTES_KEY).catch(() => null)) ?? {};
  const log = await langStageLog(platformStore()).catch(() => []);
  return log
    .filter((e) => (!filter?.lang || e.lang === filter.lang) && isStage(e.from) && isStage(e.to))
    .map((e) => ({
      at: e.at,
      layer: "story_book" as const,
      lang: e.lang as ReviewTaskLang,
      from: e.from,
      to: e.to,
      // кто — без имён: 8 знаков id сотрудника или вид
      by: String(e.by).slice(0, 8),
      reason: notes[`${e.lang}|${e.at}`] ?? "",
    }))
    .reverse();
}

/** Кто нажал — без имён: вид и 8 знаков id сотрудника (по PIN — «pin»). */
export function actorTag(a: Actor): string {
  const id = "staffId" in a && typeof a.staffId === "string" ? a.staffId.slice(0, 8) : "pin";
  return `${a.kind}:${id}`;
}

/** Перейти на ступень (журнал — Л2b-1, причина — у нас). Ошибки — StageError с текстом для экрана. */
export async function setLangStage(i: { layer: Layer; lang: ReviewTaskLang; to: Stage; reason: string }): Promise<{ from: Stage; to: Stage }> {
  const actor = await requireActor("staff", { action: "platform_manage" }).catch(() => null);
  if (!actor) throw new StageError("Ступень языка меняет только суперадмин (Данил).");
  if (!GATED.has(i.layer)) throw new StageError("У этого слоя нет лестницы.");
  const store = platformStore();
  if (!store) throw new StageError("Хранилище настроек не настроено на этом окружении (DATABASE_URL).");
  const cur = (await getStages()).get(stageKey(i.layer, i.lang)) ?? "off";
  if (!canMove(cur, i.to)) throw new StageError(`Нельзя перейти «${cur} → ${i.to}»: только на следующую ступень или назад.`);
  let r: { from: Stage; to: Stage };
  const at = new Date();
  try {
    r = await setStage(actor, i.lang, i.to, store, at);
  } catch (e) {
    if (e instanceof LangStageError) throw new StageError(e.message);
    throw e;
  }
  const reason = i.reason.replace(/\s+/g, " ").trim().slice(0, 300);
  if (reason) {
    const notes = (await kvGet<Record<string, string>>(NOTES_KEY)) ?? {};
    notes[`${i.lang}|${at.toISOString()}`] = reason;
    // держим последние 200 причин
    await kvSet(NOTES_KEY, Object.fromEntries(Object.entries(notes).slice(-200)));
  }
  console.log(`[languages] ступень ${i.lang}: ${r.from} → ${r.to} (${actorTag(actor)})`);
  return r;
}
