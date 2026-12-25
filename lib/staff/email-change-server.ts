import "server-only";
// Ф9 (#2042, флаг support_email_change): смена недоступной почты на настоящих зависимостях. Правила — email-change.ts, запись —
// lib/db/staff/email-change.ts. Нет базы, ключей входа или хранилища сотрудников — null: «не настроено», а не обход.
import { randomUUID } from "node:crypto";
import { authEnv } from "@/lib/auth/config";
import { accountsOn, requestOrigin } from "@/lib/auth/server";
import { emailChangeStore, staffStore } from "@/lib/db/staff";
import { flag } from "@/lib/flags";
import { appEnv, siteUrl } from "@/lib/hosting";
import { getMailer } from "@/lib/mail";
import { familyMailLang, withMailLang } from "@/lib/mail/lang";
import { createEmailChange, type EmailChange } from "./email-change";
import { staffOn } from "./server";

/** Включена ли смена почты через поддержку: свой флаг, вход по почте и вход сотрудников. */
export function supportEmailOn(): boolean {
  return flag("support_email_change") && accountsOn() && staffOn();
}

/**
 * Адрес сайта для ссылок в письмах — только из настроек (siteUrl): заголовку Host в проде не верим, иначе ссылку с секретом
 * можно увести на чужой домен. Вне Production (npm run dev, e2e) адрес не задан — берём из запроса.
 */
function originFor(h: Pick<Headers, "get"> | null): string | null {
  return siteUrl() ?? (h && appEnv() !== "production" ? requestOrigin(h) : null);
}

export function emailChange(h: Pick<Headers, "get"> | null = null): EmailChange | null {
  const store = emailChangeStore();
  const staff = staffStore();
  const env = authEnv();
  if (!store || !staff || !env.ok) return null;
  const mailer = getMailer();
  return createEmailChange({
    store,
    staffById: (id) => staff.staffById(id),
    mailer,
    keys: env.keys,
    origin: originFor(h),
    newId: randomUUID,
    // язык письма — язык книги человека, а не экрана сотрудника
    send: async (accountId, template, to, params) => {
      const family = await store.familyOf(accountId).catch(() => null);
      return withMailLang(family ? await familyMailLang(family) : null, () => mailer.send(template, to, params));
    },
  });
}
