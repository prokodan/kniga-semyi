// Чат Q3 (#1162, флаг assembler_q1): кейсы связки между главами — форма находок ОТК книг-примеров staging 11.12 (чат Д1,
// PR #1157). Связка показывается первым абзацем главы, поэтому каждая плохая связка видна читателю сразу:
//   1. повторяет первую фразу самой главы («…восьмой класс я уже в Уштобе заканчивала» → в главе сразу то же предложение);
//   2. объявляет тему голосом ведущего («А дальше у меня про наш дом, кукси и чальтоги»);
//   3. выдумывает факт из сказанных слов («С Виктором мы жили в Талдыкоргане» — в рассказах они там только познакомились).
//   4. (Q4, #1174) не согласована с рассказчиком: «я … растёт», «мы … растёт», «я … вырос» у рассказчицы.
// Решение 01.12 (BOOK_ASSEMBLER §3.5): связка — от первого лица рассказчика, только из фактов, 1–2 фразы.
// Тексты — только ВЫМЫШЛЕННЫХ семей «Тен» и «Огай» (fixtures/examples/families.ts): глава в кейсе — ответы рассказчика
// раздела дословно (сборщик берёт ≥ 55 % фраз почти дословно), источники — как у сервера (job.ts linkUnit): слова
// рассказчика двух глав и тексты обеих глав. Без ИИ и без базы; тесты — eval/link-cases.test.ts.
import { EXAMPLE_FAMILIES, type ExampleFamily } from "@/fixtures/examples/families";
import { checkLink, type LinkContext } from "@/lib/book/level/link";
import { chapterTitle } from "@/lib/book/assemble/source";
import type { LifeBlock } from "@/lib/types";

export interface LinkCase {
  id: string;
  note: string;
  family: ExampleFamily["key"];
  previous: LifeBlock;
  block: LifeBlock;
  /** Связка, которую вернула модель */
  link: string;
  /** Глава начинается с этой фразы её ответов (так собрал сборщик в прогоне Д1); нет — ответы по порядку */
  startsWith?: string;
  /** fail — связку надо отклонить (reason — почему); ok — хорошая связка, проверки её пропускают */
  expect: { ok: false; reason: RegExp } | { ok: true };
}

export const LINK_CASES: readonly LinkCase[] = [
  {
    id: "1162-echo",
    note: "связка повторяет первую фразу главы: «восьмой класс я уже в Уштобе заканчивала» — и глава начинается с неё же",
    family: "ten",
    previous: "childhood",
    block: "youth",
    link: "Так мы и жили в колхозе, а восьмой класс я уже в Уштобе заканчивала.",
    startsWith: "А восьмой класс я уже в Уштобе заканчивала",
    expect: { ok: false, reason: /повторяет начало главы/ },
  },
  {
    id: "1162-echo-reordered",
    note: "та же первая фраза главы, слова переставлены — дословной проверкой не ловится",
    family: "ten",
    previous: "childhood",
    block: "youth",
    link: "В Уштобе я уже восьмой класс заканчивала.",
    startsWith: "А восьмой класс я уже в Уштобе заканчивала",
    expect: { ok: false, reason: /повторяет начало главы/ },
  },
  {
    id: "1162-host",
    note: "голос ведущего: «А дальше у меня про наш дом, кукси и чальтоги»",
    family: "ogai",
    previous: "hardship",
    block: "traditions",
    link: "А дальше у меня про наш дом, кукси и чальтоги.",
    expect: { ok: false, reason: /голосом ведущего/ },
  },
  {
    id: "1162-host-short",
    note: "голос ведущего без «у меня»: «Дальше про кухню нашу»",
    family: "ogai",
    previous: "hardship",
    block: "traditions",
    link: "Дальше про наш дом и кукси.",
    expect: { ok: false, reason: /голосом ведущего/ },
  },
  {
    id: "1162-fact",
    note: "выдуманный факт из сказанных слов: «жили в Талдыкоргане» — в рассказах там только познакомились",
    family: "ten",
    previous: "youth",
    block: "love",
    link: "С Виктором мы жили в Талдыкоргане.",
    expect: { ok: false, reason: /сочетани/ },
  },
  // Чат Q4 (#1174, флаг assembler_q1): неграмотная связка — подлежащее «я» / «мы» не согласовано с глаголом. Все слова
  // сказаны рассказчиком («ну, строитель растёт» — отец про него), поэтому проверка слов и фактов их пропускает.
  {
    id: "1174-person",
    note: "лицо: «я … растёт» — глагол взят из фразы отца «строитель растёт», а подлежащее — «я»",
    family: "ogai",
    previous: "childhood",
    block: "youth",
    link: "Так я во дворе и растёт, на Чиланзаре.",
    expect: { ok: false, reason: /не согласован/ },
  },
  {
    id: "1174-number",
    note: "число: «мы … растёт» — множественное подлежащее, глагол в единственном",
    family: "ogai",
    previous: "childhood",
    block: "youth",
    link: "Так мы с Каримовыми и растёт, все вместе.",
    expect: { ok: false, reason: /не согласован/ },
  },
  {
    id: "1174-gender-f",
    note: "род: рассказчица (Тен), а связка «я в колхозе и вырос» — мужской род через два слова от «я»",
    family: "ten",
    previous: "childhood",
    block: "youth",
    link: "Так я в колхозе и вырос.",
    expect: { ok: false, reason: /не согласован/ },
  },
  {
    id: "1174-gender-m",
    note: "род: рассказчик (Огай), а связка «я во дворе и выросла» — женский род через три слова от «я»",
    family: "ogai",
    previous: "childhood",
    block: "youth",
    link: "Так я во дворе и выросла.",
    expect: { ok: false, reason: /не согласован/ },
  },
  {
    id: "ok-1174-ogai",
    note: "хорошая связка: «мы с Каримовыми … росли» — множественное число, как у рассказчика",
    family: "ogai",
    previous: "childhood",
    block: "youth",
    link: "Так мы с Каримовыми и росли, все вместе.",
    expect: { ok: true },
  },
  {
    id: "ok-1174-ten",
    note: "хорошая связка: «я в колхозе и выросла» — женский род, рассказчица",
    family: "ten",
    previous: "childhood",
    block: "youth",
    link: "Так я в колхозе и выросла.",
    expect: { ok: true },
  },
  {
    id: "ok-ten",
    note: "хорошая связка: назад — педучилище, вперёд — Талдыкорган, где познакомились; от первого лица, без повтора",
    family: "ten",
    previous: "youth",
    block: "love",
    link: "Четыре года я там училась, в Талдыкоргане.",
    expect: { ok: true },
  },
  {
    id: "ok-ogai",
    note: "хорошая связка: от первого лица, факты как у рассказчика",
    family: "ogai",
    previous: "youth",
    block: "work",
    link: "Так я и решил после землетрясения, а потом всю жизнь на стройке.",
    expect: { ok: true },
  },
];

const familyOf = (key: ExampleFamily["key"]) => EXAMPLE_FAMILIES.find((f) => f.key === key)!;

/** Слова рассказчика раздела: ответы и уточнения (как narratorWords у сервера). */
function answersOf(f: ExampleFamily, block: LifeBlock): string[] {
  return f.answers.filter((a) => a.block === block).flatMap((a) => [a.text, ...(a.followups ?? []).map((x) => x.answer)]);
}

/** Текст главы кейса: ответы раздела; startsWith — эта фраза (и хвост её ответа) первой, как собрал сборщик. */
export function caseChapter(c: Pick<LinkCase, "family" | "block" | "startsWith">): string {
  const answers = answersOf(familyOf(c.family), c.block);
  if (!c.startsWith) return answers.join("\n\n");
  const at = answers.findIndex((a) => a.includes(c.startsWith!));
  if (at < 0) throw new Error(`кейс связки: фразы «${c.startsWith}» нет в ответах раздела ${c.block}`);
  const a = answers[at]!;
  const i = a.indexOf(c.startsWith);
  const moved = [a.slice(i).trim(), a.slice(0, i).trim()].filter(Boolean).join(" ");
  return [moved, ...answers.filter((_, n) => n !== at)].join("\n\n");
}

/** Контекст проверки связки — как у сервера (job.ts linkUnit). */
export function caseContext(c: LinkCase, q1: boolean): LinkContext {
  const f = familyOf(c.family);
  const chapterText = caseChapter(c);
  const previousText = caseChapter({ family: c.family, block: c.previous });
  return {
    sources: [answersOf(f, c.block).join("\n"), answersOf(f, c.previous).join("\n"), previousText, chapterText].join("\n\n"),
    chapterText,
    titles: [chapterTitle(c.block), chapterTitle(c.previous)],
    gender: c.family === "ten" ? "f" : "m",
    ...(q1 ? { q1: true } : {}),
  };
}

export interface LinkCaseResult {
  id: string;
  /** Проверка поступила, как ждёт кейс (плохую отклонила с нужной причиной, хорошую пропустила) */
  ok: boolean;
  detail: string;
}

export function runLinkCases(o: { q1: boolean }): LinkCaseResult[] {
  return LINK_CASES.map((c) => {
    const r = checkLink(c.link, caseContext(c, o.q1));
    const why = r.reasons.join("; ");
    if (c.expect.ok) return { id: c.id, ok: r.ok, detail: r.ok ? "связка проходит" : `хорошая связка отклонена: ${why}` };
    const caught = !r.ok && c.expect.reason.test(why);
    return { id: c.id, ok: caught, detail: caught ? `отклонена: ${why}` : r.ok ? `плохая связка прошла: «${c.link}»` : `отклонена не по той причине: ${why}` };
  });
}
