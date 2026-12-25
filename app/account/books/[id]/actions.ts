"use server";
// S2d (флаг accounts_v1): действия кабинета книги. Права — lib/authz (requireMemberAction): удаление — только владелец со
// свежим кодом (≤ 10 мин, иначе «подтвердите кодом»); отмена удаления и заявка на возврат — владелец. Т9 (решение Данила
// 11.12): экспорт, новая ссылка и приглашения — владелец и соавтор (со свежим кодом), без оплаты и удаления у соавтора.
// Ответ — возврат на страницу книги с ?ok= / ?err= (тексты на «вы», без данных семьи).
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { currentAccount, devCodeAllowed } from "@/lib/auth/server";
import { apiT } from "@/lib/i18n/api";
import type { T } from "@/lib/i18n/translate";
import { requireMemberAction, AuthzError } from "@/lib/authz/server";
import { REFUND_REQUEST_REASONS, type RefundRequestReason } from "@/lib/db/cabinet/sql";
import type { FamilyAction } from "@/lib/authz";
import { cabinetDeps, cabinetOn, queueExport } from "@/lib/jobs/cabinet/server";
import { CabinetError, cancelDeletion, markExportRequested, REFUND_REQUEST_NEED, reissueOwnerLink, requestRefund, scheduleDeletion, type Actor } from "@/lib/jobs/cabinet/service";
import { reissueFamilyLink, revokeMemberLinks } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import { setNarratorTree } from "@/lib/tree/family-layer";
import { DELIVERY_FIELDS, checkDelivery } from "@/lib/payments/delivery";
import { deliveryEditable, isPrintOrder, saveDelivery } from "@/lib/payments/delivery-server";
import { paymentsV2, serverPayments } from "@/lib/payments/server";
import { isPaidStatus } from "@/lib/payments/store";
import type { InviteState } from "./_ui/InviteForm";
import type { OwnerLinkState } from "./_ui/OwnerLinkForm";
import type { TransferState } from "./_ui/TransferForm";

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
async function gate(t: T, fd: FormData, action: FamilyAction, anchor: string): Promise<{ id: string; actor: Actor }> {
  const id = String(fd.get("family") ?? "");
  if (!cabinetOn() || !isId(id)) redirect("/account");
  try {
    const a = await requireMemberAction(id, action);
    if (a.kind !== "member") back(id, "err", t("acc.act.ownerOnly"), anchor);
    return { id, actor: { kind: "family", id: a.accountId } };
  } catch (e) {
    if (e instanceof AuthzError) {
      if (e.verdict === "no_actor") redirect(`/login?next=${encodeURIComponent(`/account/books/${id}`)}`);
      if (e.verdict === "need_reauth") back(id, "reauth", t("acc.act.reauth"), anchor);
      back(id, "err", e.message, anchor);
    }
    throw e;
  }
}

function deps(t: T) {
  const d = cabinetDeps();
  if (!d) throw new CabinetError("not_found", t("acc.err.cabinetDown"));
  return d;
}

function fail(t: T, id: string, e: unknown, anchor: string): never {
  if (e instanceof CabinetError) back(id, "err", e.message, anchor);
  console.error("[cabinet]", e instanceof Error ? e.message.slice(0, 160) : "ошибка");
  back(id, "err", t("acc.err.generic"), anchor);
}

export async function requestRefundAction(fd: FormData) {
  const t = await apiT();
  // S3d (#1016 п. 1): владелец без свежего кода — решение Данила (REFUND_REQUEST_NEED)
  const { id, actor } = await gate(t, fd, REFUND_REQUEST_NEED, "pay");
  const orderId = String(fd.get("order") ?? "");
  const reason = String(fd.get("reason") ?? "");
  if (!isId(orderId)) back(id, "err", t("acc.act.orderNotFound"), "pay");
  if (!(REFUND_REQUEST_REASONS as readonly string[]).includes(reason)) back(id, "err", t("acc.act.refundReason"), "pay");
  let number: number;
  try {
    ({ number } = await requestRefund(deps(t), { familyId: id, orderId, reason: reason as RefundRequestReason, actor }));
  } catch (e) {
    fail(t, id, e, "pay");
  }
  back(id, "ok", t("acc.act.refundSent", { n: number }), "pay");
}

/** 2А (#1910): кому и куда отправить печатную книгу — книги, оплаченные до того, как адрес стали спрашивать, и замена адреса. */
export async function saveDeliveryAction(fd: FormData) {
  const t = await apiT();
  const { id } = await gate(t, fd, REFUND_REQUEST_NEED, "pay");
  const orderId = String(fd.get("order") ?? "");
  const order = paymentsV2() && isId(orderId) ? await serverPayments().getStatus(orderId) : null;
  if (!order || order.family_id !== id || !isPaidStatus(order.status) || !isPrintOrder(order)) back(id, "err", t("acc.act.orderNotFound"), "pay");
  if (!(await deliveryEditable(order))) back(id, "err", t("acc.delivery.closed"), "pay");
  const { value, bad } = checkDelivery(Object.fromEntries(DELIVERY_FIELDS.map((f) => [f, fd.get(f)])));
  if (bad.length) back(id, "err", t(`pay.delivery.bad.${bad[0]!}`), "pay");
  if (!(await saveDelivery(order, value).catch(() => false))) back(id, "err", t("acc.err.generic"), "pay");
  back(id, "ok", t("acc.delivery.saved"), "pay");
}

export async function requestExportAction(fd: FormData) {
  const t = await apiT();
  const { id, actor } = await gate(t, fd, "export", "export");
  try {
    const d = deps(t);
    await markExportRequested(d, { familyId: id, actor });
    await queueExport(id, await origin());
  } catch (e) {
    fail(t, id, e, "export");
  }
  back(id, "ok", t("acc.act.exportStarted"), "export");
}

export async function scheduleDeletionAction(fd: FormData) {
  const t = await apiT();
  if (fd.get("confirm") !== "yes") {
    const id = String(fd.get("family") ?? "");
    if (!isId(id)) redirect("/account");
    back(id, "err", t("acc.act.deleteConfirm"), "delete");
  }
  const { id, actor } = await gate(t, fd, "delete", "delete");
  let deleteOn: Date;
  try {
    const d = cabinetDeps(await origin());
    if (!d) throw new CabinetError("not_found", t("acc.err.cabinetDown"));
    ({ deleteOn } = await scheduleDeletion(d, { familyId: id, actor }));
  } catch (e) {
    fail(t, id, e, "delete");
  }
  back(id, "ok", t("acc.act.deleteScheduled", { date: deleteOn.toISOString().slice(0, 10) }), "delete");
}

export async function cancelDeletionAction(fd: FormData) {
  const t = await apiT();
  // отмена — не опасное действие: владельцу код ещё раз не нужен
  const { id, actor } = await gate(t, fd, "settings", "delete");
  try {
    await cancelDeletion(deps(t), { familyId: id, actor });
  } catch (e) {
    fail(t, id, e, "delete");
  }
  back(id, "ok", t("acc.act.deleteCanceled"), "delete");
}

/**
 * Т7а (#1037): владелец выпускает новую ссылку семьи — manage_links со свежим кодом (нет кода — экран «подтвердите кодом»).
 * Журнал доступа → перевыпуск (все старые ссылки и QR с ними отозваны) → письмо владельцу без ссылки. Новая ссылка — в ответе
 * этого вызова (в URL, журнал и письмо она не попадает); позже — «Мои книги» → «Открыть книгу».
 */
export async function reissueOwnerLinkAction(_prev: OwnerLinkState, fd: FormData): Promise<OwnerLinkState> {
  const t = await apiT();
  const { id, actor } = await gate(t, fd, "manage_links", "link");
  if (fd.get("confirm") !== "yes") return { ok: false, message: t("acc.act.linkConfirm") };
  try {
    const o = await origin();
    const d = cabinetDeps(o);
    if (!d) throw new CabinetError("not_found", t("acc.err.cabinetDown"));
    const { token } = await reissueOwnerLink(d, { familyId: id, actor, reissue: reissueFamilyLink });
    return { ok: true, message: t("acc.act.linkDone"), link: `${o}/f/${token}` };
  } catch (e) {
    if (e instanceof CabinetError) return { ok: false, message: e.message };
    console.error("[cabinet] новая ссылка:", e instanceof Error ? e.message.slice(0, 160) : "ошибка");
    return { ok: false, message: t("acc.err.generic") };
  }
}

// ── Т9 (#1080): соавторы ──

const INVITE_ERR = ["bad_role", "invalid_email", "self", "member", "too_many"] as const;

/**
 * Пригласить соавтора или читателя (Т10, #1099): manage_members со свежим кодом; письмо — код и адрес входа, без ссылки с токеном
 * семьи. Читатель видит и слушает книгу — без записи и правок. Приглашение попадает в журнал доступа.
 */
export async function inviteAction(_prev: InviteState, fd: FormData): Promise<InviteState> {
  const t = await apiT();
  const { id } = await gate(t, fd, "manage_members", "members");
  const me = await currentAccount();
  if (!me) redirect(`/login?next=${encodeURIComponent(`/account/books/${id}`)}`);
  try {
    const role = fd.get("role") === "viewer" ? "viewer" : fd.get("role") === "editor" || fd.get("role") === null ? "editor" : null;
    if (!role) return { ok: false, message: t("acc.act.inv.bad_role") };
    const r = await me.service.invite({ session: me, familyId: id, email: String(fd.get("email") ?? ""), url: `${await origin()}/account/invite`, role });
    if (!r.ok) {
      if (r.error === "rate_limited") return { ok: false, message: t("acc.act.inv.rate", { min: Math.ceil(r.retryAfterSec / 60) }) };
      if (r.error === "mail_failed") return { ok: false, message: t("acc.act.inv.mailFailed") };
      return { ok: false, message: (INVITE_ERR as readonly string[]).includes(r.error) ? t(`acc.act.inv.${r.error as (typeof INVITE_ERR)[number]}`) : t("acc.err.tryAgain") };
    }
    revalidatePath(`/account/books/${id}`);
    return {
      ok: true,
      message: t(role === "viewer" ? "acc.act.inv.sentViewer" : "acc.act.inv.sentEditor", { email: r.masked }),
      ...(r.shown && devCodeAllowed() ? { shown: r.shown } : {}),
    };
  } catch (e) {
    console.error("[cabinet] приглашение:", e instanceof Error ? e.message.slice(0, 160) : "ошибка");
    return { ok: false, message: t("acc.err.generic") };
  }
}

/** Отменить приглашение, на которое ещё не ответили. */
export async function revokeInviteAction(fd: FormData) {
  const t = await apiT();
  const { id } = await gate(t, fd, "manage_members", "members");
  const invite = String(fd.get("invite") ?? "");
  const me = await currentAccount();
  if (!me || !isId(invite)) back(id, "err", t("acc.act.inviteNotFound"), "members");
  const done = await me.service.revokeInvite(id, invite, me.accountId).catch(() => false);
  back(id, done ? "ok" : "err", done ? t("acc.act.inviteRevoked") : t("acc.act.inviteGone"), "members");
}

/**
 * Снять доступ (Т10, решение Данила 11.12): соавтора и читателя снимает только владелец, владельца снять нельзя. Участник может
 * выйти сам — тогда назад в «Мои книги». Членство удалено, его личные ссылки на книгу отозваны («ссылка устарела»), в журнал
 * доступа — «снял доступ» / «вышел из книги».
 */
export async function removeMemberAction(fd: FormData) {
  const t = await apiT();
  const who = String(fd.get("member") ?? "");
  const me = await currentAccount();
  // выйти из книги может любой её участник (читателю хватает read); снять другого — manage_members со свежим кодом, а решает владелец
  const { id, actor } = await gate(t, fd, me && who === me.accountId ? "read" : "manage_members", "members");
  if (!me || !isId(who)) back(id, "err", t("acc.act.memberNotFound"), "members");
  const removed = await me.service.removeMember(id, who, me.accountId).catch(() => "not_found" as const);
  if (removed === "owner_only") back(id, "err", t("acc.act.removeOwnerOnly"), "members");
  if (removed !== "ok") back(id, "err", t("acc.act.removeDenied"), "members");
  await revokeMemberLinks(id, who).catch((e: unknown) => console.error("[cabinet] личные ссылки:", e instanceof Error ? e.message.slice(0, 160) : "ошибка"));
  if (who === actor.id) redirect("/account");
  back(id, "ok", t("acc.act.removed"), "members");
}

/**
 * А5-2 (#1112, флаг accounts_v1): сменить роль участника — соавтор ↔ читатель — без снятия доступа и нового приглашения.
 * Только владелец со свежим кодом (manage_members; решает владелец и в сервисе). Личная ссылка участника и его вход остаются —
 * роль читается из членства при каждом заходе, поэтому новая роль действует сразу. В журнале доступа — «сменил роль».
 */
export async function setMemberRoleAction(fd: FormData) {
  const t = await apiT();
  const who = String(fd.get("member") ?? "");
  const { id } = await gate(t, fd, "manage_members", "members");
  const me = await currentAccount();
  if (!me || !isId(who)) back(id, "err", t("acc.act.memberNotFound"), "members");
  const done = await me.service.setMemberRole(id, who, String(fd.get("role") ?? ""), me.accountId).catch(() => "not_found" as const);
  if (done === "owner_only") back(id, "err", t("acc.act.roleOwnerOnly"), "members");
  if (done === "bad_role") back(id, "err", t("acc.act.roleBad"), "members");
  if (done === "same") back(id, "ok", t("acc.act.roleSame"), "members");
  if (done !== "ok") back(id, "err", t("acc.act.roleDenied"), "members");
  revalidatePath(`/account/books/${id}`);
  back(id, "ok", t(String(fd.get("role")) === "viewer" ? "acc.act.roleViewer" : "acc.act.roleEditor"), "members");
}

// ── А2 (#1667, решение Данила 20.12, флаг account_nav): передача владения книгой ──

/**
 * Передать книгу соавтору: только владелец со свежим кодом (transfer_owner через lib/authz; нет кода — экран «подтвердите кодом»).
 * Получателю — письмо со ссылкой подтверждения (7 дней); книга перейдёт, когда он подтвердит. В журнал книги — «начал передачу».
 * Ссылка на экране — только тестовый адаптер писем (dev), не в Production; в адрес страницы и журнал она не попадает.
 */
export async function requestTransferAction(_prev: TransferState, fd: FormData): Promise<TransferState> {
  const t = await apiT();
  const raw = String(fd.get("family") ?? "");
  if (!isId(raw) || !flag("account_nav", { familyId: raw })) redirect("/account");
  if (fd.get("confirm") !== "yes") return { ok: false, message: t("at.tr.err.confirm") };
  const { id } = await gate(t, fd, "transfer_owner", "transfer");
  const to = String(fd.get("to") ?? "");
  const me = await currentAccount();
  if (!me || !isId(to)) return { ok: false, message: t("at.tr.err.not_editor") };
  let r: Awaited<ReturnType<typeof me.service.requestTransfer>>;
  try {
    const o = await origin();
    r = await me.service.requestTransfer({ session: me, familyId: id, toAccountId: to, url: (token) => `${o}/account/transfer/${token}` });
  } catch (e) {
    console.error("[cabinet] передача книги:", e instanceof Error ? e.message.slice(0, 160) : "ошибка");
    return { ok: false, message: t("acc.err.generic") };
  }
  if (!r.ok) {
    if (r.error === "need_reauth") back(id, "reauth", t("acc.act.reauth"), "transfer");
    if (r.error === "rate_limited") return { ok: false, message: t("at.tr.err.rate") };
    if (r.error === "mail_failed") return { ok: false, message: t("at.tr.err.mail") };
    if (r.error === "owner_only") return { ok: false, message: t("acc.act.ownerOnly") };
    return { ok: false, message: t("at.tr.err.not_editor") };
  }
  return { ok: true, message: t("at.tr.sent", { email: r.masked ?? "—" }), ...(r.shown && devCodeAllowed() ? { shown: r.shown } : {}) };
}

/** Отменить передачу, которую ещё не подтвердили, — владелец (не опасное действие: код ещё раз не нужен). */
export async function cancelTransferAction(fd: FormData) {
  const t = await apiT();
  const raw = String(fd.get("family") ?? "");
  if (!isId(raw) || !flag("account_nav", { familyId: raw })) redirect("/account");
  const { id } = await gate(t, fd, "settings", "transfer");
  const me = await currentAccount();
  const done = me ? await me.service.cancelTransfer(me, id).catch(() => false) : false;
  revalidatePath(`/account/books/${id}`);
  back(id, done ? "ok" : "err", done ? t("at.tr.cancelled") : t("at.trp.gone"), "transfer");
}

// ── Р3б (флаг family_tree, docs/v3/ROD.md §4): древо семьи для рассказчика ──

/**
 * «Показывать рассказчику древо семьи» — только владелец (settings; код ещё раз не нужен: выключается тут же). Кто что увидит,
 * решает lib/tree/family-layer.ts; книга перешла другому владельцу — у него снова выключено.
 */
export async function narratorTreeAction(fd: FormData) {
  const t = await apiT();
  if (!flag("family_tree")) redirect("/account");
  const { id } = await gate(t, fd, "settings", "narrator-tree");
  const on = fd.get("on") === "yes";
  const done = await setNarratorTree(await currentAccount(), id, on).catch((e: unknown) => {
    console.error("[cabinet] древо для рассказчика:", e instanceof Error ? e.message.slice(0, 160) : "ошибка");
    return false;
  });
  revalidatePath(`/account/books/${id}`);
  back(id, done ? "ok" : "err", t(done ? (on ? "acc.book.ntree.doneOn" : "acc.book.ntree.doneOff") : "acc.err.generic"), "narrator-tree");
}
