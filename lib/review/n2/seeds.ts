import "server-only";
// Л4d (#1342 #1314, флаг review_v2): карточки заданий Н2 на живой системе.
//   • «Книга: сравнение» — сборка двумя путями из песочницы (сохранённая: модель или заглушка) или, если её нет, — сборка
//     заглушкой на лету (бесплатно; так в e2e и при AI_MODE=mock). Только персонажи eval и демо is_demo.
//   • «Живой диалог» — kk / ko / en / uk: симуляция интервью Л2a по персонажу eval (заглушка или модель — по кнопке с ценой);
//     ru — каталог фраз движка, как было (персонажей eval на ru нет, Л2a — для языка ≠ ru).
//   • «Нас понимают?» — подсказки каталога, как было.
// Результат сборок храним в kv админки («two.*»: app_settings, Л2e) — вымышленные тексты, не семьи.
import type { CheckItemSeed } from "@/app/admin/quality/checks/_lib/materials";
import { kvGet, kvSet } from "@/app/admin/languages/_lib/kv";
import { blindOrder, cmpTag, n2Persona, type N2Kind } from "@/app/review/_lib/n2/core";
import { asrPrompts, dialogScript } from "@/app/review/_lib/n2/fixtures";
import { ai as liveAi } from "@/lib/ai";
import { langsStore } from "@/lib/db/langs";
import type { LifeBlock, ReviewTaskLang } from "@/lib/types";
import { DIALOG_SIM_TAG, simBlock, simulateDialog, type DialogSim } from "./dialog-sim";
import { mockAi, usdLabel } from "./meter";
import { personaByKey, personasOf, PERSONA_PREFIX } from "./personas";
import { TWO_WAY_LANGS, TwoWaysError, parseSubject, runTwoWays, twoWaysKey, type TwoWaysRun } from "./two-ways";

export interface SeedRequest {
  lang: ReviewTaskLang;
  kind: N2Kind;
  /** Сравнение: ключ субъекта песочницы (p:<персонаж> | d:<семья>:<рассказчик>); диалог: p:<персонаж> */
  persona?: string;
  block?: LifeBlock;
  /** Диалог: прогнать моделью (по кнопке с ценой); иначе заглушка */
  real?: boolean;
}

export interface Seeds {
  seeds: CheckItemSeed[];
  /** Что за материал — в сообщении админке («сборка моделью 17.12», «заглушка ИИ», «модель ≈ $0.004») */
  note: string;
}

/** Сохранённая сборка двумя путями (песочница). */
export async function storedTwoWays(subject: string, lang: string, block: string): Promise<TwoWaysRun | null> {
  return kvGet<TwoWaysRun>(twoWaysKey(subject, lang, block)).catch(() => null);
}

export async function saveTwoWays(run: TwoWaysRun): Promise<boolean> {
  return kvSet(twoWaysKey(run.subject, run.lang, run.block), run).catch(() => false);
}

/** Персонаж по умолчанию для языка: чередуем по номеру задания. */
export function defaultPersona(lang: ReviewTaskLang, seed: number): string | null {
  const ps = personasOf(lang);
  return ps.length ? `${PERSONA_PREFIX}${ps[seed % ps.length]!.key}` : null;
}

function firstBlock(subject: string): LifeBlock | null {
  const p = personaByKey(subject);
  return p?.chapters[0]?.block ?? null;
}

async function compareSeeds(i: SeedRequest, seed: number): Promise<Seeds> {
  if (!(TWO_WAY_LANGS as readonly string[]).includes(i.lang)) return { seeds: [], note: "" };
  const subject = i.persona || defaultPersona(i.lang, seed);
  if (!subject || !parseSubject(subject)) throw new TwoWaysError("Только вымышленные персонажи eval и демо-семьи песочницы.");
  const block = i.block ?? firstBlock(subject);
  if (!block) throw new TwoWaysError("Выберите раздел в песочнице.");
  const stored = await storedTwoWays(subject, i.lang, block);
  const run = stored ?? (await runTwoWays({ subject, lang: i.lang, block }, { store: langsStore(), real: false }));
  const order = blindOrder(seed);
  const text = (p: "story" | "via_ru") => run.chapters[p];
  return {
    seeds: [
      {
        source_lang: "ru",
        target_lang: i.lang as CheckItemSeed["target_lang"],
        focus_terms: null,
        item_ref: null,
        position: 0,
        kind: "chapter",
        title: run.title,
        source_text: text(order[0]),
        model_text: text(order[1]),
        prompt_version: cmpTag(order),
        persona: n2Persona(`cmp:${subject}:${block}`),
      },
    ],
    note: run.mode === "real" ? `сборка моделью из песочницы (${run.at.slice(0, 10)})` : "сборка заглушкой ИИ — для носителей соберите моделью в песочнице",
  };
}

/** Диалог-симуляция (Л2a) по персонажу языка. */
export async function dialogSim(lang: ReviewTaskLang, o: { persona?: string; seed: number; real: boolean }): Promise<DialogSim | null> {
  const key = o.persona || defaultPersona(lang, o.seed);
  const p = key ? personaByKey(key) : null;
  if (!p || p.lang !== lang) return null;
  return simulateDialog(p, { ai: o.real ? liveAi : mockAi(), real: o.real, block: simBlock(p) ?? undefined });
}

export async function n2Seeds(i: SeedRequest, seed: number): Promise<Seeds> {
  const base = { source_lang: "ru" as const, target_lang: i.lang as CheckItemSeed["target_lang"], focus_terms: null, item_ref: null };
  if (i.kind === "book_compare") return compareSeeds(i, seed);
  if (i.kind === "dialog" && i.lang !== "ru") {
    const d = await dialogSim(i.lang, { persona: i.persona, seed, real: i.real === true });
    if (d)
      return {
        seeds: d.turns.map((t, position) => ({
          ...base,
          position,
          kind: "question" as const,
          title: t.group,
          // ответ персонажа на эту реплику (экран носителя покажет его перед следующей репликой — #1360)
          source_text: t.said,
          model_text: t.text,
          prompt_version: DIALOG_SIM_TAG,
          persona: n2Persona(t.ref),
        })),
        note: d.mode === "real" ? `симуляция моделью, ${d.calls} вызовов, ${usdLabel(d.usd)}` : "симуляция заглушкой ИИ (бесплатно)",
      };
  }
  const turns = i.kind === "asr" ? asrPrompts(i.lang) : dialogScript(i.lang, seed);
  return {
    seeds: turns.map((t, position) => ({
      ...base,
      position,
      kind: "question" as const,
      title: t.group,
      source_text: t.ru,
      model_text: t.text,
      prompt_version: i.kind,
      persona: n2Persona(t.ref),
    })),
    note: "",
  };
}

/** Цена прогона диалога моделью — оценкой по заглушке (на кнопке). null — для языка симуляции нет. */
export async function dialogPrice(lang: ReviewTaskLang): Promise<string | null> {
  if (lang === "ru") return null;
  const d = await dialogSim(lang, { seed: 0, real: false }).catch(() => null);
  return d ? usdLabel(d.usd) : null;
}
