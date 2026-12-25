// Имена и топонимы (пункт 5): подсказки для расшифровки и редактуры + поиск неуверенно распознанного
// имени или места, чтобы один раз переспросить («Правильно ли я поняла: Уштобе?»).
// Источники подсказок: глоссарий content/packs/koryo/glossary.ts (корё мар, топонимы, фамилии — список ниже, тест сверяет
// его с файлом), карточка рассказчика (имя, место рождения), люди и места, уже названные в прошлых главах.
// Чистые функции без базы и ИИ.
import { stripKoCopula } from "./ko-josa";
import { packLayers } from "@/content/packs";
import type { StoryFact } from "@/lib/types";
import { saysNoOther, saysYesOther } from "./policy";
import { capitalIn } from "@/lib/i18n/case";

/** Топонимы из глоссария content/packs/koryo/glossary.ts в основной форме (в словаре — основа со «*»). */
export const GLOSSARY_PLACES = [
  "Уштобе", "Бастобе", "Посьет", "Кзыл-Орда", "Кызылорда", "Алматы", "Алма-Ата", "Ташкент", "Талдыкорган", "Караганда",
  "Каратал", "Шымкент", "Чимкент", "Бишкек", "Владивосток", "Хабаровск", "Сахалин", "Приморье", "Дальний Восток",
  "Казахстан", "Узбекистан", "Москва",
] as const;

/** Корейские фамилии из глоссария content/packs/koryo/glossary.ts */
export const GLOSSARY_SURNAMES = [
  "Ким", "Ли", "Пак", "Цой", "Цхай", "Тен", "Тён", "Хван", "Нам", "Ан", "Шин", "Шен", "Хан", "Тян", "Тягай", "Юн", "Мун",
  "Огай", "Хегай", "Югай", "Когай", "Лигай",
] as const;

/** Корейские фамилии корё-сарам (глоссарий + частые), строчными и без «ё»: не склоняются, короткие. */
export const SURNAME_WORDS: ReadonlySet<string> = new Set([...GLOSSARY_SURNAMES, "Тигай", "Кан", "Пан", "Лим", "Чен", "Де", "Ни", "Тё", "Чой", "О"].map((x) => x.toLowerCase().replace(/ё/g, "е")));
/** #2020: в значении только фамилия («Пак») — именем не считаем. */
export function surnameOnly(value: string | null | undefined): boolean {
  const w = (value ?? "").toLowerCase().replace(/ё/g, "е").match(/\p{L}+/gu) ?? [];
  return w.length === 1 && SURNAME_WORDS.has(w[0]!);
}

/** Слова корё мар из глоссария content/packs/koryo/glossary.ts (первый вариант написания + частые). */
export const GLOSSARY_KORYO = [
  "кукси", "чимчи", "кимчи", "пигоди", "хансик", "ханщи", "асянди", "хвангаб", "аппади", "омани", "хальмони", "харабоджи",
  "харабай", "чальтоги", "хе", "панчан", "пап", "тенджан", "кочжан", "кадича", "сирэги", "чеса", "кхынсан", "аджимай",
  "аджибай", "морковча", "корё мар", "корё-сарам",
] as const;

export interface NameHintSource {
  storytellerName?: string | null;
  birthPlace?: string | null;
  familyName?: string | null;
  /** Факты прошлых глав этого рассказчика */
  facts?: Pick<StoryFact, "type" | "value">[];
  /** #102: словарь семьи (family_entities, уже по важности) — самые надёжные подсказки, идут первыми */
  entities?: string[];
}

const MAX_HINTS = 120;

/** Имена и места, которые уже знаем про эту семью (карточка + прошлые главы) — самые важные подсказки. */
export function familyHints(src: NameHintSource): string[] {
  const out: string[] = [];
  const add = (v: string | null | undefined) => {
    for (const part of (v ?? "").split(/[,;]/)) {
      const t = part.replace(/[«»"()]/g, "").trim();
      if (t.length >= 2 && t.length <= 60 && !out.includes(t)) out.push(t);
    }
  };
  add(src.storytellerName);
  add(src.birthPlace);
  for (const e of (src.entities ?? []).slice(0, 60)) add(e);
  for (const f of src.facts ?? []) if (f.type === "person" || f.type === "place") add(f.value);
  add(src.familyName?.replace(/^семья\s+/i, ""));
  return out;
}

/**
 * Все подсказки: семья (карточка → словарь семьи → прошлые главы) → корё мар → топонимы → фамилии, без повторов,
 * не больше 120. #102: корё мар раньше топонимов — модели расшифровки берут только первые 45–60, и слова
 * корё мар («пигоди», «кочжан») до них не доходили.
 */
export function nameHints(src: NameHintSource, packs?: readonly string[] | null): string[] {
  const family = familyHints(src);
  const dict = packs ? packHints(packs) : [...GLOSSARY_KORYO, ...GLOSSARY_PLACES, ...GLOSSARY_SURNAMES];
  // U3 (багфикс): ядро корё-сарам — сразу после первых подсказок семьи, с первой записи. Иначе «Посьет» стоял за 28
  // словами корё мар и 60 записями словаря — дальше первых 45–60 подсказок, которые берёт модель («Подпосьет»).
  const core = KORYO_CORE.filter((w) => dict.includes(w));
  const all = [...family.slice(0, FAMILY_FIRST), ...core, ...family.slice(FAMILY_FIRST), ...dict];
  return [...new Set(all)].slice(0, MAX_HINTS);
}

/**
 * U3: слова культурного пакета корё-сарам, без которых расшифровка ломается уже на первой записи (staging, семья Данила):
 * «из-под Посьета» → «Подпосьет», «омани» → человек «Амани». Идут в подсказки сразу после первых подсказок семьи.
 */
export const KORYO_CORE = ["Посьет", "Уштобе", "омани", "аппади", "хальмони", "кукси", "асянди", "хансик"] as const;
/** Сколько подсказок семьи (анкета → словарь семьи → прошлые главы) идёт до ядра пакета. */
const FAMILY_FIRST = 30;

/**
 * #233 (флаг culture_packs): словарные подсказки по слоям семьи, в их порядке. koryo — ровно сегодняшний список
 * (корё мар → топонимы → фамилии, глоссарий content/packs/koryo/glossary.ts), остальные слои — `hints` пакета. Общий костяк своих подсказок
 * не даёт: у семьи без слоёв — только карточка, словарь семьи и прошлые главы (без корейских слов и фамилий).
 */
export function packHints(packs: readonly string[]): string[] {
  return packLayers(packs).flatMap((p) => (p.id === "koryo" ? [...GLOSSARY_KORYO, ...GLOSSARY_PLACES, ...GLOSSARY_SURNAMES] : (p.hints ?? [])));
}

/** Короткая строка для prompt gpt-4o-transcribe (ограничен ~200 токенами): семья и места первыми. */
export function hintsLine(hints: string[], max = 45): string {
  return hints.slice(0, max).join(", ");
}

// ---------------- Неуверенно распознанное имя / место ----------------

const yo = (s: string) => s.toLowerCase().replace(/ё/g, "е");

function levenshtein(a: string, b: string): number {
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0]!;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j]!;
      dp[j] = Math.min(dp[j]! + 1, dp[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length]!;
}

/** Та же основа с другим окончанием («Караганде» ↔ «Караганда») — не ошибка распознавания. */
function sameStem(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 2 || Math.min(a.length, b.length) < 4) return false;
  let p = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p++;
  return p >= Math.max(a.length, b.length) - 2;
}

export interface UncertainName {
  /** Как записано в расшифровке («У штабе») */
  heard: string;
  /** Что, вероятно, сказано («Уштобе») */
  guess: string;
}

/**
 * Первое место, где слово (или два слова подряд, склеенные) почти совпадает с подсказкой, но не равно ей:
 * «У штабе» ≈ «Уштобе». Только люди и места длиной ≥ 5 букв (короткие фамилии дают ложные совпадения).
 */
export function findUncertain(text: string, hints: string[]): UncertainName | null {
  const words = [...text.matchAll(/[А-Яа-яЁё][А-Яа-яЁё-]*/g)].map((m) => ({ w: m[0], i: m.index! }));
  const parts = [...new Set(hints.flatMap((h) => h.split(/\s+/)))];
  const targets = parts.filter((h) => /^[А-ЯЁ]/.test(h) && h.replace(/-/g, "").length >= 5);
  let best: (UncertainName & { d: number }) | null = null;
  for (const h of targets) {
    const H = yo(h);
    const maxD = H.length >= 8 ? 2 : 1;
    for (let k = 0; k < words.length; k++) {
      for (const n of [1, 2]) {
        if (k + n > words.length) continue;
        const span = words.slice(k, k + n);
        const joined = yo(span.map((s) => s.w).join(""));
        if (joined[0] !== H[0]) continue;
        if (joined === H || sameStem(joined, H)) continue;
        // #446 (багфикс, без флага): слово из пары само и есть подсказка в падеже («в Караганду на шахту» ≠ «Караганда»)
        if (n === 2 && span.some((x) => yo(x.w) === H || sameStem(yo(x.w), H))) continue;
        if (n === 1 && /^[а-яё]/.test(span[0]!.w)) continue; // одно слово со строчной — обычное слово, не имя
        const d = levenshtein(joined, H);
        if (d > maxD) continue;
        const heard = text.slice(span[0]!.i, span[n - 1]!.i + span[n - 1]!.w.length);
        // #446 (багфикс, без флага): имя с казахской буквой делится на куски («С|ә|уле») и «почти совпадало» с собой же —
        // интервью спрашивало «Правильно ли я поняла: Сәуле?» про верно записанное «Сәуле»
        if (yo(heard) === H) continue;
        if (!best || d < best.d) best = { heard, guess: h, d };
      }
    }
  }
  return best ? { heard: best.heard, guess: best.guess } : null;
}

/**
 * #432 / #446 (флаг book_assembler): место или имя записано иначе, чем звучит подсказка («из-под Томбора» при «Тамбов»).
 * findUncertain сравнивает буквы и пропускает такое (2 отличия + падеж); здесь — по звучанию (soundKey: безударные а / о,
 * звонкие / глухие) и с падежным окончанием в одну букву. Не правим молча, а один раз переспрашиваем:
 * «Правильно ли я поняла: Тамбова?». Строго, чтобы не трогать чужие слова («Алатауы» ≠ «Алма-Ата»): слово с заглавной
 * не в начале фразы, целиком кириллицей (казахские имена с ә / қ / ұ не трогаем), ≥ 6 звуков, одно отличие, одна цель.
 */
export function soundUncertain(text: string, hints: string[]): UncertainName | null {
  const targets = [...new Set(hints.map((h) => h.trim()).filter((h) => /^[А-ЯЁ][а-яё]+$/.test(h) && !isCommonWord(h)))]
    .map((h) => ({ h, key: soundKey(h) }))
    .filter((t) => t.key.length >= 6);
  if (targets.length === 0) return null;
  const exact = new Set(targets.map((t) => stem(t.h)));
  for (const m of text.matchAll(/(?<![\p{L}-])[А-ЯЁ][а-яё]+(?![\p{L}-])/gu)) {
    const w = m[0];
    const sentenceStart = m.index === 0 || /[.!?…]["»]?\s*$/.test(text.slice(0, m.index));
    if (sentenceStart || isCommonWord(w) || exact.has(stem(w))) continue;
    const found: UncertainName[] = [];
    for (const cut of [0, 1]) {
      const suffix = cut ? w.slice(-cut) : "";
      if (suffix && !/^[аеиоуыяюй]$/.test(suffix)) continue;
      const key = soundKey(w.slice(0, w.length - cut));
      for (const t of targets) {
        if (key[0] !== t.key[0] || yo(w)[0] !== yo(t.h)[0] || Math.abs(key.length - t.key.length) > 1) continue;
        if (levenshtein(key, t.key) <= 1 && !found.some((f) => f.guess.startsWith(t.h))) found.push({ heard: w, guess: t.h + suffix });
      }
      if (found.length) break;
    }
    if (found.length === 1) return found[0]!;
  }
  return null;
}

/**
 * #432 (флаг book_assembler): мягкий переспрос — с предлогом, как сказал рассказчик («из-под Тамбова», а не «Тамбова»),
 * и с разрешением поправить, без давления. Один раз (движок помнит, что уже переспрашивали — `confirmKey`).
 */
export const CONFIRM_TAIL = "Если не так — поправьте меня.";
const PREP = /(?:^|[\s,(«"])(из-под|из-за|из|под|в|во|на|до|около|возле|у|с|со|за|к|ко|по|от|через)\s+$/iu;
export function confirmText(answer: string, c: UncertainName): string {
  const at = answer.indexOf(c.heard);
  const prep = at > 0 ? answer.slice(Math.max(0, at - 12), at).match(PREP)?.[1]?.toLowerCase() : undefined;
  return `Правильно ли я поняла: ${prep ? `${prep} ` : ""}${c.guess}? ${CONFIRM_TAIL}`;
}
/** Ключ «уже переспрашивали» — основа догадки без окончания: «Тамбова» и «Тамбов» — один переспрос на сессию. */
export const confirmKey = (guess: string) => stem(guess.trim());

const YES = /^(да|ага|угу|так|верно|правильно|точно|конечно|да-да)(?![а-яё])/i;
const NO = /(^|[\s,.!])(нет|не\s+так|неправильно|не\s+то)(?![а-яё])/i;
const STOP = new Set([
  "нет", "да", "так", "правильно", "верно", "это", "было", "там", "мы", "я", "вы", "не", "а", "в", "на", "и", "город", "село", "место", "называется", "назывался", "называлось",
  // Л2a (#1278): «нет» / «да» и служебные слова на kk, ko, en, uk — не «названное слово» в «нет, Бастобе»
  "жоқ", "жок", "иә", "ия", "емес", "no", "nope", "not", "yes", "yeah", "it", "was", "the", "ні", "це", "було", "아니요", "아뇨", "아니에요", "아니", "네", "예",
  // ТР2 (#1540): турецкие «да / нет» и служебные слова
  "hayır", "evet", "yok", "değil", "doğru", "yanlış", "öyle", "aynen", "bu", "orası", "adı",
]);

/**
 * Ответ на «Правильно ли я поняла: Уштобе?» → какое написание оставить. Сравниваем с первым вариантом:
 * «да» или похожее на guess слово → guess; «нет, Бастобе» → названное слово; непонятно → guess (он из словаря
 * или карточки — контекст за него).
 */
const HANGUL = /[가-힣]/u;
export function resolveName(answer: string, c: UncertainName, o: { anyLetters?: boolean; lang?: string | null } = {}): string {
  const a = answer.trim();
  // #446 (флаг book_assembler): `anyLetters` — имена с казахскими буквами («Күләш») целым словом; без него — как раньше
  const words = [...a.matchAll(o.anyLetters ? /\p{L}[\p{L}-]*/gu : /[А-Яа-яЁё][А-Яа-яЁё-]*/g)].map((m) => m[0])
    // Л5a (#1361): ko-поправка со связкой — «바스토베예요» → «바스토베» (이에요 после 받침, 예요 после гласной)
    .map(stripKoCopula);
  const G = yo(c.guess);
  // Л5a (#1361): слог хангыля — целый блок, «2 правки» там — другое слово (바스토베 / 우시토베): близко только совпадение
  // или один слог у длинного слова
  const close = words.find((w) =>
    HANGUL.test(w) || HANGUL.test(G)
      ? levenshtein(w, G) <= (Math.min(w.length, G.length) >= 5 ? 1 : 0)
      : levenshtein(yo(w), G) <= 2 || sameStem(yo(w), G),
  );
  // Л2a (#1278): «да / нет» и на языке рассказа (kk, ko, en, uk; ТР2 — tr) — saysYesOther / saysNoOther; русские — как было
  const yes = YES.test(a) || saysYesOther(a);
  const no = NO.test(a) || saysNoOther(a);
  if (yes && !no) return close && yo(close) !== G && !sameStem(yo(close), G) ? close : c.guess;
  if (close) return c.guess;
  // Л8c (A-14, #1406): «да» в начале и «нет» дальше в том же ответе («Yes, there was no other town.», «Да, там нет ошибки.»)
  // — подтверждение; иное написание берём, только если слово названо: с большой буквы и не первое (не само «да»).
  // Иначе догадка остаётся — случайное слово («There», «Ошибки») не подставляем.
  if (yes && no) {
    const named = [...a.matchAll(/\p{L}[\p{L}-]*/gu)].slice(1).map((m) => stripKoCopula(m[0]))
      .find((w) => /^\p{Lu}/u.test(w) && w.length >= 3 && !STOP.has(yo(w)) && (o.anyLetters || /^[А-ЯЁ]/.test(w)));
    return named ?? c.guess;
  }
  if (no) {
    const named = words.filter((w) => w.length >= (HANGUL.test(w) ? 2 : 3) && !STOP.has(yo(w))); // ko: имя из 2 слогов — норма
    const cap = named.find((w) => (o.anyLetters ? /^\p{Lu}/u : /^[А-ЯЁ]/).test(w)) ?? named[0];
    // Х2 (#1572): прописная — по правилам языка сессии (tr: «Hayır, izmir.» → «İzmir»)
    if (cap) return capitalIn(cap, o.lang);
  }
  return c.guess;
}

/** Заменить все вхождения «как услышали» на выбранное написание (пробелы внутри — любые). */
export function applyName(text: string, heard: string, chosen: string): string {
  if (!heard || heard === chosen) return text;
  const re = new RegExp(heard.split(/\s+/).map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+"), "g");
  return text.replace(re, chosen);
}

// ---------------- Сверка расшифровки со словарём (#102) ----------------

/**
 * Звучание для сравнения: ё→е, безударные а/о и е/и/я неразличимы на слух, звонкие → глухие, «чж/дж» → «ч»,
 * без ь/ъ и двойных букв. «опаса уле» и «апа Сауле» звучат одинаково.
 */
export function soundKey(s: string): string {
  let t = yo(s).replace(/[^а-я]/g, "");
  t = t.replace(/[чд]ж/g, "ч").replace(/тс|тьс|дс/g, "ц");
  const map: Record<string, string> = { о: "а", я: "а", е: "и", э: "и", ы: "и", ю: "у", б: "п", в: "ф", г: "к", д: "т", ж: "ш", з: "с", щ: "ш", й: "и" };
  t = [...t].map((c) => map[c] ?? c).join("").replace(/[ьъ]/g, "");
  return t.replace(/(.)\1+/g, "$1");
}

/** Слова корё мар, похожие на обычные русские («морковча» ↔ «морковка») — по одному слову не исправляем. */
const NO_FUZZY = new Set(["морковча", "пап", "хе", "чеса", "кимчи", "корё мар", "корё-сарам", "хан", "ан", "нам", "мун", "юн"]);
/** Русские слова, звучащие как слово корё мар («кочан капусты» ≠ «кочжан»), — не трогаем. */
const DECOYS = /^(кочан|кочна|кочне|кочну|морковк|папа|папу|папе)/;
/**
 * #168: обычные русские слова (и их разговорные формы — «мамо», «папо») сверка не трогает никогда: ни как
 * «услышанное» слово, ни как цель из подсказок (словарь семьи мог подхватить «мамо» из расшифровки как слово
 * корё мар). Сверка — только для имён, мест и слов корё мар.
 */
const COMMON_RU =
  /^(мам[аыеуо]|мамой|мамочк\p{L}*|пап[аыеуо]|папой|папочк\p{L}*|дом|дом[аеуы]|домом|дома[мх]и?|бабушк\p{L}*|дедушк\p{L}*|брат\p{L}{0,3}|сестр\p{L}{0,3}|отец|отц\p{L}{0,3}|мать|матер\p{L}{0,3}|сын\p{L}{0,4}|доч\p{L}{0,4}|жен[аеуыо]|женой|муж\p{L}{0,3}|тет[яиеюь]\p{L}{0,2}|дяд[яиеюь]\p{L}{0,2}|школ\p{L}{0,3}|работ\p{L}{0,3}|город\p{L}{0,3}|войн\p{L}{0,2}|семь[яиеюё]\p{L}{0,2})$/u;
export const isCommonWord = (w: string) => COMMON_RU.test(yo(w));

/** Основа без падежного окончания — «Караганде» и «Караганда» одно слово. */
const stem = (s: string) => yo(s).replace(/(ами|ями|ом|ем|ой|ей|ую|юю|[аеиоуыяюй])$/u, "");

export interface NameFix {
  heard: string;
  fixed: string;
}

/**
 * Сверка после расшифровки: слово или два слова подряд, которые звучат как имя, место или слово корё мар из
 * подсказок (словарь семьи, карточка, глоссарий), но записаны иначе, — заменить написанием из подсказок.
 * «опаса уле» → «апа Сауле», «кончана» → «кочжана», «Уштабе» → «Уштобе». Окончание слова сохраняется.
 * Только уверенные случаи: звучание совпадает (≤ 1 отличие для длинных), цель одна, имя с заглавной — только
 * для слова с заглавной. Неуверенные остаются как есть — их переспрашивает интервью (#87, findUncertain).
 */
export function reconcileNames(input: string, hints: string[]): { text: string; fixes: NameFix[] } {
  const glued = splitPrepositions(input, hints);
  const kin = kinVariants(glued.text, hints);
  const syl = koreanNames(kin.text, hints);
  const res = reconcileWords(syl.text, hints);
  return { text: res.text, fixes: [...glued.fixes, ...kin.fixes, ...syl.fixes, ...res.fixes] };
}

/** Слог, которого в корейском имени не бывает («Чоу», «Мив»): гласная + у в конце или согласная, на которую слог не кончается. */
const NOT_SYLLABLE = /(?:[аеёиоуыэюя]у|[вфшщжзсчц])$/iu;

/**
 * #898: корейское имя из двух слогов через пробел, один слог расшифровка исказила: «Чоу Су» → «Чол Су». Правим, только
 * если это имя уже есть в подсказках семьи, второй слог совпал, а услышанного слога в корейских именах не бывает.
 * «Чон Су» рядом с «Чол Су» не трогаем: у братьев и сестёр общий слог — обычное дело. Две цели — не уверены, как есть.
 */
export function koreanNames(text: string, hints: string[]): { text: string; fixes: NameFix[] } {
  const names = new Map<string, readonly [string, string]>();
  for (const h of hints) {
    const w = h.trim().split(/\s+/);
    if (w.length < 2 || w.length > 3 || !w.every((x) => /^[А-ЯЁ][а-яё]{0,4}$/.test(x))) continue;
    if (w.length === 2 && surnameOnly(w[0])) continue; // «Ким Чол» — фамилия и имя из одного слога
    const [a, b] = w.slice(-2) as [string, string];
    names.set(yo(`${a} ${b}`), [a, b]);
  }
  const fixes: NameFix[] = [];
  if (!names.size) return { text, fixes };
  const out = text.replace(/(?<![\p{L}-])([А-ЯЁ][а-яё]{1,4})(?=\s+([А-ЯЁ][а-яё]{0,6})(?![\p{L}-]))/gu, (a: string, _: string, b: string) => {
    if (!NOT_SYLLABLE.test(a)) return a;
    const hits = [...names.values()].filter(([x, y]) => yo(x)[0] === yo(a)[0] && levenshtein(yo(x), yo(a)) === 1 && new RegExp(`^${yo(y)}(?:а|у|ом|е|ы|и|ой)?$`, "u").test(yo(b)));
    if (hits.length !== 1) return a;
    fixes.push({ heard: `${a} ${b}`, fixed: `${hits[0]![0]} ${b}` });
    return hits[0]![0];
  });
  return { text: out, fixes };
}

/**
 * U3: варианты слов родства корё мар → написание пакета. «амани» — аканье от «омани»: модель слышит его как имя
 * («Амани»), и в словаре появлялся человек. Обычных русских слов среди вариантов нет. Первым — написание пакета.
 */
export const KORYO_KIN_VARIANTS: Readonly<Record<string, readonly string[]>> = {
  омани: ["оммани", "аммони", "амани", "омони", "амони"],
  аппади: ["апади", "аппай", "абоди"],
  хальмони: ["халмони", "хальмэ", "хальмай", "хальмани"],
};

/** Слово родства корё мар (в любом варианте, любой регистр) → написание пакета; иначе null. */
export function koryoKin(word: string): string | null {
  const w = yo(word.trim());
  for (const [main, vars] of Object.entries(KORYO_KIN_VARIANTS)) if (w === main || vars.includes(w)) return main;
  return null;
}

/**
 * U3 (багфикс, без флага): вариант слова родства → как в подсказках («Амани пришла» → «Омани пришла», «к амани» →
 * «к омани»). Только если написание пакета есть в подсказках (семья корё-сарам). Это слово семьи, не имя: с заглавной —
 * только в начале фразы.
 */
export function kinVariants(text: string, hints: string[]): { text: string; fixes: NameFix[] } {
  const known = new Set(hints.map((h) => yo(h.trim())));
  const fixes: NameFix[] = [];
  const out = text.replace(/(?<![\p{L}-])[А-Яа-яЁё]+(?![\p{L}-])/gu, (w: string, at: number) => {
    const main = koryoKin(w);
    if (!main || !known.has(main) || (yo(w) === main && /^[а-яё]/.test(w))) return w;
    const start = at === 0 || /[.!?…]["»]?\s*$/.test(text.slice(0, at));
    const fixed = start ? main[0]!.toUpperCase() + main.slice(1) : main;
    if (fixed === w) return w;
    fixes.push({ heard: w, fixed });
    return fixed;
  });
  return { text: out, fixes };
}

/**
 * U3 (багфикс, без флага): предлог, склеенный с названием из подсказок, — разделить. «из Подпосьета» → «из-под Посьета»,
 * «Подпосьетом» → «под Посьетом». Только если остаток слова — место или имя из подсказок (с заглавной) в любом падеже,
 * а само слово целиком в подсказках не стоит (настоящий «Подольск» не трогаем).
 */
export function splitPrepositions(text: string, hints: string[]): { text: string; fixes: NameFix[] } {
  const places = [...new Set(hints.map((h) => h.trim()).filter((h) => /^[А-ЯЁ][а-яё]{3,}$/.test(h)))];
  if (!places.length) return { text, fixes: [] };
  const whole = new Set(places.map(yo));
  const fixes: NameFix[] = [];
  const out = text.replace(/(?<![\p{L}-])(?:([Ии]з)(?:\s+|-))?([Пп]од)([А-ЯЁа-яё][а-яё]+)(?![\p{L}-])/gu, (m: string, iz: string | undefined, pod: string, rest: string, at: number) => {
    if (whole.has(yo(pod + rest))) return m;
    const r = yo(rest);
    const hit = places.find((p) => {
      const s = stem(p);
      return r.startsWith(s) && r.length - s.length <= 3 && /^[а-яё]*$/.test(r.slice(s.length));
    });
    if (!hit) return m;
    const name = hit.charAt(0) + rest.slice(1).toLowerCase();
    const start = at === 0 || /[.!?…]["»]?\s*$/.test(text.slice(0, at));
    const prep = iz ? `${iz}-под` : start ? "Под" : "под";
    const fixed = `${prep} ${name}`;
    fixes.push({ heard: m, fixed });
    return fixed;
  });
  return { text: out, fixes };
}

function reconcileWords(text: string, hints: string[]): { text: string; fixes: NameFix[] } {
  const targets = [...new Set(hints.map((h) => h.trim()).filter((h) => h.length >= 4 && !NO_FUZZY.has(yo(h)) && !isCommonWord(h)))]
    .map((h) => ({ h, key: soundKey(h), cap: /^[А-ЯЁ]/.test(h), words: h.split(/\s+/).length }))
    .filter((t) => t.key.length >= 4 && t.words <= 2);
  const tokens = [...text.matchAll(/[А-Яа-яЁё][А-Яа-яЁё-]*/g)].map((m) => ({ w: m[0], i: m.index! }));
  const fixes: (NameFix & { start: number; end: number })[] = [];
  const exact = new Set(targets.map((t) => yo(t.h)));
  const stems = new Set(targets.map((t) => stem(t.h)));
  for (let k = 0; k < tokens.length; k++) {
    if (fixes.some((f) => tokens[k]!.i < f.end)) continue; // уже занято предыдущей заменой
    let done = false;
    for (const n of [2, 1]) {
      if (done || k + n > tokens.length) continue;
      const span = tokens.slice(k, k + n);
      // два слова — только через пробел (не через знаки препинания)
      if (n === 2 && !/^\s+$/.test(text.slice(span[0]!.i + span[0]!.w.length, span[1]!.i))) continue;
      const raw = span.map((s) => s.w).join(n === 2 ? " " : "");
      if (exact.has(yo(raw)) || (n === 1 && (stems.has(stem(raw)) || DECOYS.test(yo(raw))))) continue;
      if (span.some((t) => isCommonWord(t.w))) continue; // #168: «мама», «папа», «дом» — не имя и не корё мар
      // U3: одно из двух слов уже само слово из подсказок («А омани») — пару не склеиваем
      if (n === 2 && span.some((t) => exact.has(yo(t.w)))) continue;
      const sentenceStart = k === 0 || /[.!?…]["»]?\s*$/.test(text.slice(0, span[0]!.i));
      const cands: { t: (typeof targets)[number]; suffix: string; d: number }[] = [];
      for (const t of targets) {
        if (t.cap && !/^[А-ЯЁ]/.test(span[0]!.w)) continue; // имя — только если слово с заглавной
        if (!t.cap && n === 1 && /^[А-ЯЁ]/.test(span[0]!.w) && !sentenceStart) continue; // слово корё мар не путаем с именем
        if (t.words === 2 && n === 1) continue;
        // окончание: «кончана» = «кочжан» + «а»
        for (const sl of [0, 1, 2]) {
          const last = span[n - 1]!.w;
          if (sl >= last.length - 1) continue;
          const suffix = sl ? last.slice(-sl) : "";
          if (suffix && !/^[аеиоуыяюйм]+$/i.test(suffix)) continue;
          const body = raw.slice(0, raw.length - sl);
          const key = soundKey(body);
          if (key[0] !== t.key[0]) continue;
          const d = levenshtein(key, t.key);
          // Строго, чтобы не портить обычные слова («бегали» ≠ «пигоди», «погоди» ≠ «пигоди»):
          // два слова и слово корё мар — только полное совпадение звучания; имя с заглавной — ≤ 1 отличие
          // для длинных (≥ 6 звуков) и та же первая буква.
          if (n === 1 && (yo(raw)[0] !== yo(t.h)[0] || t.key.length < 5)) continue; // «Лина» ≠ «Лена»: короткие имена не трогаем
          const max = n === 1 && t.cap && t.key.length >= 6 ? 1 : 0;
          if (d <= max) cands.push({ t, suffix, d });
        }
      }
      if (cands.length === 0) continue;
      cands.sort((a, b) => a.d - b.d || a.suffix.length - b.suffix.length);
      const best = cands[0]!;
      if (cands.some((c) => c.t.h !== best.t.h && c.d === best.d)) continue; // две разные цели — не уверены
      let fixed = best.t.h + best.suffix;
      if (!best.t.cap && sentenceStart && /^[А-ЯЁ]/.test(span[0]!.w)) fixed = fixed[0]!.toUpperCase() + fixed.slice(1);
      if (yo(fixed) === yo(raw)) continue;
      const start = span[0]!.i;
      const end = span[n - 1]!.i + span[n - 1]!.w.length;
      fixes.push({ heard: text.slice(start, end), fixed, start, end });
      done = true;
    }
  }
  let out = text;
  for (const f of [...fixes].sort((a, b) => b.start - a.start)) out = out.slice(0, f.start) + f.fixed + out.slice(f.end);
  return { text: out, fixes: fixes.map(({ heard, fixed }) => ({ heard, fixed })) };
}
