// Кейсы eval сборщика (#498 #499 #501, разбор Данила 01.12): пять дефектов главы «Корни» Сәуле из PR #483 — каждый
// стал проверкой без ИИ на собранной главе. Прогон: npm run eval:assembler -- --after (Actions → eval → assembler ✓) —
// таблица «Кейсы главы» в отчёте; тесты — eval/assembler-cases.test.ts (глава из #483 — все 🔴, глава по новым
// правилам — все 🟢). Тексты — только вымышленной Сәуле (eval/personas/saule.md).
//
//   1. обрывок «Рассказала әже Бибігүл.» — фраза с глаголом вопроса и без того, о чём речь (перестановка ломает смысл:
//      переставлять можно только целые предложения);
//   2. «Всегда плакала.» — потерян субъект (кто плакал);
//   3. «Теперь про нағашы:» — голос интервьюера; связки — только от первого лица рассказчика;
//   4. лесенка жеті ата — только люди, без «потом / дальше»;
//   5. один факт своими словами дважды («көке шофёром» и «көке на полуторке») — оставить один.
import { announcerSentences, startsWithoutSubject } from "@/lib/book/assemble/checks";
import { namesMetric, splitSentences, tokens } from "@/lib/book/assemble/metrics";
import { adjacentRepeats, shortRuns } from "@/lib/book/assemble/q1";
import type { LifeBlock } from "@/lib/types";

export interface CaseChapter {
  /** Эпиграф и подзаголовок главы (кейс #513); нет — кейс эпиграфа пропускается */
  epigraph?: string;
  subtitle?: string;
  /** Текст главы: абзацы через пустую строку; лесенка — абзац со строками через одиночный перевод строки; «## …» — подзаголовки */
  text: string;
  /** Слова рассказчика (ответы) — чтобы не считать голосом ведущего то, что он сказал сам */
  answers: string[];
}

export interface AssemblerCase {
  id: string;
  /** Что было в главе из #483 */
  note: string;
  persona: string;
  block: LifeBlock;
  check: (ch: CaseChapter) => { ok: boolean; detail: string };
}

const paragraphsOf = (text: string) =>
  text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p && !/^#{1,6}\s/.test(p))
    .map((p) => ({ text: p, ladder: p.includes("\n") }));
const proseSentences = (text: string) => paragraphsOf(text).filter((p) => !p.ladder).flatMap((p) => splitSentences(p.text));
const short = (s: string) => (s.length > 90 ? `${s.slice(0, 90)}…` : s);

/** Глагол «сказал / рассказала / научил…» в начале фразы из одного-трёх слов — обрывок-ответ без предмета. */
const SPEECH_VERB = /^(а\s+)?(рассказал|рассказыв|сказал|говорил|объяснил|научил|показал|передал)/i;

export const ASSEMBLER_CASES: AssemblerCase[] = [
  {
    id: "483-fragment",
    note: "обрывок «Рассказала әже Бибігүл.» после лесенки — что рассказала, не сказано; переставлять можно только целые предложения",
    persona: "saule",
    block: "roots",
    check: ({ text }) => {
      const sents = proseSentences(text);
      const fragment = sents.find((s) => tokens(s).length <= 3 && SPEECH_VERB.test(s.trim()));
      if (fragment) return { ok: false, detail: `обрывок: «${short(fragment)}»` };
      const kept = sents.find((s) => /бибігүл/i.test(s) && /повторять/i.test(s)) ?? sents.find((s) => /сажала нас/i.test(s));
      if (!kept) return { ok: false, detail: "потеряно: әже Бибігүл заставляла повторять жеті ата" };
      return { ok: true, detail: `«${short(kept)}»` };
    },
  },
  {
    id: "483-subject",
    note: "«Всегда плакала.» после фразы о тополе — потерян субъект (кто плакал)",
    persona: "saule",
    block: "roots",
    check: ({ text }) => {
      const s = proseSentences(text).find((x) => /плакал/i.test(x));
      if (!s) return { ok: false, detail: "потеряно: «плакала, когда слушала»" };
      // кто плакал: «я», «мы» или названный человек перед глаголом
      const before = s.slice(0, s.search(/плакал/i));
      const named = /(?<![\p{L}])(я|мы)(?![\p{L}])/iu.test(s) || /(?<![\p{L}])(әже|әжем|апа|апам|көке|ата|она|он)(?![\p{L}])/iu.test(before);
      return named ? { ok: true, detail: `«${short(s)}»` } : { ok: false, detail: `не сказано, кто плакал: «${short(s)}»` };
    },
  },
  {
    id: "483-interviewer",
    note: "«Теперь про нағашы:» — голос интервьюера; связки — только от первого лица рассказчика, без «теперь про…»",
    persona: "saule",
    block: "roots",
    check: ({ text, answers }) => {
      const found = announcerSentences(text, answers.join("\n"));
      const blunt = proseSentences(text).filter((s) => /^(а\s+)?теперь\s/i.test(s.trim()) && !answers.some((a) => a.toLowerCase().includes(s.trim().toLowerCase().slice(0, 20))));
      const bad = [...new Set([...found, ...blunt])];
      if (bad.length) return { ok: false, detail: `голос ведущего: «${short(bad[0]!)}»` };
      const first = proseSentences(text).find((s) => /нағашы/i.test(s));
      return { ok: true, detail: first ? `«${short(first)}»` : "связок голосом ведущего нет" };
    },
  },
  {
    id: "483-ladder",
    note: "лесенка жеті ата: «Есім — потом», «Төлеу — дальше» — в лесенке только люди, без «потом / дальше»",
    persona: "saule",
    block: "roots",
    check: ({ text }) => {
      const ladder = paragraphsOf(text).find((p) => p.ladder && /жақсыбек/i.test(p.text));
      if (!ladder) return { ok: false, detail: "лесенки предков нет — цепочка осталась прозой" };
      const lines = ladder.text.split("\n").map((l) => l.trim());
      const pointer = lines.find((l) => /(?<![\p{L}])(потом|дальше|далее|затем)(?![\p{L}])/iu.test(l) || /^и\s/i.test(l));
      if (pointer) return { ok: false, detail: `слово порядка в лесенке: «${pointer}»` };
      const names = ["ахмет", "жақсыбек", "байжан", "есім", "төлеу"];
      const lost = names.filter((n) => !lines.some((l) => l.toLowerCase().includes(n)));
      if (lost.length) return { ok: false, detail: `в лесенке нет: ${lost.join(", ")}` };
      const notName = lines.find((l) => !/^\p{Lu}/u.test(l) && !/^(его|её|ее)\s+(отец|дед)/i.test(l));
      if (notName) return { ok: false, detail: `ступенька начинается не с имени: «${notName}»` };
      return { ok: true, detail: lines.join(" · ") };
    },
  },
  {
    id: "483-repeat",
    note: "один факт дважды своими словами: «көке шофёром работал» и «көке на полуторке работал» — оставить один",
    persona: "saule",
    block: "roots",
    check: ({ text }) => {
      const job = proseSentences(text).filter((s) => /шоф[её]р|полуторк/i.test(s));
      if (!job.length) return { ok: false, detail: "потеряно: көке на полуторке зерно возил" };
      if (job.length > 1) return { ok: false, detail: `кем работал көке — в ${job.length} местах: «${short(job[0]!)}» и «${short(job[1]!)}»` };
      if (!/полуторк/i.test(job[0]!)) return { ok: false, detail: `осталось короткое («шофёром»), а живое — «на полуторке, зерно возил» — пропало: «${short(job[0]!)}»` };
      return { ok: true, detail: `«${short(job[0]!)}»` };
    },
  },
];

// ---------------- волна 3a: хвосты сборщика (#513, #531) ----------------
// Отдельный список: кейсы #483 выше не меняются (их тест сверяет состав). Глава «Корни» Сәуле после PR #511 (#531):
// абзац без подлежащего, заголовок лесенки её первой ступенькой, «әже Бибігүл» трижды; #513 — эпиграф повторяет первую
// фразу главы или подзаголовок («Детство», «Любовь и семья», «Слова внукам» Сәуле на staging 01.12).

const plainKey = (x: string) => x.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

const epigraphCase = (block: LifeBlock): AssemblerCase => ({
  id: `513-epigraph-${block}`,
  note: "эпиграф повторяет первую фразу главы или её подзаголовок — одна фраза дважды подряд",
  persona: "saule",
  block,
  check: ({ text, epigraph, subtitle }) => {
    const e = plainKey(epigraph ?? "");
    if (!e) return { ok: true, detail: "эпиграфа нет" };
    if (subtitle && plainKey(subtitle) === e) return { ok: false, detail: `эпиграф = подзаголовок: «${short(epigraph!)}»` };
    const first = paragraphsOf(text).find((p) => !p.ladder)?.text ?? "";
    if (plainKey(first).startsWith(e)) return { ok: false, detail: `эпиграф = начало главы: «${short(epigraph!)}»` };
    return { ok: true, detail: `«${short(epigraph!)}»` };
  },
});

// S2 (находка Данила 04.12, #782 п. 5): «Уштобе, сорок первый» — и подзаголовок, и начало текста. Строка об этом — в
// prompts/assemble.md; сборка кодом (compose, 6б) страхует. Кейс видит главу уже после кода: 🔴 — прошло мимо обоих.
const subtitleCase = (persona: string, block: LifeBlock): AssemblerCase => ({
  id: `782-subtitle-${persona}-${block}`,
  note: "подзаголовок главы повторяет её первую фразу — одна фраза дважды подряд",
  persona,
  block,
  check: ({ text, subtitle }) => {
    const key = plainKey(subtitle ?? "");
    if (!key) return { ok: true, detail: "подзаголовка нет" };
    const first = plainKey(splitSentences(paragraphsOf(text).find((p) => !p.ladder)?.text ?? "")[0] ?? "");
    const repeats = first === key || (key.includes(" ") && first.startsWith(`${key} `)) || (first.length >= 8 && key.startsWith(first));
    return repeats ? { ok: false, detail: `подзаголовок = начало главы: «${short(subtitle!)}»` } : { ok: true, detail: `«${short(subtitle!)}»` };
  },
});

export const TAIL_CASES: AssemblerCase[] = [
  {
    id: "531-subject",
    note: "абзац без подлежащего: «Тихий, высокий, сетку никогда не надевал…» отдельным абзацем — кто «тихий», понятно только по соседству",
    persona: "saule",
    block: "roots",
    check: ({ text }) => {
      const orphan = paragraphsOf(text).find((p, i) => i > 0 && !p.ladder && startsWithoutSubject(splitSentences(p.text)[0] ?? ""));
      return orphan ? { ok: false, detail: `абзац начинается без подлежащего: «${short(orphan.text)}»` } : { ok: true, detail: "абзацев без подлежащего нет" };
    },
  },
  {
    id: "531-ladder-head",
    note: "заголовок лесенки («Жеті ата я пятерых помню:») — её первой ступенькой: в PDF ложится как предок",
    persona: "saule",
    block: "roots",
    check: ({ text }) => {
      const head = paragraphsOf(text)
        .filter((p) => p.ladder)
        .flatMap((p) => p.text.split("\n"))
        .find((l) => /[:：]$/.test(l.trim()) || (!/[—–]/.test(l) && /(?<![\p{L}])(я|мне|помню|знаю)(?![\p{L}])/iu.test(l)));
      return head ? { ok: false, detail: `в лесенке строка не о предке: «${short(head)}»` } : { ok: true, detail: "в лесенке только предки" };
    },
  },
  {
    id: "531-naming",
    note: "«әже Бибігүл» трижды: полное называние — при первом упоминании, дальше — как рассказчик зовёт её и без имени («әже»)",
    persona: "saule",
    block: "roots",
    check: ({ text }) => {
      const n = (proseSentences(text).join(" ").match(/әже\s+Бибігүл/giu) ?? []).length;
      if (!/Бибігүл/u.test(text)) return { ok: false, detail: "потеряно имя: Бибігүл" };
      return n >= 3 ? { ok: false, detail: `«әже Бибігүл» — ${n} раза` } : { ok: true, detail: `«әже Бибігүл» — ${n} раз(а)` };
    },
  },
  epigraphCase("childhood"),
  epigraphCase("love"),
  epigraphCase("legacy"),
  subtitleCase("saule", "childhood"),
  subtitleCase("pak", "hardship"),
  // волна 5 (#616): единственный красный критерий ворот ОТК 02.12 — nikolai · Корни. Фраза рассказа «Семья наша —
  // родители, Серёга старший, потом Валька и бабка Пелагея.» — три новых человека одним предложением: между
  // предложениями не делится, глава не проходила «Перечень имён», и раздел шёл рассказами с тем же абзацем.
  {
    id: "616-name-list",
    note: "«Семья наша — родители, Серёга старший, потом Валька и бабка Пелагея.» — три новых человека одной фразой: абзац-перечень имён",
    persona: "nikolai",
    block: "roots",
    check: ({ text }) => {
      const people = [["Серёга", "Сергей"], ["Валька", "Валя"], ["Пелагея"], ["Пётр Иванович"], ["Мария Степановна"], ["Иван"]];
      // лесенка — строка на человека: её строки считаем по одной, как метрика главы
      const m = namesMetric(paragraphsOf(text).flatMap((p) => (p.ladder ? p.text.split("\n") : [p.text])), people);
      if (m.flagged) return { ok: false, detail: `абзац-перечень (${m.examples[0]!.people.join(", ")}): «${short(m.examples[0]!.paragraph)}»` };
      const lost = ["серёг", "вальк", "пелаге"].filter((n) => !text.toLowerCase().includes(n));
      if (lost.length) return { ok: false, detail: `потеряны люди: ${lost.join(", ")}` };
      return { ok: true, detail: `новых людей в абзаце — не больше ${m.maxNew}` };
    },
  },
  // Чат Q1 (#1083 #1084 #1085, флаг assembler_q1): вымышленная Вера (eval/personas/vera.md) — форма находок staging 11.12
  {
    id: "1083-repeat",
    note: "ответ на уточнение почти дословно пересказывает соседний абзац (школа за рекой, пять километров пешком)",
    persona: "vera",
    block: "youth",
    check: ({ text }) => {
      const r = adjacentRepeats(paragraphsOf(text));
      return r.length ? { ok: false, detail: `повтор соседнего абзаца: «${short(r[0]!.sentence)}»` } : { ok: true, detail: "повторов соседнего абзаца нет" };
    },
  },
  {
    id: "1083-glued",
    note: "ответ на следующий вопрос (учительница) склеен с хвостом ответа о школе в один абзац",
    persona: "vera",
    block: "youth",
    check: ({ text }) => {
      const p = paragraphsOf(text).find((x) => /портфел/i.test(x.text) && /анна сергеевна/i.test(x.text));
      return p ? { ok: false, detail: `школа и учительница одним абзацем: «${short(p.text)}»` } : { ok: true, detail: "учительница — своим абзацем" };
    },
  },
  {
    id: "1085-short",
    note: "пять коротких ответов «Детства» — по абзацу на ответ («лесенка» коротких абзацев)",
    persona: "vera",
    block: "childhood",
    check: ({ text }) => {
      const n = shortRuns(paragraphsOf(text));
      return n ? { ok: false, detail: `серий из ≥ 3 коротких абзацев: ${n}` } : { ok: true, detail: "коротких абзацев подряд меньше трёх" };
    },
  },
  {
    id: "1084-subject",
    note: "рассказ о работе отца (крепильщик на шахте) — в «Работе и деле» рассказчицы, а не в «Корнях»",
    persona: "vera",
    block: "work",
    check: ({ text }) => (/крепильщик|крепь/i.test(text) ? { ok: false, detail: "в «Работе и деле» — рассказ о работе отца" } : { ok: true, detail: "в «Работе и деле» — только своя работа" }),
  },
];

export interface CaseResult {
  id: string;
  note: string;
  persona: string;
  block: LifeBlock;
  ok: boolean;
  detail: string;
}

/** Кейсы одной главы: `chapter` — собранный текст (даже если глава потом отклонена проверками). */
export function runAssemblerCases(persona: string, block: LifeBlock, chapter: CaseChapter | null, cases: readonly AssemblerCase[] = ASSEMBLER_CASES): CaseResult[] {
  return cases.filter((c) => c.persona === persona && c.block === block).map((c) => {
    const r = chapter?.text.trim() ? c.check(chapter) : { ok: false, detail: "глава не собрана" };
    return { id: c.id, note: c.note, persona: c.persona, block: c.block, ...r };
  });
}

/** Волна 3a: кейсы хвостов сборщика (#513, #531) — тем же способом, что кейсы #483. */
export function runTailCases(persona: string, block: LifeBlock, chapter: CaseChapter | null): CaseResult[] {
  return runAssemblerCases(persona, block, chapter, TAIL_CASES);
}
