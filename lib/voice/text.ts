// #572: текст вопроса для озвучки — нормализация, ключ, разбиение на фразы и сборка «плейлиста»: куски из студийной
// библиотеки (готовые файлы, без задержки) + остальное — живым синтезом. Чистые функции: их зовут сервер и тесты.
import { createHash } from "node:crypto";

/** Пробелы схлопываем, неразрывные — в обычные; буквы и знаки не трогаем (ё и кавычки влияют на звук). */
export function normalizeText(text: string): string {
  return text.replace(/[   ]/g, " ").replace(/\s+/g, " ").trim();
}

/** Ключ фразы в библиотеке: хэш нормализованного текста. */
export function textKey(text: string): string {
  return createHash("sha256").update(normalizeText(text)).digest("hex").slice(0, 32);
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

export type Segment = { kind: "library"; text: string; key: string } | { kind: "live"; text: string };

/**
 * Озвучиваемый текст → куски по порядку. Кусок библиотеки — подряд идущие фразы, чей текст целиком есть в библиотеке
 * (вопрос банка бывает из двух фраз: «Где вы родились? Где тогда жила ваша семья?»). Остальное — живые куски; соседние
 * живые фразы склеиваются в один кусок (один вызов синтеза, ровная интонация). Предпочитаем покрыть библиотекой больше.
 */
export function segmentText(text: string, inLibrary: (key: string) => boolean, maxRun = 4): Segment[] {
  const s = splitSentences(text);
  const n = s.length;
  // best[i] — сколько фраз с i до конца можно закрыть библиотекой (динамика справа налево)
  const best = new Array<number>(n + 1).fill(0);
  const step = new Array<number>(n).fill(0); // длина куска библиотеки, начинающегося с i (0 — фраза живая)
  for (let i = n - 1; i >= 0; i--) {
    best[i] = best[i + 1]!;
    step[i] = 0;
    for (let len = 1; len <= Math.min(maxRun, n - i); len++) {
      if (!inLibrary(textKey(s.slice(i, i + len).join(" ")))) continue;
      const covered = len + best[i + len]!;
      if (covered > best[i]!) {
        best[i] = covered;
        step[i] = len;
      }
    }
  }
  const out: Segment[] = [];
  let live: string[] = [];
  const flush = () => {
    if (live.length) out.push({ kind: "live", text: live.join(" ") });
    live = [];
  };
  for (let i = 0; i < n; ) {
    const len = step[i]!;
    if (len > 0) {
      flush();
      const t = s.slice(i, i + len).join(" ");
      out.push({ kind: "library", text: t, key: textKey(t) });
      i += len;
    } else {
      live.push(s[i]!);
      i += 1;
    }
  }
  flush();
  return out;
}

/** То, что озвучивает экран интервью: мостик + вопрос / уточнение (RecordFlow и KioskSession склеивают так же). */
export function spokenText(bridge: string | null | undefined, prompt: string | null | undefined): string | null {
  const t = normalizeText([bridge, prompt].filter(Boolean).join(" "));
  return t || null;
}

type Q = { ru?: string } | null | undefined;
/**
 * Текст, который клиент озвучит после ответа API интервью (POST /api/sessions, …/answer, …/skip). Повторяет сборку в
 * RecordFlow / KioskSession (applyNow / start): уточнение — только его текст; следующий вопрос — мостик + вопрос.
 */
export function spokenTextOfInterview(res: unknown): string | null {
  if (!res || typeof res !== "object") return null;
  const r = res as {
    type?: string;
    text?: string;
    bridge?: string;
    question?: Q;
    nextQuestion?: Q;
    followup?: { text?: string } | null;
    paywall?: unknown;
  };
  if (r.paywall) return null;
  switch (r.type) {
    case "followup":
      return spokenText(null, r.text);
    case "nextQuestion":
      return spokenText(r.bridge, r.question?.ru);
    case "blockDone":
      return r.nextQuestion ? spokenText(r.bridge, r.nextQuestion.ru) : null;
    case "finished":
      return null;
    case undefined:
      // старт сессии: { question, followup?, bridge? }
      if (r.followup?.text) return spokenText(r.bridge, r.followup.text);
      return r.question?.ru ? spokenText(r.bridge, r.question.ru) : null;
    default:
      return null;
  }
}
