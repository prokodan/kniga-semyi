// #418: кейсы eval «слово семьи сохранено» — таблица распознавания смешанной речи по тестовым личностям 29.11
// (Сәуле, Николай, Оксана; вымышленные). Л2d (#1309): кейсы рассказа по-украински и по-английски — вымышленные (Оксана, Michael). Без аудио и без ИИ: проверяем, что у модели расшифровки есть всё, чтобы
// написать слово правильно (подсказка пакета / словаря семьи или правило промпта), и что «[неразборчиво]» не доходит
// до главы. На настоящем аудио — после #238 (записи носителей). Аудио живых семей сюда не кладём никогда.
import { readFileSync } from "node:fs";
import path from "node:path";
import { dictionaryWords, dropUnclear, mixedInput, wordsInText } from "@/lib/pipeline/asr";
import { spokenInput } from "@/lib/pipeline/steps/transcribe";
import { nameHints } from "@/lib/interview/names";
import type { SpokenLang } from "@/lib/types";

export interface AsrCase {
  id: string;
  /** Что сказано */
  said: string;
  /** Как было распознано 29.11 */
  heard: string;
  persona: string;
  packs: string[];
  spoken: SpokenLang[];
  /** Слова, которые должны быть в подсказках модели расшифровки (написание семьи) */
  hints?: string[];
  /** Фразы, которые должны быть в промпте расшифровки этой семьи (правило, а не слово) */
  prompt?: string[];
  /** Слово из прошлой главы семьи → словарь семьи (дальше пишется так же) */
  dictionary?: { chapter: string; word: string };
  /** Текст главы, где не должно остаться «[неразборчиво]» */
  unclear?: string;
}

const KZ = ["general", "kz"];
const KZ_UA = ["general", "kz", "ua"];
const RU_KK: SpokenLang[] = ["ru", "kk"];
// Л2d (#1309): рассказ по-украински (с пакетом ua) и по-английски (диаспора) — личности вымышленные, как и выше
const UA = ["general", "ua"];
const UK: SpokenLang[] = ["uk"];
const EN: SpokenLang[] = ["en"];
// ТР2 (#1540): рассказ по-турецки (за spoken_tr) — личность вымышленная, как и выше
const TR: SpokenLang[] = ["tr"];

export const ASR_CASES: AsrCase[] = [
  { id: "zhalayir", said: "Жалайыр мы, Ұлы жүз", heard: "Жалаерма Улыжуз", persona: "Сәуле · Корни", packs: KZ, spoken: RU_KK, hints: ["Жалайыр", "Ұлы жүз"] },
  { id: "koke", said: "у көке", heard: "у Коки", persona: "Сәуле · Детство", packs: KZ, spoken: RU_KK, hints: ["көке"], prompt: ["у көке"] },
  { id: "apa", said: "Апа", heard: "Опа", persona: "Сәуле · Детство", packs: KZ, spoken: RU_KK, hints: ["апа"], prompt: ["«апа», а не «опа»"] },
  { id: "raz", said: "раз потерялся", heard: "распотерялся", persona: "Сәуле", packs: KZ, spoken: ["ru"], prompt: ["«раз потерялся»"] },
  { id: "ayran", said: "Апам… на айране и молоке, тесто… под текемет", heard: "Апам Иранье и Молоке теста…", persona: "Сәуле · Традиции", packs: KZ, spoken: ["ru"], hints: ["айран", "текемет", "апам"], prompt: ["на айране и молоке"] },
  { id: "nazvala", said: "Айжан назвала әже Бибігүл", heard: "Айжан звала әже…", persona: "Сәуле · Любовь", packs: KZ, spoken: ["ru"], hints: ["әже"], prompt: ["«назвала» ≠ «звала»"] },
  { id: "familiya", said: "дальше Байжан, от него и фамилия наша", heard: "Дальше Байжан. Одной фамилия наша", persona: "Сәуле · жеті ата", packs: KZ, spoken: ["ru"], prompt: ["от него и фамилия наша"] },
  { id: "zheti-ata", said: "жеті ата (в русском тексте)", heard: "Жети-ата", persona: "Сәуле", packs: KZ, spoken: RU_KK, hints: ["жеті ата"] },
  { id: "tambov", said: "из-под Тамбова", heard: "из-под Томбора", persona: "Николай", packs: KZ, spoken: ["ru"], hints: ["Тамбов"] },
  { id: "shangi", said: "шаньги", heard: "Шэнги (в другой главе — верно)", persona: "Николай", packs: KZ, spoken: ["ru"], hints: ["шаньги"], dictionary: { chapter: "Мама пекла шаньгами угощала соседей.", word: "шаньги" } },
  { id: "ene-mamo-tato", said: "ене, мамо, тато", heard: "«ене» — нигде; «мамо» — один раз; «тато» — нет", persona: "Оксана (kz + ua)", packs: KZ_UA, spoken: RU_KK, hints: ["ене", "мамо", "тато"] },
  { id: "ua-phrase", said: "украинская фраза, потом казахская", heard: "украинская — неверно целиком", persona: "Оксана (kz + ua)", packs: KZ_UA, spoken: ["ru"], hints: ["бабуся", "Святвечір"], prompt: ["Украинская фраза целиком"] },
  { id: "uk-letters", said: "пам’ятаю, як дідусь…", heard: "ожидаемо: «памятаю, як дедусь» — без апострофа и і", persona: "Оксана (ua) · Корни", packs: UA, spoken: UK, hints: ["дідусь"], prompt: ["«пам’ятаю»"] },
  { id: "uk-surzhyk", said: "бабушка казала: «не плач»", heard: "ожидаемо: «бабуся казала» — суржик «исправлен»", persona: "Оксана (ua) · Детство", packs: UA, spoken: UK, prompt: ["Не «исправляй» суржик"] },
  { id: "uk-place", said: "з-під Полтави", heard: "ожидаемо: «Зпідполтави»", persona: "Оксана (ua) · Корни", packs: UA, spoken: UK, hints: ["Полтава"], prompt: ["«з-під Вінниці»"] },
  { id: "uk-svyatvechir", said: "на Святвечір співали щедрівки", heard: "ожидаемо: «Святвечер», «щедровки»", persona: "Оксана (ua) · Традиции", packs: UA, spoken: UK, hints: ["Святвечір", "щедрівки"] },
  { id: "en-name", said: "my brother Volodya", heard: "ожидаемо: «my brother Walter»", persona: "Michael (en) · Детство", packs: ["general"], spoken: EN, prompt: ["«Volodya» не превращай в «Walter»"] },
  { id: "en-word", said: "we ate кукси every Sunday", heard: "ожидаемо: «we ate cookies»", persona: "Michael (en, корё-сарам) · Традиции", packs: ["general", "koryo"], spoken: EN, hints: ["кукси"], prompt: ["«we ate кукси»"] },
  { id: "tr-letters", said: "Kızılorda'da ağabeyimle yaşadık", heard: "ожидаемо: «Kizilorda da agabeyimle» — без ı ğ и апострофа", persona: "Ayten (tr) · Корни", packs: ["general"], spoken: TR, prompt: ["ç ğ ı İ ö ş ü", "«Ayşe'ye»"] },
  { id: "tr-name", said: "abim Volodya", heard: "ожидаемо: «abim Veli»", persona: "Ayten (tr) · Детство", packs: ["general"], spoken: TR, prompt: ["«Volodya» не превращай в «Veli»"] },
  { id: "tr-word", said: "babaannem кукси yapardı", heard: "ожидаемо: «babaannem kuksi yapardı» — слово семьи латиницей", persona: "Ayten (tr, корё-сарам) · Традиции", packs: ["general", "koryo"], spoken: TR, hints: ["кукси"], prompt: ["«кукси yerdik»"] },
  { id: "tr-year", said: "bin dokuz yüz altmış yılında", heard: "ожидаемо: «1960 yılında» без суффикса или «60 yılında»", persona: "Ayten (tr) · Юность", packs: ["general"], spoken: TR, prompt: ["«1960'ta»"] },
  { id: "unclear", said: "—", heard: "«[неразборчиво]» в тексте главы", persona: "Николай · праздники в Караганде", packs: KZ, spoken: ["ru"], unclear: "На праздники ездили в Караганду. Там жила [неразборчиво] тётя Валя. Пекли шаньги." },
];

export interface AsrCaseResult {
  id: string;
  ok: boolean;
  missing: string[];
}

function promptText(spoken: SpokenLang[]): string {
  const file = spoken.includes("kk")
    ? "transcribe.kk.md"
    : spoken.includes("uk")
      ? "transcribe.uk.md"
      : spoken.includes("en")
        ? "transcribe.en.md"
        : spoken.includes("tr")
          ? "transcribe.tr.md"
          : "transcribe.mixed.md";
  return readFileSync(path.join(process.cwd(), "prompts", file), "utf8");
}

/** Один кейс: чего не хватает модели расшифровки (пусто — слово семьи сохранится). */
export function checkAsrCase(c: AsrCase): AsrCaseResult {
  const missing: string[] = [];
  const hints = nameHints({ storytellerName: c.persona.split(" ")[0] }, c.packs);
  const own = c.spoken.some((l) => l === "kk" || l === "en" || l === "uk" || l === "tr"); // язык рассказа не по-русски — spokenInput (#300, Л2d; ТР2 — tr)
  const spoken = spokenInput(own ? c.spoken : null, hints);
  // Л2d: рассказ по-английски без kz / ua — смешанной речи нет, подсказки — из spokenInput
  const input = mixedInput(c.packs, spoken, hints) ?? spoken;
  if (!input) missing.push("нет подсказок смешанной речи (пакеты без kz / ua?)");
  const lower = new Set((input?.hints ?? []).map((h) => h.toLowerCase()));
  // модели берут первые 45 (OpenAI) / 60 (Gemini) подсказок — слово семьи должно в них попасть
  const first45 = new Set((input?.hints ?? []).slice(0, 45).map((h) => h.toLowerCase()));
  for (const w of c.hints ?? []) {
    if (!lower.has(w.toLowerCase())) missing.push(`подсказка «${w}»`);
    else if (!first45.has(w.toLowerCase())) missing.push(`«${w}» дальше 45-й подсказки`);
  }
  if (c.prompt?.length) {
    const text = promptText(c.spoken);
    for (const p of c.prompt) if (!text.includes(p)) missing.push(`правило промпта «${p}»`);
  }
  if (c.dictionary) {
    const found = wordsInText(c.dictionary.chapter, dictionaryWords(c.packs));
    if (!found.includes(c.dictionary.word)) missing.push(`«${c.dictionary.word}» не попадает в словарь семьи`);
  }
  if (c.unclear !== undefined && /неразборчиво/i.test(dropUnclear(c.unclear).text)) missing.push("«[неразборчиво]» осталось в тексте");
  return { id: c.id, ok: missing.length === 0, missing };
}

/** Строка для комментария eval на PR: 🟢 все кейсы / 🟡 с перечнем (не 🔴 — это не факты главы). */
export function asrCasesLine(cases: AsrCase[] = ASR_CASES): string {
  const results = cases.map(checkAsrCase);
  const bad = results.filter((r) => !r.ok);
  const head = `Расшифровка смешанной речи (#418, без аудио): слово семьи сохранено в ${results.length - bad.length} из ${results.length}`;
  return bad.length ? `🟡 ${head} — ${bad.map((r) => `${r.id}: ${r.missing.join(", ")}`).join("; ")}` : `🟢 ${head}`;
}
