import "server-only";
// S4 (#1167, флаг mail_lifecycle): проводка писем «по пути семьи» к окружению — хранилище кабинета, почта владельца, ссылки, события.
// Чистая логика — rules.ts / run.ts; здесь только то, что читает окружение. Нет базы или ключей входа — null (задание пропустит запуск).
import { authEnv } from "@/lib/auth/config";
import { lifecycleStore } from "@/lib/db/cabinet";
import { siteUrl } from "@/lib/hosting";
import { trackNow } from "@/lib/analytics/track";
import { getMailer } from "../index";
import { ownerEmail } from "../recipient";
import { familyMailLang, withMailLang } from "../lang";
import type { MailLang } from "../v3/content";
import type { LifecycleDeps } from "./run";
import { TEMPLATE_OF } from "./rules";
import { unsubToken } from "./unsub";

/** Адрес сайта для ссылок в письме: SITE_URL, иначе адрес запроса / тика (origin). Без адреса — относительная ссылка не годится в письме. */
function base(origin?: string | null): string {
  return (siteUrl() ?? origin ?? "").replace(/\/+$/, "");
}

/** Ссылка из письма: вход с возвратом в кабинет книги; `m` — код письма (событие mail_opened). Самой книги без входа ссылка не открывает. */
export function lifecycleBookUrl(familyId: string, code: string, origin?: string | null): string {
  return `${base(origin)}/login?next=${encodeURIComponent(`/account/books/${familyId}?m=${code}`)}`;
}

export function lifecycleDeps(origin?: string | null): LifecycleDeps | null {
  const store = lifecycleStore();
  const e = authEnv();
  if (!store || !e.ok) return null;
  const mailer = getMailer();
  // Ф2 (#1198): письмо цикла — на языке семьи; язык запоминаем вместе с адресатом (адрес — только ключ в памяти процесса)
  const langOf = new Map<string, MailLang | null>();
  return {
    store,
    recipient: async (_accountId, familyId) => {
      const to = await ownerEmail(familyId);
      if (to) langOf.set(to, await familyMailLang(familyId));
      return to;
    },
    send: (template, to, params) => withMailLang(langOf.get(to) ?? null, () => mailer.send(template, to, params)),
    bookUrl: (familyId, type) => lifecycleBookUrl(familyId, TEMPLATE_OF[type], origin),
    unsubscribeUrl: (accountId) => `${base(origin)}/api/mail/unsubscribe?t=${unsubToken(e.keys.pepper, accountId)}`,
    track: (familyId, type) => trackNow("mail_sent", familyId, { t: TEMPLATE_OF[type] }),
    now: () => new Date(),
    log: (line) => console.info(line),
  };
}
