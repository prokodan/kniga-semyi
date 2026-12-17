/**
 * Л5a (#1361): корейские частицы и связка после подставленного слова (имя, место) — по правилу 받침:
 * после согласной — 이에요 / 이 / 은 / 을 / 과 / 으로 (после ㄹ — 로), после гласной — 예요 / 가 / 는 / 를 / 와 / 로.
 * Чистые функции, без зависимостей: шаблоны интервью (`phrase`, каталог), разбор поправки в `resolveName`.
 */

/** Пары «после согласной / после гласной». 으로/로 — особый случай ㄹ (см. `josa`). Длинные — первыми (для поиска в тексте). */
export const JOSA_PAIRS = [
  ["이라고요", "라고요"],
  ["이에요", "예요"],
  ["이었어요", "였어요"],
  ["이라고", "라고"],
  ["이랑", "랑"],
  ["으로", "로"],
  ["이", "가"],
  ["은", "는"],
  ["을", "를"],
  ["과", "와"],
  ["아", "야"],
] as const;
export type Josa = (typeof JOSA_PAIRS)[number][number];

const HANGUL_FIRST = 0xac00;
const HANGUL_LAST = 0xd7a3;
const RIEUL = 8; // индекс ㄹ среди 받침
/** Хвостовые знаки, которые не меняют выбор частицы: кавычки, скобки, точки сокращений. */
const TRAIL = /[\s"'“”«»「」『』()[\]）】.]+$/u;
/** Чтение цифр по-корейски (일 이 삼 사 오 육 칠 팔 구 영): есть ли 받침, и не ㄹ ли он. */
const DIGIT: Record<string, "c" | "v" | "l"> = { "0": "c", "1": "l", "2": "v", "3": "c", "4": "v", "5": "v", "6": "c", "7": "l", "8": "l", "9": "v" };
const CYR_VOWEL = /[аеёиоуыэюяіїєaeiouy]$/iu;
const CYR_L = /[лl]$/iu;

/**
 * Окончание слова: `c` — согласная (받침), `l` — 받침 ㄹ, `v` — гласная, `null` — не знаем (знак, валюта) → частицу не трогаем.
 * Хангыль — по слогу; цифры — по корейскому чтению; кириллица и латиница (имя не хангылем) — по последней букве.
 */
export function finalSound(word: string): "c" | "l" | "v" | null {
  const w = word.replace(TRAIL, "");
  const ch = w.slice(-1);
  if (!ch) return null;
  const code = ch.codePointAt(0)!;
  if (code >= HANGUL_FIRST && code <= HANGUL_LAST) {
    const jong = (code - HANGUL_FIRST) % 28;
    return jong === 0 ? "v" : jong === RIEUL ? "l" : "c";
  }
  if (DIGIT[ch]) return DIGIT[ch]!;
  if (/\p{L}/u.test(ch)) return CYR_VOWEL.test(ch) ? "v" : CYR_L.test(ch) ? "l" : "c";
  return null;
}

/** Есть ли 받침 у последнего слога (для ㄹ — тоже да). `null` — не знаем. */
export function hasBatchim(word: string): boolean | null {
  const f = finalSound(word);
  return f === null ? null : f !== "v";
}

const pairOf = (p: string) => JOSA_PAIRS.find(([a, b]) => a === p || b === p);

/** Нужная форма частицы `particle` (любая из пары) после `word`. Не знаем окончание — как дано. */
export function pickJosa(word: string, particle: string): string {
  const pair = pairOf(particle);
  const f = finalSound(word);
  if (!pair || f === null) return particle;
  const [afterC, afterV] = pair;
  if (afterC === "으로") return f === "c" ? "으로" : "로"; // после ㄹ и гласной — 로
  return f === "v" ? afterV : afterC;
}

/** Слово + частица по 받침: `josa("바스토베", "이에요")` → «바스토베예요», `josa("우시토베", "을")` → «우시토베를». */
export const josa = (word: string, particle: string): string => word + pickJosa(word, particle);

const PARTICLE_AFTER = new RegExp(
  `^([」』”"»)]*)(${JOSA_PAIRS.flat().sort((a, b) => b.length - a.length).join("|")})(?![가-힣])`,
  "u",
);

/**
 * Подставить `{var}` в корейский шаблон и поправить частицу сразу после подстановки (через закрывающую кавычку тоже):
 * «{name}이에요» c «바스토베» → «바스토베예요». Частица, за которой идёт слог (не частица, а слово), не трогается.
 * Неизвестная подстановка → `missing(k)` (по умолчанию оставляем `{k}`).
 */
export function fillKo(
  template: string,
  vars: Readonly<Record<string, string>>,
  missing: (k: string) => string = (k) => `{${k}}`,
): string {
  let out = "";
  let i = 0;
  const re = /\{(\w+)\}/g;
  for (let m = re.exec(template); m; m = re.exec(template)) {
    out += template.slice(i, m.index);
    const v = vars[m[1]!];
    const value = v === undefined ? missing(m[1]!) : v;
    out += value;
    i = m.index + m[0].length;
    if (v === undefined) continue;
    const pm = template.slice(i).match(PARTICLE_AFTER);
    if (pm) {
      out += pm[1] + pickJosa(value, pm[2]!);
      i += pm[0].length;
      re.lastIndex = i;
    }
  }
  return out + template.slice(i);
}

const COPULA_TAIL = /(입니다|이라고요|라고요|이에요|예요|이요)([.!?,…]*)$/u;
/**
 * Поправка рассказчика на ko — слово со связкой: «바스토베예요» → «바스토베», «우시토베입니다» → «우시토베».
 * 이에요 / 이요 снимаем только после 받침, 예요 — только после гласной: «…이에요» после гласной — часть слова (아니에요 → не трогаем).
 */
export function stripKoCopula(word: string): string {
  const m = word.match(COPULA_TAIL);
  if (!m || !/[가-힣]/u.test(word)) return word;
  const base = word.slice(0, word.length - m[0].length);
  if (base.length < 1) return word;
  const f = finalSound(base);
  const tail = m[1]!;
  if ((tail === "이에요" || tail === "이요" || tail === "이라고요") && f === "v") return word;
  if ((tail === "예요" || tail === "라고요") && f !== "v") return word;
  return base;
}
