"use server";
// S2d (флаг accounts_v1): действия кабинета книги. Права — lib/authz (requireMemberAction): экспорт и удаление — только
// владелец со свежим кодом (≤ 10 мин, иначе «подтвердите кодом»); отмена удаления и заявка на возврат — владелец.
// Ответ — возврат на страницу книги с ?ok= / ?err= (тексты на «вы», без данных семьи).
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireMemberAction, AuthzError } from "@/lib/authz/server";
import { REFUND_REQUEST_REASONS, type RefundRequestReason } from "@/lib/db/cabinet/sql";
import type { FamilyAction } from "@/lib/authz";
import { cabinetDeps, cabinetOn, queueExport } from "@/lib/jobs/cabinet/server";
import { CabinetError, cancelDeletion, markExportRequested, REFUND_REQUEST_NEED, reissueOwnerLink, requestRefund, scheduleDeletion, type Actor } from "@/lib/jobs/cabinet/service";
import { reissueFamilyLink } from "@/lib/db/access";
import type { OwnerLinkState } from "./_ui/OwnerLinkForm";

const isId = (s: string) => /^[0-9a-f-]{36}$/i.test(s);

function back(id: string, kind: "ok" | "err" | "reauth", message: string, anchor?: string): never {
  const q = new URLSearchParams({ [kind]: message });
  redirect(`/account/books/${id}?${q.toString()}${anchor ? `#${anchor}` : ""}`);
}

async function origin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = (h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https")).split(",")[0]!.trim();
  return `${proto}://${host}`;
}

/** Кто и можно ли: владелец-участник; опасное — со свежим кодом. Отказ — назад с понятным текстом. */
async function gate(fd: FormData, action: FamilyAction, anchor: string): Promise<{ id: string; actor: Actor }> {
  const id = String(fd.get("family") ?? "");
  if (!cabinetOn() || !isId(id)) redirect("/account");
  try {
    const a = await requireMemberAction(id, action);
    if (a.kind !== "member") back(id, "err", "Это может сделать только владелец книги.", anchor);
    return { id, actor: { kind: "family", id: a.accountId } };
  } catch (e) {
    if (e instanceof AuthzError) {
      if (e.verdict === "no_actor") redirect(`/login?next=${encodeURIComponent(`/account/books/${id}`)}`);
      if (e.verdict === "need_reauth") back(id, "reauth", "Подтвердите, что это вы: пришлём код на почту — и повторите действие.", anchor);
      back(id, "err", e.message, anchor);
    }
    throw e;
  }
}

function deps() {
  const d = cabinetDeps();
  if (!d) throw new CabinetError("not_found", "Кабинет книги пока не работает. Попробуйте позже.");
  return d;
}

function fail(id: string, e: unknown, anchor: string): never {
  if (e instanceof CabinetError) back(id, "err", e.message, anchor);
  console.error("[cabinet]", e instanceof Error ? e.message.slice(0, 160) : "ошибка");
  back(id, "err", "Что-то пошло не так. Попробуйте ещё раз через минуту.", anchor);
}

export async function requestRefundAction(fd: FormData) {
  // S3d (#1016 п. 1): владелец без свежего кода — решение Данила (REFUND_REQUEST_NEED)
  const { id, actor } = await gate(fd, REFUND_REQUEST_NEED, "pay");
  const orderId = String(fd.get("order") ?? "");
  const reason = String(fd.get("reason") ?? "");
  if (!isId(orderId)) back(id, "err", "Заказ не найден.", "pay");
  if (!(REFUND_REQUEST_REASONS as readonly string[]).includes(reason)) back(id, "err", "Выберите, почему хотите вернуть деньги.", "pay");
  let number: number;
  try {
    ({ number } = await requestRefund(deps(), { familyId: id, orderId, reason: reason as RefundRequestReason, actor }));
  } catch (e) {
    fail(id, e, "pay");
  }
  back(id, "ok", `Заявка на возврат по заказу № ${number} отправлена. Мы ответим на почту в течение двух рабочих дней.`, "pay");
}

export async function requestExportAction(fd: FormData) {
  const { id, actor } = await gate(fd, "export", "export");
  try {
    const d = deps();
    await markExportRequested(d, { familyId: id, actor });
    await queueExport(id, await origin());
  } catch (e) {
    fail(id, e, "export");
  }
  back(id, "ok", "Собираем архив. Это займёт несколько минут — пришлём письмо, когда он будет готов.", "export");
}

export async function scheduleDeletionAction(fd: FormData) {
  if (fd.get("confirm") !== "yes") {
    const id = String(fd.get("family") ?? "");
    if (!isId(id)) redirect("/account");
    back(id, "err", "Отметьте, что понимаете: книгу нельзя будет восстановить.", "delete");
  }
  const { id, actor } = await gate(fd, "delete", "delete");
  let deleteOn: Date;
  try {
    const d = cabinetDeps(await origin());
    if (!d) throw new CabinetError("not_found", "Кабинет книги пока не работает. Попробуйте позже.");
    ({ deleteOn } = await scheduleDeletion(d, { familyId: id, actor }));
  } catch (e) {
    fail(id, e, "delete");
  }
  back(id, "ok", `Удаление запланировано на ${deleteOn.toISOString().slice(0, 10)}. До этого дня его можно отменить здесь же.`, "delete");
}

export async function cancelDeletionAction(fd: FormData) {
  // отмена — не опасное действие: владельцу код ещё раз не нужен
  const { id, actor } = await gate(fd, "settings", "delete");
  try {
    await cancelDeletion(deps(), { familyId: id, actor });
  } catch (e) {
    fail(id, e, "delete");
  }
  back(id, "ok", "Удаление отменено. Книга снова открывается по ссылке.", "delete");
}

/**
 * Т7а (#1037): владелец выпускает новую ссылку семьи — manage_links со свежим кодом (нет кода — экран «подтвердите кодом»).
 * Журнал доступа → перевыпуск (все старые ссылки и QR с ними отозваны) → письмо владельцу без ссылки. Новая ссылка — в ответе
 * этого вызова (в URL, журнал и письмо она не попадает); позже — «Мои книги» → «Открыть книгу».
 */
export async function reissueOwnerLinkAction(_prev: OwnerLinkState, fd: FormData): Promise<OwnerLinkState> {
  const { id, actor } = await gate(fd, "manage_links", "link");
  if (fd.get("confirm") !== "yes") return { ok: false, message: "Отметьте, что понимаете: прежняя ссылка перестанет открывать книгу." };
  try {
    const o = await origin();
    const d = cabinetDeps(o);
    if (!d) throw new CabinetError("not_found", "Кабинет книги пока не работает. Попробуйте позже.");
    const { token } = await reissueOwnerLink(d, { familyId: id, actor, reissue: reissueFamilyLink });
    return { ok: true, message: "Готово: прежняя ссылка больше не открывает книгу.", link: `${o}/f/${token}` };
  } catch (e) {
    if (e instanceof CabinetError) return { ok: false, message: e.message };
    console.error("[cabinet] новая ссылка:", e instanceof Error ? e.message.slice(0, 160) : "ошибка");
    return { ok: false, message: "Что-то пошло не так. Попробуйте ещё раз через минуту." };
  }
}
