// Л3 (12.12, флаг accounts_v1): «Сообщить о проблеме» — чистая часть (разбор формы, устройство из User-Agent, строка в бот).
// Принцип приватности №1: в бот — только 8 знаков id книги, страница, вид проблемы и устройство; текст семьи в бот не уходит
// (только в таблицу feedback → админка «Операции»), токен ссылки — нигде.
import { FEEDBACK_DEVICE_MAX, FEEDBACK_KINDS, FEEDBACK_MESSAGE_MAX, FEEDBACK_PAGES, type FeedbackKind, type FeedbackPage, type FeedbackRow } from "./store";

export const PAGE_RU: Record<FeedbackPage, string> = {
  book: "страница книги",
  record: "запись",
  cabinet: "кабинет книги",
};

export const KIND_RU: Record<FeedbackKind, string> = {
  record: "не записывается или не слышно",
  open: "не открывается или зависает",
  pay: "оплата или тариф",
  other: "другое",
};

/** 8 знаков id книги (начало uuid) — как короткий id семьи в отчётах; не uuid — null. */
export function familyShort(familyId: string | null | undefined): string | null {
  const m = /^([0-9a-f]{8})-[0-9a-f]{4}-/i.exec(familyId ?? "");
  return m ? m[1]!.toLowerCase() : null;
}

/** Без управляющих символов, кроме табуляции и переводов строки. */
const printable = (ch: string) => {
  const c = ch.charCodeAt(0);
  return c === 9 || c === 10 || c === 13 || (c >= 32 && c !== 127);
};

export type FeedbackInput = { page: FeedbackPage; kind: FeedbackKind; message: string };

/** Разбор тела формы: неизвестная страница или вид — null; текст обрезается и чистится от управляющих символов. */
export function parseFeedback(body: unknown): FeedbackInput | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const page = FEEDBACK_PAGES.find((p) => p === b.page);
  const kind = FEEDBACK_KINDS.find((k) => k === b.kind) ?? "other";
  if (!page) return null;
  const raw = typeof b.message === "string" ? b.message : "";
  const message = [...raw].filter(printable).join("").trim().slice(0, FEEDBACK_MESSAGE_MAX);
  if (kind === "other" && !message) return null;
  return { page, kind, message };
}

const major = (ua: string, re: RegExp) => re.exec(ua)?.[1] ?? "";

/** Устройство и браузер коротко («iPhone · iOS 17 · Safari 17») — без полного User-Agent. */
export function deviceLabel(ua: string | null | undefined): string {
  const s = (ua ?? "").slice(0, 500);
  if (!s) return "неизвестно";
  let os: string;
  if (/iPhone/.test(s)) os = `iPhone · iOS ${major(s, /OS (\d+)_/)}`.trim();
  else if (/iPad/.test(s)) os = `iPad · iPadOS ${major(s, /OS (\d+)_/)}`.trim();
  else if (/Android/.test(s)) os = `Android ${major(s, /Android (\d+)/)}`.trim();
  else if (/Macintosh/.test(s)) os = "Mac";
  else if (/Windows/.test(s)) os = "Windows";
  else if (/Linux/.test(s)) os = "Linux";
  else os = "другое устройство";
  let browser: string;
  if (/YaBrowser\//.test(s)) browser = `Яндекс ${major(s, /YaBrowser\/(\d+)/)}`;
  else if (/SamsungBrowser\//.test(s)) browser = `Samsung ${major(s, /SamsungBrowser\/(\d+)/)}`;
  else if (/Edg(A|iOS)?\//.test(s)) browser = `Edge ${major(s, /Edg(?:A|iOS)?\/(\d+)/)}`;
  else if (/(Instagram|FBAN|FBAV)/.test(s)) browser = "встроенный браузер соцсети";
  else if (/(CriOS|Chrome)\//.test(s)) browser = `Chrome ${major(s, /(?:CriOS|Chrome)\/(\d+)/)}`;
  else if (/(FxiOS|Firefox)\//.test(s)) browser = `Firefox ${major(s, /(?:FxiOS|Firefox)\/(\d+)/)}`;
  else if (/Safari\//.test(s)) browser = `Safari ${major(s, /Version\/(\d+)/)}`;
  else browser = "другой браузер";
  return `${os} · ${browser.trim()}`.slice(0, FEEDBACK_DEVICE_MAX);
}

/** Строка в бот: без текста семьи и без токена. env — «прод» / «staging» / «локально». */
export function feedbackBotText(row: Pick<FeedbackRow, "family_short" | "page" | "kind" | "device">, env: string): string {
  const page = PAGE_RU[row.page as FeedbackPage] ?? row.page;
  const kind = KIND_RU[row.kind as FeedbackKind] ?? row.kind;
  return [
    `🆘 Сообщение о проблеме (${env})`,
    `книга ${row.family_short ?? "—"} · ${page}`,
    `что: ${kind}`,
    `устройство: ${row.device}`,
    "текст — в админке: Операции → Сообщения о проблемах",
  ].join("\n");
}
