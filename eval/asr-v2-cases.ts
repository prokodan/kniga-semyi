// asr_v2 (флаг asr_v2): кейсы eval «до / после» на ошибки расшифровки со staging 05.12 (корё-семья). Без аудио и без ИИ —
// как кейсы #418 (eval/asr-cases.ts): проверяем, есть ли у модели всё, чтобы написать слово правильно.
//   до     — живая расшифровка как сейчас (флаг выключен): prompts/transcribe.md, вход без context;
//   живая  — с флагом: + prompts/transcribe.context.md и context.question / context.prev во входе;
//   книга  — с флагом: вторая расшифровка, prompts/transcribe_book.md + вопрос, прошлые ответы, hints, словарь семьи.
// На настоящем аудио (живая против книжной на одних и тех же записях) — отдельный замер на staging (issue в PR).
// Аудио живых семей сюда не кладём никогда.
import { readFileSync } from "node:fs";
import path from "node:path";
import { inputSchemas } from "@/lib/ai/types";
import { promptAddenda } from "@/lib/ai/prompts";
import { nameHints } from "@/lib/interview/names";

export interface AsrV2Case {
  id: string;
  /** Что сказано */
  said: string;
  /** Как записала живая расшифровка на staging */
  heard: string;
  /** Вопрос, на который отвечали (context.question / question) */
  question: string;
  /** Конец прошлого ответа (context.prev) */
  prev: string;
  /** Как правильно — должно быть в правиле промпта (дословно) */
  rule: string;
  /** Как неправильно — промпт называет и ошибку, чтобы модель её не повторила (дословно; нет — не проверяем) */
  wrong?: string;
}

export const ASR_V2_CASES: AsrV2Case[] = [
  {
    id: "tovarnyak",
    said: "в товарняке",
    heard: "в Торнике",
    question: "Как вашу семью везли в Казахстан?",
    prev: "…а в тридцать седьмом всех корейцев с Дальнего Востока выселили.",
    rule: "в товарняке",
    wrong: "в Торнике",
  },
  {
    id: "god-vek",
    said: "в тридцать седьмом году",
    heard: "в тридцать седьмом веке",
    question: "Что вы помните о переселении?",
    prev: "…отец работал на рыбных промыслах под Посьетом.",
    rule: "в тридцать седьмом году",
    wrong: "веке",
  },
  {
    id: "sovhoz",
    said: "совхоз",
    heard: "Софрос",
    question: "Где работали ваши родители?",
    prev: "…приехали в Уштобе, жили в землянке.",
    rule: "совхоз",
    wrong: "Софрос",
  },
  {
    id: "ten",
    said: "Тен Галина",
    heard: "Тэнг Галина",
    question: "Кто был с вами в бригаде?",
    prev: "…рис сажали, бригада была большая.",
    rule: "Тен",
    wrong: "Тэнг",
  },
];

export type AsrV2Mode = "before" | "live" | "book";

function prompt(file: string): string {
  return readFileSync(path.join(process.cwd(), "prompts", file), "utf8");
}

/** Текст промпта, который получит модель в режиме: до — transcribe.md; живая — + дополнение по context; книга — transcribe_book.md. */
export function promptFor(mode: AsrV2Mode, c: AsrV2Case): string {
  if (mode === "book") return prompt("transcribe_book.md");
  const input = inputSchemas.transcribe.parse({
    audioBase64: "AA",
    mimeType: "audio/webm",
    durationSec: 30,
    ...(mode === "live" ? { context: { question: c.question, prev: c.prev } } : {}),
  });
  return [prompt("transcribe.md"), ...promptAddenda("transcribe", input).map((a) => prompt(`transcribe.${a}.md`))].join("\n\n");
}

export interface AsrV2Result {
  id: string;
  mode: AsrV2Mode;
  ok: boolean;
  missing: string[];
}

/** Один кейс в режиме: чего не хватает модели расшифровки (пусто — слово выйдет правильно, если прозвучало внятно). */
export function checkAsrV2Case(c: AsrV2Case, mode: AsrV2Mode): AsrV2Result {
  const missing: string[] = [];
  const text = promptFor(mode, c);
  if (!text.includes(c.rule)) missing.push(`правило «${c.rule}»`);
  if (c.wrong && !text.includes(c.wrong)) missing.push(`ошибка «${c.wrong}» не названа`);
  // контекст: у живой — во входе context, у книги — вопрос в своём поле (входы проверяет схема)
  if (mode === "live" && !/context/.test(text)) missing.push("промпт не знает про context");
  if (mode === "book") {
    const input = inputSchemas.transcribe_book.safeParse({
      audioBase64: "AA",
      mimeType: "audio/webm",
      durationSec: 30,
      hints: nameHints({ storytellerName: "Тен Галина Петровна" }),
      question: c.question,
      prev: [c.prev],
    });
    if (!input.success) missing.push("вход transcribe_book не по схеме");
    if (!/question/.test(text) || !/prev/.test(text)) missing.push("промпт не знает про question / prev");
  }
  return { id: c.id, mode, ok: missing.length === 0, missing };
}

export function runAsrV2Cases(cases: AsrV2Case[] = ASR_V2_CASES): Record<AsrV2Mode, AsrV2Result[]> {
  return {
    before: cases.map((c) => checkAsrV2Case(c, "before")),
    live: cases.map((c) => checkAsrV2Case(c, "live")),
    book: cases.map((c) => checkAsrV2Case(c, "book")),
  };
}

/**
 * Блок для комментария eval на PR: «до → живая → книга» по каждому кейсу. 🟢 — книга закрывает все кейсы, 🟡 — нет
 * (никогда не 🔴: это не факты главы, а то, что есть у модели расшифровки).
 */
export function renderAsrV2Cases(cases: AsrV2Case[] = ASR_V2_CASES): string {
  const r = runAsrV2Cases(cases);
  const n = (m: AsrV2Mode) => r[m].filter((x) => x.ok).length;
  const mark = (x: AsrV2Result) => (x.ok ? "✅" : `❌ ${x.missing.join(", ")}`);
  const head = `${n("book") === cases.length ? "🟢" : "🟡"} Расшифровка asr_v2 (без аудио, ошибки staging 05.12): до ${n("before")} из ${cases.length} → живая с контекстом ${n("live")} из ${cases.length}, книжная ${n("book")} из ${cases.length}`;
  const rows = cases.map((c, i) => `| ${c.id} | «${c.said}» (было «${c.heard}») | ${mark(r.before[i]!)} | ${mark(r.live[i]!)} | ${mark(r.book[i]!)} |`);
  return [head, "", "| Кейс | Сказано | До (флаг выкл) | Живая (флаг) | Книжная (флаг) |", "| --- | --- | --- | --- | --- |", ...rows].join("\n");
}
