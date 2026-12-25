import "server-only";
// Ц5 (docs/v3/CENTERS.md §4.5): «Попросить доступ». Просьбу пишет хранилище (раз в 30 дней — условие в самом обновлении), здесь — письмо
// владельцу. Письмо ничего не меняет и доступа не даёт: ссылка ведёт в кабинет книги, где отвечают кнопкой. Письмо не ушло — просьба
// всё равно лежит в кабинете семьи.
import type { CenterActor } from "@/lib/db/centers";
import { requireCenterBooksStore, type AskResult, type Wants } from "@/lib/db/centers/books";
import { sendCenterMail } from "@/lib/mail/centers/send";
import { familyMailLang } from "@/lib/mail/lang";
import { cabinetLoginUrl, ownerEmail } from "@/lib/mail/recipient";
import { centerMayMailOwner } from "./shown";

export type AskOutcome = (Extract<AskResult, { r: "ok" }> & { mailed: boolean }) | Extract<AskResult, { r: "wait" }>;

export async function askAccess(i: {
  orgId: string;
  center: string;
  familyId: string;
  wants: Wants;
  by: string | null;
  actor: CenterActor;
  origin: string;
}): Promise<AskOutcome | null> {
  const asked = await requireCenterBooksStore().ask(i.orgId, i.familyId, i.wants, i.by, i.actor);
  if (!asked || asked.r === "wait") return asked;
  return { ...asked, mailed: await mailRequest(i) };
}

async function mailRequest(i: { orgId: string; center: string; familyId: string; wants: Wants; origin: string }): Promise<boolean> {
  try {
    if (!(await centerMayMailOwner(i.orgId, i.familyId))) return false; // Ф3 (§20): владельцу центры ещё не открыты
    const to = await ownerEmail(i.familyId);
    if (!to) return false; // старая книга без аккаунта: вопрос увидит тот, кто откроет её по ссылке семьи
    const kind = i.wants.staff && i.wants.screen ? "access_both" : i.wants.staff ? "access_staff" : "access_screen";
    await sendCenterMail(to, { kind, center: i.center, url: `${cabinetLoginUrl(i.familyId, i.origin)}` }, await familyMailLang(i.familyId));
    return true;
  } catch (e) {
    console.error("[centers] письмо о доступе:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return false;
  }
}
