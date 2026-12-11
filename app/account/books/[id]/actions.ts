"use server";
// S2d (флаг accounts_v1): действия кабинета книги. Права — lib/authz (requireMemberAction): удаление — только владелец со
// свежим кодом (≤ 10 мин, иначе «подтвердите кодом»); отмена удаления и заявка на возврат — владелец. Т9 (решение Данила
// 11.12): экспорт, новая ссылка и приглашения — владелец и соавтор (со свежим кодом), без оплаты и удаления у соавтора.
// Ответ — возврат на страницу книги с ?ok= / ?err= (тексты на «вы», без данных семьи).
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { currentAccount, devCodeAllowed } from "@/lib/auth/server";
import { requireMemberAction, AuthzError } from "@/lib/authz/server";
import { REFUND_REQUEST_REASONS, type RefundRequestReason } from "@/lib/db/cabinet/sql";
import type { FamilyAction } from "@/lib/authz";
import { cabinetDeps, cabinetOn, queueExport } from "@/lib/jobs/cabinet/server";
import { CabinetError, cancelDeletion, markExportRequested, REFUND_REQUEST_NEED, reissueOwnerLink, requestRefund, scheduleDeletion, type Actor } from "@/lib/jobs/cabinet/service";
import { reissueFamilyLink, revokeMemberLinks } from "@/lib/db/access";
import type { InviteState } from "./_ui/InviteForm";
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

// ── Т9 (#1080): соавторы ──

const INVITE_ERR: Record<string, string> = {
  bad_role: "Выберите, кем пригласить: соавтором или читателем.",
  invalid_email: "Проверьте почту — похоже, в адресе опечатка.",
  self: "Это ваша почта — вы уже в книге.",
  member: "Этот человек уже участник книги.",
  too_many: "Слишком много приглашений ждут ответа. Отмените ненужные и попробуйте снова.",
};

/**
 * Пригласить соавтора или читателя (Т10, #1099): manage_members со свежим кодом; письмо — код и адрес входа, без ссылки с токеном
 * семьи. Читатель видит и слушает книгу — без записи и правок. Приглашение попадает в журнал доступа.
 */
export async function inviteAction(_prev: InviteState, fd: FormData): Promise<InviteState> {
  const { id } = await gate(fd, "manage_members", "members");
  const me = await currentAccount();
  if (!me) redirect(`/login?next=${encodeURIComponent(`/account/books/${id}`)}`);
  try {
    const role = fd.get("role") === "viewer" ? "viewer" : fd.get("role") === "editor" || fd.get("role") === null ? "editor" : null;
    if (!role) return { ok: false, message: INVITE_ERR.bad_role! };
    const r = await me.service.invite({ session: me, familyId: id, email: String(fd.get("email") ?? ""), url: `${await origin()}/account/invite`, role });
    if (!r.ok) {
      if (r.error === "rate_limited") return { ok: false, message: `На эту почту уже отправляли письма недавно. Попробуйте через ${Math.ceil(r.retryAfterSec / 60)} мин.` };
      if (r.error === "mail_failed") return { ok: false, message: "Письмо не ушло. Проверьте адрес или попробуйте позже." };
      return { ok: false, message: INVITE_ERR[r.error] ?? "Не получилось. Попробуйте ещё раз." };
    }
    revalidatePath(`/account/books/${id}`);
    return {
      ok: true,
      message: `Приглашение отправлено на ${r.masked}. Код в письме действует 7 дней: ${role === "viewer" ? "читатель" : "соавтор"} войдёт по своей почте и введёт его — книга появится у него в «Мои книги».`,
      ...(r.shown && devCodeAllowed() ? { shown: r.shown } : {}),
    };
  } catch (e) {
    console.error("[cabinet] приглашение:", e instanceof Error ? e.message.slice(0, 160) : "ошибка");
    return { ok: false, message: "Что-то пошло не так. Попробуйте ещё раз через минуту." };
  }
}

/** Отменить приглашение, на которое ещё не ответили. */
export async function revokeInviteAction(fd: FormData) {
  const { id } = await gate(fd, "manage_members", "members");
  const invite = String(fd.get("invite") ?? "");
  const me = await currentAccount();
  if (!me || !isId(invite)) back(id, "err", "Приглашение не найдено.", "members");
  const done = await me.service.revokeInvite(id, invite, me.accountId).catch(() => false);
  back(id, done ? "ok" : "err", done ? "Приглашение отменено: код из письма больше не подойдёт." : "Приглашение уже не действует.", "members");
}

/**
 * Снять доступ (Т10, решение Данила 11.12): соавтора и читателя снимает только владелец, владельца снять нельзя. Участник может
 * выйти сам — тогда назад в «Мои книги». Членство удалено, его личные ссылки на книгу отозваны («ссылка устарела»), в журнал
 * доступа — «снял доступ» / «вышел из книги».
 */
export async function removeMemberAction(fd: FormData) {
  const who = String(fd.get("member") ?? "");
  const me = await currentAccount();
  // выйти из книги может любой её участник (читателю хватает read); снять другого — manage_members со свежим кодом, а решает владелец
  const { id, actor } = await gate(fd, me && who === me.accountId ? "read" : "manage_members", "members");
  if (!me || !isId(who)) back(id, "err", "Участник не найден.", "members");
  const removed = await me.service.removeMember(id, who, me.accountId).catch(() => "not_found" as const);
  if (removed === "owner_only") back(id, "err", "Снять доступ может только владелец книги. Выйти из книги вы можете сами.", "members");
  if (removed !== "ok") back(id, "err", "Этого участника убрать нельзя: владельца книги можно только сменить через поддержку.", "members");
  await revokeMemberLinks(id, who).catch((e: unknown) => console.error("[cabinet] личные ссылки:", e instanceof Error ? e.message.slice(0, 160) : "ошибка"));
  if (who === actor.id) redirect("/account");
  back(id, "ok", "Доступ снят: книга пропала из его кабинета, а его ссылка больше не открывает книгу.", "members");
}

/**
 * А5-2 (#1112, флаг accounts_v1): сменить роль участника — соавтор ↔ читатель — без снятия доступа и нового приглашения.
 * Только владелец со свежим кодом (manage_members; решает владелец и в сервисе). Личная ссылка участника и его вход остаются —
 * роль читается из членства при каждом заходе, поэтому новая роль действует сразу. В журнале доступа — «сменил роль».
 */
export async function setMemberRoleAction(fd: FormData) {
  const who = String(fd.get("member") ?? "");
  const { id } = await gate(fd, "manage_members", "members");
  const me = await currentAccount();
  if (!me || !isId(who)) back(id, "err", "Участник не найден.", "members");
  const done = await me.service.setMemberRole(id, who, String(fd.get("role") ?? ""), me.accountId).catch(() => "not_found" as const);
  if (done === "owner_only") back(id, "err", "Менять роль может только владелец книги.", "members");
  if (done === "bad_role") back(id, "err", "Выберите роль: соавтор или читатель.", "members");
  if (done === "same") back(id, "ok", "У участника уже такая роль.", "members");
  if (done !== "ok") back(id, "err", "Роль этого участника изменить нельзя: владельца книги можно только сменить через поддержку.", "members");
  revalidatePath(`/account/books/${id}`);
  back(id, "ok", String(fd.get("role")) === "viewer" ? "Теперь участник — читатель: книгу видит и слушает, записывать и править не может." : "Теперь участник — соавтор: записывает, правит и приглашает.", "members");
}
