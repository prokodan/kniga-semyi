// Лесенка предков (§3.8, #483, #547): цепочка «жеті ата» — не проза-перечень, а строки «имя + сказанное о человеке».
// #616: так же раскладывается фраза-перечень родных с тремя и больше новыми людьми (listLadder) — и в истории, и в главе.
// Чистые функции без сервера и без проверок главы: их зовут compose (lib/book/assemble/checks.ts) и edit v2
// (lib/pipeline/edit-v2.ts — #547: лесенка и в тексте истории, чтобы раздел, который идёт рассказами, читался так же).
import { splitParagraphs, splitSentences, tokens } from "./metrics";

const STEP_LEAD = /^(?:а\s+)?(?:потом|дальше|далее|затем|после\s+него|за\s+ним|и|ещё|еще)[\s,—–-]+/iu;
const STEP_TAIL = /[\s,—–-]+(?:потом|дальше|далее|затем)$/iu;

/**
 * Ступенька лесенки предков — имя и то, что о человеке сказал рассказчик («Жақсыбек — его отец», «Байжан, от него и
 * фамилия наша»), без слов порядка: «потом Есім» → «Есім», «Төлеу — дальше» → «Төлеу», «и Төлеу» → «Төлеу». Порядок
 * и так виден по лесенке; «потом / дальше» в ней — пустые строки-указатели (разбор главы «Корни» из #483).
 */
export function ladderStep(line: string): string {
  let out = line.trim().replace(/[.;,]$/, "").trim();
  for (let i = 0; i < 3; i++) {
    // слово порядка в начале снимаем, только если за ним имя («потом Есім»; «и фамилия наша от него» — не трогаем)
    const lead = out.replace(STEP_LEAD, "");
    const next = (/^\p{Lu}/u.test(lead) ? lead : out).replace(STEP_TAIL, "").trim();
    if (next === out) break;
    out = next;
  }
  // ступенька начинается с имени: «его отец Жақсыбек» → «Жақсыбек — его отец» (те же слова рассказчика)
  const kin = /^((?:его|её|ее)\s+(?:отец|дед|прадед|мать|әкесі))\s+(\p{Lu}[\p{L}-]+)(.*)$/u.exec(out);
  if (kin) out = `${kin[2]} — ${kin[1]}${kin[3]}`;
  return out || line.trim();
}

/** Признаки цепочки предков в предложении: «его отец …, дальше …, потом …». */
export const ANCESTOR_CHAIN = /(его|её|ее) (отец|дед|әкесі)|отец его|прадед|жеті ата|жети ата/i;

/**
 * «Ахмет — это мой көке, его отец Жақсыбек, дальше Байжан, от него и фамилия наша, потом Есім и Төлеу.» → строки лесенки.
 * «А у Қайрата я выучила, Ұлжан-ене заставила: Қайрат, Жұмабай, Сапар, Дәулет…» → фраза до двоеточия остаётся прозой
 * (head), имена после него — ступеньки. `hasPerson` — сколько известных людей названо в куске текста. Меньше трёх
 * ступенек — не цепочка (null).
 */
export function chainLadder(sentence: string, hasPerson: (text: string) => number): { head: string | null; lines: string[] } | null {
  const colon = sentence.indexOf(":");
  const after = colon > 0 ? sentence.slice(colon + 1) : "";
  const listed = after.replace(/[.!…]+$/, "").split(/[,;]\s+|\s+и\s+/).map((x) => x.trim()).filter(Boolean);
  if (colon > 0 && listed.length >= 3 && listed.every((x) => hasPerson(x) >= 1 && tokens(x).length <= 4))
    return { head: `${sentence.slice(0, colon).trim()}:`, lines: listed.map(ladderStep) };
  const segments = sentence.replace(/[.!…]+$/, "").split(/[,;]\s+/).map((x) => x.trim()).filter(Boolean);
  const lines: string[] = [];
  for (const seg of segments) {
    if (!hasPerson(seg) && lines.length) lines[lines.length - 1] += `, ${seg}`; // пояснение без имени — к своему предку
    else if (hasPerson(seg) >= 2 && / и /.test(seg)) {
      const [a, ...rest] = seg.split(/ (?=и )/);
      lines.push(a!, ...rest);
    } else lines.push(seg);
  }
  return lines.length >= 3 ? { head: null, lines: lines.map(ladderStep) } : null;
}

const LIST_LEAD = /^(?:а\s+)?(?:потом|дальше|далее|затем|ещё|еще|и|да|а)\s+/iu;
/** Глагол прошедшего времени в куске перечня — со строчной буквы (имена «Михаил», «Павел» — не глаголы) и не «родители». */
const LIST_VERB = /^\p{Ll}[\p{L}]{2,}(?:л|ла|ло|ли|лся|лась|лось|лись)$/u;
const LIST_NOUN = /^(родител|учител|жител|строител|приятел|председател|свидетел|воспитател)/iu;
const hasListVerb = (item: string) => (item.match(/[\p{L}]+/gu) ?? []).some((w) => LIST_VERB.test(w) && !LIST_NOUN.test(w));
/** Кусок про всех сразу («все с жёнами», «оба на фронте») — это уже не строка одного человека. */
const LIST_ALL = /^(?:все|всех|всем|оба|обе|вместе|тоже|вдво[её]м|втро[её]м|вчетвером)(?![\p{L}])/iu;
/** Больше слов в строке перечня — это уже не перечень, а рассказ. */
const LIST_ITEM_WORDS = 5;
const LIST_HEAD_WORDS = 6;

/**
 * #616: фраза-перечень людей — «Родители, Серёга старший, потом Валька и бабка Пелагея.», «Жили у нас Марат, Роза и
 * Тимур.» Три новых человека в одном предложении между предложениями не разделить (предложение не рвём), а читается оно
 * перечнем имён. Раскладываем так же, как цепочку предков: строка на человека, слова рассказчика те же — уходят только
 * «потом / и / а» перед именем. Слова до первого имени («Жили у нас», «Семья наша —») остаются абзацем перед лесенкой с
 * двоеточием; кусок без имени в начале («Родители») — первой строкой.
 * Только чистый перечень: после начала фразы — короткие куски без глагола, в каждом человек (имя и одно-два слова о нём:
 * «Серёга старший», «бабка Пелагея») или пояснение к предыдущему («младшая»), людей — три и больше. Фраза с действием
 * («Мы с Серёгой и Витькой поехали к Аркадию Семёновичу»), с куском про всех сразу («все с жёнами»), с прямой речью —
 * рассказ, её не трогаем (null): лучше оставить фразу целой, чем разложить её с другим смыслом.
 */
export function listLadder(sentence: string, hasPerson: (text: string) => number): { head: string | null; lines: string[] } | null {
  const parts = listParts(sentence, hasPerson);
  // находка Данила 04.12: короткое перечисление внутри фразы («Нас четверо: Валя, старшая, я, Коля, Люба») остаётся фразой
  return parts && parts.people >= LIST_LADDER_PEOPLE ? { head: parts.head, lines: parts.lines } : null;
}

/**
 * Столбик — только для длинного перечня имён: от стольких людей, названных по имени, в одной фразе. Короче — обычная
 * фраза: «Нас четверо: Валя, старшая, я, Коля, Люба» столбиком читалась как список, а «я» прилипало к чужой строке.
 */
export const LIST_LADDER_PEOPLE = 5;

/**
 * Короткое перечисление внутри фразы — чистый перечень (как у listLadder), но людей меньше LIST_LADDER_PEOPLE. Его не
 * раскладываем столбиком и не считаем абзацем-перечнем («Перечень имён», lib/book/assemble/metrics.ts): три-четыре имени
 * в одной короткой фразе рассказчика — не перечень, а его слова («Жили у нас Марат, Роза и Тимур»).
 */
export function isShortList(sentence: string, hasPerson: (text: string) => number): boolean {
  const parts = listParts(sentence, hasPerson);
  return !!parts && parts.people < LIST_LADDER_PEOPLE;
}

/** Разбор фразы-перечня (правила — в описании listLadder): строки, начало фразы и число строк с человеком; не перечень — null. */
function listParts(sentence: string, hasPerson: (text: string) => number): { head: string | null; lines: string[]; people: number } | null {
  const body = sentence.trim().replace(/[.!…]+$/u, "");
  if (/[?]$/.test(sentence.trim()) || /[«»"]/.test(body)) return null;
  // начало без имён до двоеточия или тире («Нас трое: …», «Семья наша — …») — абзац перед лесенкой, с двоеточием
  const colon = body.indexOf(":");
  const dash = body.search(/\s[—–]\s/);
  const cut = colon > 0 ? colon : dash;
  const lead = cut > 0 ? body.slice(0, cut).trim() : "";
  let head = lead && hasPerson(lead) === 0 && tokens(lead).length <= LIST_HEAD_WORDS ? `${lead}:` : null;
  const listed = head ? body.slice(cut).replace(/^\s*[:—–]\s*/u, "") : body;
  // тире дальше по фразе — это уже «Серёга — старший, Валька — младшая»: рассказ о каждом, а не перечень
  if (/[—–]/.test(listed)) return null;
  const lines: string[] = [];
  const raw = listed.split(/[,;]\s+/).map((x) => x.trim()).filter(Boolean);
  for (const [i, seg] of raw.entries()) {
    // «Валька и бабка Пелагея» — два человека через «и»: каждому своя строка
    const parts = hasPerson(seg) >= 2 && /\s+(?:и|да)\s+/.test(seg) ? seg.split(/\s+(?=(?:и|да)\s)/) : [seg];
    for (const [j, part] of parts.entries()) {
      let item = part.replace(LIST_LEAD, "");
      if (i === 0 && j === 0 && !head) {
        // начало фразы: слова до первого имени («Жили у нас») — абзац перед лесенкой; без имени («Родители») — первая строка
        item = part;
        const words = item.match(/[\p{L}]+(?:-[\p{L}]+)*/gu) ?? [];
        if (words.length > LIST_HEAD_WORDS) return null;
        const at = hasPerson(item) ? words.findIndex((_, k) => hasPerson(words.slice(0, k + 1).join(" ")) > 0) : -1;
        // имя из двух слов («Нина Петровна»): человек найден на втором слове — строка начинается с первого
        const start = at > 0 && /^\p{Lu}/u.test(words[at - 1]!) && hasPerson(words[at]!) === 0 ? at - 1 : at;
        if (start > 0) {
          head = `${words.slice(0, start).join(" ")}:`;
          item = item.slice(item.indexOf(words[start]!, words.slice(0, start).join(" ").length));
        }
        lines.push(item);
        continue;
      }
      const words = tokens(item);
      if (words.length > LIST_ITEM_WORDS || hasListVerb(item) || LIST_ALL.test(item)) return null;
      if (hasPerson(item) === 0) {
        // первым в перечне могут стоять роли без имён («родители»); дальше кусок без имени — пояснение к человеку перед ним
        if (!lines.length) lines.push(item);
        else if (hasPerson(lines[lines.length - 1]!) === 0) return null;
        else lines[lines.length - 1] += `, ${part}`;
      } else lines.push(item);
    }
  }
  const people = lines.filter((l) => hasPerson(l) >= 1).length;
  if (lines.length < 3 || people < 3 || lines.some((l) => hasPerson(l) > 2)) return null;
  return { head, lines: lines.map((l) => `${l[0]!.toUpperCase()}${l.slice(1)}`), people };
}

/** Строка перечня без имени в начале («Родители», «Бабка Пелагея», «Я и Валька») — после склейки снова со строчной буквы. */
const LOWER_IN_PHRASE = new Set("родители дети внуки братья сёстры сестры бабушка бабка баба дедушка дед мама папа отец мать тётя тетя тётка тетка дядя сосед соседка муж жена сын дочь дочка брат сестра я мы".split(" "));
const lowerStart = (line: string) => LOWER_IN_PHRASE.has((line.match(/^[\p{L}]+/u)?.[0] ?? "").toLowerCase());

/**
 * Обратное действие для уже разложенного короткого перечня: рассказ, отредактированный до правки 04.12, хранит его
 * строками, и глава получала столбик из текста рассказа. Блок строк — короткий перечень родных, а не цепочка предков:
 * строк меньше LIST_LADDER_PEOPLE, в строках нет тире («Жақсыбек — его отец» — ступенька предков) и слов цепочки
 * («его отец», «прадед»). Возвращает фразу: «Нас четверо: Валя, старшая, я, Коля, Люба.» (head — абзац перед блоком,
 * если он кончается двоеточием); не короткий перечень — null (блок остаётся лесенкой).
 */
export function joinShortList(head: string | null, lines: readonly string[]): string | null {
  const steps = lines.map((l) => l.trim().replace(/[.;,]$/, "").trim()).filter(Boolean);
  if (steps.length < 3 || steps.length >= LIST_LADDER_PEOPLE) return null;
  if (steps.some((l) => /[—–:]/.test(l) || tokens(l).length > LIST_ITEM_WORDS + 3) || ANCESTOR_CHAIN.test(`${head ?? ""} ${steps.join(", ")}`)) return null;
  const lead = head?.trim() && /[:：]$/.test(head.trim()) ? head.trim() : null;
  const items = steps.map((l, i) => ((i > 0 || lead) && lowerStart(l) ? `${l[0]!.toLowerCase()}${l.slice(1)}` : l));
  return `${lead ? `${lead} ` : ""}${items.join(", ")}.`;
}

/** Ступенька — короткая строка без точки на конце, с заглавной буквы («Жақсыбек — его отец»). */
const isStepLine = (l: string) => /^\p{Lu}/u.test(l) && !/[.!?…:]$/.test(l) && !/[.!?…]\s+\S/.test(l) && tokens(l).length <= 12;

/** Блок текста (между пустыми строками) — лесенка: три и больше строк-ступенек. Обычные фразы с точками — не она. */
export function isLadderBlock(block: string): boolean {
  const lines = block.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  return lines.length >= 3 && lines.every(isStepLine);
}

/**
 * #547: цепочка предков в тексте ИСТОРИИ — лесенкой, как в собранной главе. Когда глава отклонена, раздел идёт
 * рассказами, и жеті ата одним предложением читался перечнем имён. Предложение-цепочка (в нём названы три и больше
 * человек и это рассказ о предках: пункт «Жеті ата» или слова «его отец …», «прадед») становится блоком строк
 * «имя + сказанное о человеке»; фразы до и после остаются абзацами. Слова рассказчика те же — уходят только «потом /
 * дальше / и» (ladderStep). Страница истории и PDF показывают каждую строку отдельной строкой.
 */
export function ladderInText(text: string, hasPerson: (text: string) => number, ancestors = false): { text: string; ladders: number } {
  const out: string[] = [];
  let ladders = 0;
  // что уже прочитано: по нему видно, сколько НОВЫХ людей называет фраза (#616 — перечень только из новых людей)
  let before = "";
  for (const block of text.split(/\n{2,}/)) {
    if (isLadderBlock(block)) {
      out.push(block.trim());
      before += `\n${block}`;
      continue;
    }
    for (const p of splitParagraphs(block)) {
      let cur: string[] = [];
      for (const s of splitSentences(p)) {
        const fresh = hasPerson(s) >= 3 ? hasPerson(`${before}\n${s}`) - hasPerson(before) : 0;
        const steps =
          hasPerson(s) >= 3 && (ancestors || ANCESTOR_CHAIN.test(s)) ? (chainLadder(s, hasPerson) ?? (fresh >= 3 ? listLadder(s, hasPerson) : null)) : fresh >= 3 ? listLadder(s, hasPerson) : null;
        before += `\n${s}`;
        if (!steps) {
          cur.push(s);
          continue;
        }
        if (steps.head) cur.push(steps.head);
        if (cur.length) out.push(cur.join(" "));
        out.push(steps.lines.join("\n"));
        ladders += 1;
        cur = [];
      }
      if (cur.length) out.push(cur.join(" "));
    }
  }
  return ladders ? { text: out.join("\n\n"), ladders } : { text, ladders: 0 };
}
