// Волна 3a (docs/v2/BOOK_ASSEMBLER.md §3.7, §3.8, флаг book_assembler): связка между главами — 1–2 фразы от первого
// лица рассказчика в начале главы, чтобы книга читалась как книга, а не как набор глав.
// Модель — существующий шаг assemble с полем `link` во входе (свой промпт prompts/assemble.link.md, тот же маршрут и
// та же модель, что собирает главы). Модели не доверяем: связку проверяет КОД (checkLink) — в ней нет ни одного имени,
// места, года, числа и ни одного значимого слова, которых рассказчик не говорил в этих двух главах; она от первого лица
// и не звучит голосом ведущего («Теперь про детство…»). Не прошла (и после одного повтора) — глава выходит БЕЗ связки:
// это не отказ главы. Связка — отдельное поле book_chapters.link: текст главы, её проверки, «Голос» и порядок историй
// не меняются. Чистые функции: их вызывают сервер (job.ts) и eval.
import type { AiInput } from "@/lib/ai/types";
import { OTK_THRESHOLDS } from "@/lib/otk/spec";
import { yearsRu } from "@/lib/pipeline/years";
import type { LifeBlock } from "@/lib/types";
import { announcerSentences } from "../assemble/checks";
import { digitYears, rulesOf, type AssembleLang, type ChapterLang } from "../assemble/lang-rules";
import { fold, splitSentences, tokens } from "../assemble/metrics";
import { chapterTitle, type ChapterSource } from "../assemble/source";

export { LINK_VERSION, NO_LINK, linkHash, linkable, nextChapter, previousChapter } from "./link-key";

/** Связка — короткая: не больше стольких слов и предложений. */
export const LINK_MAX_WORDS: number = OTK_THRESHOLDS.linkMaxWords;
export const LINK_MAX_SENTENCES: number = OTK_THRESHOLDS.linkMaxSentences;

/** Всё, что рассказчик сказал в главе: тексты историй, его ответы, заголовки и яркие фразы историй. */
export function narratorWords(src: Pick<ChapterSource, "stories">): string {
  return src.stories.map((s) => [s.text, ...s.answers, s.title, s.quote].join("\n")).join("\n\n");
}

const tail = (text: string, max: number) => {
  const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const out: string[] = [];
  let n = 0;
  for (const p of paragraphs.reverse()) {
    if (out.length && n + p.length > max) break;
    out.unshift(p.slice(-max));
    n += p.length;
  }
  return out.join("\n\n");
};
const head = (text: string, max: number) => {
  const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const out: string[] = [];
  let n = 0;
  for (const p of paragraphs) {
    if (out.length && n + p.length > max) break;
    out.push(p.slice(0, max));
    n += p.length;
  }
  return out.join("\n\n");
};

export interface LinkSource {
  /** Глава, которой нужна связка */
  src: Pick<ChapterSource, "block" | "storytellerName" | "gender">;
  /** Её текст, как читает читатель */
  chapterText: string;
  previousBlock: LifeBlock;
  /** Текст предыдущей главы */
  previousText: string;
  /**
   * Л2b-2 (#1305, флаг book_any_lang): язык глав, если это не русский, — связка пишется на нём: к prompts/assemble.link.md
   * дописывается prompts/assemble.<lang>.md (как у сборки главы). Нет поля — вход и ключ ai_cache связки прежние.
   */
  lang?: AssembleLang;
}

/** Вход шага assemble для связки: начало этой главы (stories) и конец предыдущей (link). */
export function linkInput(o: LinkSource, retryNote?: string | null): AiInput<"assemble"> {
  return {
    storytellerName: o.src.storytellerName,
    gender: o.src.gender,
    block: o.src.block,
    chapterTitle: chapterTitle(o.src.block),
    stories: [{ id: "s1", question: "", title: "", text: head(o.chapterText, 1600) || o.chapterText.slice(0, 1600), quote: "" }],
    link: { previousTitle: chapterTitle(o.previousBlock), previousEnd: tail(o.previousText, 1400) || o.previousText.slice(-1400) },
    ...(retryNote ? { retry_note: retryNote.slice(0, 1200) } : {}),
    ...(o.lang ? { lang: o.lang } : {}),
  };
}

// ---------------- проверка связки кодом ----------------

/**
 * Служебные слова связки — не «новое содержание»: местоимения, союзы, слова времени и порядка и несколько глаголов
 * перехода без фактов («детство моё прошло…», «потом началась…»). Имён, мест, чисел и оценок здесь нет.
 */
const LINK_WORDS = new Set(
  (
    "потом после позже раньше сначала затем тогда когда теперь дальше далее тоже также только уже еще вот так там тут здесь туда оттуда потому поэтому " +
    "чтобы если хотя пока лишь даже ведь были была было был будет есть стала стал стали стало этот эта это эти этого этой этом этих того той том тех " +
    "такой такая такие такое который которая которые которое мой моя мое мои моего моей моему моем моих моим мою наш наша наше наши нашего нашей нашем " +
    "наших нашим нашу свой своя свое свои своей своего своих своем меня мне мной нас нам нами она они его них ним ней него нее все всего всех всем " +
    "очень совсем самый самая самое самые сама сами годы года году годам годах лет время времени времена жизнь жизни жизнью помню помнится " +
    "началась началось начался начались прошло прошли прошла прошел пришло пришла пришел пришли настало настала настали выросла вырос выросли " +
    "шло шла шли была бывало однажды вскоре скоро между тем снова опять"
  )
    .split(/\s+/)
    .map((w) => fold(w).slice(0, 5)),
);

const FIRST_PERSON = new Set(
  "я мне меня мной мы нас нам нами мой моя мое мои моего моей моему моем моих моим мою наш наша наше наши нашего нашей нашем наших нашим нашу".split(" "),
);
/** Голос составителя книги, а не рассказчика. */
const EDITOR_VOICE = /(?<![\p{L}])(глав[аеуыой]{1,2}|раздел[аеу]?|читател\p{L}*|книг[аеиу]|расскаж\p{L}*|рассказчи\p{L}*|поговорим|перейд[её]м)(?![\p{L}])/iu;
const stem5 = (w: string) => fold(w).slice(0, Math.max(3, Math.min(5, fold(w).length - 1)));
const plain = (s: string) => fold(s).replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export interface LinkContext {
  /** Всё, что рассказчик сказал в двух главах (narratorWords обеих) */
  sources: string;
  /** Текст этой главы — связка не должна повторять её начало */
  chapterText: string;
  /** Названия двух разделов: их слова («детство», «юность») в связке допустимы */
  titles: readonly string[];
  gender: "f" | "m" | null;
  /**
   * Чат Q3 (#1162, флаг assembler_q1): строже — связка не повторяет начало главы (и пересказом), не говорит голосом
   * ведущего («А дальше у меня про…»), а имя или место в ней стоит только в том сочетании, в каком его сказал рассказчик.
   * Чат Q4 (#1174, тот же флаг): сказуемое при «я» / «мы» согласовано — первое лицо, число, род по полу рассказчика.
   * Нет поля — проверка прежняя.
   */
  q1?: boolean;
  /**
   * Л2b-2 (#1305, флаг book_any_lang): язык связки. Нет поля или ru — русские правила, как раньше. kk / ko / en / uk —
   * служебные слова, первое лицо, голос ведущего и составителя — из lib/book/assemble/lang-rules.ts; годы — только
   * цифрами; род глагола при «я» и согласование (Q4) не проверяются: это русская морфология.
   */
  lang?: ChapterLang;
}

// ---------------- Q3 (#1162, флаг assembler_q1) ----------------

const slice5 = (w: string) => fold(w).slice(0, 5);
/** Значимое слово связки: от четырёх букв, не служебное слово перехода. */
const significant = (w: string) => fold(w).length >= 4 && !LINK_WORDS.has(slice5(w));
/** Слова фразы как основы: и по пяти буквам, и короткой основой (stem5) — «жили» ~ «жила», «Уштобе» ~ «Уштобе». */
const stemsOf = (s: string) => {
  const ws = s.match(/[\p{L}]+/gu) ?? [];
  return new Set([...ws.map(slice5), ...ws.map(stem5)]);
};
const inStems = (w: string, set: ReadonlySet<string>) => set.has(slice5(w)) || set.has(stem5(w));

/** Сколько первых фраз главы связка не должна повторять: она стоит прямо перед ними. */
export const LINK_ECHO_SENTENCES = 2;

/**
 * Связка повторяет начало главы (#1162): с одной из первых фраз главы у неё общий кусок от четырёх слов подряд (из них
 * ≥ 2 значимых) или почти все её значимые слова (≥ 3 и ≥ 60 %) — из этой фразы, в любом порядке. Возвращает фразу главы
 * или null. Без ИИ; зовут checkLink (с флагом) и ОТК уровня книги.
 */
export function linkEchoesStart(link: string, chapterText: string): string | null {
  const firstParagraph = chapterText.split(/\n{2,}/).map((p) => p.trim()).find((p) => p && !/^#{1,6}\s/.test(p)) ?? "";
  const start = splitSentences(firstParagraph.replace(/\n/g, " ")).slice(0, LINK_ECHO_SENTENCES);
  const linkWords = link.match(/[\p{L}]+/gu) ?? [];
  const linkSig = [...new Set(linkWords.filter(significant).map(slice5))];
  for (const sentence of start) {
    const seq = (sentence.match(/[\p{L}]+/gu) ?? []).map(slice5).join(" ");
    for (let i = 0; i + 4 <= linkWords.length; i++) {
      const run = linkWords.slice(i, i + 4);
      if (run.filter(significant).length >= 2 && ` ${seq} `.includes(` ${run.map(slice5).join(" ")} `)) return sentence;
    }
    const have = stemsOf(sentence);
    const shared = linkSig.filter((w) => have.has(w) || have.has(w.slice(0, Math.max(3, w.length - 1))));
    if (shared.length >= 3 && shared.length / linkSig.length >= 0.6) return sentence;
  }
  return null;
}

/**
 * Голос ведущего, шире правила главы (ANNOUNCE_ANY в checks.ts): «А дальше у меня про…», «Дальше про…», «Теперь я
 * расскажу о…», «У нас дальше про…». Фраза, которую рассказчик сказал сам дословно, — не в счёт.
 */
const HOST_VOICE = [
  /(?<!\p{L})(?:дальше|далее|теперь|следом)\s+(?:(?:у\s+(?:меня|нас)|я|мы)\s+)?(?:(?:будет|будут|пойд[её]т(?:\s+речь)?|расскаж\p{L}*|скажу|вспомн\p{L}*)\s+)?(?:про|о|об|обо)(?!\p{L})/iu,
  /(?<!\p{L})(?:расскажу|вспомню|скажу|поговорю)\s+(?:\p{L}+\s+)?(?:про|о|об|обо)(?!\p{L})/iu,
  /(?<!\p{L})у\s+(?:меня|нас)\s+(?:(?:будет|дальше|теперь)\s+)?про(?!\p{L})/iu,
];
export function linkHostVoice(link: string, sources: string): string | null {
  const said = plain(sources);
  return splitSentences(link).find((s) => HOST_VOICE.some((re) => re.test(s)) && !said.includes(plain(s))) ?? null;
}

/**
 * Только факты (#1162): «С Виктором мы жили в Талдыкоргане» собрана из сказанных слов, но рассказчик говорил «познакомились
 * в Талдыкоргане». Часть фразы связки (до запятой, тире, «а», «и», «но»), где есть имя или место и ещё хотя бы одно значимое
 * слово, должна целиком стоять в одной фразе рассказчика. Возвращает такие части, которых у рассказчика нет.
 */
export function linkUnsaidCombos(link: string, sources: string, titles: readonly string[] = []): string[] {
  const srcSentences = splitSentences(sources).map(stemsOf);
  const titleStems = new Set(titles.flatMap((t) => tokens(t)).map((t) => t.slice(0, 5)));
  const srcNames = new Set<string>();
  for (const s of splitSentences(sources)) (s.match(/[\p{L}]+/gu) ?? []).forEach((w, i) => i > 0 && /^\p{Lu}/u.test(w) && w.length >= 2 && srcNames.add(slice5(w)));
  const out: string[] = [];
  for (const sentence of splitSentences(link)) {
    const words = sentence.match(/[\p{L}]+/gu) ?? [];
    const first = words[0];
    for (const clause of sentence.split(/[,;:—–]|\s(?:а|и|но)\s/iu)) {
      const ws = clause.match(/[\p{L}]+/gu) ?? [];
      const isName = (w: string) => (/^\p{Lu}/u.test(w) && w !== first) || (/^\p{Lu}/u.test(w) && srcNames.has(slice5(w)));
      if (!ws.some(isName)) continue;
      const need = ws.filter((w) => (isName(w) || significant(w)) && !titleStems.has(slice5(w)));
      if (need.length < 2) continue;
      if (!srcSentences.some((have) => need.every((w) => inStems(w, have)))) out.push(clause.trim());
    }
  }
  return out;
}

// ---------------- Q4 (#1174, флаг assembler_q1): согласование ----------------

/** Предлоги: слово (или два — «в нашем колхозе») после них — дополнение, а не глагол при «я» / «мы». */
const AGREE_PREP = new Set("в во на с со к ко у о об обо от до из изо за под подо над надо по при про без для через перед между после около возле среди".split(" "));
/** Частицы и наречия между подлежащим и глаголом («так я там и вырос»): пропускаем. */
const AGREE_LIGHT = new Set(
  "и же ж ведь уже еще тоже также так там тут здесь туда потом тогда все не ни только лишь даже вот всегда никогда часто долго снова опять давно сразу вскоре рано поздно вместе ли бы наконец почти сам сама сами".split(" "),
);
/** Здесь кончается сказуемое «я» / «мы»: союзы и слова начала другой части, другое подлежащее. */
const AGREE_STOP = new Set(
  "а но или что чтобы как где когда куда откуда пока если кто чем будто словно хотя зато да потому который которая которое которые которого которой я ты он она оно мы вы они".split(" "),
);
/** Слова с «глагольным» окончанием, которые не глаголы (по форме спутать легко). */
const AGREE_NOT_VERB = new Set(
  "лет нет совет ответ свет цвет счет отчет учет быт вид кит институт маршрут минут салют уют приют футбол стол пол зал вокзал журнал канал аул стул пенал материал школа сила глава дела села стола тепла пчела скала игла стрела земли мысли пыли".split(" "),
);
const PAST_M_IRREGULAR = new Set("рос вырос подрос мог смог помог умер привык лег".split(" "));
const ADJ_LIKE = /(?:ой|ей|ом|ем|ых|их|ую|юю|ого|его|ому|ему|ий|ый|ая|яя|ое|ее|ши|ша|ше)$/;

type Form = "pres1sg" | "pres1pl" | "pres2" | "pres3sg" | "pres3pl" | "pastM" | "pastF" | "pastPl";
/** Форма глагола по окончанию (слово уже сложено fold: ё → е); null — не похоже на глагол. */
function verbForm(w: string): Form | null {
  if (w.length < 3 || AGREE_NOT_VERB.has(w)) return null;
  if (PAST_M_IRREGULAR.has(w) || /[аеиоуыя]л(?:ся)?$/.test(w)) return "pastM";
  if (/л(?:а|ась)$/.test(w)) return "pastF";
  if (/л(?:и|ись)$/.test(w)) return "pastPl";
  if (/[еи]шь(?:ся)?$/.test(w)) return "pres2";
  if (/[еи]т(?:ся)?$/.test(w)) return "pres3sg";
  if (/[ую]т(?:ся)?$|[ая]тся$/.test(w)) return "pres3pl";
  if (/[еи]м(?:ся)?$/.test(w)) return "pres1pl";
  if (/[ую](?:сь)?$/.test(w)) return "pres1sg";
  return null;
}

export interface LinkDisagreement {
  /** «я … растёт» — как в связке */
  pair: string;
  kind: "лицо" | "число" | "род";
}

/**
 * Согласование в связке (#1174): рассказчик говорит о себе, поэтому при «я» глагол — первого лица единственного числа
 * (или прошедшего времени в его роде: f — «выросла», m — «вырос»), при «мы» — множественного. Модель берёт глагол из
 * чужой фразы («ну, строитель растёт» — сказал отец) и ставит при «я»: «Так я во дворе и растёт». Все слова сказаны,
 * поэтому проверка слов это пропускает. Смотрим сказуемое «я» / «мы» до конца части (запятая, союз, другое подлежащее):
 * частицы и предложные обороты пропускаем; ошибка — есть форма не того лица, числа или рода и нет ни одной верной.
 * «Я с братом росли» — разговорное «мы с братом», не ошибка; «я и Рустам» — подлежащее двоих, не проверяем. Без ИИ.
 */
export function linkDisagreement(link: string, gender: "f" | "m" | null): LinkDisagreement | null {
  for (const chunk of link.split(/[,;:—–.!?…()]+/)) {
    const raw = chunk.match(/[\p{L}]+/gu) ?? [];
    const ws = raw.map(fold);
    for (let i = 0; i < ws.length; i++) {
      const subj = ws[i];
      if (subj !== "я" && subj !== "мы") continue;
      // «я и Рустам …» — подлежащее двоих: не проверяем
      if (subj === "я" && ws[i + 1] === "и" && ws[i + 2] && !verbForm(ws[i + 2]!) && !AGREE_LIGHT.has(ws[i + 2]!) && !AGREE_PREP.has(ws[i + 2]!)) continue;
      const found: { w: string; raw: string; form: Form | null }[] = [];
      let withSomeone = false;
      for (let j = i + 1; j < ws.length && j <= i + 8; j++) {
        const w = ws[j]!;
        if (AGREE_STOP.has(w)) break;
        if (AGREE_PREP.has(w)) {
          if (w === "с" || w === "со") withSomeone = true;
          // дополнение: одно слово, два — если первое похоже на прилагательное («в нашем колхозе»), а второе не глагол
          j += 1;
          if (ws[j + 1] && (ADJ_LIKE.test(ws[j] ?? "") || /^(?:наш|мой|свой|этот|тот)$/.test(ws[j] ?? "")) && !verbForm(ws[j + 1]!)) j += 1;
          continue;
        }
        if (w === "сам" || w === "сама") {
          found.push({ w, raw: raw[j]!, form: w === "сам" ? "pastM" : "pastF" });
          continue;
        }
        if (AGREE_LIGHT.has(w)) continue;
        // имя или место с заглавной — не глагол
        found.push({ w, raw: raw[j]!, form: /^\p{Lu}/u.test(raw[j]!) ? null : verbForm(w) });
      }
      // «сам» / «сама» — только как ошибка рода («я сама … сделал» — глагол всё равно не в том роде); лицо и число по ним не судим
      const has = (fs: readonly Form[], withSelf = false) => found.find((f) => f.form && fs.includes(f.form) && (withSelf || (f.w !== "сам" && f.w !== "сама")));
      const at = (f: { raw: string }) => `${raw[i]} … ${f.raw}`;
      if (subj === "я") {
        const wrong = has(withSomeone ? ["pres2", "pres3sg", "pres3pl"] : ["pres2", "pres3sg", "pres3pl", "pastPl"]);
        if (wrong && !has(["pres1sg", "pastM", "pastF"])) return { pair: at(wrong), kind: wrong.form === "pastPl" || wrong.form === "pres3pl" ? "число" : "лицо" };
        if (gender) {
          const other = has([gender === "f" ? "pastM" : "pastF"], true);
          if (other && !has([gender === "f" ? "pastF" : "pastM"])) return { pair: at(other), kind: "род" };
        }
      } else {
        const wrong = has(["pres2", "pres3sg", "pres3pl", "pastM", "pastF"]);
        if (wrong && !has(["pres1pl", "pastPl"])) return { pair: at(wrong), kind: wrong.form === "pres3pl" || wrong.form === "pres2" ? "лицо" : "число" };
      }
    }
  }
  return null;
}

export interface LinkCheck {
  ok: boolean;
  /** Связка, как она будет показана (одна строка) */
  link: string;
  reasons: string[];
  /** Замечание модели для одного повтора; null — замечаний нет */
  retryNote: string | null;
}

/** Ответ модели → связка: первая часть ответа, без кавычек, тире и переводов строки. */
export function linkText(parts: readonly { text: string }[]): string {
  return (parts[0]?.text ?? "")
    .replace(/\s+/g, " ")
    .replace(/^[\s«"„—–-]+|[\s»"“]+$/g, "")
    .trim();
}

/** ТР3: связка на турецком (строкой: tr в ChapterLang добавляет lang-rules). */
const isTrLink = (lang: string | undefined) => lang === "tr";
const dotlessI = (s: string) => s.replace(/İ/g, "I");

/**
 * Проверка связки без ИИ — те же правила, что у главы (§3.5): ни одного нового имени, места, года и числа; ни одного
 * значимого слова не из историй двух глав (кроме служебных и названий разделов); от первого лица; не голос ведущего.
 */
export function checkLink(raw: string, ctx: LinkContext): LinkCheck {
  // ТР3: турецкая «İ» после fold (toLowerCase без локали) — «i» и отдельная точка: «İzmir» делилось на два слова, и имя
  // из историй считалось новым. Для проверки «İ» → «I» в связке и в историях (fold даст «i»); показ — связка как написана.
  if (isTrLink(ctx.lang) && /İ/.test(raw + ctx.sources + ctx.chapterText + ctx.titles.join(" "))) {
    const r = checkLink(dotlessI(raw), { ...ctx, sources: dotlessI(ctx.sources), chapterText: dotlessI(ctx.chapterText), titles: ctx.titles.map(dotlessI) });
    return r.ok ? { ...r, link: raw.replace(/\s+/g, " ").trim() } : r;
  }
  const link = raw.replace(/\s+/g, " ").trim();
  const reasons: string[] = [];
  // Л2b-2: rules = null — русские правила (и связка без языка: как раньше)
  const rules = rulesOf(ctx.lang);
  const stemOf = rules?.stemOf ?? ((t: string) => t.slice(0, 5));
  const minWord = rules?.minWord ?? 4;
  const linkWords = rules?.linkWords ?? LINK_WORDS;
  const sentences = splitSentences(link);
  const toks = tokens(link);
  if (!link || !toks.length) return { ok: false, link: "", reasons: ["связка пустая"], retryNote: "Связка пустая — напиши 1–2 фразы от первого лица рассказчика." };
  if (sentences.length > LINK_MAX_SENTENCES) reasons.push(`связка длиннее двух фраз (${sentences.length})`);
  if (toks.length > LINK_MAX_WORDS) reasons.push(`связка длиннее ${LINK_MAX_WORDS} слов (${toks.length})`);
  if (toks.length < 3) reasons.push("связка короче трёх слов");
  if (/[?]/.test(link)) reasons.push("в связке вопрос — рассказчик не спрашивает читателя");
  if (/[()[\]«»"“”]/.test(link)) reasons.push("в связке скобки или кавычки");
  // eval 3a: «в институтe имени Абая» — латинская «e» внутри русского слова; в русской связке латиницы быть не должно
  // Л2b-2: у английской связки наоборот — кириллицы быть не должно; у корейской — ни латиницы, ни кириллицы не из историй
  // ТР3: у турецкой связки — как у английской (латиница; кириллицы не из историй быть не должно)
  if (ctx.lang === "en" || isTrLink(ctx.lang)) {
    if (/[\u0400-\u04FF]/.test(link) && !/[\u0400-\u04FF]/.test(ctx.sources)) reasons.push("в связке кириллица — пиши на языке рассказа");
  } else if (/[A-Za-z]/.test(link)) reasons.push(ctx.lang === "ko" ? "в связке латинские буквы — пиши хангылем" : "в связке латинские буквы — пиши кириллицей");
  if (ctx.lang === "ko" && /[\u0400-\u04FF]/.test(link) && !/[\u0400-\u04FF]/.test(ctx.sources)) reasons.push("в связке кириллица — пиши хангылем");

  // годы и числа — только сказанные рассказчиком
  const srcDigits = new Set(ctx.sources.match(/\d+/g) ?? []);
  const newDigits = [...new Set(link.match(/\d+/g) ?? [])].filter((d) => !srcDigits.has(d));
  // Л2b-2: годы и десятилетия словами читает только русский разбор; у других языков — годы цифрами
  const yearsIn = rules ? digitYears : yearsRu;
  const srcYears = yearsIn(ctx.sources);
  const newYears = [...yearsIn(link)].filter((y) => !srcYears.has(y));
  if (newDigits.length || newYears.length) reasons.push(`в связке год или число, которых рассказчик не называл: ${[...new Set([...newDigits, ...newYears.map(String)])].join(", ")}`);

  // имена, места и значимые слова — только из историй двух глав
  const srcToks = tokens(ctx.sources);
  const srcStems = new Set(srcToks.map((t) => stemOf(t)));
  const srcShort = new Set(srcToks.map(stem5));
  const titleStems = new Set(ctx.titles.flatMap((t) => tokens(t)).map((t) => stemOf(t)));
  const known = (w: string) => srcStems.has(stemOf(fold(w))) || srcShort.has(stem5(w));
  const newNames: string[] = [];
  const newWords: string[] = [];
  for (const sentence of sentences) {
    const words = sentence.match(/[\p{L}]+/gu) ?? [];
    words.forEach((w, i) => {
      const t = fold(w);
      if (/^\p{Lu}/u.test(w) && i > 0 && w.length >= 2 && !known(w)) newNames.push(w);
      else if (t.length >= minWord && !known(w) && !linkWords.has(stemOf(t)) && !titleStems.has(stemOf(t))) (/^\p{Lu}/u.test(w) && i > 0 ? newNames : newWords).push(w);
    });
  }
  if (newNames.length) reasons.push(`в связке имя или место, которых нет в историях: ${[...new Set(newNames)].join(", ")}`);
  if (newWords.length) reasons.push(`в связке слова не из историй рассказчика: ${[...new Set(newWords)].slice(0, 8).join(", ")}`);

  // голос: от первого лица рассказчика, не ведущий и не составитель
  if (rules ? !rules.firstPerson.test(link) : !toks.some((t) => FIRST_PERSON.has(t))) reasons.push("связка не от первого лица (нет «я», «мне», «мой», «мы», «наш»)");
  if (announcerSentences(link, ctx.sources, ctx.lang ?? "ru").length) reasons.push("связка звучит голосом ведущего («Теперь про…», «Что касается…»)");
  const editorVoice = rules?.editorVoice ?? EDITOR_VOICE;
  const editorWord = editorVoice.exec(link);
  if (editorWord && !known(editorWord[1] ?? editorWord[0])) reasons.push("связка говорит о книге или главе, а не о жизни рассказчика");
  const lower = link.toLowerCase();
  // Л2b-2: только ru — род глагола прошедшего времени при «я» узнаётся по русским окончаниям
  const masc = !rules && /(?<![\p{L}])я\s+(?:[\p{L}]+\s+)?[\p{L}]{2,}(?:л|лся)(?![\p{L}])/u.test(lower);
  const fem = !rules && /(?<![\p{L}])я\s+(?:[\p{L}]+\s+)?[\p{L}]{2,}(?:ла|лась)(?![\p{L}])/u.test(lower);
  if (ctx.gender === "f" && masc && !fem) reasons.push("связка в мужском роде, а рассказчик — женщина");
  if (ctx.gender === "m" && fem) reasons.push("связка в женском роде, а рассказчик — мужчина");
  if (ctx.gender === null && (masc || fem)) reasons.push("пол рассказчика неизвестен — связка без глаголов прошедшего времени от «я»");

  // не повтор: связка не должна быть фразой, которая уже стоит в этой главе
  const key = plain(link);
  if (key.length >= 12 && plain(ctx.chapterText).includes(key)) reasons.push("связка дословно повторяет фразу этой главы");

  // Q3 (#1162, флаг assembler_q1): повтор начала главы пересказом, голос ведущего шире, факты — только сочетаниями рассказчика
  if (ctx.q1) {
    const echo = linkEchoesStart(link, ctx.chapterText);
    if (echo && !reasons.some((r) => r.includes("повторяет фразу"))) reasons.push(`связка повторяет начало главы («${echo.slice(0, 70)}») — она стоит прямо перед этой фразой; свяжи прошлую главу с этой, не пересказывая её начало`);
    // Л2b-2: только ru — голос ведущего шире (Q3), сочетания «кто — где — что делал» (Q3) и согласование сказуемого (Q4)
    // разбирают русскую фразу; у других языков из Q-проверок остаётся повтор начала главы (он сверяет слова, не морфологию)
    const host = rules ? null : linkHostVoice(link, ctx.sources);
    if (host && !reasons.some((r) => r.includes("голосом ведущего"))) reasons.push(`связка звучит голосом ведущего («${host.slice(0, 60)}») — не объявляй, о чём дальше; скажи словами самого рассказчика о его жизни`);
    const combos = rules ? [] : linkUnsaidCombos(link, ctx.sources, ctx.titles);
    if (combos.length) reasons.push(`в связке сочетание, которого нет в рассказах: «${combos[0]!.slice(0, 70)}» — кто, где и что делал — только вместе, как сказал рассказчик`);
    // Q4 (#1174): «я … растёт» — лицо, число и род сказуемого при «я» / «мы»; род, уже названный прежней проверкой, не дублируем
    const bad = rules ? null : linkDisagreement(link, ctx.gender);
    if (bad && !(bad.kind === "род" && reasons.some((r) => r.includes(" роде")))) {
      const how = ctx.gender === "f" ? "«я выросла», «я расту», «мы росли»" : ctx.gender === "m" ? "«я вырос», «я расту», «мы росли»" : "«я расту», «мы росли»";
      reasons.push(`связка не согласована (${bad.kind}): «${bad.pair.slice(0, 60)}» — рассказчик говорит о себе: ${how}; чужой глагол («растёт», «жила») не ставь при «я» / «мы»`);
    }
  }

  const ok = reasons.length === 0;
  return { ok, link: ok ? link : "", reasons, retryNote: ok ? null : reasons.map((r) => `• ${r}`).join("\n").slice(0, 1200) };
}

// ---------------- #656: «связку не на чем строить» ----------------

/** Пробел главы вида «связка» (#656, флаг multi_topic): чего не хватило, чтобы связать главу с предыдущей. */
export interface LinkGap {
  /**
   * `link:<раздел>` — НЕ пункт костяка: нынешнее интервью (lib/interview/gaps.ts) читает из gaps только пункты костяка
   * и такую запись пропускает; новый читатель берёт её по kind.
   */
  item: string;
  title: string;
  /** Вопросы банка первого пункта главы — о нём (переход: когда и куда) спрашивать */
  questions: string[];
  kind: "link";
  /** Чего не хватило: год и / или место перехода */
  missing: ("year" | "place")[];
  /** Пункт костяка, с которого начинается глава (переход в неё) */
  at?: string;
  /** Предыдущая глава — с ней связка не построилась */
  previous: LifeBlock;
}

export const isLinkGap = (g: { item?: string; kind?: unknown }) => g.kind === "link" || (typeof g.item === "string" && g.item.startsWith("link:"));

/**
 * Связка не прошла проверки потому, что модели не на что опереться: для перехода ей понадобились год или место, которых
 * рассказчик не называл (причины checkLink «в связке год или число…», «в связке имя или место…»). Другие причины (голос,
 * длина, первое лицо) — не пробел рассказа, а промах модели: null. Без ИИ.
 */
export function linkGap(o: { block: LifeBlock; previous: LifeBlock; reasons: readonly string[]; firstItem?: { id: string; questions: readonly string[] } | null }): LinkGap | null {
  const missing: LinkGap["missing"] = [];
  if (o.reasons.some((r) => r.startsWith("в связке год или число"))) missing.push("year");
  if (o.reasons.some((r) => r.startsWith("в связке имя или место"))) missing.push("place");
  if (!missing.length) return null;
  const what = missing.map((m) => (m === "year" ? "год" : "место")).join(" и ");
  return {
    item: `link:${o.block}`,
    title: `Связку «${chapterTitle(o.previous)}» → «${chapterTitle(o.block)}» не на чем строить: рассказчик не назвал ${what} перехода`,
    questions: o.firstItem ? [...o.firstItem.questions] : [],
    kind: "link",
    missing,
    ...(o.firstItem ? { at: o.firstItem.id } : {}),
    previous: o.previous,
  };
}
