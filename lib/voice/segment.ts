// #572: текст вопроса → фразы → куски «библиотека / живое». Чистые функции без node:crypto — их зовут и сервер
// (lib/voice/text.ts, с хэшем), и браузер (speak.ts: вопрос целиком из предзагруженных кусков — без запроса к серверу).

/** Пробелы схлопываем, неразрывные — в обычные; буквы и знаки не трогаем (ё и кавычки влияют на звук). */
export function normalizeText(text: string): string {
  return text.replace(/[\u00a0\u2009\u202f]/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Фразы по концу предложения: «.», «?», «!», «…» (и закрывающая кавычка после них) + пробел. Сокращения вида «т. д.»
 * в вопросах не встречаются; ошибка разбиения безопасна — кусок просто уйдёт в живой синтез.
 */
export function splitSentences(text: string): string[] {
  const t = normalizeText(text);
  if (!t) return [];
  return t
    .split(/(?<=[.?!…][»"”)]?)\s+(?=[«"“(]?[\p{Lu}\d])/u)
    .map((s) => s.trim())
    .filter(Boolean);
}

export type Piece = { kind: "library" | "live"; text: string };

/**
 * Озвучиваемый текст → куски по порядку. Кусок библиотеки — подряд идущие фразы, чей текст целиком есть в библиотеке
 * (вопрос банка бывает из двух фраз: «Где вы родились? Где тогда жила ваша семья?»). Остальное — живые куски; соседние
 * живые фразы склеиваются в один кусок (один вызов синтеза, ровная интонация). Предпочитаем покрыть библиотекой больше.
 * `has` получает нормализованный текст кандидата.
 */
export function segmentWith(text: string, has: (text: string) => boolean, maxRun = 4): Piece[] {
  const s = splitSentences(text);
  const n = s.length;
  // best[i] — сколько фраз с i до конца можно закрыть библиотекой (динамика справа налево)
  const best = new Array<number>(n + 1).fill(0);
  const step = new Array<number>(n).fill(0); // длина куска библиотеки, начинающегося с i (0 — фраза живая)
  for (let i = n - 1; i >= 0; i--) {
    best[i] = best[i + 1]!;
    step[i] = 0;
    for (let len = 1; len <= Math.min(maxRun, n - i); len++) {
      if (!has(s.slice(i, i + len).join(" "))) continue;
      const covered = len + best[i + len]!;
      if (covered > best[i]!) {
        best[i] = covered;
        step[i] = len;
      }
    }
  }
  const out: Piece[] = [];
  let live: string[] = [];
  const flush = () => {
    if (live.length) out.push({ kind: "live", text: live.join(" ") });
    live = [];
  };
  for (let i = 0; i < n; ) {
    const len = step[i]!;
    if (len > 0) {
      flush();
      out.push({ kind: "library", text: s.slice(i, i + len).join(" ") });
      i += len;
    } else {
      live.push(s[i]!);
      i += 1;
    }
  }
  flush();
  return out;
}
