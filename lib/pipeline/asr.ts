// #418 (флаг spoken_mixed): смешанная речь семей с пакетами kz / ua — чистые функции без базы и ИИ.
//   • mixedInput — что добавить ко входу transcribe: слова пакетов (`asr`: роды и жүзы, родство, быт, украинские слова) и
//     общий список соседских реалий; словарь семьи — первым. Нет kz / ua у семьи или флаг выключен — null: вход, промпт
//     и ключ кэша ровно как до #418 (RU+KR, тест).
//   • dictionaryWords / wordsInText — слова пакетов из готовой главы → словарь семьи (family_entities, kind word):
//     дальше они первые в подсказках расшифровки и в сверке, «шаньги» в следующей главе — так же.
//   • dropUnclear — «[неразборчиво]» не попадает в текст главы: предложение с ним выпадает.
import { CULTURE_PACKS, normalizePacks } from "@/content/packs";
import { GENERAL_MIXED_ASR } from "@/content/packs/general/asr";
import { KZ_KINSHIP } from "@/content/packs/kz/glossary";
import { KZ_HINTS_KK, KZ_HINTS_RU_WORDS } from "@/content/packs/kz/pack";
import { nameHints } from "@/lib/interview/names";
import type { SpokenLang } from "@/lib/types";

/** Слои со смешанной речью. koryo сюда не входит: RU+KR (general + koryo) — без изменений до 6.12. */
export const MIXED_PACK_IDS = ["kz", "ua"] as const;

const MAX_HINTS = 150; // лимит hints во входе transcribe (lib/ai/types.ts)
const MAX_HINT_LEN = 80;
/** Сколько подсказок семьи (карточка, словарь семьи, прошлые главы) идёт до слов пакетов: модели берут первые 45–60. */
const FAMILY_FIRST = 30;
/** Сколько первых слов слоёв (родство, род) идёт до общих реалий соседей. */
const CORE = 24;

/** Слои kz / ua семьи в её порядке. Пусто — смешанной речи нет (RU+KR, только general). */
export function mixedLayers(packs: readonly string[] | null | undefined): string[] {
  if (!packs) return [];
  return normalizePacks(packs).filter((id) => (MIXED_PACK_IDS as readonly string[]).includes(id));
}

/** Слова для модели расшифровки: `asr` слоёв kz / ua по порядку семьи + общие реалии соседей. Нет kz / ua — пусто. */
export function packAsrWords(packs: readonly string[] | null | undefined): string[] {
  const layers = mixedLayers(packs);
  if (!layers.length) return [];
  // по очереди из каждого слоя: у kz + ua в первые 45 подсказок попадают и казахские, и украинские слова
  const lists = layers.map((id) => CULTURE_PACKS[id]?.asr ?? []);
  const out: string[] = [];
  for (let i = 0; i < Math.max(...lists.map((l) => l.length)); i++) for (const l of lists) if (l[i] !== undefined) out.push(l[i]!);
  // общие реалии соседей — после первых слов слоёв (родство, род), до длинного хвоста (роды, быт, топонимы)
  return [...new Set([...out.slice(0, CORE), ...GENERAL_MIXED_ASR, ...out.slice(CORE)])];
}

export interface SpokenPart {
  languageHint: "kk" | "en" | "uk" | "ko" | "tr" | "mixed";
  spokenLangs: SpokenLang[];
  hints: string[];
  reconcile: string[];
}

export interface MixedInput {
  languageHint: "kk" | "en" | "uk" | "ko" | "tr" | "mixed";
  /** Только если в языке рассказа есть kk (флаг spoken_kk) → prompts/transcribe.kk.md; иначе → transcribe.mixed.md */
  spokenLangs?: SpokenLang[];
  hints: string[];
  /** Для сверки после расшифровки — прежние подсказки (слова пакетов в сверку не идут: «мама» ≠ «мамо») */
  reconcile: string[];
}

/**
 * Вход transcribe для семьи с kz / ua. `packs` — пакеты семьи, если флаг spoken_mixed включён (иначе null),
 * `spoken` — то, что дал spokenInput (#300, рассказ с kk), `hints` — подсказки семьи (nameHints).
 * Порядок подсказок: первые 30 подсказок семьи (словарь семьи — в их начале) → слова пакетов → остальное.
 * Русские написания казахских слов («нагашы») из подсказок убираем — пишем казахскими буквами («нағашы»).
 */
export function mixedInput(packs: readonly string[] | null | undefined, spoken: SpokenPart | null, hints: readonly string[] | undefined): MixedInput | null {
  // А5: рассказ по-турецки и турецкие традиции — слова слоя tr (праздники, кухня, родство), без реалий соседей по СССР.
  // Рассказ на другом языке или другие традиции — вход прежний.
  const words = packAsrWords(packs).length || spoken?.languageHint !== "tr" || !normalizePacks(packs).includes("tr") ? packAsrWords(packs) : [...(CULTURE_PACKS.tr?.asr ?? [])];
  if (!words.length) return null;
  const ruSpellings = new Set(KZ_HINTS_RU_WORDS);
  const base = (spoken ? spoken.hints : (hints ?? []).filter((h) => !ruSpellings.has(h))).filter((h) => h.trim() && h.length <= MAX_HINT_LEN);
  // подсказки самой семьи (карточка, словарь семьи, прошлые главы) — первыми; словарные подсказки пакетов (топонимы,
  // корё мар) — после слов смешанной речи
  const fromPacks = new Set([...nameHints({}, packs), ...KZ_HINTS_KK]);
  const own = base.filter((h) => !fromPacks.has(h));
  const rest = base.filter((h) => fromPacks.has(h));
  const merged = [...new Set([...own.slice(0, FAMILY_FIRST), ...words, ...own.slice(FAMILY_FIRST), ...rest])].slice(0, MAX_HINTS);
  return {
    languageHint: spoken?.languageHint ?? "mixed",
    ...(spoken ? { spokenLangs: spoken.spokenLangs } : {}),
    hints: merged,
    reconcile: spoken ? spoken.reconcile : [...(hints ?? [])],
  };
}

// ---------------- словарь семьи ----------------

/** Родство в словарь семьи не кладём: оно и так в подсказках пакета, а в сверке короткие слова родства опасны. */
const KINSHIP = new Set(
  [...KZ_KINSHIP.map((k) => k.term), "апам", "көке", "әжем", "атам", "ене", "бабуся", "дідусь", "мамо", "тато"].map((w) => w.toLowerCase()),
);

/** Слова пакетов, которые из готовой главы попадают в словарь семьи. Нет kz / ua — пусто (словарь как до #418). */
export function dictionaryWords(packs: readonly string[] | null | undefined): string[] {
  return packAsrWords(packs).filter((w) => w.replace(/\s/g, "").length >= 4 && !KINSHIP.has(w.toLowerCase()));
}

const LETTER = "a-zа-яёәіңғүұқөһїєґ'’";
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&");

/** Какие из слов есть в тексте (без регистра, ё = е, с окончанием до 3 букв: «шаньгами», «Жалайырдан»). */
export function wordsInText(text: string | null | undefined, words: readonly string[]): string[] {
  const t = (text ?? "").toLowerCase().replace(/ё/g, "е");
  if (!t) return [];
  return words.filter((w) => {
    const k = w.toLowerCase().replace(/ё/g, "е");
    // конечная гласная — окончание: «шаньги» → «шаньг» + «ами», «хата» → «хат» + «у»; у коротких основ окончание короче
    const stem = k.length >= 4 && /[аеиоуыэюяіәөүұї]$/u.test(k) ? k.slice(0, -1) : k;
    const tail = stem.length <= 3 ? 2 : 4;
    return new RegExp(`(^|[^${LETTER}])${esc(stem)}[${LETTER}]{0,${tail}}(?![${LETTER}])`, "u").test(t);
  });
}

// ---------------- «[неразборчиво]» ----------------

const UNCLEAR = /\[\s*(неразборчиво|…|\.\.\.)\s*\]/i;
const UNCLEAR_ALL = /\s*\[\s*(неразборчиво|…|\.\.\.)\s*\]\s*/gi;

/**
 * Текст главы без «[неразборчиво]»: предложение с пометкой выпадает (не угадываем слово — #418), пустой абзац — тоже.
 * Если выпало бы всё — убираем только пометку. `dropped` — сколько предложений выпало.
 */
export function dropUnclear(text: string): { text: string; dropped: number } {
  if (!UNCLEAR.test(text)) return { text, dropped: 0 };
  let dropped = 0;
  const paragraphs = text.split(/\n{2,}/).map((p) => {
    const sentences = p.split(/(?<=[.!?…»])\s+(?=[«"—–A-ZА-ЯЁӘІҢҒҮҰҚӨҺЇЄҐ])/u);
    const kept = sentences.filter((s) => {
      if (!UNCLEAR.test(s)) return true;
      dropped += 1;
      return false;
    });
    return kept.join(" ").trim();
  });
  const out = paragraphs.filter(Boolean).join("\n\n");
  if (!out.trim()) return { text: tidy(text.replace(UNCLEAR_ALL, " ")), dropped: 0 };
  return { text: out, dropped };
}

/** Заголовок / цитата: пометку убрать; цитата с пометкой — не цитата (null). */
export function dropUnclearShort(s: string | null, kind: "title" | "quote"): string | null {
  if (!s || !UNCLEAR.test(s)) return s;
  if (kind === "quote") return null;
  return tidy(s.replace(UNCLEAR_ALL, " ")) || null;
}

function tidy(s: string): string {
  return s.replace(/[ \t]{2,}/g, " ").replace(/\s+([,.!?…])/g, "$1").trim();
}
