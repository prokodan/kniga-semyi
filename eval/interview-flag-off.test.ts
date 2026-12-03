// #677 / #688: без флага multi_topic интервью — байт в байт как до #688. Отпечатки (sha256) всех входов ИИ (completeness,
// next_question), реплик и состояния сессии сняты на коммите 3a6f28e — последнем до #688 — этим же файлом
// (eval/baseline/interview-flag-off.json) и не должны меняться, пока флаг выключен: ни без зависимости multiTopic, ни с
// multiTopic → false. Шире, чем снимок lib/interview/multi-topic-off.test.ts (там только интервью по костяку): здесь
// 24 сочетания — пакеты (общий / корё-сарам), v1 и book_assembler, fewer_calls, gap_questions, короткие ответы — на
// двух вариантах «флаг выключен». Отпечаток входа — то, от чего зависит ключ кэша eval (вместе с версией промпта).
//
// Отпечаток изменился: (1) правка задела интервью без флага — это регресс для всех семей, чинить; (2) вход изменён
// нарочно и для всех (текст банка, костяк) — пересними: INTERVIEW_FP_WRITE=1 npx vitest run eval/interview-flag-off.test.ts
// и объясни в PR, почему. Версии промптов сюда не входят: их держит ключ ai_cache (lib/ai/prompts.ts).
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiInput, AiStep } from "@/lib/ai/types";
import { bankForPacks } from "@/lib/interview/bank";
import { createInterview, type AnswerResult, type InterviewDeps } from "@/lib/interview/engine";
import { KIM_MONOLOGUES, KIM_PLAIN } from "@/lib/interview/multi-topic.fixture";
import { MemoryInterviewRepo } from "@/lib/interview/repo";

const FILE = path.join(__dirname, "baseline", "interview-flag-off.json");
const h = (x: unknown) => createHash("sha256").update(JSON.stringify(x)).digest("hex").slice(0, 16);

interface Cfg {
  packs: string[];
  v2: boolean;
  fewer: boolean;
  gaps: boolean;
  short: boolean;
}
const CFGS: Cfg[] = [];
for (const packs of [["general", "koryo"], ["general"]])
  for (const v2 of [false, true])
    for (const fewer of [false, true]) for (const gaps of v2 ? [false, true] : [false]) for (const short of [false, true]) CFGS.push({ packs, v2, fewer, gaps, short });
const nameOf = (c: Cfg) => `${c.packs.join("+")} · ${c.v2 ? "book_assembler" : "v1"}${c.fewer ? " · fewer_calls" : ""}${c.gaps ? " · gap_questions" : ""}${c.short ? " · короткие ответы" : ""}`;

/** Интервью Кима целиком: на вопрос-триггер — монолог, на остальные — длинный ответ (short — каждый третий короткий). */
async function fingerprint(c: Cfg, multi: "absent" | false): Promise<string> {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const calls: string[] = [];
  const ai = {
    run: (async <S extends AiStep>(step: S, input: AiInput<S>, opts?: Parameters<typeof router.run>[2]) => {
      calls.push(`${step} ${h(input)}`);
      return router.run(step, input, opts);
    }) as typeof router.run,
  };
  const repo = new MemoryInterviewRepo();
  repo.addFamily("fam", "tok", ["kim"]);
  repo.names.set("kim", "Ким Николай Петрович");
  repo.packs.set("fam", c.packs);
  repo.cards.set("kim", { gender: "m", birthYear: 1940 });
  const deps: InterviewDeps = {
    ai,
    repo,
    bank: bankForPacks(c.packs, "ru", { bookAssembler: c.v2 }),
    ...(c.v2 ? { bookAssembler: async () => true } : {}),
    ...(c.fewer ? { fewerCalls: async () => true } : {}),
    ...(c.gaps ? { gapQuestions: async () => true, gapBank: bankForPacks(c.packs, "ru", { bookAssembler: true }) } : {}),
    now: () => Date.parse("2026-12-03T10:00:00Z"),
  };
  // зависимость multiTopic появилась в #688: до неё лишнее поле движок не читает
  const interview = createInterview(multi === "absent" ? deps : ({ ...deps, multiTopic: async () => false } as InterviewDeps));
  const s = await interview.startSession({ familyId: "fam", storytellerId: "kim", mode: "family", token: "tok" });
  const turns: unknown[] = [];
  const nextOf = (r: AnswerResult) => (r.type === "nextQuestion" ? r.question : r.type === "blockDone" ? r.nextQuestion : null);
  const said = (r: AnswerResult) => [r.type, "text" in r ? r.text : null, "bridge" in r ? (r.bridge ?? null) : null];
  let q: { id: string; ru: string } | null = s.question;
  for (let n = 1; q && n <= 90; n++) {
    const reply = KIM_MONOLOGUES.find((m) => m.trigger === q!.id)?.text ?? (c.short && n % 3 === 0 ? "Не помню уже." : KIM_PLAIN);
    let r = await interview.submitAnswer(s.sessionId, { text: reply }, { token: "tok" });
    turns.push([q.id, q.ru, ...said(r)]);
    for (let i = 0; r.type === "followup" && i < 8; i++) {
      r = await interview.submitAnswer(s.sessionId, { text: i % 2 ? "Мама, Тен Анна Петровна, в Уштобе это было, в пятидесятом году, я помню запах риса." : KIM_PLAIN }, { token: "tok" });
      turns.push(["f", ...said(r)]);
    }
    q = nextOf(r);
  }
  const state = (await repo.getSession(s.sessionId))!.state;
  return `${h([turns, calls, state])} · вызовов ИИ ${calls.length}`;
}

describe("#688: флаг multi_topic выключен — входы ИИ, реплики и состояние интервью как до #688", () => {
  it("24 сочетания флагов и пакетов × (нет зависимости | multiTopic → false) — отпечатки коммита 3a6f28e", async () => {
    const got: Record<string, string> = {};
    for (const c of CFGS) {
      const a = await fingerprint(c, "absent");
      const b = await fingerprint(c, false);
      expect(b, `${nameOf(c)}: multiTopic → false отличается от «зависимости нет»`).toBe(a);
      got[nameOf(c)] = a;
    }
    if (process.env.INTERVIEW_FP_WRITE) writeFileSync(FILE, `${JSON.stringify(got, null, 1)}\n`, "utf8");
    expect(got).toEqual(JSON.parse(readFileSync(FILE, "utf8")));
    // сочетания не пустые: интервью действительно шло и звало ИИ
    for (const v of Object.values(got)) expect(Number(v.split("вызовов ИИ ")[1])).toBeGreaterThan(20);
  }, 120_000);
});
