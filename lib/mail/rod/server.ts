import "server-only";
// Р5д (флаг rod_v1): проводка писем о Роде к окружению. Звать внутри runInRegion: Род, книги и язык — в базе региона.
// null — слать нечего и незачем: Рода нет (флаг, ответ юриста, база) или не настроен вход (почты владельцев не расшифровать).
import { authEnv } from "@/lib/auth/config";
import { lifecycleStore } from "@/lib/db/cabinet";
import { MemoryNoticeStore, SqlNoticeStore } from "@/lib/db/rod/notices";
import { MemoryRodStore, rodStore } from "@/lib/db/rod";
import { familyRegion } from "@/lib/db/region-scope";
import { sqlFor } from "@/lib/db/sql";
import { siteUrl } from "@/lib/hosting";
import { rodService } from "@/lib/rod/service";
import { getMailer } from "../index";
import { familyMailLang, withMailLang } from "../lang";
import { unsubToken } from "../lifecycle/unsub";
import { ownerEmail } from "../recipient";
import type { MailLang } from "../v3/content";
import type { RodNoticeDeps } from "./run";

/** Куда ведёт кнопка письма: вход с возвратом на «Ваш Род» (страница Р5в — все свои книги). Адрес меняется только здесь. */
export const rodMailUrl = (origin?: string | null): string => `${(siteUrl() ?? origin ?? "").replace(/\/+$/, "")}/login?next=${encodeURIComponent("/account/rod")}`;

export function rodNoticeDeps(origin?: string | null): RodNoticeDeps | null {
  const rod = rodService();
  const e = authEnv();
  if (!rod || !e.ok) return null;
  const db = sqlFor("rod", familyRegion());
  const memory = db ? null : rodStore();
  const store = db ? new SqlNoticeStore(db) : memory instanceof MemoryRodStore ? new MemoryNoticeStore(memory) : null;
  if (!store) return null;
  const mailer = getMailer();
  const langOf = new Map<string, MailLang | null>();
  const base = (siteUrl() ?? origin ?? "").replace(/\/+$/, "");
  return {
    store,
    expire: () => rod.expire(),
    recipient: async (familyId) => {
      const to = await ownerEmail(familyId);
      if (to) langOf.set(to, await familyMailLang(familyId));
      return to;
    },
    remindersOff: async (accountId) => (await lifecycleStore()?.remindersOff(accountId)) ?? false,
    send: (template, to, params) => withMailLang(langOf.get(to) ?? null, () => mailer.send(template, to, params)),
    url: () => rodMailUrl(origin),
    unsubscribeUrl: (accountId) => `${base}/api/mail/unsubscribe?t=${unsubToken(e.keys.pepper, accountId)}`,
    now: () => new Date(),
    log: (line) => console.info(line),
  };
}
