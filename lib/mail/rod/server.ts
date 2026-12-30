import "server-only";
// Р5д (флаг rod_v1): проводка писем о Роде к окружению. Звать внутри runInRegion: Род, книги и язык — в базе региона.
// null — слать нечего и незачем: Рода нет (флаг, база) или не настроен вход (почты владельцев не расшифровать).
import { authEnv } from "@/lib/auth/config";
import { authService } from "@/lib/auth/server";
import { lifecycleStore } from "@/lib/db/cabinet";
import { MemoryNoticeStore, SqlNoticeStore } from "@/lib/db/rod/notices";
import { MemoryRodStore, rodStore } from "@/lib/db/rod";
import { familyRegion } from "@/lib/db/region-scope";
import { sqlFor } from "@/lib/db/sql";
import { siteUrl } from "@/lib/hosting";
import { rodPerk } from "@/lib/payments/rod/server";
import { personRequests, requestStore } from "@/lib/rod/requests";
import { rodService } from "@/lib/rod/service";
import { rodOpenNow } from "@/lib/rod/shown";
import { getMailer } from "../index";
import { familyMailLang, withMailLang } from "../lang";
import { unsubToken } from "../lifecycle/unsub";
import { ownerEmail } from "../recipient";
import type { MailLang } from "../v3/content";
import type { PersonRequestMailDeps } from "./requests";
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
    open: rodOpenNow,
    recipient: async (familyId) => {
      const open = await rodOpenNow();
      const auth = authService();
      if (!open.all && !(auth.ok && open.to(await auth.service.bookOwner(familyId)))) return null; // Ф3: и новости, и просьбы «уберите меня»
      const to = await ownerEmail(familyId);
      if (to) langOf.set(to, await familyMailLang(familyId));
      return to;
    },
    remindersOff: async (accountId) => (await lifecycleStore()?.remindersOff(accountId)) ?? false,
    send: (template, to, params) => withMailLang(langOf.get(to) ?? null, () => mailer.send(template, to, params)),
    perk: rodPerk,
    url: () => rodMailUrl(origin),
    unsubscribeUrl: (accountId) => `${base}/api/mail/unsubscribe?t=${unsubToken(e.keys.pepper, accountId)}`,
    now: () => new Date(),
    log: (line) => console.info(line),
  };
}

/** Р5е: письма о просьбах «уберите меня» — той же почтой и с тем же адресом, что письма о Роде. */
export function personRequestDeps(d: RodNoticeDeps): PersonRequestMailDeps | null {
  const service = personRequests();
  const store = requestStore();
  return service && store ? { store, service, recipient: d.recipient, send: d.send, url: d.url, now: d.now, log: d.log } : null;
}
