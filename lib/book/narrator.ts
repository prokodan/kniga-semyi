// #415 (решения 01.12): пол рассказчика для подписей книги и страницы главы — «её / его голосом», «рассказала / рассказал».
// Порядок: storytellers.gender (поле на /start; правка пола на древе пишется туда же) → формы глаголов во всех русских ответах
// («родилась / родился», «я работала / я работал») → пол человека древа (family_entities.gender — его ставила автоматика) → явное
// отчество или «бабушка / дедушка» в имени → не знаем (подписи нейтральные: «голосом рассказчика»). #2014: рассказы спорят —
// пол древа не берём (он мог остаться от первого рассказа): отчество или нейтрально. Без сервера — тестируется напрямую.
import type { TreeGender } from "@/lib/types";
import { textLang } from "@/lib/interview/lang-words";
import { lowerIn } from "@/lib/i18n/case";
import { isTurkishText } from "./words";

export type NarratorGender = TreeGender | null;

const VOWEL = "аеёиоуыэюя";
/** Глагол прошедшего времени: женский -ла / -лась, мужской -л / -лся (после гласной: «работал», «пришёл») */
const PAST_F = new RegExp(`^\\p{L}{1,}[${VOWEL}]ла(сь)?$`, "u");
const PAST_M = new RegExp(`^\\p{L}{1,}[${VOWEL}]л(ся)?$`, "u");
/** Не глаголы, похожие на прошедшее время */
const NOT_VERB = new Set(["сила", "мила", "мала", "игла", "пила", "дела", "села", "тела", "школа", "пчела", "скала", "метла", "стрела", "стол", "зал", "вокзал", "футбол", "орел", "котел", "посол"]);

// ── Л9a (#1387, A-16): пол по речи на uk / en / ko. Русский текст — прежними правилами выше, байт в байт. ──
/** uk: «народилася / народився» — как «родилась / родился» */
const BORN_F_UK = /(^|[^\p{L}])народилася([^\p{L}]|$)/giu;
const BORN_M_UK = /(^|[^\p{L}])народився([^\p{L}]|$)/giu;
/** uk: прошедшее время — женский -ла / -лася, мужской -в / -вся после гласной («працював», «жив», «навчався») */
const PAST_F_UK = /^\p{L}+[аеиоуіїєюя]ла(ся)?$/u;
const PAST_M_UK = /^\p{L}+[аеиоуіїєюя]в(ся)?$/u;
/** uk: слова на -в / -ла рядом с «я», которые не глаголы: родительный множественного, города, местоимения */
const NOT_VERB_UK = new Set(["років", "днів", "братів", "батьків", "синів", "дідів", "онуків", "дітей", "львів", "київ", "харків", "чернігів", "свій", "сила", "школа", "мала", "бджола", "стріла", "голова", "була"]);
/** en / ko: род глагол не несёт — только явные слова о себе («I was a little girl», «딸로 태어났어요») */
const SELF_F_OTHER = /\b(?:i was (?:a |the )?(?:little |young |only )?(?:girl|daughter)|as a (?:little |young )?girl|i'?m (?:a |the )?(?:only )?daughter)\b|딸로 태어|여자아이였|소녀 시절|외동딸이/giu;
const SELF_M_OTHER = /\b(?:i was (?:a |the )?(?:little |young |only )?(?:boy|son)|as a (?:little |young )?boy|i'?m (?:a |the )?(?:only )?son)\b|아들로 태어|남자아이였|소년 시절|외아들이/giu;

/**
 * ТР3: tr — род глагол тоже не несёт (как en / ko): только явные слова о себе — «kız çocuğuydum», «tek kızıydım», «kız olarak
 * doğdum» / «erkek çocuğuydum», «tek oğluydum». Сравнение — после lowerIn(…, "tr") («KIZ» → «kız», «İ» → «i»).
 */
const SELF_F_TR = /(?<![\p{L}])(?:kız çocuğu(?:ydum|yken)|küçük (?:bir )?kızken|küçük bir kızdım|tek kızı(?:ydım|yım)|kız olarak doğdum|kızlığımda)(?![\p{L}])/gu;
const SELF_M_TR = /(?<![\p{L}])(?:erkek çocuğu(?:ydum|yken)|küçük (?:bir )?oğlanken|küçük bir oğlandım|tek oğlu(?:ydum|yum)|oğlan olarak doğdum|askerliğimi yaptım|askerdeyken)(?![\p{L}])/gu;

/** Признаки пола в тексте на uk / en / ko / tr: [женских, мужских]. Русский и казахский текст — null: их считают правила ниже, как раньше. */
function otherGenderMarks(text: string): [number, number] | null {
  const lang = textLang(text);
  // ТР3: турецкий текст — свои слова о себе, английские не ищем (textLang знает tr с ТР2; латиница с турецкими буквами — тоже tr)
  if (lang === "tr" || (lang === "en" && isTurkishText(text))) {
    const t = lowerIn(text, "tr");
    return [2 * (t.match(SELF_F_TR)?.length ?? 0), 2 * (t.match(SELF_M_TR)?.length ?? 0)];
  }
  if (lang === "en" || lang === "ko") return [2 * (text.match(SELF_F_OTHER)?.length ?? 0), 2 * (text.match(SELF_M_OTHER)?.length ?? 0)];
  if (lang !== "uk") return null;
  let f = 2 * (text.match(BORN_F_UK)?.length ?? 0);
  let m = 2 * (text.match(BORN_M_UK)?.length ?? 0);
  const w = text.toLowerCase().split(/[^\p{L}'’-]+/u).filter(Boolean);
  for (let i = 0; i < w.length; i++) {
    if (w[i] !== "я") continue;
    const near = [w[i - 1], w[i + 1], w[i + 2], w[i + 3]].filter((x): x is string => !!x && x !== "народилася" && x !== "народився");
    for (const x of near) {
      if (x.length < 3 || NOT_VERB_UK.has(x)) continue;
      if (PAST_F_UK.test(x)) f++;
      else if (PAST_M_UK.test(x)) m++;
    }
  }
  return [f, m];
}

function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/ё/g, "е")
    .split(/[^\p{L}-]+/u)
    .filter(Boolean);
}

/** Свои слова рассказчика: чужая речь — «Папа рассказывал: „Я родился под Посьетом“», реплики с тире — не о нём (#2014). */
function ownSpeech(text: string): string {
  const own = text
    .replace(/„[^“”"„]*[“”"]|“[^“”]*”|"[^"\n]*"/gu, " . ")
    .replace(/«[^«»]*»/gu, " . ")
    .replace(/«[^«»]*»/gu, " . ") // кавычки в кавычках
    .replace(/^[ \t]*[—–-][ \t].*$/gmu, " ");
  return /\p{L}/u.test(own) ? own : text;
}

/** О ком «родился / родилась», если рядом нет «я»: «родилась дочь», «брат родился» — не о рассказчике */
const BORN_OTHER = new Set(
  ("он она они кто сын сынок дочь дочка дочери брат братик братишка сестра сестренка внук внучка правнук правнучка мама мать папа отец дед дедушка бабушка дядя тетя муж жена " +
    "ребенок малыш первенец мальчик девочка племянник племянница").split(" "),
);
const PLACE_PREP = new Set(["в", "во", "на", "под", "из", "у", "за", "около", "возле"]);

/** Сколько раз рассказчик сказал «родилась / родился» о себе. */
function bornAboutMe(text: string, word: string): number {
  let n = 0;
  for (const clause of text.split(/[.!?…,;:()\n]+|\s[—–-]\s/u)) {
    const raw = clause.match(/\p{L}+/gu) ?? [];
    const low = raw.map((w) => w.toLowerCase());
    low.forEach((w, i) => {
      if (w !== word) return;
      const named = (x: string | undefined) => !!x && /^\p{Lu}\p{Ll}/u.test(x);
      const other =
        low.some((x) => BORN_OTHER.has(x)) ||
        (named(raw[i - 1]) && !PLACE_PREP.has(low[i - 2] ?? "") && (i > 1 || !/^(?:потом|затем|тогда|там|тут|здесь|сама|сам|весной|летом|осенью|зимой|родом)$/u.test(low[i - 1]!))) ||
        named(raw[i + 1]);
      if (low.includes("я") || !other) n++;
    });
  }
  return n;
}

/** Признаки пола во всех ответах: сколько женских и мужских; near — из них глагол вплотную к «я», born — «родилась / родился». */
function genderMarks(texts: readonly (string | null | undefined)[]) {
  let f = 0;
  let m = 0;
  const near = { f: 0, m: 0 };
  const born = { f: 0, m: 0 };
  for (const full of texts) {
    if (!full) continue;
    const raw = ownSpeech(full);
    // Л9a (#1387): текст не по-русски (uk / en / ko) — свои правила; русский — как раньше
    const other = otherGenderMarks(raw);
    if (other) {
      f += other[0];
      m += other[1];
      continue;
    }
    const text = raw.replace(/ё/g, "е");
    born.f += bornAboutMe(text, "родилась");
    born.m += bornAboutMe(text, "родился");
    const w = words(text);
    for (let i = 0; i < w.length; i++) {
      if (w[i] !== "я") continue;
      for (const at of [i - 1, i + 1, i + 2, i + 3]) {
        const x = w[at];
        if (!x || x.length < 3 || x === "родилась" || x === "родился" || NOT_VERB.has(x)) continue;
        const g = PAST_F.test(x) ? "f" : PAST_M.test(x) ? "m" : null;
        if (!g) continue;
        if (g === "f") f++;
        else m++;
        if (at < i + 2) near[g]++;
      }
    }
  }
  return { f, m, near, born };
}

/**
 * Пол по русским ответам рассказчика (тексты глав — от первого лица). Берём глаголы рядом с «я» (до трёх слов после
 * и одно слово до: «родилась я»), плюс «родилась / родился» о себе. Решаем, только если перевес явный: ≥ 2 признаков и
 * вдвое больше, чем у другого пола («родилась» — за два). Одно «я родился» против «я поехала» перевеса не даёт: первое могла
 * ослышать расшифровка. Есть признаки обоих, а перевеса нет — "mixed" (#2014: рассказы спорят); признаков мало — null.
 */
export function answersGender(texts: readonly (string | null | undefined)[]): NarratorGender | "mixed" {
  const { near, born, ...marks } = genderMarks(texts);
  const f = marks.f + 2 * born.f;
  const m = marks.m + 2 * born.m;
  if (f >= 2 && f >= 2 * m && marks.f + born.f >= 2 * near.m) return "f";
  if (m >= 2 && m >= 2 * f && marks.m + born.m >= 2 * near.f) return "m";
  return f && m ? "mixed" : null;
}

/** То же, но спор рассказов — тоже «не знаем». */
export function genderFromAnswers(texts: readonly (string | null | undefined)[]): NarratorGender {
  const g = answersGender(texts);
  return g === "mixed" ? null : g;
}

/** По имени — только явное: отчество, «бабушка / дедушка», «апа / ата». Корейские и казахские имена без отчества — null. */
export function genderFromName(name: string | null | undefined): NarratorGender {
  const w = words(name ?? "");
  if (w.some((x) => /(овна|евна|ична|инична|кызы|қызы)$/.test(x)) || w.some((x) => ["бабушка", "баба", "омани", "хальмони", "әже", "аже", "апа"].includes(x))) return "f";
  if (w.some((x) => /(ович|евич|ьич|улы|ұлы)$/.test(x)) || w.some((x) => ["дедушка", "дед", "аппади", "харабоджи", "ата"].includes(x))) return "m";
  return null;
}

export interface NarratorGenderInput {
  /** storytellers.gender */
  storyteller?: NarratorGender | undefined;
  /** family_entities.gender человека древа, который рассказчик */
  entity?: NarratorGender | undefined;
  /** Русские тексты ответов / глав рассказчика */
  answers?: readonly (string | null | undefined)[];
  /** Имя рассказчика */
  name?: string | null;
}

/** Пол рассказчика по порядку решений 01.12 и #2014 (рассказы — раньше автоматики древа); не ясно — null (нейтральные подписи). */
export function narratorGender(input: NarratorGenderInput): NarratorGender {
  if (input.storyteller) return input.storyteller;
  const said = answersGender(input.answers ?? []);
  if (said === "mixed") return genderFromName(input.name);
  return said || input.entity || genderFromName(input.name) || null;
}

/** «Послушайте этот рассказ её голосом» / «его голосом» / «голосом рассказчика» */
export function voiceCaption(g: NarratorGender): string {
  return g === "f" ? "Послушайте этот рассказ её голосом" : g === "m" ? "Послушайте этот рассказ его голосом" : "Послушайте этот рассказ голосом рассказчика";
}

/** #464: подпись одного QR главы-раздела — «Послушайте эту главу её голосом» / «его голосом» / «голосом рассказчика» */
export function chapterVoiceCaption(g: NarratorGender): string {
  return g === "f" ? "Послушайте эту главу её голосом" : g === "m" ? "Послушайте эту главу его голосом" : "Послушайте эту главу голосом рассказчика";
}

// ── #550 (флаг book_assembler): подписи пунктов костяка на втором языке книги ──
// Страница голосов главы (/listen/chapter/…) показывает подпись пункта («МАМА», «КАК Я ВСТРЕТИЛА МУЖА») над названием
// рассказа. У книги RU + KZ / RU + KR — второй строкой на языке базовой пары. Корейский — нейтральный 해요체, от первого
// лица, как русские подписи; казахский — слова родства и быта по глоссарию пакета kz (ана, әке, әже, ата, нағашы, жайлау,
// мектеп, той, немере, соғыс). Оба языка — на вычитку носителем (как банк вопросов, NATIVE_REVIEW).
// В корейском и казахском род глагола не различается — форма одна; по полу разнятся только «муж / жена» (L1):
// n — пол не знаем («супруг»: 배우자 / жұбай).
type ByGender = { f: string; m: string; n: string };
type CaptionTr = string | ByGender;
export type CaptionLang = "ko" | "kk";

export const ITEM_CAPTIONS: Readonly<Record<string, Readonly<Record<CaptionLang, CaptionTr>>>> = {
  R1: { ko: "제가 태어난 곳", kk: "Мен туған жер" },
  R2: { ko: "우리 가족", kk: "Біздің отбасы" },
  R3: { ko: "어머니", kk: "Анам" },
  R4: { ko: "아버지", kk: "Әкем" },
  R5: { ko: "할머니와 할아버지", kk: "Әжелерім мен аталарым" },
  R6: { ko: "제티 아타 · 일곱 대 조상", kk: "Жеті ата" },
  R7: { ko: "외가 친척", kk: "Нағашы жұрт" },
  R8: { ko: "어른들이 들려주신 이야기", kk: "Үлкендер айтқан әңгімелер" },
  C1: { ko: "우리 집", kk: "Біздің үй" },
  C2: { ko: "어린 시절의 한 장면", kk: "Балалық шақтан бір оқиға" },
  C3: { ko: "가장 가까웠던 사람", kk: "Ең жақын адамым" },
  C4: { ko: "우리가 하던 놀이", kk: "Біз ойнаған ойындар" },
  C5: { ko: "집안일을 이렇게 도왔어요", kk: "Үйге қалай көмектестім" },
  C6: { ko: "자일라우 · 여름 목초지", kk: "Жайлау" },
  Y1: { ko: "학교", kk: "Мектеп" },
  Y3: { ko: "나의 선생님", kk: "Менің ұстазым" },
  Y2: { ko: "앞길을 이렇게 정했어요", kk: "Мамандықты қалай таңдадым" },
  Y4: { ko: "젊은 시절의 친구들", kk: "Жастық шақтағы достарым" },
  Y5: { ko: "제가 꾸던 꿈", kk: "Нені армандадым" },
  Y6: { ko: "군 복무", kk: "Әскери қызмет" },
  W1: { ko: "제가 해 온 일", kk: "Кім болып жұмыс істедім" },
  W3: { ko: "첫 출근 날", kk: "Алғашқы жұмыс күнім" },
  W2: { ko: "제가 자랑스럽게 여기는 것", kk: "Немен мақтанамын" },
  W4: { ko: "어려웠던 일", kk: "Қиын жағдай" },
  W5: { ko: "직장 동료", kk: "Әріптесім" },
  L1: {
    ko: { f: "남편을 이렇게 만났어요", m: "아내를 이렇게 만났어요", n: "배우자를 이렇게 만났어요" },
    kk: { f: "Күйеуіммен қалай таныстым", m: "Әйеліммен қалай таныстым", n: "Жұбайыммен қалай таныстым" },
  },
  L2: { ko: "우리 아이들", kk: "Біздің балаларымыз" },
  L3: { ko: "우리 결혼식", kk: "Біздің той" },
  L5: { ko: "그 사람의 이런 점이 좋았어요", kk: "Ол маған несімен ұнады" },
  L4: { ko: "아이들 이름을 이렇게 지었어요", kk: "Балаларға есімді қалай таңдадық" },
  L6: { ko: "가장 행복했던 날", kk: "Ең бақытты күн" },
  H1: { ko: "저에게 힘이 되어 준 것", kk: "Маған не күш берді" },
  H2: { ko: "우리를 도와준 사람들", kk: "Бізге кім көмектесті" },
  H3: { ko: "전쟁과 그 이후", kk: "Соғыс және одан кейін" },
  H4: { ko: "우리가 이주하던 때", kk: "Біз қалай көштік" },
  H5: { ko: "집안에서 전해 들은 이야기", kk: "Отбасында не айтылатын" },
  H7: { ko: "1990년대", kk: "Тоқсаныншы жылдар" },
  H6: { ko: "그리운 사람", kk: "Кімді сағынамын" },
  T1: { ko: "우리 집에서 해 먹던 음식", kk: "Үйде не пісіретін" },
  T2: { ko: "우리 집 명절", kk: "Біздің мерекелер" },
  T3: { ko: "우리 집안의 요리법", kk: "Отбасымыздың рецепті" },
  T4: { ko: "우리 집안의 말", kk: "Отбасымыздың сөздері" },
  T5: { ko: "제가 지키고 싶은 것", kk: "Нені сақтағым келеді" },
  G1: { ko: "우리 손주들", kk: "Біздің немерелер" },
  G2: { ko: "자녀와 손주들의 자랑스러운 점", kk: "Балаларым мен немерелерімнің несімен мақтанамын" },
  G3: { ko: "요즘 저를 기쁘게 하는 것", kk: "Бүгін мені не қуантады" },
  G4: { ko: "삶이 저에게 가르쳐 준 것", kk: "Өмір мені неге үйретті" },
  G5: { ko: "우리 뿌리에 대해 알아야 할 것", kk: "Тегіміз туралы нені білу керек" },
  G6: { ko: "손주들에게 남기는 말", kk: "Немерелерге өсиет" },
};

/** Подпись пункта костяка на втором языке книги; пункта или языка нет в таблице — null (остаётся русская строка). */
export function itemCaptionIn(itemId: string | null | undefined, lang: string | null | undefined, gender: NarratorGender): string | null {
  if (!itemId || (lang !== "ko" && lang !== "kk")) return null;
  const tr = ITEM_CAPTIONS[itemId]?.[lang];
  if (!tr) return null;
  return typeof tr === "string" ? tr : tr[gender ?? "n"];
}
