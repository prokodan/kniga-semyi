import "server-only";
// Ф2 (#1198, флаг i18n_v1): язык письма — язык семьи. В запросе — язык интерфейса (cookie ui_locale, getLocale); у писем о
// книге владельцу (чек, удаление, архив, новая ссылка, письма цикла) — основной язык книги семьи: такие письма уходят и из
// фоновых заданий и уведомлений банка, где запроса пользователя нет. Язык не хранится — берётся из семьи в момент отправки.
// Флаг i18n_v1 выключен (у семьи и в окружении) — всегда ru, как было. В журнал и лог язык не пишется, адрес и код — тоже.
import { AsyncLocalStorage } from "node:async_hooks";
import { getFamilyStore } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import { flagFor } from "@/lib/source-flag";
import { familyShowLangs } from "@/lib/pipeline/book-langs";
import { mailLang, type MailLang } from "./v3/content";

const scope = new AsyncLocalStorage<MailLang>();

/** Язык письма, заданный вокруг отправки (withMailLang); нет — undefined (язык запроса). */
export function scopedMailLang(): MailLang | undefined {
  return scope.getStore();
}

/** Отправить письмо на языке семьи: lang null — как без обёртки (язык запроса или ru). */
export function withMailLang<T>(lang: MailLang | null, fn: () => Promise<T>): Promise<T> {
  return lang ? scope.run(lang, fn) : fn();
}

/** Язык семьи для писем: основной язык книги при i18n_v1 (с выкаткой по семьям); выключен или сбой — null. */
export async function familyMailLang(familyId: string): Promise<MailLang | null> {
  try {
    const view = await getFamilyStore().getFamilyById(familyId);
    const f = view?.family;
    if (!f || !flagFor("i18n_v1", { familyId: f.id, labs: f.labs ?? null, source: f.source })) return null;
    return mailLang(familyShowLangs(f)[0] ?? "ru");
  } catch {
    return null;
  }
}

/**
 * Х-финал (#1650): язык получателя письма с промокодом или наградой — язык, который указал админ (письмо с кодом) или язык
 * сессии проверки (награда носителю). Флаг i18n_v1 выключен, язык не задан или чужой — null: письмо как раньше (ru).
 */
export function recipientMailLang(lang: string | null | undefined): MailLang | null {
  if (!lang || !flag("i18n_v1")) return null;
  const l = mailLang(lang);
  return l === "ru" && lang !== "ru" ? null : l;
}
