import "server-only";
// Л2e (#1306): лестница языка (off → eval → review → pilot → on) — ЗАГЛУШКА до Л2b-1 (#1313).
// Л2b-1 заводит app_settings.lang_stages и setLangStage; пока его нет, ступень хранится здесь (l2e.stage.<слой>.<язык>)
// и каждый переход пишется в журнал (l2e.stage_log, последние 200). Конвейер книги эти ступени НЕ читает — кнопки
// только запоминают решение Данила; после слияния Л2b-1 setLangStage вызывает его функцию, журнал остаётся.
// Кто может: requireActor("staff", platform_manage) — суперадмин (Данил). Проверка — в действии, здесь — ещё раз.
import { requireActor } from "@/lib/authz/server";
import type { Actor } from "@/lib/authz/types";
import type { ReviewTaskLang } from "@/lib/types";
import { kvGet, kvReady, kvSet } from "./kv";
import { GATED, LANGS, canMove, isStage, stageKey, type Layer, type Stage, type StageEntry } from "./model";

const LOG_KEY = "stage_log";
const LOG_MAX = 200;

export class StageError extends Error {}

export async function getStages(): Promise<Map<string, Stage>> {
  const out = new Map<string, Stage>();
  for (const layer of GATED)
    for (const lang of LANGS) {
      const v = await kvGet<string>(`stage.${stageKey(layer, lang)}`);
      out.set(stageKey(layer, lang), isStage(v) ? v : "off");
    }
  return out;
}

export async function stageLog(filter?: { layer?: Layer; lang?: ReviewTaskLang }): Promise<StageEntry[]> {
  const all = (await kvGet<StageEntry[]>(LOG_KEY)) ?? [];
  return all.filter((e) => (!filter?.layer || e.layer === filter.layer) && (!filter?.lang || e.lang === filter.lang));
}

/** Кто нажал — без имён: вид и 8 знаков id сотрудника (по PIN — «pin»). */
export function actorTag(a: Actor): string {
  const id = "staffId" in a && typeof a.staffId === "string" ? a.staffId.slice(0, 8) : "pin";
  return `${a.kind}:${id}`;
}

/** Перейти на ступень (с журналом). Ошибки — StageError с текстом для экрана. */
export async function setLangStage(i: { layer: Layer; lang: ReviewTaskLang; to: Stage; reason: string }): Promise<StageEntry> {
  const actor = await requireActor("staff", { action: "platform_manage" }).catch(() => null);
  if (!actor) throw new StageError("Ступень языка меняет только суперадмин (Данил).");
  if (!GATED.has(i.layer)) throw new StageError("У этого слоя нет лестницы.");
  if (!kvReady()) throw new StageError("Хранилище настроек не настроено на этом окружении (DATABASE_URL).");
  const from = (await getStages()).get(stageKey(i.layer, i.lang)) ?? "off";
  if (!canMove(from, i.to)) throw new StageError(`Нельзя перейти «${from} → ${i.to}»: только на следующую ступень или назад.`);
  const entry: StageEntry = {
    at: new Date().toISOString(),
    layer: i.layer,
    lang: i.lang,
    from,
    to: i.to,
    by: actorTag(actor),
    reason: i.reason.replace(/\s+/g, " ").trim().slice(0, 300),
  };
  await kvSet(`stage.${stageKey(i.layer, i.lang)}`, i.to);
  const log = (await kvGet<StageEntry[]>(LOG_KEY)) ?? [];
  await kvSet(LOG_KEY, [entry, ...log].slice(0, LOG_MAX));
  console.log(`[languages] ступень ${i.layer}.${i.lang}: ${from} → ${i.to} (${entry.by})`);
  return entry;
}
