"use server";
// Р5в (флаг rod_v1, docs/v3/ROD.md §4, §6, §8): ответы владельца — ссылка, отзыв, «Да, это наши» / «Не знаю этих людей», повторное
// «Понимаю». Права — lib/authz (владелец; ссылка и подтверждение — со свежим кодом), ещё раз — lib/rod/service.ts. Токена ссылки в
// адресах кабинета и в логах нет.
import { redirect } from "next/navigation";
import { currentAccount } from "@/lib/auth/server";
import type { FamilyAction } from "@/lib/authz";
import { AuthzError, requireMemberAction } from "@/lib/authz/server";
import type { RodActor, RodService } from "@/lib/rod/service";
import { isPersonId } from "@/lib/tree/family-layer";
import { enterFamilyRegion } from "@/lib/voices/server";
import { ROD_OWNER } from "@/lib/account/rod-books";
import { refused, ROD_FRESH, rodScreens, said, type Notice } from "./_lib/server";

const PAGE = "/account/rod";
const id = (fd: FormData, k: string) => {
  const v = String(fd.get(k) ?? "").toLowerCase();
  return isPersonId(v) ? v : null;
};
const back = (r: Notice, page = PAGE): never => redirect(`${page}${page.includes("?") ? "&" : "?"}r=${r}`);

/** Кто и можно ли: владелец книги из формы. Нужен новый код — на ту же страницу с его формой. */
async function gate(fd: FormData, action: FamilyAction, page = PAGE): Promise<{ s: RodService; by: RodActor }> {
  const s = rodScreens();
  const familyId = id(fd, "family");
  if (!s || !familyId) redirect("/account");
  await enterFamilyRegion(familyId);
  try {
    const a = await requireMemberAction(familyId, action);
    if (a.kind === "member") return { s, by: { accountId: a.accountId, familyId } };
  } catch (e) {
    if (!(e instanceof AuthzError)) {
      console.warn(`[rod] право не проверено: ${said(e)}`); // i18n-ok
      back("fail", page);
    } else if (e.verdict === "no_actor" && !(await currentAccount())) redirect(`/login?next=${encodeURIComponent(page)}`);
    else if (e.verdict === "need_reauth") redirect(`${page}${page.includes("?") ? "&" : "?"}reauth=1#reauth`);
  }
  return back("owner", PAGE);
}

/** Шаг 2 → 3: «Получить ссылку». */
export async function createInviteAction(fd: FormData) {
  const [family, person] = [id(fd, "family"), id(fd, "person")];
  const step1 = `${PAGE}/invite?book=${family}`;
  const step2 = `${step1}&person=${person}&step=2`;
  const { s, by } = await gate(fd, ROD_FRESH, person ? step2 : step1);
  if (!person) return back("person", step1);
  if (fd.get("ok") !== "1") return back("ok", step2);
  let made = "";
  let r: Notice | null = null;
  try {
    await s.acceptWarning(by);
    made = (await s.invite(by, { anchor: person })).id;
  } catch (e) {
    r = refused(e, "ссылка не создана"); // i18n-ok
  }
  if (r) back(r, r === "person" ? step1 : step2);
  redirect(`${step1}&made=${made}`);
}

/** Одно нажатие владельца, ответ — на «Ваш Род». */
async function press(fd: FormData, action: FamilyAction, done: Notice, act: (s: RodService, by: RodActor) => Promise<void>) {
  const { s, by } = await gate(fd, action);
  const r = await act(s, by).then(
    () => done,
    (e: unknown) => refused(e, `не вышло «${done}»`), // i18n-ok
  );
  back(r);
}

export async function revokeInviteAction(fd: FormData) {
  await press(fd, ROD_OWNER, "revoked", (s, by) => s.revokeInvite(by, id(fd, "invite") ?? ""));
}

/** «Да, это наши». Текст предупреждения сменился после приглашения — «Понимаю» пришло вместе с ответом. */
export async function confirmAction(fd: FormData) {
  await press(fd, ROD_FRESH, "confirmed", async (s, by) => {
    if (fd.get("ok") === "1") await s.acceptWarning(by);
    await s.confirm(by, id(fd, "guest") ?? "");
  });
}

/** «Не знаю этих людей» */
export async function declineAction(fd: FormData) {
  await press(fd, ROD_OWNER, "declined", (s, by) => s.decline(by, id(fd, "guest") ?? ""));
}

/** Запрос ждёт, а текст предупреждения сменился: принять новый. */
export async function acceptWarningAction(fd: FormData) {
  if (fd.get("ok") !== "1") return back("ok");
  await press(fd, ROD_OWNER, "accepted", (s, by) => s.acceptWarning(by));
}
