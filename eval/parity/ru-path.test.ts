// [Л11a] Сторож ru-пути: снимок русского сценария матрицы — вызовы ИИ (шаг, вариант промпта, ключ кэша), тексты интервью и
// истории. Живые семьи в проде идут этим путём: любое изменение (новый шаг, другой вход шага = другой ключ ai_cache = платный
// повтор, другой текст вопроса или уточнения) ломает тест. Так следующие волны не меняют ru-путь незаметно.
//
// Снимок — eval/parity/ru-path.snapshot.json. Изменение ru-пути, которое разрешил Данил, — обновить снимок осознанно:
//   RU_PATH_UPDATE=1 npx vitest run eval/parity/ru-path.test.ts
// и в PR перечислить, что поменялось в снимке и почему (diff файла снимка — часть ревью). Без имён семей: сценарий вымышленный.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import { loadPrompt, promptAddenda, promptVariant } from "@/lib/ai/prompts";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { inputSchemas, type AiInput, type AiStep } from "@/lib/ai/types";
import { sha256, stableStringify } from "@/lib/ai/util";
import { createInterview, type AnswerResult, type QuestionView, type StartResult } from "@/lib/interview/engine";
import { MemoryInterviewRepo } from "@/lib/interview/repo";
import { createPipeline } from "@/lib/pipeline/engine";
import { MemoryPipelineRepo } from "@/lib/pipeline/repo";
import type { BookLang } from "@/lib/types";
import { SAMPLES, packsOf, type Pack } from "./dims";
import { story } from "./pipeline";

const FILE = path.join(process.cwd(), "eval/parity/ru-path.snapshot.json");
const UPDATE = process.env.RU_PATH_UPDATE === "1";

beforeEach(() => void vi.spyOn(console, "warn").mockImplementation(() => {})); // служебный вывод движка — не в отчёт CI

type Call = { step: AiStep; variant: string | null; addenda: string[]; key: string };

/** Роутер ИИ (mock) с записью вызовов: ключ — тот же, что у ai_cache в router.ts (шаг | версия промпта | вход). */
function recording() {
  const calls: Call[] = [];
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const run = async <S extends AiStep>(step: S, raw: AiInput<S>, opts?: Parameters<typeof router.run>[2]) => {
    const input = inputSchemas[step].parse(raw);
    const variant = promptVariant(step, input);
    const addenda = promptAddenda(step, input);
    const prompt = await loadPrompt(step, variant, addenda);
    calls.push({ step, variant: variant ?? null, addenda, key: sha256(`${step}|${prompt.version}|${stableStringify(input)}`).slice(0, 16) });
    return router.run(step, raw, opts);
  };
  return { calls, ai: { run } as unknown as ReturnType<typeof createRouter> };
}

/**
 * Вызовы — набором (шаг, ключ): фоновые шаги интервью (touch, разметка) идут параллельно ответу, их порядок между прогонами
 * плавает; набор вызовов и их входы — нет.
 */
const sorted = (calls: Call[]) => [...calls].sort((a, b) => a.step.localeCompare(b.step) || a.key.localeCompare(b.key));

/** Что прозвучало и что решил движок на шаге — без случайных id. */
function turn(r: StartResult | AnswerResult): Record<string, unknown> {
  const o = r as unknown as Record<string, unknown>;
  const q = (o.question ?? o.nextQuestion) as QuestionView | null | undefined;
  const out: Record<string, unknown> = { type: o.type ?? "start" };
  if (q) out.question = { id: q.id, ru: q.ru, ko: q.ko };
  for (const k of ["greeting", "bridge", "text", "message", "signal"]) if (typeof o[k] === "string" && o[k]) out[k] = o[k];
  for (const k of ["offer", "paywall"]) {
    const m = o[k] && (o[k] as { message?: string }).message;
    if (typeof m === "string") out[k] = m;
  }
  return out;
}

/** Ответы русского сценария: рассказ, короткий ответ, русская речь с казахскими словами, отказы, имя, место, «не помню». */
const ANSWERS = [
  `${SAMPLES.ru.text} Мы жили дружно, много работали и всегда помогали соседям, так было принято.`,
  "Жили в Уштобе.",
  "Апа пекла бауырсақ, а көке привозил қымыз из аула каждую пятницу летом.", // 12 слов: короткий ответ — уточнение (#1463)
  "Апа пекла бауырсақ, а көке привозил қымыз из аула каждую пятницу летом. Мы жили все вместе в большом доме, и бабушка учила нас своим песням.",
  "Анна.",
  "Я родилась в 1941 году в Уштобе.",
  "Не помню.",
  "Следующий вопрос, пожалуйста.",
  "Давайте следующий вопрос обсудим позже, сначала расскажу про маму: она шила всем соседям платья.",
  "Не хочу об этом говорить.",
  `Отец работал бригадиром в колхозе, его звали ${SAMPLES.ru.father}. Он вставал раньше всех и возвращался затемно, а по воскресеньям чинил соседям часы.`,
  "Давайте пропустим этот вопрос.",
  "Тяжело вспоминать.",
];

async function interview(pack: Pack) {
  const { calls, ai } = recording();
  const repo = new MemoryInterviewRepo();
  repo.addFamily("fam-1", "tok-1", ["st-1"]);
  repo.packs.set("fam-1", packsOf(pack));
  const it = createInterview({ ai, repo, questionLang: async () => "ru" });
  const s = await it.startSession({ familyId: "fam-1", storytellerId: "st-1" });
  const turns = [turn(s)];
  for (const text of ANSWERS) {
    const r = await it.submitAnswer(s.sessionId, { text });
    turns.push({ answer: text.slice(0, 40), ...turn(r) });
    if (r.type === "finished") break;
  }
  const state = [...repo.sessions.values()][0]!.state as { spine?: { slots?: Record<string, { value: string }> } };
  const slots = Object.fromEntries(Object.entries(state.spine?.slots ?? {}).map(([k, v]) => [k, v.value]).sort());
  return { turns, slots, calls: sorted(calls) };
}

async function pipeline(langs: BookLang[], transcript: string) {
  const { calls, ai } = recording();
  const repo = new MemoryPipelineRepo();
  repo.bookLangs.set("fam-1", [...langs]);
  repo.add(story(transcript));
  const p = createPipeline({ ai, repo, native: async () => null });
  const r = await p.processStory("s-1");
  const s = repo.stories.get("s-1")!;
  const rows = (repo.texts.get("s-1") ?? []).map((x) => ({ lang: x.lang, original: Boolean(x.is_original), title: x.title ?? null, text: x.text ?? null }));
  return { status: r.status, calls: sorted(calls), s: { text_ru: s.text_ru, title: s.title, quote: s.quote, text_ko: s.text_ko, title_ko: s.title_ko }, rows };
}

async function snapshot() {
  return {
    interview: { general: await interview("general"), kz: await interview("kz"), koryo: await interview("koryo") },
    pipeline: {
      "ru": await pipeline(["ru"], SAMPLES.ru.text),
      "ru|ko": await pipeline(["ru", "ko"], SAMPLES.ru.text),
      "ru|kk": await pipeline(["ru", "kk"], ANSWERS[3]!),
    },
  };
}

describe("Л11a · сторож ru-пути: вызовы ИИ, ключи кэша и тексты русского сценария — как в снимке", () => {
  it("снимок совпадает (изменение ru-пути — только осознанно: RU_PATH_UPDATE=1 и запись в PR)", async () => {
    const now = JSON.parse(JSON.stringify(await snapshot()));
    if (UPDATE || !existsSync(FILE)) {
      if (!UPDATE) throw new Error(`нет снимка ${path.relative(process.cwd(), FILE)} — создать: RU_PATH_UPDATE=1 npx vitest run eval/parity/ru-path.test.ts`);
      writeFileSync(FILE, `${JSON.stringify(now, null, 2)}\n`);
    }
    const saved = JSON.parse(readFileSync(FILE, "utf8"));
    expect(now.interview.general.turns.length).toBeGreaterThan(5); // сценарий дошёл: движок отвечал, а не упал на первом шаге
    expect(now.pipeline["ru|ko"].calls.map((c: Call) => c.step)).toContain("edit");
    expect(now).toEqual(saved);
  });

  it("снимок стабилен: два прогона подряд — один и тот же результат (нет случайных id и времени во входах ИИ)", async () => {
    expect(JSON.parse(JSON.stringify(await snapshot()))).toEqual(JSON.parse(JSON.stringify(await snapshot())));
  });
});
