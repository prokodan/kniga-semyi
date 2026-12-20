// Ф2 (#1649): движок интервью узнаёт углубление («Вы рассказывали: «…».»), отсылку к сказанному и бережную приписку («Если не
// хочется — можно пропустить») на всех 6 языках каталога — по словарю, без ИИ. Раньше эти места смотрели только русский текст,
// и у интервью на kk / ko / en / uk / tr углубление не узнавалось (разбор экрана, голос, переносы между главами, повтор приписки).
// Без server-only: словарь читают движок, экран записи, сборка книги и библиотека голоса.
//   deepenPrefixIn("отец шил", "en")            → «You told me: “отец шил”.»   (то же, что phrase("deepen:cue", lang, { cue }))
//   parseDeepening("You told me: “…”. And where was that?") → { cue, rest: "And where was that?", lang: "en" }
//   stripGentle("… Если не хочется — можно пропустить.")     → вопрос без приписки (любой язык каталога)
//   hasPermission(text) / RECALL_FOREIGN                      → есть ли в тексте «можно пропустить» / отсылка к сказанному
// Новый язык каталога без записи в словаре здесь — красный сторож (eval/parity/recall.test.ts, lib/interview/phrases/recall.test.ts).
import { CATALOG, group, phrase } from "./index";
import { PHRASE_LANGS, type PhraseLang } from "./types";

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Кавычки разных видов в одном классе: модель и каталог ставят «», “” или "" — для разбора это одно и то же. */
const OPEN = "[«“\"„]";
const CLOSE = "[»”\"“]";

// ---------------- углубление: «<начало с цитатой>. <вопрос о недостающем>» ----------------

/** Начало углубления на языке lang (каталог фраз, `deepen:cue`). */
export const deepenPrefixIn = (cue: string, lang: PhraseLang): string => phrase("deepen:cue", lang, { cue });

const DEEPEN = CATALOG.find((p) => p.id === "deepen:cue")!;

/** Регулярка начала углубления языка: «<до {cue}>(цитата)<после {cue}>» + остаток текста. */
const DEEPEN_RE: Record<PhraseLang, RegExp> = Object.fromEntries(
  PHRASE_LANGS.map((l) => {
    const [before, after] = DEEPEN.text[l].split("{cue}") as [string, string];
    const q = (s: string) => escape(s.trim()).replace(/[«“"„]/g, OPEN).replace(/[»”]/g, CLOSE);
    return [l, new RegExp(`^\\s*${q(before)}\\s*(.+?)\\s*${q(after)}\\s*(.*)$`, "isu")];
  }),
) as Record<PhraseLang, RegExp>;

/**
 * Текст — углубление? Тогда: цитата рассказчика, вопрос после неё и язык, на котором оно звучит. Любой из 6 языков каталога;
 * не углубление (обычный вопрос, уточнение, пустой текст) — null.
 */
export function parseDeepening(text: string | null | undefined): { cue: string; rest: string; lang: PhraseLang } | null {
  const t = (text ?? "").replace(/\s+/g, " ").trim();
  if (!t) return null;
  for (const lang of PHRASE_LANGS) {
    const m = DEEPEN_RE[lang].exec(t);
    if (m && m[1]!.trim()) return { cue: m[1]!.trim(), rest: (m[2] ?? "").trim(), lang };
  }
  return null;
}

// ---------------- «можно пропустить»: бережные приписки и слова модели о том же ----------------

/** Все бережные приписки каталога (gentle:*, все языки) — самым длинным вперёд: «…говорить — можно пропустить» раньше «…можно пропустить». */
const GENTLE_TEXTS = [...new Set(group("gentle").flatMap((p) => PHRASE_LANGS.map((l) => p.text[l].replace(/\s+/g, " ").trim().replace(/[.!?…]+$/u, ""))))].sort(
  (a, b) => b.length - a.length,
);
const GENTLE_TAIL = new RegExp(`\\s*(?:${GENTLE_TEXTS.map(escape).join("|")})[.!?…]*\\s*$`, "iu");

/** Вопрос без бережной приписки в конце (любой язык каталога). Приписки нет — текст как есть. */
export function stripGentle(text: string): string {
  return text.replace(GENTLE_TAIL, "").trim();
}

/**
 * Слова о том, что можно не отвечать, — как их пишет модель на языке рассказа (приписку тогда не повторяем). ru — прежнее
 * правило движка (spine.ts → HAS_PERMISSION); остальные языки — этот словарь.
 */
const PERMISSION: Record<Exclude<PhraseLang, "ru">, string[]> = {
  kk: ["өткізіп\\s+жіберуге\\s+болады", "жауап\\s+бермеуге\\s+(?:де\\s+)?болады", "айтқыңыз\\s+келмесе", "бөліскіңіз\\s+келген\\s+нәрсені"],
  ko: ["건너뛰(?:어도|셔도|고\\s+싶)", "대답하지\\s+않(?:으셔도|아도)", "나누고\\s+싶으신\\s+것만", "말씀하기\\s+힘드시면"],
  en: ["you\\s+can\\s+(?:always\\s+)?skip", "feel\\s+free\\s+to\\s+skip", "you\\s+don['’]?t\\s+have\\s+to\\s+(?:answer|say|share)", "if\\s+you['’]?d\\s+rather\\s+not", "share\\s+only\\s+what"],
  uk: ["можна\\s+(?:не\\s+відповідати|пропустити)", "якщо\\s+не\\s+хочеться", "лише\\s+те,\\s+чим\\s+хочеться"],
  tr: ["geçebiliriz", "geçmek\\s+zorunda\\s+değilsiniz", "cevap\\s+vermek\\s+zorunda\\s+değilsiniz", "istemezseniz", "paylaşmak\\s+istediklerinizi"],
};
const PERMISSION_FOREIGN = new RegExp(Object.values(PERMISSION).flat().join("|"), "iu");

/** В тексте уже есть «можно пропустить» (kk / ko / en / uk / tr) — приписку пункта не добавляем второй раз. ru — не здесь (HAS_PERMISSION). */
export const hasPermission = (text: string): boolean => PERMISSION_FOREIGN.test(text);

// ---------------- отсылка к сказанному: «вы рассказывали…», «you mentioned…» ----------------

const RECALL: Record<Exclude<PhraseLang, "ru">, string[]> = {
  kk: ["айтқан\\s+едіңіз", "айттыңыз", "айтып\\s+едіңіз", "әңгімелеген", "еске\\s+алдыңыз", "сөз\\s+еткен"],
  ko: ["말씀하셨", "말씀해\\s*주셨", "이야기하셨", "얘기하셨", "언급하셨", "들려주셨"],
  en: ["you\\s+(?:already\\s+|also\\s+)?(?:told|mentioned|said|shared|described|talked|spoke|recalled)", "you['’]ve\\s+(?:told|mentioned|shared|said)", "as\\s+you\\s+(?:said|mentioned|told)"],
  uk: ["ви\\s+(?:вже\\s+)?(?:розповідали|розказували|згадували|казали|говорили|пригадували)"],
  tr: ["anlatmıştınız", "anlattınız", "bahsetmiştiniz", "bahsettiniz", "söylemiştiniz", "söylediniz", "demiştiniz", "paylaşmıştınız"],
};

/** Отсылка к сказанному на kk / ko / en / uk / tr (по-русски — RECALL / RECALLS в fragments.ts и spine.ts). */
export const RECALL_FOREIGN = new RegExp(Object.values(RECALL).flat().join("|"), "iu");
