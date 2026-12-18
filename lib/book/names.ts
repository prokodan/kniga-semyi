// Л5b (#1375, флаг book_any_lang): имя в тексте истории на её языке — найти и заменить со всеми формами.
// Одно место для «Проверьте слово» и словаря имён у истории на языке рассказа (kk / ko / en / uk); русский — прежние
// функции lib/entities/replace.ts (replaceRu / countRu), байт в байт. Чистые функции (без server-only).
//
// Правила по языку:
// - ru — как было: целое слово, падежи одного склонения (replaceRu).
// - uk — то же правило, свои окончания (Оксана → Оксани / Оксані / Оксаною, Андрій → Андрія / Андрієм); «а ↔ я» — по таблице,
//   прочие несовпадения окончаний — только точная форма.
// - kk — имя и аффиксы падежа / множественного числа после него (Асанның, Асанға, Асанмен, Асандарға); у нового имени аффикс
//   пересчитывается по сингармонизму и последнему звуку (Асанға → Әлібекке, Асанмен → Әлібекпен).
// - ko — имя и 조사 после него; пара частиц выбирается по 받침 нового имени (영수가 → 영숙이, 영숙은 → 영수는, 으로 / 로 — с ㄹ)
//   общей функцией Л5a (lib/interview/ko-josa.ts → pickJosa); здесь — только пары, которых там нет, и «имя + 이».
// - en — имя и притяжательное 's (Harold's → Harald's; James' → Jim's).
// - tr (ТР3) — имя и суффикс через апостроф (Ahmet'in, Ayşe'ye, Kızılorda'da, Ahmet’in); регистр — по правилам tr
//   (İSTANBUL'DA = İstanbul'da, «ı / I» и «i / İ» — разные буквы). Падежный суффикс пересчитывается для нового имени по
//   гармонии гласных и последнему звуку (Ahmet'in → Ayşe'nin, Ahmet'e → Ayşe'ye, Ahmet'te → Ayşe'de); другой суффикс —
//   только если у нового имени тот же класс (гласная и последний звук), иначе форму не трогаем.
// Во всех языках, кроме ru, имя с заглавной находится только с заглавной («Rose» не задевает «a rose»), похожие слова
// («Асанов», «영수증», «Haroldson», «Тарасенко») не трогаются: после имени — только формы из списка и не буква.
import { countRu, replaceRu } from "@/lib/entities/replace";
import { JOSA_PAIRS, pickJosa } from "@/lib/interview/ko-josa";
import { lowerIn, upperIn } from "@/lib/i18n/case";

const LETTER = "\\p{L}\\p{M}\\p{N}";
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const norm = (s: string) => s.normalize("NFC").replace(/\s+/g, " ").trim();

export interface NameReplaced {
  text: string;
  count: number;
}

export interface NameSpan {
  /** Начало имени */
  start: number;
  /** Конец формы: имя + окончание / аффикс / частица */
  end: number;
}

export interface NameOptions {
  /** Заменить не больше стольких вхождений (по порядку в тексте); нет — все */
  limit?: number;
}

/** Одно найденное вхождение: форма в тексте и чем её заменить (undefined — форму не знаем, не трогаем). */
interface Hit {
  start: number;
  end: number;
  replace(to: string): string | undefined;
}

const capitalFirst = (s: string) => /^\p{Lu}/u.test(s);
/** Имя с заглавной — только с заглавной в тексте (кроме ru: там — как было, без учёта регистра). */
const sameCase = (found: string, name: string) => !capitalFirst(name) || capitalFirst(found);
/** Начало имени: не буква и не «буква-» (часть двойного слова «Мэри-Энн»). */
const BEFORE = `(?<![${LETTER}])(?<![${LETTER}]-)`;
/** Конец формы: не буква и не «-буква». */
const AFTER = `(?![${LETTER}])(?!-[${LETTER}])`;

// ── uk ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
const UK_VOWEL_END = /[аяоеєиіїйьую]$/iu;
const UK_ENDINGS = [
  "", "а", "я", "у", "ю", "і", "ї", "е", "є", "о", "и", "ові", "еві", "єві", "ом", "ем", "єм", "ою", "ею", "єю", "ам", "ям", "ами", "ями", "ах", "ях", "ів", "їв", "ей",
];
const UK_HARD_TO_SOFT: Record<string, string> = { а: "я", и: "і", і: "і", у: "ю", ою: "ею", о: "е", ам: "ям", ами: "ями", ах: "ях" };
// «і» у мягкого (Наталі) — то ли родительный (Натали → Наталки), то ли дательный: не угадываем
const UK_SOFT_TO_HARD: Record<string, string> = { я: "а", ю: "у", ею: "ою", е: "о", ям: "ам", ями: "ами", ях: "ах" };
const single = (s: string) => !/[\s-]/.test(s);
const ukStem = (w: string) => (UK_VOWEL_END.test(w) ? w.slice(0, -1) : w);

function ukInflection(from: string, to: string): ((ending: string) => string | undefined) | null {
  if (!single(from) || !single(to) || ukStem(from).length < 3 || ukStem(to).length < 2) return null;
  const a = from.slice(-1).toLowerCase();
  const b = to.slice(-1).toLowerCase();
  if (a === b || (!UK_VOWEL_END.test(a) && !UK_VOWEL_END.test(b))) return (e) => e;
  if (a === "а" && b === "я") return (e) => UK_HARD_TO_SOFT[e];
  if (a === "я" && b === "а") return (e) => UK_SOFT_TO_HARD[e];
  return null;
}

function ukHits(text: string, name: string): Hit[] {
  const inflects = ukInflection(name, name) !== null;
  const st = ukStem(name);
  const body = inflects ? `${esc(name)}|${esc(st)}(?:${UK_ENDINGS.filter(Boolean).map(esc).join("|")})?` : esc(name);
  const hits: Hit[] = [];
  for (const m of text.matchAll(new RegExp(`${BEFORE}(${body})${AFTER}`, "giu"))) {
    const found = m[0];
    if (!sameCase(found, name)) continue;
    const start = m.index!;
    if (found.toLowerCase() === name.toLowerCase()) {
      hits.push({ start, end: start + found.length, replace: (to) => to });
      continue;
    }
    if (!inflects) continue;
    const ending = found.slice(st.length).toLowerCase();
    if (!ending || !UK_ENDINGS.includes(ending)) continue; // «Тарасенко» не форма «Тараса»
    hits.push({
      start,
      end: start + found.length,
      replace: (to) => {
        const map = ukInflection(name, to);
        const next = map?.(ending);
        return next === undefined ? undefined : ukStem(to) + next;
      },
    });
  }
  return hits;
}

// ── kk ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
type KkSlot = "gen" | "acc" | "dat" | "loc" | "abl" | "ins" | "pl" | "locattr";
type KkSound = "vowel" | "l" | "sonor" | "nasal" | "voiced" | "voiceless";

const KK_BACK = "аоұыяёю";
const KK_FRONT = "әөүіеэ";

function kkFront(word: string): boolean {
  for (const ch of [...word.toLowerCase()].reverse()) {
    if (KK_BACK.includes(ch)) return false;
    if (KK_FRONT.includes(ch)) return true;
  }
  return false;
}

function kkSound(word: string): KkSound {
  const ch = word.slice(-1).toLowerCase();
  if ("аәеоөұүыіэяёю".includes(ch)) return "vowel";
  if (ch === "л") return "l";
  if ("руйи".includes(ch)) return "sonor"; // у и и в казахском на конце — полугласные: Тау → таудың, Әли → Әлидің
  if ("мнң".includes(ch)) return "nasal";
  if ("жз".includes(ch)) return "voiced";
  return "voiceless"; // п ф к қ т с ш щ х һ ц ч и звонкие б в г д — по правилу орфографии как глухие
}

/** [задний, передний] вариант аффикса по последнему звуку основы. */
const KK_RULES: Record<KkSlot, (s: KkSound) => [string, string]> = {
  gen: (s) => (s === "vowel" || s === "nasal" ? ["ның", "нің"] : s === "voiceless" ? ["тың", "тің"] : ["дың", "дің"]),
  acc: (s) => (s === "vowel" ? ["ны", "ні"] : s === "voiceless" ? ["ты", "ті"] : ["ды", "ді"]),
  dat: (s) => (s === "voiceless" ? ["қа", "ке"] : ["ға", "ге"]),
  loc: (s) => (s === "voiceless" ? ["та", "те"] : ["да", "де"]),
  locattr: (s) => (s === "voiceless" ? ["тағы", "тегі"] : ["дағы", "дегі"]),
  abl: (s) => (s === "voiceless" ? ["тан", "тен"] : s === "nasal" ? ["нан", "нен"] : ["дан", "ден"]),
  ins: (s) => (s === "voiceless" ? ["пен", "пен"] : s === "voiced" ? ["бен", "бен"] : ["мен", "мен"]),
  pl: (s) => (s === "vowel" || s === "sonor" ? ["лар", "лер"] : s === "voiceless" ? ["тар", "тер"] : ["дар", "дер"]),
};

/** Все варианты аффиксов → вид (длинные первыми). */
const KK_AFFIX: [string, KkSlot][] = (() => {
  const out = new Map<string, KkSlot>();
  const sounds: KkSound[] = ["vowel", "l", "sonor", "nasal", "voiced", "voiceless"];
  for (const slot of Object.keys(KK_RULES) as KkSlot[]) for (const s of sounds) for (const v of KK_RULES[slot](s)) out.set(v, slot);
  return [...out.entries()].sort((a, b) => b[0].length - a[0].length);
})();

/** Разобрать хвост после имени на аффиксы (до двух: Асандарға); не разобрался целиком — null. */
function kkParse(tail: string): KkSlot[] | null {
  const low = tail.toLowerCase();
  const go = (rest: string, depth: number): KkSlot[] | null => {
    if (!rest) return [];
    if (depth >= 2) return null;
    for (const [v, slot] of KK_AFFIX) {
      if (!rest.startsWith(v)) continue;
      const more = go(rest.slice(v.length), depth + 1);
      if (more) return [slot, ...more];
    }
    return null;
  };
  return go(low, 0);
}

/** Аффиксы для нового имени: каждый — по последнему звуку того, к чему присоединяется, гармония — по имени. */
function kkAffixes(to: string, slots: readonly KkSlot[]): string {
  const front = kkFront(to);
  let cur = to;
  let out = "";
  for (const slot of slots) {
    const v = KK_RULES[slot](kkSound(cur))[front ? 1 : 0];
    out += v;
    cur += v;
  }
  return out;
}

function kkHits(text: string, name: string): Hit[] {
  const affixes = [...name].length >= 3 && single(name); // «Ай» + «дар» — уже другое имя (Айдар): у коротких — только точная форма
  const tail = affixes ? `((?:${KK_AFFIX.map(([v]) => esc(v)).join("|")}){0,2})` : "()";
  const hits: Hit[] = [];
  for (const m of text.matchAll(new RegExp(`${BEFORE}(${esc(name)})${tail}${AFTER}`, "giu"))) {
    if (!sameCase(m[1]!, name)) continue;
    const slots = kkParse(m[2] ?? "");
    if (!slots) continue;
    const start = m.index!;
    hits.push({ start, end: start + m[0].length, replace: (to) => (slots.length && !single(to) ? undefined : to + kkAffixes(to, slots)) });
  }
  return hits;
}

// ── ko ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
/** 받침 последнего слога: 0 — нет, 8 — ㄹ; не хангыль — null. */
function batchim(word: string): number | null {
  const c = word.codePointAt(word.length - 1) ?? 0;
  if (c < 0xac00 || c > 0xd7a3) return null;
  return (c - 0xac00) % 28;
}

/** Пары частиц сверх общих (JOSA_PAIRS, Л5a): [после 받침, после гласной]. */
const KO_EXTRA: [string, string][] = [["과의", "와의"], ["이나", "나"], ["이나마", "나마"], ["이라도", "라도"]];
/** 으로-пары: после ㄹ и гласной — 로. */
const KO_RO: [string, string][] = [["으로서", "로서"], ["으로부터", "로부터"]];
/** «Имя + 이» (영숙이가, 영숙이는): разговорное 이 после 받침 — у имени без 받침 его нет (영수가, 영수는). */
const KO_NAME_I = ["이야", "이가", "이는", "이를", "이의", "이도", "이와", "이에게", "이한테", "이네", "이만", "이까지", "이처럼", "이보다"];
/** Частицы, которым 받침 не важен. */
const KO_PLAIN = ["에게서", "께서", "에게", "에서", "한테서", "한테", "부터", "까지", "처럼", "보다", "에게도", "의", "에", "께", "도", "만", "네", "씨", "님", "밖에", "마저", "조차"];
const KO_ALL = [...new Set([...JOSA_PAIRS.flat(), ...KO_EXTRA.flat(), ...KO_RO.flat(), ...KO_NAME_I, ...KO_PLAIN])].sort((a, b) => b.length - a.length);

function koParticle(p: string, to: string): string {
  const b = batchim(to);
  if (b === null) return p; // не хангыль — частицу не трогаем
  const has = b !== 0;
  for (const [c, v] of KO_EXTRA) if (p === c || p === v) return has ? c : v;
  for (const [c, v] of KO_RO) if (p === c || p === v) return has && b !== 8 ? c : v;
  if (KO_NAME_I.includes(p)) return has ? p : koParticle(p.slice(1), to);
  return pickJosa(to, p); // общие пары Л5a (이 / 가, 은 / 는, 으로 / 로 …); прочие частицы — как есть
}

function koHits(text: string, name: string): Hit[] {
  if ([...name].length < 2) return [];
  const hits: Hit[] = [];
  for (const m of text.matchAll(new RegExp(`${BEFORE}(${esc(name)})((?:${KO_ALL.map(esc).join("|")})?)(?![${LETTER}])`, "gu"))) {
    const p = m[2] ?? "";
    const start = m.index!;
    hits.push({ start, end: start + m[0].length, replace: (to) => to + (p ? koParticle(p, to) : "") });
  }
  return hits;
}

// ── en ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
function enHits(text: string, name: string): Hit[] {
  const hits: Hit[] = [];
  // «James'» — притяжательное у имени на -s; «Harold'» — закрывающая кавычка, не форма
  const poss = /s$/i.test(name) ? `(?:(['’])(s?))?` : `(?:(['’])(s))?`;
  for (const m of text.matchAll(new RegExp(`${BEFORE}(${esc(name).replace(/ /g, "\\s+")})${poss}${AFTER}`, "giu"))) {
    if (!sameCase(m[1]!, name)) continue;
    const ap = m[2] ?? "";
    const s = m[3] ?? "";
    const start = m.index!;
    hits.push({ start, end: start + m[0].length, replace: (to) => (ap ? `${to}${ap}${/s$/i.test(to) && !s ? "" : "s"}` : to) });
  }
  return hits;
}

// ── tr (ТР3) ─────────────────────────────────────────────────────────────────────────────────────────────────────
const TR_VOWELS = "aıoueiöü";
const TR_VOICELESS = "fstkçşhp";
/** Имена, у которых после «a» мягкое «l» — суффикс переднего ряда (Kemal'in, Celal'e). */
const TR_SOFT_L = new Set(["kemal", "cemal", "celal", "bilal", "hilal", "iclal", "nihal", "ikbal"]);
/** Класс слова для суффикса: гласная гармонии (a / e / o / ö), на гласную ли конец, глухой ли последний согласный. */
function trClass(word: string): { v: "a" | "e" | "o" | "ö"; vowelEnd: boolean; voiceless: boolean } | null {
  const w = lowerIn(word.split(/[\s-]/).at(-1) ?? "", "tr");
  const last = [...w].reverse().find((c) => TR_VOWELS.includes(c));
  if (!last || !/\p{L}$/u.test(w)) return null;
  let v: "a" | "e" | "o" | "ö" = "aı".includes(last) ? "a" : "ei".includes(last) ? "e" : "ou".includes(last) ? "o" : "ö";
  if (TR_SOFT_L.has(w)) v = "e";
  const end = w.at(-1)!;
  return { v, vowelEnd: TR_VOWELS.includes(end), voiceless: TR_VOICELESS.includes(end) };
}
const TR_SLOTS = ["gen", "acc", "dat", "loc", "abl", "ins"] as const;
/** Падежный суффикс для слова: gen «'in / 'nin», acc «'i / 'yi», dat «'e / 'ye», loc «'de / 'te», abl «'den / 'ten», ins «'le / 'yle». */
function trCase(c: NonNullable<ReturnType<typeof trClass>>, slot: (typeof TR_SLOTS)[number]): string {
  const a2 = c.v === "a" || c.v === "o" ? "a" : "e";
  const i4 = { a: "ı", e: "i", o: "u", ö: "ü" }[c.v];
  const buf = (x: string) => (c.vowelEnd ? x : "");
  const d = c.voiceless ? "t" : "d";
  if (slot === "gen") return `${buf("n")}${i4}n`;
  if (slot === "acc") return `${buf("y")}${i4}`;
  if (slot === "dat") return `${buf("y")}${a2}`;
  if (slot === "loc") return `${d}${a2}`;
  if (slot === "abl") return `${d}${a2}n`;
  return `${buf("y")}l${a2}`;
}
/** Имя → шаблон без учёта регистра по правилам tr: «i» ↔ «İ», «ı» ↔ «I» (флаг i у RegExp путает их). */
function trPattern(name: string): string {
  return [...name]
    .map((ch) => {
      if (/\s/.test(ch)) return "\\s+";
      const lo = lowerIn(ch, "tr");
      const up = upperIn(ch, "tr");
      return lo !== up && [...lo].length === 1 && [...up].length === 1 ? `[${esc(lo)}${esc(up)}]` : esc(ch);
    })
    .join("");
}

function trHits(text: string, name: string): Hit[] {
  const from = trClass(name);
  const hits: Hit[] = [];
  for (const m of text.matchAll(new RegExp(`${BEFORE}(${trPattern(name)})(?:(['’])([\\p{L}]+))?${AFTER}`, "gu"))) {
    if (!sameCase(m[1]!, name)) continue;
    const ap = m[2] ?? "";
    const suffix = m[3] ?? "";
    const start = m.index!;
    hits.push({
      start,
      end: start + m[0].length,
      replace: (to) => {
        if (!ap) return to;
        const next = trClass(to);
        if (!from || !next) return undefined;
        const low = lowerIn(suffix, "tr");
        const caps = suffix === upperIn(suffix, "tr") && suffix !== low;
        const slot = TR_SLOTS.find((x) => trCase(from, x) === low);
        // падеж узнали — строим его для нового имени; нет — суффикс как есть только у того же класса слова
        const same = from.v === next.v && from.vowelEnd === next.vowelEnd && from.voiceless === next.voiceless;
        const out = slot ? trCase(next, slot) : same ? low : undefined;
        if (out === undefined) return undefined;
        return `${to}${ap}${caps ? upperIn(out, "tr") : out}`;
      },
    });
  }
  return hits;
}

/**
 * Основа слова без формы по правилам языка: 영수가 → 영수, Хасанға → Хасан, Harold's → Harold. Не форма — слово как есть.
 * Нужна правке текста (/draft): «영숙이» → «영수가» — это правка имени «영숙» → «영수». uk / ru — без отрезания
 * (окончания там неоднозначны: правка имени узнаётся по именительной форме, как в русском).
 */
export function nameBase(word: string, lang: string): string {
  const w = norm(word);
  if (lang === "ko") {
    for (const p of KO_ALL) if (w.endsWith(p) && [...w].length - [...p].length >= 2) return w.slice(0, -p.length);
    return w;
  }
  if (lang === "kk") {
    for (let i = 3; i < w.length; i++) if (/^\p{L}+$/u.test(w.slice(0, i)) && kkParse(w.slice(i))?.length) return w.slice(0, i);
    return w;
  }
  if (lang === "en") return w.replace(/(?:['’]s|(?<=s)['’])$/iu, "");
  if (lang === "tr") return w.replace(/['’]\p{L}+$/u, ""); // ТР3: Ahmet'in → Ahmet
  return w;
}

// ── общее ──────────────────────────────────────────────────────────────────────────────────────────────────────────
function hitsIn(lang: string, text: string, name: string): Hit[] {
  if (lang === "uk") return ukHits(text, name);
  if (lang === "kk") return kkHits(text, name);
  if (lang === "ko") return koHits(text, name);
  if (lang === "en") return enHits(text, name);
  if (lang === "tr") return trHits(text, name);
  // прочие языки — целое слово, без форм
  return [...text.matchAll(new RegExp(`${BEFORE}${esc(name)}${AFTER}`, "gu"))].map((m) => ({ start: m.index!, end: m.index! + m[0].length, replace: (to: string) => to }));
}

/** Где в тексте имя (с формами по правилам языка). ru — целое слово без форм, как «Проверьте слово» было. */
export function nameSpans(text: string | null, nameRaw: string, lang: string): NameSpan[] {
  const name = norm(nameRaw);
  if (!text || !name) return [];
  if (lang === "ru") return [...text.matchAll(new RegExp(`(?<![${LETTER}])${esc(name).replace(/ /g, "\\s+")}(?![${LETTER}])`, "giu"))].map((m) => ({ start: m.index!, end: m.index! + m[0].length }));
  return hitsIn(lang, text, name).map(({ start, end }) => ({ start, end }));
}

/** Сколько раз имя (со всеми формами) встречается в тексте на языке `lang`. ru — countRu. */
export function countName(text: string | null, nameRaw: string, lang: string): number {
  if (lang === "ru") return countRu(text, nameRaw);
  return nameSpans(text, nameRaw, lang).length;
}

export function mentionsName(text: string | null, nameRaw: string, lang: string): boolean {
  return countName(text, nameRaw, lang) > 0;
}

/**
 * Заменить имя `from` на `to` во всех формах по правилам языка. Форму, которую для нового имени не построить, не трогаем
 * (как в русском: угадывать опаснее, чем пропустить). ru — replaceRu, как было (limit для ru не поддерживается).
 */
export function replaceName(text: string | null, fromRaw: string, toRaw: string, lang: string, o: NameOptions = {}): NameReplaced {
  const from = norm(fromRaw);
  const to = norm(toRaw);
  if (!text || !from || !to || from === to) return { text: text ?? "", count: 0 };
  if (lang === "ru") return replaceRu(text, from, to);
  let hits = hitsIn(lang, text, from);
  if (o.limit !== undefined) hits = hits.slice(0, Math.max(0, o.limit));
  let out = text;
  let count = 0;
  for (const h of [...hits].reverse()) {
    const next = h.replace(to);
    if (next === undefined) continue;
    out = out.slice(0, h.start) + next + out.slice(h.end);
    count++;
  }
  return { text: out, count: out === text ? 0 : count };
}

/**
 * Л6a (#1382, слой name_spelling): заменить сразу несколько имён «было → стало» по правилам языка — за один проход по
 * исходному тексту (замена одного правила не становится «было» другого: «А → Б», «Б → В» не дают «А → В»). Вхождения
 * правил, стоящих раньше в списке, важнее пересекающихся вхождений следующих. Форму, которую для нового имени не
 * построить, не трогаем. ru — не для этой функции (русский слой — spellRu в lib/spelling, байт в байт).
 */
export function replaceNames(text: string | null, pairs: readonly { from: string; to: string }[], lang: string): NameReplaced {
  if (!text || !pairs.length) return { text: text ?? "", count: 0 };
  const picked: { start: number; end: number; next: string }[] = [];
  for (const p of pairs) {
    const from = norm(p.from);
    const to = norm(p.to);
    if (!from || !to || from === to) continue;
    for (const h of hitsIn(lang, text, from)) {
      if (picked.some((x) => h.start < x.end && x.start < h.end)) continue;
      const next = h.replace(to);
      if (next !== undefined) picked.push({ start: h.start, end: h.end, next });
    }
  }
  if (!picked.length) return { text, count: 0 };
  let out = text;
  for (const x of picked.sort((a, b) => b.start - a.start)) out = out.slice(0, x.start) + x.next + out.slice(x.end);
  return { text: out, count: out === text ? 0 : picked.length };
}
