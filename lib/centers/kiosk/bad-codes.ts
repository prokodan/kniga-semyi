import "server-only";
// #1840 (угроза У5 в docs/v3/CENTERS.md): коды волонтёра подбирают — руководители центра узнают письмом. Каждая пауза планшета — это
// CENTER.badCodes ошибок подряд; письмо одно в день: на той паузе, с которой ошибок стало больше CENTER.badCodesMail. Имён и кодов в нём нет.
import { requireTabletStore } from "@/lib/db/centers/kiosk";
import { centerMailUrl } from "@/lib/mail/centers/send";
import type { OrgRow } from "@/lib/types";
import { mailManagers, type Mail } from "../mail-account";
import { CENTER } from "../settings";
import { dayStart } from "./day";

/** На этой паузе за день пора писать: порог только что пройден. */
export const crossed = (pauses: number): boolean => pauses * CENTER.badCodes > CENTER.badCodesMail && (pauses - 1) * CENTER.badCodes <= CENTER.badCodesMail;

/** Сколько писем ушло. Сбой экран кода не ломает: пауза уже действует. */
export async function warnBadCodes(org: Pick<OrgRow, "id" | "name" | "tz" | "contact_enc">, now: Date, origin: string, mail?: Mail): Promise<number> {
  try {
    const pauses = await requireTabletStore().pausesSince(org.id, dayStart(now, org.tz));
    if (!crossed(pauses)) return 0;
    return await mailManagers(org, { kind: "bad_codes", center: org.name, url: centerMailUrl("/center/tablets", origin), vars: { n: String(pauses * CENTER.badCodes) } }, mail);
  } catch (e) {
    console.error("[centers] письмо о неверных кодах:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return 0;
  }
}
