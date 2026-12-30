"use server";
// Ц5 (docs/v3/CENTERS.md §4.4–§4.5): владелец меняет показ в центре и отвечает на просьбу центра. Право — lib/authz (settings: только
// владелец, без свежего кода — выключить показ надо сразу). Сам центр из формы не берём: его говорит книга.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AuthzError, requireMemberAction } from "@/lib/authz/server";
import { centerOf } from "@/lib/centers/books";
import { centerForMe, centersForMe } from "@/lib/centers/shown";
import { bookRowOf } from "@/lib/centers/row";
import { getFamilyStore } from "@/lib/db/access";
import { requireCenterStore } from "@/lib/db/centers";
import { requireCenterBooksStore } from "@/lib/db/centers/books";
import { apiT } from "@/lib/i18n/api";

const FAMILY = { kind: "family", ref: null } as const; // в журнале центра — просто «семья», без аккаунта и почты
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "");

function back(id: string, kind: "ok" | "err", message: string): never {
  revalidatePath(`/account/books/${id}`);
  redirect(`/account/books/${id}?${new URLSearchParams({ [kind]: message })}#center-show`);
}

async function owner(fd: FormData): Promise<{ id: string; accountId: string }> {
  const id = str(fd, "family");
  if (!(await centersForMe()) || !/^[0-9a-f-]{36}$/i.test(id)) redirect("/account");
  try {
    const a = await requireMemberAction(id, "settings");
    const view = await getFamilyStore().getFamilyById(id);
    const ref = view && centerOf(view.family, await bookRowOf(id));
    if (ref && !(await centerForMe(ref.orgId))) redirect("/account"); // Ф3 (§20): этот центр человеку не показан
    if (a.kind === "member") return { id, accountId: a.accountId };
  } catch (e) {
    if (!(e instanceof AuthzError)) throw e;
    if (e.verdict === "no_actor") redirect(`/login?next=${encodeURIComponent(`/account/books/${id}`)}`);
    back(id, "err", e.message);
  }
  redirect("/account");
}

const failed = (what: string) => (e: unknown) => {
  console.error(`[centers] ${what}:`, e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  return null;
};

export async function setCenterShowAction(fd: FormData): Promise<void> {
  const t = await apiT();
  const { id } = await owner(fd);
  const what = str(fd, "what");
  const on = str(fd, "on") === "yes";
  if (what !== "staff" && what !== "screen") back(id, "err", t("cb.family.err"));
  const save = async () => {
    const view = await getFamilyStore().getFamilyById(id);
    const ref = view && centerOf(view.family, await bookRowOf(id));
    if (!ref) return null;
    return requireCenterStore().setShow(ref.orgId, id, { staff: what === "staff" ? on : null, screen: what === "screen" ? on : null, by: "owner", actor: FAMILY });
  };
  const done = await save().catch(failed("show"));
  back(id, done ? "ok" : "err", t(done ? (on ? "cb.family.ok.on" : "cb.family.ok.off") : "cb.family.err"));
}

export async function answerAccessAction(fd: FormData): Promise<void> {
  const t = await apiT();
  const { id, accountId } = await owner(fd);
  const yes = str(fd, "yes") === "yes";
  const done = await requireCenterBooksStore()
    .answer(id, str(fd, "request"), { yes, by: "owner", accountId, actor: FAMILY })
    .catch(failed("access answer"));
  if (done === null) back(id, "err", t("cb.family.err"));
  back(id, done ? "ok" : "err", t(done ? (yes ? "cb.family.ask.ok.yes" : "cb.family.ask.ok.no") : "cb.family.ask.gone"));
}
