// Л4d (#1315, флаг review_v2): кейсы «Нас понимают?» → eval/asr-cases/<язык>.jsonl. Запуск — workflow asr-cases-export
// (вручную, как reviews-export): выгрузка из базы target → PR с кейсами. Аудио нет и не было (мы его не храним); в кейсе —
// только подсказка ведущего (каталог движка), что распознала модель (heard) и что носитель сказал на самом деле (said).
// ТОЛЬКО С ГАЛОЧКОЙ СОГЛАСИЯ (asrCaseOf: без consent — null) и только где расшифровка ошиблась. Ни токенов ссылок, ни
// инициалов носителя: id кейса — 8 знаков id ссылки и номер карточки. Живых семей здесь нет: это голоса носителей.
//
//   npx tsx eval/asr-cases-export.ts            — нужны NEXT_PUBLIC_SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { asrCaseOf, readN2Answer, type AsrCase } from "@/app/review/_lib/n2/core";
import { langOfPair } from "@/app/review/_lib/v2/core";
import type { ReviewTaskLang } from "@/lib/types";

export const ASR_CASES_DIR = path.join("eval", "asr-cases");

/** Минимальные формы ссылки и карточек — как у хранилища «Проверок» (CheckStore). */
export interface ExportBundle {
  link: { id: string; pair: string; kind: string | null; created_at: string };
  items: { id: string; position: number; model_text: string }[];
  feedback: { item_id: string; paragraph: number; terms: unknown }[];
}

/** Кейсы из заданий «Нас понимают?» (kind asr): только с согласием и только с ошибкой распознавания. */
export function casesOf(bundles: readonly ExportBundle[]): AsrCase[] {
  const out: AsrCase[] = [];
  for (const b of [...bundles].sort((x, y) => x.link.created_at.localeCompare(y.link.created_at))) {
    if (b.link.kind !== "asr") continue;
    const lang = langOfPair(b.link.pair);
    if (!lang) continue;
    for (const i of [...b.items].sort((x, y) => x.position - y.position)) {
      const answer = readN2Answer(b.feedback.find((f) => f.item_id === i.id && f.paragraph === -1)?.terms);
      const c = asrCaseOf({ id: `${b.link.id.slice(0, 8)}-${i.position}`, lang, question: i.model_text, answer });
      if (c) out.push(c);
    }
  }
  return out;
}

const parseLine = (line: string): AsrCase | null => {
  try {
    const c = JSON.parse(line) as AsrCase;
    return typeof c?.id === "string" && typeof c.heard === "string" && typeof c.said === "string" ? c : null;
  } catch {
    return null;
  }
};

/** Слить с уже выгруженными: по id, старые не переписываем (правку руками в jsonl выгрузка не затирает). */
export function mergeCases(existing: readonly AsrCase[], fresh: readonly AsrCase[]): { all: AsrCase[]; added: number } {
  const by = new Map(existing.map((c) => [c.id, c]));
  let added = 0;
  for (const c of fresh)
    if (!by.has(c.id)) {
      by.set(c.id, c);
      added++;
    }
  return { all: [...by.values()].sort((a, b) => a.id.localeCompare(b.id)), added };
}

export const renderJsonl = (cases: readonly AsrCase[]) => (cases.length ? cases.map((c) => JSON.stringify({ id: c.id, lang: c.lang, question: c.question, heard: c.heard, said: c.said })).join("\n") + "\n" : "");

export function readJsonl(file: string): AsrCase[] {
  if (!existsSync(file)) return [];
  return readFileSync(file, "utf8").split("\n").filter(Boolean).map(parseLine).filter((c): c is AsrCase => c !== null);
}

/** Записать по языкам. Возвращает, сколько кейсов добавлено в каждый файл. */
export function writeCases(cases: readonly AsrCase[], root = process.cwd()): Map<ReviewTaskLang, number> {
  const dir = path.join(root, ASR_CASES_DIR);
  const byLang = new Map<ReviewTaskLang, AsrCase[]>();
  for (const c of cases) byLang.set(c.lang, [...(byLang.get(c.lang) ?? []), c]);
  const added = new Map<ReviewTaskLang, number>();
  for (const [lang, fresh] of byLang) {
    const file = path.join(dir, `${lang}.jsonl`);
    const m = mergeCases(readJsonl(file), fresh);
    if (!m.added) continue;
    mkdirSync(dir, { recursive: true });
    writeFileSync(file, renderJsonl(m.all));
    added.set(lang, m.added);
  }
  return added;
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Нужны NEXT_PUBLIC_SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY");
  const [{ createClient }, { SupabaseCheckStore }] = await Promise.all([import("@supabase/supabase-js"), import("@/lib/db/admin/reviews-supabase")]);
  const store = new SupabaseCheckStore(createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }));
  const links = (await store.links()).filter((l) => l.kind === "asr");
  const bundles: ExportBundle[] = [];
  for (const l of links) bundles.push((await store.bundle(l)) as unknown as ExportBundle);
  const cases = casesOf(bundles);
  const added = writeCases(cases);
  const line = added.size ? [...added].map(([l, n]) => `${l}: +${n}`).join(", ") : "новых кейсов нет";
  console.log(`asr-cases-export: заданий ${links.length}, кейсов с согласием и ошибкой ${cases.length}; ${line}`);
  if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, `asr-cases-export: ${line}\n`, { flag: "a" });
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  main().catch((e) => {
    console.error(`asr-cases-export: ${e instanceof Error ? e.message.slice(0, 200) : "ошибка"}`);
    process.exit(1);
  });
}
