// #677 «Один ответ — несколько историй» (сессия по костяку). Раздел B эпика.
//
// Длинный ответ проверка полноты размечает по ВСЕМ главам (вход spineAll → ответ touched, контракт #677 A). Здесь — что
// интервью с этой разметкой делает, без базы и ИИ (чистые функции, их гоняют тесты и eval):
//   • full — пункт рассказан: его вопрос больше не задаём (covered_question_ids);
//   • partial — задет частично: вопрос пункта в своей главе станет углублением «Вы рассказывали: «…». <о недостающем>»
//     (spine.deepen → askable / recallText в spine.ts);
//   • отказ рядом с пунктом («…не хочу об этом») — тему не уточняем и не углубляем: вопрос пункта пропущен;
//   • экскурсия — после принятого основного ответа не больше одного уточнения по самой важной «чужой» истории (пункт
//     другой главы, must, partial, не тяжёлый), лимиты EXCURSIONS; ответ на экскурсию — уточнение к той же истории,
//     вторую экскурсию из него не задаём; затем возврат в домашнюю главу фразой blockResume(home);
//   • память интервью — дайджест истории (начало ответа + cue всех touched + известное из слотов) вместо обрезки.
import { spineFor } from "@/content/questions/spine";
import type { LifeBlock, Question, StoryTouched } from "@/lib/types";
import { isHeavyItem } from "./gaps";
import { koKinNames, koName, koNamed, kinItemOther, notNameOther, otherKinWord, placePrepOther, trBareName, trPlaceWord } from "./lang-kin";
import { textLang, wordsFor } from "./lang-words";
import { claimedByOther, claimsOf, foreignPiece, type KinClaims, type KinWords } from "./own-kin";
import { GLOSSARY_KORYO, GLOSSARY_PLACES, SURNAME_WORDS, surnameOnly } from "./names";
import { addUnique, detectSignal, griefPause, isClosed, kkTopicRefusal, removeValue, saysAbsence, saysDeath, wordCount, type SessionState } from "./policy";
import { NAME_ITEMS, NAME_NEED, NO_CHILDREN_ALSO_SKIP, askable, baseQuestionId, cueOf, isNameNeed, noFollowups, primaryItem, type Ask, type FamilyItem, type SpineCtx, type SpineState } from "./spine";

/** Решение Данила 03.12 (#677 B2): экскурсий не больше 1 на основной ответ, 3 на главу, 6 на сессию. */
export const EXCURSIONS = { perAnswer: 1, perBlock: 3, perSession: 6 } as const;

type Find = (id: string) => Question | undefined;

/** Пункт задаём этой семье: не пункт другого пола и, если детей нет, не о детях и внуках (как mustItems). */
function forFamily(item: FamilyItem, spine: SpineState): boolean {
  if (item.when?.gender && spine.gender !== item.when.gender) return false;
  if (spine.children === "none" && (item.when?.hasChildren || item.id === "L2" || item.questions.some((q) => NO_CHILDREN_ALSO_SKIP.includes(q)))) return false;
  return true;
}

/** Обрезать по слову, без висящих знаков. */
function cut(s: string, max: number): string {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const c = t.slice(0, max);
  const at = c.lastIndexOf(" ");
  return (at > max / 2 ? c.slice(0, at) : c).replace(/[\s,;:—-]+$/u, "");
}

/**
 * #677 A: вход `spineAll` — открытые пункты костяка семьи по всем главам, кроме пункта текущего вопроса (и `exclude`).
 * Порядок — костяка (стабильно для кэша). Минимум — часть заголовка пункта после «:», иначе первые пункты минимума вопроса.
 */
export function spineAllInput(find: Find, state: SessionState, sp: SpineCtx, question: Question, exclude: readonly string[] = []) {
  const own = primaryItem(question.id, sp.packs)?.id;
  const out: { id: string; questionId: string; block: LifeBlock; title: string; minimum: string }[] = [];
  for (const item of spineFor(sp.packs) as FamilyItem[]) {
    if (item.id === own || exclude.includes(item.id) || !forFamily(item, sp.spine)) continue;
    const q = find(item.questions[0]!);
    if (!q || q.id === question.id || isClosed(state, q.id)) continue;
    const [head, ...rest] = item.title.split(":");
    const tail = rest.join(":").trim();
    out.push({ id: item.id, questionId: q.id, block: item.block, title: cut(head!, 80), minimum: cut(tail || q.minimum.slice(0, 2).join(", "), 60) });
  }
  return out.slice(0, 80);
}

/**
 * #711: разметка отдельным шагом ИИ `touch` (модель сильнее, чем у проверки полноты) — для ответа от стольких слов.
 * Короче — размечает сама проверка полноты, как раньше. Порог — как у «длинного рассказа» (REFUSE_STORY_WORDS): самый
 * короткий монолог золота #677 E — 25 слов, самый длинный — 58.
 */
export const TOUCH_MIN_WORDS = 25;

/** #711: запись разметки шага `touch` — как StoryTouched, плюс «рассказчик сам отказался говорить об этом» (#712). */
export type TouchMark = StoryTouched & { refused?: boolean };

/**
 * Вид части минимума — для проверки доказательства движком (#735 п. 3): `year` — в словах должен быть год или возраст,
 * `person` — имя человека (у супруга — ещё и фамилия: одного имени мало), остальное не проверяем.
 */
export type NeedKind = "year" | "age" | "person" | "spouse" | "optional" | "plain";

/** Часть минимума «сколько было лет» (W3): возраст. Назван год — возраст выводится из года, переспрашивать не нужно. */
const AGE_NEED = /сколько\s+(?:вам\s+|ему\s+|ей\s+)?(?:было\s+)?лет|возраст/iu;

/** Части минимума пункта: что должно прозвучать (`label`), вид части и обязательна ли она для full. */
export function itemNeeds(item: FamilyItem, q: Question): { label: string; kind: NeedKind }[] {
  // 1) слоты пункта костяка — минимум по частям с видом (правило золота #677 E: «заголовок после «:» и слоты пункта»).
  //    «Как звали дома» — не обязательно (не у всех было домашнее имя).
  if (item.slots?.length) {
    const seen = new Set<string>();
    return item.slots
      .filter((sl) => !seen.has(sl.label) && Boolean(seen.add(sl.label)))
      .slice(0, 8)
      .map((sl) => ({
        label: cut(sl.label, 120),
        kind: sl.kind === "home_name" ? "optional" : sl.kind === "year" ? "year" : AGE_NEED.test(sl.label) ? "age" : sl.kind === "name" && sl.key === "name" ? (/мужа|жены|супруг/iu.test(sl.label) ? "spouse" : "person") : "plain",
      }));
  }
  // 2) слотов нет — заголовок после «:» (обязателен весь), иначе минимум вопроса банка (обязательны части по фактам)
  const tail = item.title.split(":").slice(1).join(":");
  const own = tail.split(",").map((m) => cut(m, 120)).filter(Boolean);
  if (own.length) return own.slice(0, 8).map((label) => ({ label, kind: "plain" as const }));
  return q.minimum
    .map((m) => cut(m.split(/\s[—(]/u)[0]!, 120))
    .filter((m) => m && !/^для ответа/i.test(m))
    .slice(0, 8)
    .map((label) => ({ label, kind: isColorNeed(label) ? ("optional" as const) : ("plain" as const) }));
}

/**
 * #711: вход шага `touch` — те же открытые пункты, что в `spineAll` проверки полноты, но с вопросом банка и минимумом
 * по частям (`need`), а не одной строкой. Правило уровня — как у золота #677 E (сверка N3 03.12): full — только если
 * сказан ВЕСЬ минимум пункта костяка (его слоты: у «Мужа или жены» — имя, когда познакомились, где, живая деталь).
 * `must` — обязательные части (все, кроме «как звали дома» и «красок» минимума вопроса у пункта без слотов).
 */
export function touchItems(find: Find, state: SessionState, sp: SpineCtx, question: Question, exclude: readonly string[] = []) {
  const spine = spineFor(sp.packs) as FamilyItem[];
  return spineAllInput(find, state, sp, question, exclude).map((i) => {
    const q = find(i.questionId)!;
    const needs = itemNeeds(spine.find((x) => x.id === i.id)!, q);
    return { id: i.id, questionId: i.questionId, block: i.block, title: i.title, question: cut(q.ru, 300), need: needs.map((n) => n.label), must: needs.filter((n) => n.kind !== "optional").map((n) => n.label) };
  });
}

/** Вид части `need` пункта `itemId` — по костяку (вход шага touch видов не несёт: модели они не нужны). */
export function needKinds(find: Find, packs: SpineCtx["packs"]): (itemId: string, need: string) => NeedKind {
  const spine = spineFor(packs) as FamilyItem[];
  return (itemId, need) => {
    const item = spine.find((x) => x.id === itemId);
    const q = item && find(item.questions[0]!);
    return (item && q ? itemNeeds(item, q).find((n) => n.label === need)?.kind : undefined) ?? "plain";
  };
}

/** #711: стоит ли звать шаг `touch` на эту реплику. */
export function touchWorthy(latest: string): boolean {
  // Л8c (A-12, #1404): порог — в «русских словах» (коэффициент языка, lang-words.ts); русский — как было
  return wordsFor(wordCount(latest), textLang(latest)) >= TOUCH_MIN_WORDS;
}

/** Для сравнения фраз: без регистра, «ё» и знаков. */
const flat = (s: string) => s.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\d]+/gu, " ").trim();

/**
 * #711: части минимума-«краски» — без них пункт всё равно рассказан («живая деталь или чувство», «один случай»,
 * «черта или привычка», «чьи-то слова», «что запомнилось») и необязательные («правнуки, если есть»). Остальные части —
 * «по фактам» (кто, имя, что, где, когда, почему): без любой из них пункт рассказан частично.
 */
const COLOR_NEED = /деталь|чувств|случай|черт[аы]\b|привычк|чьи-то\s+слова|его\s+слова|что\s+запомнилось|воспоминани|если\s+есть/iu;
export const isColorNeed = (need: string): boolean => COLOR_NEED.test(need);

/** Слова есть в ответе: дословно (без знаков и регистра) или почти — не меньше 80 % слов от 4 букв. */
function grounded(words: string, flatAnswer: string, answerWords: ReadonlySet<string>): boolean {
  const w = flat(words);
  if (!w) return false;
  if (flatAnswer.includes(w)) return true;
  const long = w.split(" ").filter((x) => x.length >= 4);
  return long.length >= 2 && long.filter((x) => answerWords.has(x)).length / long.length >= 0.8;
}

/** В словах назван год или возраст: цифры или числительное («в сорок восьмом», «восьми лет», «в 1969-м»). */
const YEAR_WORDS = /\d|(?:^|[^\p{L}])(?:дв[ауе]|тр[иеё]|четыр|пят|шест|сем|вос[еь]м|девят|десят|сорок|сорока|сто|ста|тысяч|перв|втор|трет|нулев|одиннадцат|двенадцат)\p{L}*/iu;
export const saysYear = (words: string): boolean => YEAR_WORDS.test(words);

/**
 * Назван именно год (или возраст числом): цифры или десятки («в шестьдесят втором», «в 1962-м», «двадцать два года»).
 * Строже `saysYear`: «первый день», «два раза» годом не считаются — по этому правилу засчитываем «сколько было лет».
 */
const YEAR_NAMED = /\d{2,4}|(?:^|[^\p{L}])(?:двадцат|тридцат|сорок|пятидесят|пятьдесят|шестидесят|шестьдесят|семидесят|семьдесят|восьмидесят|восемьдесят|девяност)\p{L}*/iu;
export const namesYear = (words: string): boolean => YEAR_NAMED.test(words);

/** Слова с большой буквы, которые не имя: начало фразы, родня, местоимения. */
const NOT_NAMES = new Set(
  ("я мы он она они оно его её ее их мой моя мои наш наша наши это этот эта тот та те а и но да ну вот так там тут тогда потом когда где как что кто он же " +
    "мама мать мамы маму папа отец отца папы папу муж мужа жена жену жены супруг супруга бабушка дедушка дед баба брат сестра сын дочь дядя тётя тетя " +
    "апа ата аже әже омани омма аппа аппади хальмони харабоджи хальмэ абай ага көке тате").split(" "),
);
/** Имена собственные в словах: слова с большой буквы, кроме родни, местоимений и служебных («Борис» → 1, «Хван Борис» → 2). */
export function nameTokens(words: string): string[] {
  return [...new Set((words.match(/\p{Lu}[\p{Ll}ʼ'-]+/gu) ?? []).filter((w) => !NOT_NAMES.has(w.toLowerCase())))];
}

/** Корейские фамилии корё-сарам (глоссарий + частые): не склоняются, короткие. */
const KORYO_SURNAMES = SURNAME_WORDS;
/** Отчество в любом падеже: «Санхович», «Петровича», «Ильич», «Петровной» — не фамилия. */
const PATRONYMIC = /(ович|евич|ьич|инич)(а|у|ем|е)?$|(овн|евн|ичн|иничн)(а|ы|е|у|ой|ою)$/u;
/** Русская / казахская / украинская фамилия по окончанию, в любом падеже: «Тен» сюда не нужен — он в KORYO_SURNAMES. */
const SURNAME_SHAPE = /(ов|ев|ин|ын)(а|у|ой|ою|ым|ом|е|ы|ых)?$|(ск|цк)(ий|ая|ой|ого|ому|ую|им|ом)$|(улы|ұлы|кызы|қызы|енко|чук|щук|ян|янц|швили|дзе)$/u;
/** Имена на -ин / -ина / -ов (основа без окончания), которые легко принять за фамилию: «Галину», «Ириной», «Яковом». */
const NAME_STEMS = new Set(
  ("галин ирин марин полин алин кристин карин валентин нин регин арин ангелин каролин зарин мадин амин альбин раин антонин дин лин " +
    "екатерин сабин эвелин аделин фаин розалин константин вениамин яков мартин алтын").split(" "),
);
/** Не имя и не фамилия, хотя с большой буквы: слова о самом имени («Фамилия её Тен»). */
const NAME_TALK = new Set(["фамилия", "фамилию", "имя", "звали", "зовут", "звать"]);
const caseStem = (w: string) => w.replace(/(ою|ой|ым|ом|ых|у|е|ы|а)$/u, "");

/**
 * #735 п. 3: у супруга в словах названа фамилия — в любом падеже («Галю Тен», «Галей Тен», «Ким Николай», «Олю
 * Сорокину», «Марию Иванову»). Фамилией считается:
 * - корейская фамилия корё-сарам (не склоняется); в начале фразы — только рядом со следующим именем («Ким Николай»: «Нам
 *   дали квартиру» — не фамилия);
 * - слово с окончанием фамилии (-ов, -ин, -ская, -улы… в любом падеже), кроме имён на -ин(а) и отчеств;
 * - иначе — два слова-имени подряд, первое не в начале фразы, кроме отчеств («встретил Айгерим Сериккызы»; «Пётр
 *   Санхович» — имя и отчество, фамилии нет; «Увидел Галю» — первое слово фразы, фамилии нет; «в Алма-Ату… Галю» — не
 *   рядом).
 */
export function hasSurname(words: string): boolean {
  const toks = [...words.matchAll(/\p{Lu}[\p{Ll}ʼ'-]*/gu)].map((m) => {
    const low = m[0].toLowerCase().replace(/ё/g, "е");
    const before = words.slice(0, m.index);
    return { low, start: m.index ?? 0, end: (m.index ?? 0) + m[0].length, initial: !before.trim() || /[.!?…«"(]\s*$/u.test(before) };
  });
  const names = toks.filter((t) => !NOT_NAMES.has(t.low) && !NAME_TALK.has(t.low) && !PATRONYMIC.test(t.low));
  // следующее слово — тоже имя, рядом, без знаков между ними («Ким Николай», «Айгерим Сериккызы»)
  const nextIsName = (i: number) => {
    const n = names[i + 1];
    return Boolean(n && /^\s+$/u.test(words.slice(names[i]!.end, n.start)));
  };
  for (const [i, t] of names.entries()) {
    if (KORYO_SURNAMES.has(t.low) && (!t.initial || nextIsName(i))) return true;
    if (t.low.length >= 5 && SURNAME_SHAPE.test(t.low) && !NAME_STEMS.has(caseStem(t.low)) && !NAME_STEMS.has(t.low)) return true;
  }
  return names.some((t, i) => !t.initial && nextIsName(i));
}

/** #735 п. 3: недостающая часть «фамилия» — имя супруга названо, а фамилии нет (в минимуме слота — «имя мужа или жены»). */
export const SURNAME_NEED = "фамилия";

/**
 * #711: ответ шага `touch` → записи разметки. Модель приводит доказательства (`found`: часть need → слова ответа), уровень
 * считает движок: слова должны быть в ответе; нет ни одной подтверждённой части — записи нет (тема только названа);
 * full — подтверждены ВСЕ обязательные части (`must` пункта); иначе partial, `missing` — чего нет (сначала обязательное).
 * #735 п. 3 — пункт с минимумом из нескольких частей не становится full по одной фразе:
 * - одни и те же слова не доказывают две части (вторая остаётся недосказанной);
 * - часть-год (`kindOf` → year) засчитана, только если в словах есть год или возраст; часть-имя — если есть имя;
 * - у супруга одного имени мало: «Борис» без фамилии — часть есть, но в `missing` идёт «фамилия», и пункт partial.
 * Заодно режем длину: cue ≤ 120 знаков по слову (и он тоже из ответа — иначе берём подтверждённые слова), missing ≤ 3,
 * границы куска ≤ 160 знаков, записей ≤ 12, пункт только из входа, один пункт — одна запись.
 */
export function normalizeTouch(
  raw: readonly { item: string; questionId?: string; found?: readonly { need: string; words: string }[]; cue: string; quote: { start: string; end: string }; refused?: boolean }[],
  items: readonly { id: string; need: readonly string[]; must?: readonly string[] }[],
  answer: string,
  kindOf: (itemId: string, need: string) => NeedKind = () => "plain",
): TouchMark[] {
  const flatAnswer = flat(answer);
  const answerWords = new Set(flatAnswer.split(" "));
  const sentences = answer.replace(/\.{2,}/g, "…").replace(/\s+/g, " ").split(/(?<=[.!?…])\s+/u).filter(Boolean);
  /** Предложения ответа, где звучат эти слова. */
  const sentencesOf = (words: string) => {
    const w = flat(words);
    return w ? sentences.filter((x) => flat(x).includes(w)) : [];
  };
  const out = new Map<string, TouchMark>();
  for (const r of raw) {
    const item = items.find((i) => i.id === r.item.trim());
    if (!item || out.has(item.id)) continue;
    const used = new Set<string>();
    let surname = false;
    // слова этой записи, которые есть в ответе: фамилия супруга или год могут прозвучать не в тех словах, что модель
    // привела к части («Галю» к имени, а «Галю Тен» — в cue)
    const ownWords = [r.cue, ...(r.found ?? []).map((f) => f.words)].filter((w) => grounded(w, flatAnswer, answerWords));
    const have = item.need.filter((need) => {
      const kind = kindOf(item.id, need);
      const b = flat(need);
      const hit = (r.found ?? []).find((f) => {
        const a = flat(f.need);
        if (!a || !(a === b || a.includes(b) || b.includes(a)) || !grounded(f.words, flatAnswer, answerWords)) return false;
        if (used.has(flat(f.words))) return false;
        if ((kind === "year" || kind === "age") && !saysYear(f.words)) return false;
        if ((kind === "person" || kind === "spouse") && nameTokens(f.words).length === 0) return false;
        return true;
      });
      if (!hit) {
        // «сколько было лет» при названном годе: в предложении записи прозвучал год («В шестьдесят втором агрономом в
        // совхоз, первый день в сапогах на чеке утонул») — возраст выводится из года, часть засчитана
        return kind === "age" && ownWords.some((w) => namesYear(w) || sentencesOf(w).some(namesYear));
      }
      used.add(flat(hit.words));
      // фамилия — в любом падеже и в любых словах записи («Галю Тен» в cue, «Галю» в доказательстве имени)
      if (kind === "spouse" && !hasSurname(hit.words) && !ownWords.some(hasSurname)) surname = true;
      return true;
    });
    if (have.length === 0) continue;
    const facts = item.must ?? item.need.filter((n) => !isColorNeed(n));
    const lacking = [
      ...(surname ? [SURNAME_NEED] : []),
      ...facts.filter((n) => !have.includes(n)),
      ...item.need.filter((n) => !facts.includes(n) && !have.includes(n) && kindOf(item.id, n) !== "optional" && !/если\s+есть/iu.test(n)),
    ];
    const full = !surname && facts.every((n) => have.includes(n));
    let cue = cut(r.cue, 120).replace(/^[«"]+|[»"]+$/gu, "");
    if (!grounded(cue, flatAnswer, answerWords)) cue = cut((r.found ?? []).find((f) => grounded(f.words, flatAnswer, answerWords))?.words ?? "", 120);
    if (!cue) continue;
    out.set(item.id, {
      item: item.id,
      level: full ? "full" : "partial",
      missing: full ? [] : lacking.map((m) => cut(m, 120)).slice(0, 3),
      cue,
      quote: { start: r.quote.start.trim().slice(0, 160), end: r.quote.end.trim().slice(0, 160) },
      ...(r.refused ? { refused: true } : {}),
    });
  }
  return [...out.values()].slice(0, 12);
}

// ── #851 : у мамы, папы, бабушек и дедушек, супруга full — только с именем ──

/** Слова родства и домашние обращения в любом падеже — не имя («Мать потом смеялась», «Омани шила», «к хальмони»). */
const KIN_WORD =
  /^(мам[аыеуо]?|мамой|мамочк\p{L}*|мамк\p{L}*|пап[аыеуо]?|папой|папк\p{L}*|мат[ьи]|матер\p{L}*|матушк\p{L}*|от[еэ]ц|отц\p{L}*|батюшк\p{L}*|бать?к\p{L}*|бабушк\p{L}*|бабул\p{L}*|баб[аыеуо]?|бабой|дедушк\p{L}*|дед\p{L}{0,3}|деда|дедул\p{L}*|муж\p{L}{0,3}|жен[аеуыо]|женой|супруг\p{L}{0,3}|родител\p{L}*|брат\p{L}{0,3}|сестр\p{L}{0,3}|тет[яиеюь]\p{L}{0,2}|тёт[яиеюь]\p{L}{0,2}|дяд[яиеюь]\p{L}{0,2}|апа\p{L}{0,3}|аже|әже|ата|көке\p{L}{0,2}|ага|тате|абай|омма|аппа|харабай|аджимай|аджибай)$/u;
/** Предлог места перед словом с большой буквы: «в Уштобе», «из-под Посьета», «на Сахалине» — место, не человек. */
const PLACE_PREP = /(?:^|[^\p{L}-])(?:в|во|из|из-под|под|на|через|около|возле)\s+$/iu;
const lowYo = (w: string) => w.toLowerCase().replace(/ё/g, "е");
/** Апострофы распознавания (’ ʼ `) → ' — «father’s», «ім’я». */
const apos = (t: string) => t.replace(/[’ʼ`]/g, "'");
const stem4 = (w: string) => lowYo(w).replace(/(ами|ями|ом|ем|ой|ей|ую|юю|[аеиоуыяюй])$/u, "");
const PLACE_STEMS = new Set([...GLOSSARY_PLACES.flatMap((p) => p.split(/[\s-]+/)), "Корея", "Россия", "Сибирь", "Приморье", "Китай", "Япония", "Германия", "Украина", "Киргизия", "Средняя", "Азия", "Союз", "Ленинград", "Сталин", "Ленин"].map(stem4));
const KORYO_WORDS = new Set(GLOSSARY_KORYO.map(lowYo));
/** Начало фразы: «Помню…», «Жили…» с большой буквы — не имя, если нет других примет. */
const STARTS = /[.!?…«"(:—–-]\s*$/u;

/**
 * #851: в тексте есть имя человека — то же распознавание, что у фамилии F1 (#805, nameTokens / hasSurname): слова с
 * большой буквы, кроме родни, местоимений, домашних обращений («мать», «отец», «хальмони», «омани», «аппади», «апа»,
 * «көке» — не имя), мест (после «в / из / на…» и топонимы глоссария), слов корё мар. Слово в начале фразы — имя, только
 * если рядом второе имя («Ли Анна шила»), домашнее обращение через дефис («Анна-апа») или рядом «звали / зовут»;
 * иначе это просто первое слово предложения («Помню, бабушка пела» — не имя). Явное «звали Анна» / «Анна-апа» — имя всегда.
 */
export function personNamed(text: string): boolean {
  // Л8c (A-07, #1400): текст не по-русски — ещё родство, служебные слова и предлоги места kk / en / uk; корейский — по «이름은»
  const lang = textLang(text);
  const other = lang !== "ru";
  if (lang === "ko") return koNamed(text);
  const toks = [...text.matchAll(/\p{Lu}[\p{Ll}ʼ'-]*/gu)].map((m) => {
    const at = m.index ?? 0;
    const before = text.slice(0, at);
    // ТР2: по-турецки место — суффикс через апостроф («Uştobe'de»)
    const place = PLACE_PREP.test(before) || (other && placePrepOther(before)) || (lang === "tr" && trPlaceWord(m[0]));
    return { low: lowYo(m[0]), start: at, end: at + m[0].length, initial: !before.trim() || STARTS.test(before), place };
  });
  const isName = (t: (typeof toks)[number]) => {
    const base = t.low.split("-")[0]!;
    if (base.length < 2 && !KORYO_SURNAMES.has(base)) return false;
    if (NOT_NAMES.has(base) || NAME_TALK.has(base) || KIN_WORD.test(base) || KORYO_WORDS.has(base)) return false;
    if (other && (notNameOther(base, lang) || otherKinWord(t.low, lang))) return false;
    if (t.place || PLACE_STEMS.has(stem4(base))) return false;
    return true;
  };
  for (const [i, t] of toks.entries()) {
    if (!isName(t)) continue;
    if (!t.initial) return true;
    const next = toks[i + 1];
    const after = text.slice(t.end);
    if (next && /^\s+$/u.test(text.slice(t.end, next.start)) && isName(next)) return true;
    if (/-(?:апа|көке|аппади|омани)$/u.test(t.low)) return true;
    if (/^\s+(?:её|ее|его)?\s*(?:звали|зовут)/iu.test(after)) return true;
  }
  // «звали Анна», «по имени Анна», «имя её Анна» — первое слово с большой буквы после этих слов
  for (const m of text.matchAll(/(?:звали|зовут|по\s+имени|имя(?:\s+(?:её|ее|его))?)\s*[—:-]?\s*(\p{Lu}[\p{Ll}ʼ'-]*)/gu)) {
    const low = lowYo(m[1]!).split("-")[0]!;
    if (!NOT_NAMES.has(low) && !KIN_WORD.test(low) && !KORYO_WORDS.has(low)) return true;
  }
  // Л8c: «name was San Ir», «аты Сан Ир», «есімі Күләш», «звали / звуть Сан Ір», «на ім'я Ганна» — и в начале фразы
  if (other) {
    // ТР2: «adı San İr'di», «ismi Ayşe'ydi»
    for (const m of apos(text).matchAll(/(?:name\s+(?:was|is)|named|called|аты|атын|есімі|звали|звуть|на\s+ім'я|adı|ismi)\s*[—:-]?\s*(\p{Lu}[\p{Ll}'-]*)/gu)) {
      const low = lowYo(m[1]!).split("-")[0]!;
      if (!NOT_NAMES.has(low) && !KIN_WORD.test(low) && !notNameOther(low, lang) && !otherKinWord(low, lang)) return true;
    }
  }
  return false;
}

// ── #892 : имя из слов рассказчика — тому, о ком сказано перед ним ──

/** Слова родства пунктов с именем (NAME_ITEMS) в любом падеже и домашние обращения. */
const KIN_OF: readonly [string, RegExp][] = [
  ["R3", /^(мам\p{L}*|мат[ьи]|матер\p{L}*|матушк\p{L}*|омани|омма|омони)$/u],
  ["R4", /^(пап\p{L}*|от[еэ]ц|отц\p{L}*|батюшк\p{L}*|аппади|аппа|абоджи|көке\p{L}{0,2})$/u],
  ["R5", /^(бабушк\p{L}*|бабул\p{L}*|баб[аыеуо]|бабой|дедушк\p{L}*|дед|деда|деду|дедом|деде|дедул\p{L}*|хальмони|хальмэ|хальмай|харабай|харабоджи|харабуди|әже|аже)$/u],
  ["L1", /^(муж|мужа|мужу|мужем|муже|жен[аеуы]|женой|супруг\p{L}{0,3})$/u],
];
/** Имя стоит не дальше стольких слов от слова родства: «Дедушку по папе звали Ли Мин Хо» — 3. */
const KIN_REACH = 4;
/** Местоимения с большой буквы (начало реплики) — не имя. */
const PRONOUN = /^(ты|тебя|тебе|тобой|вы|вас|вам|вами|он[аио]?|его|её|ее|им|их|мы|нас|нам|я|меня|мне|кто|что|все|всё)$/u;
const kinItem = (low: string): string | null => KIN_OF.find(([, re]) => re.test(low))?.[0] ?? null;

/** Слово с большой буквы — имя человека (те же правила, что у personNamed, без «начала фразы»). */
function nameWord(word: string, before: string, other = false, lang?: string): boolean {
  const base = lowYo(word).split("-")[0]!;
  if (base.length < 2 && !KORYO_SURNAMES.has(base)) return false;
  if (NOT_NAMES.has(base) || NAME_TALK.has(base) || KIN_WORD.test(base) || KORYO_WORDS.has(base) || HOME_WORDS.has(base)) return false;
  // Л8c (A-07): предложение не по-русски — ещё служебные слова, родня и предлоги места kk / en / uk; ТР2 — и tr (место —
  // суффиксом через апостроф: «Uştobe'de»)
  if (other && (notNameOther(base, lang) || otherKinWord(lowYo(word), lang) || placePrepOther(before))) return false;
  if (lang === "tr" && trPlaceWord(word)) return false;
  return !(PLACE_PREP.test(before) || PLACE_STEMS.has(stem4(base)));
}

/**
 * #892: имена в словах рассказчика — по пунктам: имя (или несколько слов имени подряд: «Ли Мин Хо», «Ким Пётр
 * Санхович») достаётся тому, о ком сказано перед ним в том же предложении («Дедушку звали Ли Мин Хо, а бабушку — Пак Сун
 * Ок» → R5; «а маму — Вера» → R3). «по папе / по маме» — уточнение, не папа; другая родня («тётю Анну», «брата Колю»)
 * имя себе забирает. Имя до слова родства («Ли Мин Хо — так звали деда») не берём. Без ИИ.
 */
export function kinNames(text: string): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  // прямая речь («Ты, Николай, вовремя пришёл») — обращение, а не чьё-то имя: её не читаем
  const plain = text.replace(/«[^»]*»|"[^"]*"|„[^“]*“/gu, " . ").replace(/\s+/g, " ");
  for (const sentence of plain.split(/(?<=[.!?…])\s+/u)) {
    // Л8c (A-07, #1400): предложение не по-русски — ещё родство kk / en / uk; корейское — по «이름은 / 성함은» (lang-kin.ts).
    // Русское предложение — прежним путём, байт в байт.
    const lang = textLang(sentence);
    if (lang === "ko") {
      for (const [item, names] of Object.entries(koKinNames(sentence))) out[item] = [...(out[item] ?? []), ...names];
      continue;
    }
    const other = lang !== "ru";
    let owner: string | null = null;
    let since = 0; // слов после слова родства: имя — не дальше KIN_REACH слов от него
    let run: string[] = [];
    let runEnd = -1;
    let prev = "";
    const flush = () => {
      if (owner && run.length) out[owner] = [...(out[owner] ?? []), run.join(" ")];
      run = [];
    };
    for (const m of sentence.matchAll(/[\p{L}ʼ'][\p{L}ʼ'-]*/gu)) {
      const word = m[0];
      const at = m.index ?? 0;
      const low = lowYo(word);
      const kin = kinItem(low) ?? (other ? kinItemOther(apos(low), lang) : null);
      if (kin || KIN_WORD.test(low) || (other && otherKinWord(apos(low), lang))) {
        flush();
        if (prev !== "по") {
          owner = kin;
          since = 0;
        }
      } else if (/^\p{Lu}/u.test(word) && !PRONOUN.test(low) && nameWord(word, sentence.slice(0, at), other, lang) && (run.length > 0 || since <= KIN_REACH)) {
        if (run.length && !/^\s+$/u.test(sentence.slice(runEnd, at))) flush();
        // ТР2: «San İr'di» — имя без суффикса после апострофа
        run.push(lang === "tr" ? trBareName(word) : word);
        runEnd = at + word.length;
      } else {
        flush();
        since++;
      }
      prev = low;
    }
    flush();
  }
  for (const k of Object.keys(out)) out[k] = [...new Set(out[k])];
  return out;
}

/** [И1] #1697: правила слов kinNames — для разбора «чьё это имя» (own-kin.ts): одни на оба пути. */
const KIN_WORDS: KinWords = {
  item: (w, lang) => kinItem(w) ?? (lang === "ru" ? null : kinItemOther(apos(w), lang)),
  kin: (w, lang) => KIN_WORD.test(w) || (lang !== "ru" && otherKinWord(apos(w), lang)),
  name: (word, before, lang) => !PRONOUN.test(lowYo(word)) && nameWord(word, before, lang !== "ru", lang),
  bare: (word, lang) => (lang === "tr" ? trBareName(word) : lang === "en" ? word.replace(/['’ʼ]s$/u, "") : word),
};
/** [И1] #1697 (флаг interview_kin): имена своих родных — по пунктам, имена чужих («отец мужа Иван», «сестра мамы Галя») — отдельно. */
export const kinClaims = (text: string): KinClaims => claimsOf(text, KIN_WORDS, { item: (w) => kinItemOther(w), name: koName });

/**
 * [И1] #1697: разметка «об этом уже рассказано» по чужому человеку — «отец мужа был сапожник» модель отнесла к папе. Такая
 * запись не в счёт: вопрос о папе прозвучит.
 */
export const foreignTouch = (t: { item: string; cue: string }): boolean =>
  Object.values(PERSON_SLOT).includes(t.item) && foreignPiece(t.item, t.cue, KIN_WORDS, (w) => kinItemOther(w));

/** Мама, папа, супруг(а): один человек на пункт. */
const PARTNERS = ["R3", "R4", "L1"];
/** Слоты костяка, где записаны имена людей: чужое имя туда не пишем. */
export const PERSON_SLOT: Record<string, string> = { "R3.name": "R3", "R4.name": "R4", "R5.names": "R5", "L1.name": "L1", "L2.names": "L2", "G1.grandchildren": "G1" };
/**
 * [И1] #1697: значение слота-имени без чужих имён; null — имя целиком чужое («Отец мужа Иван» → в «имя мужа» не идёт).
 * Списки (бабушки и дедушки, дети, внуки) чистим по одному имени. Слот не про имя — как есть.
 */
export function ownSlotValue(id: string, value: string, claims: KinClaims): string | null {
  const item = PERSON_SLOT[id];
  if (!item || !claims.others.length) return value;
  const list = value.split(/\s*[,;]\s*|\s+(?:и|та|және|and|ve)\s+/u).filter(Boolean);
  const kept = list.filter((name) => !claimedByOther(name, item, claims));
  return kept.length === list.length ? value : kept.length ? kept.join(", ") : null;
}

/**
 * [И1] #1697: слоты из ответа модели — без имён чужих родственников. Флаг выключен — тот же массив.
 * [И-контроль]: и без чужой жизни — «отец мужа был сапожник» не даёт профессию папы. `about` — пункт вопроса: на вопрос о папе
 * отвечают о папе, поэтому его слоты не трогаем.
 */
export function ownSlots<T extends { id: string; value: string }>(spine: SpineState, slots: readonly T[] | undefined, answer: string, about?: string): readonly T[] | undefined {
  if (!spine.own_kin || !slots?.length) return slots;
  const claims = kinClaims(answer);
  const foreign = new Set(PARTNERS.filter((item) => item !== about && foreignPiece(item, answer, KIN_WORDS, (w) => kinItemOther(w))));
  return slots.flatMap((s) => {
    if (s.value && !PERSON_SLOT[s.id] && foreign.has(s.id.split(".")[0]!)) return [];
    const value = s.value ? ownSlotValue(s.id, s.value, claims) : s.value;
    return value === null ? [] : [value === s.value ? s : { ...s, value }];
  });
}

/** Слот имени пункта: у бабушек и дедушек — список имён, у мамы, папы, супруга — одно имя. */
const nameSlotOf = (itemId: string) => (itemId === "R5" ? "R5.names" : `${itemId}.name`);

/**
 * #892 : имя пункта из NAME_ITEMS прозвучало в словах рассказчика («Дедушку звали …») — слот имени
 * заполняем им же, если в слоте ещё нет настоящего имени. `only` — только эти пункты. Возвращает пункты, чьё имя
 * записано. Так «без имени» (keepUnnamed, reconcileSlots, guardNames) пункт больше не держит — без повторного вопроса.
 */
export function namesFromWords(spine: SpineState, texts: readonly string[], only?: readonly string[]): string[] {
  const done: string[] = [];
  for (const text of texts) {
    const found = spine.own_kin ? kinClaims(text).own : kinNames(text);
    for (const [item, names] of Object.entries(found)) {
      if (!NAME_ITEMS.includes(item) || (only && !only.includes(item)) || nameKnown(item, spine) || names.length === 0) continue;
      const value = (item === "R5" ? names.slice(0, 4).join(", ") : names[0]!).slice(0, 200);
      spine.slots = { ...(spine.slots ?? {}), [nameSlotOf(item)]: { value, sure: true } };
      done.push(item);
    }
  }
  return done;
}

/** Кусок ответа по границам quote (первые и последние слова); не нашли — null. */
export function quoteSpan(answer: string, quote: { start: string; end: string }): string | null {
  const norm = (x: string) => x.replace(/\s+/g, " ").trim();
  const a = norm(answer);
  const st = norm(quote.start);
  const en = norm(quote.end);
  const i = st ? a.indexOf(st) : -1;
  if (i < 0) return null;
  const j = en ? a.indexOf(en, i) : -1;
  return j < 0 ? a.slice(i, i + Math.max(st.length, 160)) : a.slice(i, j + en.length);
}

/** Предложение ответа, где звучит начало cue (первые три слова); нет — null. */
function sentenceOf(answer: string, cue: string): string | null {
  const head = flat(cue).split(" ").slice(0, 3).join(" ");
  if (!head) return null;
  return answer.replace(/\s+/g, " ").split(/(?<=[.!?…])\s+/u).find((x) => flat(x).includes(head)) ?? null;
}

/** Служебные слова в значении слота имени: «бабушка моя», «хальмони и харабай», «звали дома апа». */
const NAME_SLOT_STOP = new Set("и или да а мой моя мои моё мое наш наша наши его её ее их по имени дома звали называли зовут все оба обе".split(" "));
/** Домашние обращения корё-сарам и казахские, которых нет в NOT_NAMES / KIN_WORD (#851 п. 1, чат V). */
const HOME_WORDS = new Set(["хальмони", "хальмэ", "хальмай", "харабай", "харабоджи", "харабуди", "омони", "абоджи", "эмэ", "апа", "көке", "аппади", "омани", "омма", "аппа"]);

/**
 * #851 п. 1 (чат V): в значении слота имени — настоящее имя, а не домашнее обращение и не слово родства. «омани»,
 * «аппади», «хальмони», «апа», «көке», «мама», «отец», «бабушка моя» — не имя; «Ким Пётр Санхович», «Күләш-апа»,
 * «бабушка Анна» — имя. Регистр не важен: слоты пишет модель, бывает и с маленькой буквы.
 */
export function realNameValue(value: string | null | undefined): boolean {
  if (surnameOnly(value)) return false; // #2020: «Пак» — фамилия, имя ещё не названо
  const words = (value ?? "").replace(/[«»"'.,!?()]/g, " ").split(/[\s;/-]+/u).map(lowYo).filter(Boolean);
  return words.some((w) => {
    if (!/^\p{L}+$/u.test(w) || (w.length < 2 && !KORYO_SURNAMES.has(w))) return false;
    if (NAME_SLOT_STOP.has(w) || HOME_WORDS.has(w) || NOT_NAMES.has(w) || NAME_TALK.has(w) || KIN_WORD.test(w) || KORYO_WORDS.has(w)) return false;
    return true;
  });
}

/**
 * Слот имени пункта уже известен настоящим именем (из прошлых ответов, правила имён) — имя переспрашивать не нужно.
 * #851 п. 1 (чат V): домашнее обращение в слоте («R5.names = хальмони») — имя не известно.
 */
export function nameKnown(itemId: string, spine: SpineState): boolean {
  const slot = itemId === "R5" ? "R5.names" : `${itemId}.name`;
  return realNameValue(spine.slots?.[slot]?.value);
}

/**
 * #851 : разметка (шаг touch, проверка полноты, опоздавшая разметка) → та же, но пункт из
 * NAME_ITEMS без имени человека в куске ответа (quote и cue; не нашли кусок — предложение с cue) и без известного слота имени
 * не бывает full: partial, в missing первым — «имя». Partial без имени тоже получает «имя» первым: углубление спросит
 * именно его. Остальные записи — как есть.
 */
export function guardNames(marks: readonly TouchMark[], spine: SpineState, answer: string): TouchMark[] {
  return marks.map((m) => {
    if (!NAME_ITEMS.includes(m.item) || m.refused || nameKnown(m.item, spine)) return m;
    const span = quoteSpan(answer, m.quote) ?? sentenceOf(answer, m.cue);
    const text = `${span ?? ""} ${m.cue}`;
    if (personNamed(text)) return m;
    if (m.level === "partial" && m.missing.some(isNameNeed)) return m;
    const rest = m.level === "full" ? [] : m.missing.filter((x) => !isNameNeed(x));
    return { ...m, level: "partial" as const, missing: [NAME_NEED, ...rest].slice(0, 3) };
  });
}

/** Отказ или горе / пауза в словах (решение Данила 04.12): для разметки и углублений это одно и то же — тему не трогаем. */
const turnsAway = (text: string): boolean => detectSignal(text) === "refuses" || griefPause(text);
/** Только прямой отказ словами («не хочу об этом», «пропустим») — без горя и пауз. */
const saysNo = (text: string): boolean => detectSignal(text) === "refuses";

/**
 * #712: «зона отказа» в ответе — предложения, где рассказчик отказался говорить («Галя чимчи лучше всех солила… Галя
 * ушла в пятнадцатом… не хочу об этом.») или остановился от горя («в пятнадцатом году Галя моя умерла… прервусь я на
 * минутку, извините… тяжело это вспом…»): многоточие предложение не кончает. Отказ или пауза отдельной короткой фразой
 * («Не хочу об этом.», «Тяжело вспоминать.») относится к сказанному перед ней — в зону входит и предыдущее предложение.
 * Нет ни отказа, ни горя — пусто.
 */
/**
 * Короткая фраза отказа — относится к сказанному перед ней. По-русски, по-казахски, по-украински, по-корейски — до 6 слов.
 * Л3b (#1318): английский отказ длиннее из-за служебных слов («I don't want to talk about it.» — 7, «I'd rather not talk
 * about that.» — 7), поэтому фразе латиницей — до 8 слов.
 */
export const REFUSAL_SHORT_WORDS = 6;
export const REFUSAL_SHORT_WORDS_LATIN = 8;
export function shortRefusal(sentence: string): boolean {
  const n = wordCount(sentence);
  if (n <= REFUSAL_SHORT_WORDS) return true;
  const latin = (sentence.match(/\p{Script=Latin}/gu) ?? []).length;
  const letters = (sentence.match(/\p{L}/gu) ?? []).length;
  return letters > 0 && latin / letters > 0.8 && n <= REFUSAL_SHORT_WORDS_LATIN;
}

export function refusalZones(answer: string, test: (text: string) => boolean = turnsAway): string[] {
  const text = answer.replace(/\.{2,}/g, "…").replace(/\s+/g, " ").trim();
  if (!text || !test(text)) return [];
  const sentences = text.split(/(?<=[.!?])\s+/u).filter(Boolean);
  const zones: string[] = [];
  sentences.forEach((sentence, i) => {
    if (!test(sentence)) return;
    zones.push(flat(sentence));
    // «Давайте дальше.» — не отказ от темы, а просьба идти дальше: предыдущее предложение не трогаем
    if (shortRefusal(sentence) && i > 0 && ((test !== saysNo && griefPause(sentence)) || /не\s+(хочу|буду|стану|хотим|хочется|надо)|не\s+спрашивайте/i.test(sentence) || kkTopicRefusal(sentence))) zones.push(flat(sentences[i - 1]!));
  });
  return zones.filter(Boolean);
}

/** Фраза (cue, начало или конец куска) лежит в зоне отказа: дословно или почти (≥ 70 % её слов от 4 букв — в зоне). */
function inZone(phrase: string, zones: readonly string[]): boolean {
  const p = flat(phrase);
  if (!p) return false;
  const words = p.split(" ").filter((w) => w.length >= 4);
  return zones.some((z) => {
    if (z.includes(p)) return true;
    if (words.length < 3) return false;
    const zw = new Set(z.split(" "));
    return words.filter((w) => zw.has(w)).length / words.length >= 0.7;
  });
}

/**
 * Рядом с куском — отказ рассказчика («Галя ушла в пятнадцатом… не хочу об этом»): тему не уточняем и не углубляем.
 * #712: отказом считается и то, что cue взят из предложения с отказом, хотя слов отказа в нём нет («Галя чимчи лучше всех
 * солила» из «…солила… Галя ушла в пятнадцатом… не хочу об этом.») — такая фраза не должна прозвучать в «Вы
 * рассказывали: «…»». Шаг `touch` может пометить отказ сам (`refused`) — верим, только если отказ в ответе вообще есть.
 */
export function refusedTouch(t: Pick<TouchMark, "cue" | "quote" | "refused">, answer: string, test: (text: string) => boolean = turnsAway): boolean {
  if (test(t.cue)) return true;
  const zones = refusalZones(answer, test);
  if (zones.length === 0) return false;
  if (t.refused) return true;
  if (inZone(t.cue, zones)) return true;
  const start = t.quote.start.trim();
  const end = t.quote.end.trim();
  const from = start ? answer.indexOf(start) : -1;
  const to = end ? answer.indexOf(end, Math.max(from, 0)) : -1;
  if (from < 0 && to < 0) return false;
  const a = Math.max(from, 0);
  const b = to >= 0 ? to + end.length : a + start.length;
  // кусок и конец его предложения («…не хочу об этом.»)
  const after = answer.slice(b, b + 120);
  const stop = after.search(/[.!?](\s|$)/u);
  return test(answer.slice(a, b) + (stop >= 0 ? after.slice(0, stop + 1) : after));
}

/** Рядом с куском — прямой отказ словами («не хочу об этом»), а не горе или пауза. */
export const saidNoTouch = (t: Pick<TouchMark, "cue" | "quote" | "refused">, answer: string): boolean => refusedTouch(t, answer, saysNo);

/** Пункт о супруге: «Муж или жена», «Что понравилось в супруге». */
const isSpouseItem = (item: Pick<FamilyItem, "title">): boolean => /(?<![\p{L}])(муж|жен[аеуы]|супруг)/iu.test(item.title);

/** В цитате записи или в её предложении — смерть близкого. */
function deathNear(t: Pick<StoryTouched, "cue" | "quote">, answer: string): boolean {
  if (saysDeath(t.cue) || saysDeath(t.quote.start) || saysDeath(t.quote.end)) return true;
  const text = answer.replace(/\.{2,}/g, "…").replace(/\s+/g, " ").trim();
  const cue = flat(t.cue);
  return Boolean(cue) && text.split(/(?<=[.!?])\s+/u).some((sentence) => saysDeath(sentence) && flat(sentence).includes(cue));
}

/**
 * Решение Данила 04.12 (ночь): горе в чужом ответе тему НЕ снимает — вопрос пункта остаётся (из банка, без цитаты, с
 * припиской «Если не хочется — можно пропустить»). Полностью пропускаются только прямой отказ словами (#698), пункты про
 * утрату H5 и H6 и смерть супруга. true — тему пропускаем целиком.
 */
export function dropsTopic(item: Pick<FamilyItem, "id" | "title">, t: Pick<TouchMark, "cue" | "quote" | "refused">, answer: string): boolean {
  return saidNoTouch(t, answer) || NO_DEEPEN_ITEMS.includes(item.id) || (isSpouseItem(item) && deathNear(t, answer));
}

/** Пункты «Трудных времён» про утрату: по ним углублений «Вы рассказывали: «…»» нет вообще (решение Данила 04.12). */
export const NO_DEEPEN_ITEMS: readonly string[] = ["H5", "H6"];

/**
 * По этой записи разметки углубления не будет: пункт про утрату (H5, H6) или в цитате / её предложении — смерть
 * близкого («Галя моя умерла», «мужа не стало»). Вопрос пункта остаётся и прозвучит как есть, с бережной фразой, —
 * без цитаты рассказчика.
 */
export function noDeepen(item: string, t: Pick<StoryTouched, "cue" | "quote">, answer: string): boolean {
  // #846: и по словам об отсутствии («Внуков у нас нет»), разводе и болезни
  return NO_DEEPEN_ITEMS.includes(item) || saysAbsence(t.cue) || deathNear(t, answer);
}

/** Слить разметку истории: по пункту — full сильнее partial, иначе свежая запись. */
export function mergeTouched(prev: readonly StoryTouched[] | null | undefined, next: readonly StoryTouched[]): StoryTouched[] {
  const out = new Map<string, StoryTouched>();
  for (const t of prev ?? []) out.set(t.item, t);
  for (const t of next) {
    const was = out.get(t.item);
    if (was?.level === "full" && t.level === "partial") continue;
    out.set(t.item, t);
  }
  return [...out.values()].slice(0, 24);
}

export interface TouchedApplied {
  /** Разметка для stories.touched (с questionId пункта; уже закрытые пункты тоже — их кусок нужен сборщику) */
  entries: StoryTouched[];
  /** Вопросы пунктов, рассказанных полностью, — больше не задаём */
  covered: string[];
  /** Вопросы пунктов, задетых частично, — углубление в своей главе */
  deepened: string[];
  /** Вопросы тем, от которых рассказчик отказался рядом с куском, — пропущены */
  refused: string[];
}

/**
 * #677 B1: учесть разметку ответа. `answer` — всё сказанное по истории (для поиска отказа рядом с куском), `storyId` —
 * основная история. Пункт текущего вопроса и пункты, которых нет у семьи, пропускаем.
 */
export function applyTouched(
  state: SessionState,
  sp: SpineCtx,
  touched: readonly TouchMark[] | undefined,
  ctx: { find: Find; question: Question; answer: string; storyId: string; /** #711: вопросы, которые разметка не трогает (поздняя разметка — вопрос, что звучит сейчас) */ except?: readonly string[] },
): TouchedApplied {
  const res: TouchedApplied = { entries: [], covered: [], deepened: [], refused: [] };
  if (!touched?.length) return res;
  const items = spineFor(sp.packs) as FamilyItem[];
  const own = primaryItem(ctx.question.id, sp.packs)?.id;
  const s = sp.spine;
  for (const { refused: saidNo, ...t } of touched) {
    const item = items.find((i) => i.id === t.item);
    if (!item || item.id === own) continue;
    const q = ctx.find(item.questions[0]!);
    if (!q || q.id === ctx.question.id) continue;
    res.entries.push({ ...t, questionId: q.id });
    const key = baseQuestionId(q.id);
    if (isClosed(state, q.id) || !forFamily(item, s) || ctx.except?.includes(q.id)) {
      // #712: вопрос уже закрыт (задан раньше), а тему теперь отклонили — ждущее углубление по ней снимаем
      if (s.deepen?.[key] && isClosed(state, q.id) && refusedTouch({ ...t, refused: saidNo }, ctx.answer)) {
        delete s.deepen[key];
        state.later_question_ids = removeValue(state.later_question_ids, q.id);
      }
      continue;
    }
    const away = refusedTouch({ ...t, refused: saidNo }, ctx.answer);
    if (away && !dropsTopic(item, { ...t, refused: saidNo }, ctx.answer)) {
      // Решение Данила 04.12 (ночь): горе или пауза рядом с куском (не прямой отказ и не утрата) — тема остаётся: вопрос
      // пункта прозвучит в своей главе из банка, без цитаты рассказчика, с припиской «можно пропустить». Углубления и
      // экскурсии по нему нет — ни сейчас, ни по разметке других ответов.
      if (s.deepen?.[key]) delete s.deepen[key];
      s.tender = addUnique(s.tender, key);
      continue;
    }
    if (away) {
      // #698 (решение Данила): отказ рядом с куском = пропуск темы, как кнопка «пропустить». #712: и не возвращается —
      // ни «позже», ни углублением, ни вопросом по пробелу (#492)
      state.skipped_question_ids = addUnique(state.skipped_question_ids, q.id);
      state.later_question_ids = removeValue(state.later_question_ids, q.id);
      if (s.deepen?.[key]) delete s.deepen[key];
      s.asked = addUnique(s.asked, `${item.id}:told`);
      res.refused.push(q.id);
      continue;
    }
    // Решение Данила 04.12: по утрате углублений нет — ни по пункту про утрату, ни по фразе о смерти близкого; и по
    // теме, рядом с которой раньше прозвучало горе (tender), — тоже
    const silent = noDeepen(item.id, t, ctx.answer) || Boolean(s.tender?.includes(key));
    if (silent && s.deepen?.[key]) delete s.deepen[key];
    // #846: «Внуков у нас нет» — это и есть ответ на вопрос о внуках: заново не спрашиваем
    if (silent && t.level === "partial" && !lastOfBlock(state, sp, q, ctx.find, ctx.question.block) && absentItem(item.id, t.cue)) t.level = "full";
    if (silent && (t.level === "partial" || lastOfBlock(state, sp, q, ctx.find, ctx.question.block))) continue;
    if (t.level === "full" && lastOfBlock(state, sp, q, ctx.find, ctx.question.block)) {
      // #735 п. 1 (решение Данила 03.12): раздел не закрывается целиком по разметке. Это последний открытый вопрос
      // раздела, а своих ответов в разделе ещё нет — вопрос остаётся и придёт углублением «Вы рассказывали: «…»»:
      // у раздела будет свой рассказ, и куски о нём из чужих ответов лягут в его главу.
      const cue = cueOf(t.cue, 0);
      if (cue) {
        const prev = s.deepen?.[key];
        s.deepen = { ...(s.deepen ?? {}), [key]: { cue: prev?.cue ?? cue, missing: [], storyId: prev?.storyId ?? ctx.storyId } };
        s.asked = addUnique(s.asked, `${item.id}:told`);
        res.deepened.push(q.id);
      }
      continue;
    }
    if (t.level === "full") {
      state.covered_question_ids = addUnique(state.covered_question_ids, q.id);
      state.later_question_ids = removeValue(state.later_question_ids, q.id);
      if (s.deepen?.[key]) delete s.deepen[key];
      // #677 B7: пункт рассказан — вопрос-пробел «пустой пункт» (#492) о нём не задаём
      s.asked = addUnique(s.asked, `${item.id}:told`);
      res.covered.push(q.id);
      continue;
    }
    const cue = cueOf(t.cue, 0);
    if (!cue) continue;
    const prev = s.deepen?.[key];
    // Углубление уже ждёт с цитатой прошлого ответа — недостаёт только того, чего нет НИ в том ответе, НИ в этом: фамилия и
    // год, названные в цитате («…увидел Галю Тен»), не переспрашиваются из-за того, что в новом ответе их нет («с Галочкой»)
    const missing = prev ? prev.missing.filter((m) => t.missing.some((x) => flat(x) === flat(m))) : t.missing.slice(0, 3);
    s.deepen = { ...(s.deepen ?? {}), [key]: { cue: prev?.cue ?? cue, missing, storyId: prev?.storyId ?? ctx.storyId } };
    res.deepened.push(q.id);
  }
  return res;
}

/**
 * #735 п. 1: вопрос `q` — последний открытый обязательный (must) вопрос своего раздела, и своих ответов в разделе ещё
 * нет (ни одного отвеченного вопроса): закрыть его разметкой или увести экскурсией — значит оставить раздел без единого
 * вопроса (после must интервью переходит к следующему разделу), а книгу — без главы. Разделы считаем по главным
 * вопросам must-пунктов костяка, которые эта семья получает. `home` — раздел вопроса, на который сейчас отвечают: в нём
 * свой ответ уже есть.
 */
/** #846: слова об отсутствии — про самих людей пункта: «Внуков у нас нет» — ответ на вопрос о внуках (G1), «братьев не было» — R2. */
const ABSENT_OF: Record<string, RegExp> = {
  G1: /внук|внуч|онук|grandchild|grandkid/iu,
  R2: /брат|сест|сестёр|sibling|brother|sister/iu,
};
export const absentItem = (itemId: string, cue: string): boolean => Boolean(ABSENT_OF[itemId]?.test(cue)) && saysAbsence(cue);

export function lastOfBlock(state: SessionState, sp: SpineCtx, q: Question, find: Find, home?: LifeBlock): boolean {
  if (q.block === home) return false;
  if ((state.answered_question_ids ?? []).some((id) => find(id)?.block === q.block)) return false;
  const must = new Set<string>();
  for (const item of spineFor(sp.packs) as FamilyItem[]) {
    if (item.block !== q.block || item.level !== "must" || !forFamily(item, sp.spine)) continue;
    const main = find(item.questions[0]!);
    if (main && askable(main, sp)) must.add(main.id);
  }
  if (!must.has(q.id)) return false;
  return ![...must].some((id) => id !== q.id && !isClosed(state, id));
}

export interface Excursion {
  question: Question;
  item: FamilyItem;
  ask: Ask;
  entry: StoryTouched;
}

/**
 * #677 B2: экскурсия после принятого основного ответа — самая важная «чужая» история: пункт другой главы, must, задет
 * частично, есть чего не хватает, не тяжёлый (isHeavyItem: «Трудные времена», исторические темы, супруг), тема не
 * отклонена и не отложена, нет трудной паузы, вопрос этой семье задаём (не «детей нет»), углубления по пункту ещё не было.
 * Лимиты — EXCURSIONS. null — экскурсии нет.
 * `only` (#446) — экскурсия только в эту главу: книга не оплачена — движок передаёт бесплатную главу, пункт другой главы
 * остаётся частичным и прозвучит углублением в своей главе после оплаты.
 */
export function pickExcursion(state: SessionState, sp: SpineCtx, home: Question, touched: readonly StoryTouched[], find: Find, only?: LifeBlock): Excursion | null {
  const s = sp.spine;
  if (state.emotional_pause || s.excursion) return null;
  const ex = s.excursions ?? { perBlock: {}, total: 0 };
  if (ex.total >= EXCURSIONS.perSession || (ex.perBlock[home.block] ?? 0) >= EXCURSIONS.perBlock) return null;
  const items = spineFor(sp.packs) as FamilyItem[];
  const order = (id: string) => items.findIndex((i) => i.id === id);
  const asked = new Set(s.asked ?? []);
  const candidates = touched
    .filter((t) => t.level === "partial" && t.missing.length > 0)
    .sort((a, b) => order(a.item) - order(b.item));
  for (const entry of candidates) {
    const item = items.find((i) => i.id === entry.item);
    if (!item || item.level !== "must" || item.block === home.block || isHeavyItem(item) || !forFamily(item, s)) continue;
    if (only && item.block !== only) continue;
    if (asked.has(`${item.id}:deepen`)) continue;
    const question = find(item.questions[0]!);
    if (!question || isClosed(state, question.id) || (state.later_question_ids ?? []).includes(question.id)) continue;
    // #735 п. 1: последний обязательный вопрос раздела без своих ответов экскурсией не уводим — он прозвучит в своей
    // главе углублением, и у раздела будет свой рассказ
    if (lastOfBlock(state, sp, question, find, home.block)) continue;
    if (!s.deepen?.[baseQuestionId(question.id)] || noFollowups(question.id, s)) continue;
    const ask = askable(question, sp);
    if (!ask || ask.reword || !ask.recall) continue;
    return { question, item, ask, entry };
  }
  return null;
}

/** Экскурсия задана: лимиты и «углубление по пункту было» (B7: ключ в spine.asked — вопрос-пробел о нём не задаём). */
export function countExcursion(sp: SpineCtx, home: LifeBlock, ex: Excursion, storyId: string): void {
  const s = sp.spine;
  const prev = s.excursions ?? { perBlock: {}, total: 0 };
  s.excursions = { perBlock: { ...prev.perBlock, [home]: (prev.perBlock[home] ?? 0) + 1 }, total: prev.total + 1 };
  s.asked = addUnique(s.asked, `${ex.item.id}:deepen`);
  s.excursion = { questionId: ex.question.id, item: ex.item.id, home, storyId, cue: s.deepen?.[baseQuestionId(ex.question.id)]?.cue ?? ex.entry.cue };
}

/**
 * #677 B4: память интервью об истории — вместо первых 300 знаков: начало ответа, cue всех задетых пунктов и известное
 * из слотов, что звучит в этом ответе. Отдельного вызова ИИ нет.
 */
export function storyDigest(answer: string, touched: readonly StoryTouched[] | null | undefined, facts: readonly string[] = []): string {
  const text = answer.replace(/\s+/g, " ").trim();
  if (!text) return "";
  const head = text.length > 240 ? `${cut(text, 240)}…` : text;
  const cues = [...new Set((touched ?? []).map((t) => t.cue.trim()).filter(Boolean))].map((c) => `«${c}»`);
  const low = text.toLowerCase().replace(/ё/g, "е");
  const said = facts.filter((f) => {
    const value = f.split(": ").slice(1).join(": ").toLowerCase().replace(/ё/g, "е");
    const stem = value.match(/[\p{L}]{3,}/u)?.[0]?.slice(0, 5);
    return Boolean(stem && low.includes(stem));
  });
  return [head, cues.length ? `ещё о: ${cues.join("; ")}` : "", said.length ? `известно: ${said.join("; ")}` : ""]
    .filter(Boolean)
    .join(" — ")
    .slice(0, 900);
}

/** Запись истории: `latest` — последний ответ (уточнение); кусок из него — помечаем записью уточнения. */
export function withStoryIds(entries: readonly StoryTouched[], main: { transcript: string | null }, latest: string, latestId?: string): StoryTouched[] {
  if (!latestId) return [...entries];
  return entries.map((t) => (!(main.transcript ?? "").includes(t.quote.start) && latest.includes(t.quote.start) ? { ...t, story_id: latestId } : t));
}

// ── #851 п. 1–2 (чат V): путь по слотам и разметка не спорят с правилом имени ──

/** Порядок слотов, по словам которых ищем цитату: домашнее обращение и дело — самые узнаваемые слова рассказчика. */
const CUE_SLOT_ORDER = ["home_name", "occupation", "detail", "trait", "story", "origin", "name", "names"];
const stem5 = (w: string) => lowYo(w).slice(0, 5);

/**
 * #851 п. 2: цитата для углубления по слотам — предложение из сказанного рассказчиком (разметка пункта, если есть; иначе
 * предложение ответа, где больше всего слов из известных слотов пункта; домашнее обращение весит больше). Без ИИ.
 * null — слов слотов в ответах нет: цитировать нечего.
 */
export function slotCue(item: FamilyItem, spine: SpineState, texts: readonly string[], touched: readonly Pick<StoryTouched, "item" | "cue">[] = []): string | null {
  const marked = touched.find((t) => t.item === item.id && t.cue.trim());
  if (marked) return cueOf(marked.cue, 0);
  const filled = item.slots
    .map((s) => ({ s, v: spine.slots?.[`${item.id}.${s.key}`]?.value?.trim() ?? "" }))
    .filter((x) => x.v)
    .sort((a, b) => CUE_SLOT_ORDER.indexOf(a.s.key) - CUE_SLOT_ORDER.indexOf(b.s.key));
  const stems = filled.flatMap(({ s, v }) =>
    (v.match(/\p{L}{4,}/gu) ?? []).slice(0, 3).map((w) => ({ stem: stem5(w), weight: s.kind === "home_name" ? 3 : 1 })),
  );
  if (stems.length === 0) return null;
  let best: { sentence: string; score: number } | null = null;
  for (const text of [...texts].reverse()) {
    for (const sentence of text.replace(/\s+/g, " ").split(/(?<=[.!?…])\s+/u)) {
      const words = new Set((sentence.match(/\p{L}{4,}/gu) ?? []).map(stem5));
      const score = stems.reduce((n, x) => n + (words.has(x.stem) ? x.weight : 0), 0);
      if (score > 0 && (!best || score > best.score)) best = { sentence, score };
    }
  }
  if (!best) return null;
  const cue = cueOf(best.sentence, 0);
  return cue.length >= 8 ? cue : null;
}

/**
 * #851 п. 1–2 (чат V): вопрос пункта костяка вот-вот прозвучит, а о пункте уже известно по
 * слотам (модель проверки полноты записала имя, дело, деталь) — разметка с ними могла не согласиться или опоздать.
 * Вопрос банка «как в первый раз» тогда не звучит никогда:
 *   • чего-то не хватает (у мамы, папы, бабушек и дедушек, супруга — первым имя: слот пуст или в нём «омани», «аппади»,
 *     «хальмони») и есть цитата — углубление «Вы рассказывали: «…». А <недостающее>?» (spine.deepen → askable);
 *   • не хватает ничего — пропуск (covered), кроме последнего вопроса раздела без своих ответов (#735 п. 1) — он
 *     звучит углублением «подробнее»;
 *   • слотов пункта нет — вопрос обычный (null).
 * Углубление уже ждёт — только добавляем в него недостающее имя. Возвращает, что сделано.
 */
export function reconcileSlots(
  state: SessionState,
  sp: SpineCtx,
  q: Question,
  ctx: { find: Find; texts: readonly string[]; touched?: readonly Pick<StoryTouched, "item" | "cue">[]; storyId: string | null; home?: LifeBlock },
): "skip" | "deepen" | null {
  const s = sp.spine;
  const item = primaryItem(q.id, sp.packs);
  const key = baseQuestionId(q.id);
  if (!item || baseQuestionId(item.questions[0]!) !== key || !forFamily(item, s) || s.tender?.includes(key)) return null;
  const needsName = NAME_ITEMS.includes(item.id) && !nameKnown(item.id, s);
  const deep = s.deepen?.[key];
  if (deep) {
    if (needsName && !deep.missing.some(isNameNeed)) s.deepen = { ...s.deepen, [key]: { ...deep, missing: [NAME_NEED, ...deep.missing].slice(0, 3) } };
    return "deepen";
  }
  const isName = (k: string) => k === "name" || k === "names";
  const filled = item.slots.filter((x) => s.slots?.[`${item.id}.${x.key}`]?.value?.trim());
  if (filled.length === 0) return null;
  const empty = item.slots
    .filter((x) => x.kind !== "home_name" && !isName(x.key) && !s.slots?.[`${item.id}.${x.key}`]?.value?.trim())
    .map((x) => x.label);
  // у пункта без правила имени пустой слот имени — тоже недостающее (R2 братья и сёстры и т. п. — как у минимума)
  const nameEmpty = item.slots.filter((x) => isName(x.key) && !s.slots?.[`${item.id}.${x.key}`]?.value?.trim()).map((x) => x.label);
  const missing = [...(needsName ? [NAME_NEED] : NAME_ITEMS.includes(item.id) ? [] : nameEmpty), ...empty].slice(0, 3);
  const cue = slotCue(item, s, ctx.texts, ctx.touched);
  if (missing.length === 0) {
    if (lastOfBlock(state, sp, q, ctx.find, ctx.home)) {
      if (!cue) return null;
      s.deepen = { ...(s.deepen ?? {}), [key]: { cue, missing: [], storyId: ctx.storyId ?? "" } };
      return "deepen";
    }
    state.covered_question_ids = addUnique(state.covered_question_ids, q.id);
    state.later_question_ids = removeValue(state.later_question_ids, q.id);
    s.asked = addUnique(s.asked, `${item.id}:told`);
    return "skip";
  }
  if (!cue) return null;
  s.deepen = { ...(s.deepen ?? {}), [key]: { cue, missing, storyId: ctx.storyId ?? "" } };
  return "deepen";
}

/**
 * #894: о пункте костяка всё известно по слотам — заполнены все слоты, кроме «как звали дома» и
 * «красок» (случай, черта, деталь — isColorNeed); слот имени — настоящим именем (realNameValue). R2: кто жил с вами,
 * имена братьев и сестёр, кто старше — его вопрос в новой сессии не задаём. Пункт без слотов — нет.
 */
export function slotsTold(item: Pick<FamilyItem, "id" | "slots">, spine: SpineState): boolean {
  const core = (item.slots ?? []).filter((x) => x.kind !== "home_name" && !isColorNeed(x.label));
  if (core.length === 0) return false;
  return core.every((x) => {
    const v = spine.slots?.[`${item.id}.${x.key}`]?.value?.trim();
    if (!v) return false;
    return x.key === "name" || x.key === "names" ? realNameValue(v) : true;
  });
}

/**
 * #851 п. 1 (чат V): «уже отвечено» модели next_question (по слотам и прошлым ответам) не закрывает маму, папу, бабушек и
 * дедушек, супруга без настоящего имени в слоте — их вопрос прозвучит углублением с именем (reconcileSlots).
 */
export function keepUnnamed(ids: readonly string[], sp: SpineCtx): string[] {
  return ids.filter((id) => {
    const item = primaryItem(id, sp.packs);
    return !(item && NAME_ITEMS.includes(item.id) && baseQuestionId(item.questions[0]!) === baseQuestionId(id) && !nameKnown(item.id, sp.spine));
  });
}

/**
 * #851 п. 3: общее уточнение без темы («А что вам особенно запомнилось — может, какая-то мелочь?») называет тему вопроса —
 * «…запомнилось о папе — …». Уже с темой («о нём», «о маме») или другое уточнение — как есть.
 */
export function withTopic(text: string, topic: string | null): string {
  if (!topic) return text;
  return text.replace(/(особенно\s+запомнилось)(?!\s+(?:о|об|про|из|в|у)\s)(?=\s*[—?,.-])/u, `$1 ${topic}`);
}
