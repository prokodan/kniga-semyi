// Л5b (#1373, флаг book_any_lang): запасной текст «словами рассказчика» (сторож Л4a: editDamage → speakerSource, и шаг
// edit истории Л4e) — это расшифровка живой речи. В ней слова-паразиты и повторы, которых нет у персонажей eval. Здесь —
// лёгкая чистка без ИИ: убираем только то, что стоит отдельно и смысла не несёт. Чистая функция.
//
// Что убираем:
// - паразит, отделённый запятыми или стоящий кусочком предложения целиком («Ну, мы пошли» → «Мы пошли»; «мы, вот, пошли»
//   → «мы пошли»); внутри смысла — не трогаем («ну и что», «вот дом», «like a bird», «ана келді» — «мама пришла»);
// - междометия-заминки, которые смысла не несут нигде: en «um», «uh», ko «음» — отдельным словом;
// - заикание: то же короткое слово (до 3 букв) два раза подряд через пробел («я я пошёл» → «я пошёл»), кроме «да да» /
//   «нет нет» и их пар — это интонация; через запятую («что, что поздно») — смысл, не трогаем.
// Слова, числа, имена и порядок слов не меняются.
import type { ChapterLang } from "./lang-rules";
import { upperIn } from "@/lib/i18n/case";

/** Паразиты по языку — только отдельным кусочком (между запятыми / в начале предложения перед запятой). */
const FILLERS: Partial<Record<string, readonly string[]>> = {
  ru: ["ну", "вот", "как бы", "это самое", "ну вот", "вот это самое"],
  kk: ["енді", "яғни", "ана"],
  uk: ["ну", "от", "значить", "ну от"],
  en: ["um", "uh", "you know", "like", "um, you know"],
  ko: ["그", "음", "뭐", "그 뭐", "뭐랄까"],
  // ТР3: «şey», «işte», «hani» — паразиты только отдельным кусочком («bir şey» — «что-то» — не трогаем)
  tr: ["şey", "yani", "işte", "hani", "ee", "şey yani", "işte yani"],
};

/** Заминки без смысла — убираем отдельным словом где угодно. */
const ALWAYS: Partial<Record<string, readonly string[]>> = {
  en: ["um", "uh", "umm", "uhh"],
  ko: ["음"],
  tr: ["ıı", "ııı", "eee"],
};

/** Паразит, который бывает и словом со смыслом (kk «ана» — «мама»): только в середине предложения, со строчной. */
const MID_ONLY: Partial<Record<string, readonly string[]>> = {
  kk: ["ана"],
};

/** Союзы: убрали паразит перед ними — запятая остаётся («в лес, ну, а там» → «в лес, а там»), иначе — пробел. */
const CONJ: Partial<Record<string, readonly string[]>> = {
  ru: ["а", "но", "и", "что", "когда", "потому", "если", "хотя", "чтобы", "где", "как"],
  uk: ["а", "але", "і", "й", "що", "коли", "бо", "якщо", "хоча", "щоб", "де", "як"],
  kk: ["бірақ", "және", "сосын", "өйткені", "егер", "алайда"],
  en: ["and", "but", "so", "because", "when", "if", "that", "which", "who", "though", "while"],
  ko: [],
  tr: ["ve", "ama", "fakat", "çünkü", "ki", "eğer", "sonra"],
};

/** Повтор этих слов — интонация («да да», «нет нет»), не заикание. */
const KEEP_TWICE: Partial<Record<string, readonly string[]>> = {
  ru: ["да", "нет", "так", "ой", "ах"],
  uk: ["так", "ні", "ой", "ну"],
  kk: ["иә", "жоқ", "ой"],
  en: ["yes", "no", "oh", "so", "ha"],
  ko: ["네", "예", "응", "아니"],
  tr: ["evet", "hayır", "yok", "of", "ah", "tamam"],
};

const LETTER = "\\p{L}\\p{M}\\p{N}";
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// ТР3: «İ» — сначала в «i» (toLowerCase дал бы «i̇» с отдельной точкой, и «İşte» не совпало бы с «işte»)
const low = (s: string) => s.replace(/İ/g, "i").toLowerCase().replace(/ё/g, "е");

/** Кусочек предложения целиком из паразитов (с многоточием / тире вокруг). */
function onlyFillers(seg: string, list: readonly string[]): boolean {
  const words = low(seg).replace(/[…—–\-.]+/gu, " ").replace(/\s+/g, " ").trim();
  if (!words) return false;
  const re = new RegExp(`^(?:(?:${[...list].sort((a, b) => b.length - a.length).map(esc).join("|")})\\s*)+$`, "u");
  return re.test(words);
}

// Х2 (#1572): прописная — по правилам языка (tr: «ilk» → «İlk», а не «Ilk»)
const upperFirst = (s: string, lang: string) => s.replace(/^(\s*["«“(]*)(\p{Ll})/u, (_, pre: string, ch: string) => pre + upperIn(ch, lang));

/** Одно предложение (с его концом): выкинуть кусочки между запятыми, состоящие из одних паразитов. */
function cleanSentence(sent: string, lang: string, list: readonly string[]): string {
  const m = sent.match(/^(\s*)([\s\S]*?)([.!?…]+["»”)]*\s*)?$/u);
  const lead = m?.[1] ?? "";
  const body = m?.[2] ?? sent;
  const end = m?.[3] ?? "";
  const segs = body.split(/\s*,\s*/u);
  if (segs.length < 2) return sent; // без запятых паразит не отделён — может быть смыслом
  const mid = MID_ONLY[lang] ?? [];
  const isFiller = (seg: string, i: number) => {
    if (!onlyFillers(seg, list)) return false;
    // «Ана, мен келдім» — обращение «Мама, …»: такое слово — только в середине и со строчной
    if (mid.length && onlyFillers(seg, mid) && (i === 0 || /\p{Lu}/u.test(seg))) return false;
    return true;
  };
  const drop = segs.map(isFiller);
  if (!drop.some(Boolean) || drop.every(Boolean)) return sent;
  const conj = CONJ[lang] ?? [];
  let out = "";
  let gap = false;
  segs.forEach((seg, i) => {
    if (drop[i]) {
      gap = true;
      return;
    }
    if (out) {
      const first = low(seg).match(/^[\p{L}]+/u)?.[0] ?? "";
      out += gap && !conj.includes(first) ? " " : ", ";
    }
    out += seg;
    gap = false;
  });
  // убрали начало предложения — первая буква как была у предложения (заглавная)
  if (drop[0] && /^\s*["«“(]*\p{Lu}/u.test(body)) out = upperFirst(out, lang);
  return lead + out + end;
}

/** Заминка отдельным словом без запятых («I um went») — уходит вместе с пробелом после неё. */
function dropAlways(text: string, list: readonly string[]): string {
  const re = new RegExp(`(?<![${LETTER},])(\\s*)(?:${list.map(esc).join("|")})(?![${LETTER},])\\s*`, "giu");
  return text.replace(re, (m, pre: string, off: number) => (off === 0 ? "" : pre ? " " : "")).replace(/ +([.!?…])/gu, "$1");
}

function dropStutter(text: string, keep: readonly string[]): string {
  return text.replace(new RegExp(`(?<![${LETTER}])([${LETTER}]{1,3})[ \\t]+\\1(?![${LETTER}])`, "giu"), (m, w: string) => (keep.includes(low(w)) ? m : w));
}

/** Лёгкая чистка расшифровки на языке `lang`. Язык без правил — текст как есть. */
export function cleanSpeech(text: string, lang: ChapterLang | string): string {
  const list = FILLERS[lang];
  if (!text || !list) return text;
  const paras = text.split(/(\n+)/u);
  return paras
    .map((p) => {
      if (!p.trim() || /^\n+$/u.test(p)) return p;
      let t = (p.match(/[^.!?…]+(?:[.!?…]+["»”)]*\s*|$)/gu) ?? [p]).map((s) => cleanSentence(s, lang, list)).join("");
      const always = ALWAYS[lang];
      if (always) {
        const before = t;
        t = dropAlways(t, always);
        // заминка стояла в начале предложения — оно снова с заглавной
        if (t !== before) t = t.replace(/(^|[.!?…]\s+)(\p{Ll})/gu, (_, pre: string, ch: string) => pre + upperIn(ch, lang));
      }
      return dropStutter(t, KEEP_TWICE[lang] ?? []);
    })
    .join("");
}

/** Слова рассказчика для запасного текста: каждый ответ своим абзацем, после лёгкой чистки. */
export function speakerText(answers: readonly string[], lang: ChapterLang | string): string {
  return answers
    .map((a) => cleanSpeech(a.trim(), lang).trim())
    .filter(Boolean)
    .join("\n\n");
}
