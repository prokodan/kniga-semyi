import "server-only";
// Ц7 (docs/v3/CENTERS.md §8.2–§8.3): письма о деньгах центра — его руководителям. Адрес живёт только внутри mailAccount.
// Письмо не ушло — действие всё равно сделано: то же самое видно в кабинете.
import { requireDeskStore } from "@/lib/db/centers/desk";
import type { MONEY } from "@/lib/mail/centers/money";
import { centerMailUrl, type sendCenterMail } from "@/lib/mail/centers/send";
import type { OrgRow } from "@/lib/types";
import { mailAccount, openContact } from "./apply";

/** Скольким руководителям письмо ушло. */
export async function mailManagers(
  org: Pick<OrgRow, "id" | "name" | "contact_enc">,
  kind: keyof typeof MONEY,
  path: string,
  vars: Readonly<Record<string, string>>,
  d: { origin?: string; mail?: typeof sendCenterMail } = {},
): Promise<number> {
  try {
    const lang = openContact(org)?.lang ?? "ru";
    const managers = (await requireDeskStore().members(org.id)).filter((m) => m.role === "manager" && !m.removed_at);
    const url = centerMailUrl(path, d.origin ?? "");
    const sent = await Promise.all(managers.map((m) => mailAccount(org.id, m.account_id, { kind, center: org.name, url, vars }, lang, d.mail)));
    return sent.filter(Boolean).length;
  } catch (e) {
    console.error(`[centers] письма ${kind}:`, e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return 0;
  }
}
