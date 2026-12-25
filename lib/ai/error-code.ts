// А1в «ошибки кодами» (ARCH_PLAN, ADR 0002): в stories.error и ai_usage.error попадал текст исключений — а он бывает с
// кусками расшифровки (JSON.parse: «Unexpected token … "начало текста…"», 400 провайдера с эхом запроса, ошибка базы с
// значением поля). Здесь — код и короткое техническое описание из безопасного набора: имя класса, вид ошибки, провайдер,
// HTTP-статус, коды вида PERMISSION_DENIED / rate_limit_exceeded, пути полей схемы. Никакого свободного текста.
import { AiUnavailableError, ProviderError } from "./types";

export interface ErrorCode {
  /** Короткий код: ai_unavailable, rate_limited, timeout, bad_output, provider_error, network, json_parse, db_<код>, internal */
  code: string;
  /** Техническое описание без текстов семьи: до 120 знаков, только [A-Za-z0-9_ ./:,()@-] */
  detail: string;
}

const SAFE = /[^A-Za-z0-9_ ./:,()@\-]/g;
const clip = (s: string, n = 120) => s.replace(SAFE, "").replace(/\s+/g, " ").trim().slice(0, n);

/** Коды из тела ответа провайдера: PERMISSION_DENIED, RESOURCE_EXHAUSTED, invalid_api_key, model_not_found… */
function bodyCodes(message: string): string[] {
  const out = new Set<string>();
  for (const m of message.matchAll(/\b[A-Z][A-Z]+(?:_[A-Z]+)+\b/g)) out.add(m[0]);
  for (const m of message.matchAll(/"(?:code|type|status)"\s*:\s*"([a-z][a-z0-9_]{2,40})"/g)) out.add(m[1]!);
  const codes = [...out].slice(0, 3);
  // Г3 (#1637): имя неверного поля запроса (OpenAI "param": "file" / "language" / "prompt") — без значения; раньше в
  // ai_usage было видно только «invalid_value», а какое поле — нет
  const param = /"param"\s*:\s*"([A-Za-z_][A-Za-z0-9_.\[\]]{0,40})"/.exec(message)?.[1];
  if (param) codes.push(`param:${param.replace(/[[\]]/g, "")}`);
  return codes;
}

/** ProviderError → код и описание: «openai HTTP 403 PERMISSION_DENIED». Тело ответа — только коды из него. */
export function providerErrorCode(e: ProviderError): ErrorCode {
  const http = /^HTTP (\d{3})/.exec(e.message)?.[1];
  const parts: string[] = [e.provider];
  if (http) parts.push(`HTTP ${http}`);
  else if (/^network:/.test(e.message)) parts.push("network");
  else if (e.kind === "bad_output") parts.push(/ответ не JSON/.test(e.message) ? "not_json" : /пустой ответ/.test(e.message) ? "empty" : "bad_output");
  if (http) parts.push(...bodyCodes(e.message));
  const code = e.kind === "error" ? (http ? "provider_http" : /^network:/.test(e.message) ? "network" : "provider_error") : e.kind === "unsupported" ? "provider_unsupported" : e.kind;
  return { code, detail: clip(parts.join(" ")) };
}

/** Ошибка схемы ответа (zod): только коды проблем и пути полей — значения (там бывает текст модели) не берём. */
export function schemaErrorCode(issues: readonly { code: string; path: readonly PropertyKey[] }[]): ErrorCode {
  const shown = issues.slice(0, 3).map((i) => `${i.code}@${i.path.map(String).join(".") || "root"}`);
  return { code: "bad_output", detail: clip(`schema ${shown.join(", ")}${issues.length > 3 ? ` +${issues.length - 3}` : ""}`) };
}

/** Причина попытки роутера (статус вызова или фиксированный текст пропуска модели) → код. */
export function reasonCode(reason: string): string {
  // 2C-3: сбой формата ответа — свой код (повтор и следующая модель, а не «модель недоступна»); текст причины — фиксированный
  // текст роутера («неверный формат: …», «ответ не JSON»), значения полей в него не попадают
  if (/^error: неверный формат/.test(reason)) return "bad_format";
  if (/^error: ответ не JSON/.test(reason)) return "not_json";
  const status = /^(rate_limited|timeout|error)\b/.exec(reason)?.[1];
  if (status) return status;
  if (/^остывает/.test(reason)) return "cooling_down";
  if (/^квота/.test(reason)) return "quota";
  if (/^бюджет/.test(reason)) return "budget";
  if (/^нет ключа/.test(reason)) return "no_key";
  if (/^выключен/.test(reason)) return "disabled";
  if (/^не умеет/.test(reason)) return "unsupported";
  if (/^не хватило времени/.test(reason)) return "no_time";
  if (/^исключена/.test(reason)) return "avoided";
  return "skipped";
}

/** Модель не взяли не из-за её сбоя: сама она скоро не «оживёт» */
const REFUSED = new Set(["budget", "quota", "no_key", "disabled", "unsupported", "avoided", "skipped"]);

/**
 * #1925: шаг не выполнен именно потому, что кончился бюджет ИИ: хоть одну модель остановил бюджет, а ни одна другая не
 * пробовала и не «остывает». Если запасная модель просто перегружена — это обычная очередь (она скоро ответит).
 */
export function isBudgetRefusal(e: unknown): boolean {
  if (!(e instanceof AiUnavailableError)) return false;
  const codes = e.attempts.map((a) => reasonCode(a.reason));
  return codes.includes("budget") && codes.every((c) => REFUSED.has(c));
}

/**
 * #1715: шаг не выполнен потому, что семья не дала (или отозвала) согласие на передачу данных за рубеж. Причину пишет
 * familyConsentBar (./region-policy.ts). Вызов без семьи — ошибка кода, а не решение семьи: сюда не относится.
 */
export function isConsentRefusal(e: unknown): boolean {
  if (!(e instanceof AiUnavailableError)) return false;
  return e.attempts.some((a) => /^передача за рубеж закрыта \((?:нет согласия семьи|семья отозвала согласие)\)/.test(a.reason)) && e.attempts.every((a) => REFUSED.has(reasonCode(a.reason)));
}

/** Любое исключение → код и описание без свободного текста. */
export function describeError(e: unknown): ErrorCode {
  if (e instanceof ProviderError) return providerErrorCode(e);
  if (e instanceof AiUnavailableError) {
    // причины попыток — статус вызова или фиксированный текст пропуска модели: сводим к кодам
    const why = e.attempts.map((a) => `${a.provider}/${a.model} ${reasonCode(a.reason)}`).join(", ");
    return { code: "ai_unavailable", detail: clip(`${e.step}: ${why}`, 200) };
  }
  if (e instanceof SyntaxError) return { code: "json_parse", detail: "SyntaxError" };
  const o = e as { name?: unknown; code?: unknown } | null;
  // ошибки базы / хранилища (PostgrestError, StorageError): код Postgres или статус — текст и details не берём
  if (o && typeof o === "object" && typeof o.code === "string" && /^[A-Za-z0-9_]{1,12}$/.test(o.code)) return { code: `db_${o.code}`, detail: clip(`${typeof o.name === "string" ? o.name : "Error"} ${o.code}`) };
  const name = o && typeof o === "object" && typeof o.name === "string" ? clip(o.name, 40) : "";
  return { code: "internal", detail: name || "Error" };
}

/** Строка для stories.error / ai_usage.error: «код: описание». */
export function errorText(e: unknown): string {
  const c = describeError(e);
  return `${c.code}: ${c.detail}`;
}
