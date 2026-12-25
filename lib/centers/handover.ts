import "server-only";
// Ц6 (docs/v3/CENTERS.md §7): «Передать семье». Три способа — код на планшете, карточка, ссылка — одна передача и одна страница /take/<код>.
// Права проверяет вызывающий; смену владельца делает хранилище одной транзакцией. Здесь — правила вокруг: сроки, чьи книги, письма.
//
// Код в базе не лежит: он выводится из id строки (centerLinkToken), в базу идёт только хэш. Поэтому карточку можно напечатать ещё раз, а
// из копии базы ни одной передачи не собрать. Код не называем ни в журнале, ни в письмах команде.
import { randomUUID } from "node:crypto";
import { regionAuthKeys } from "@/lib/auth/config";
import { decryptField, encryptField } from "@/lib/auth/crypto";
import type { AuthService } from "@/lib/auth/service";
import { closedCenterAlert } from "@/lib/bot/centers";
import { getFamilyStore } from "@/lib/db/access";
import { deletionScheduledAt } from "@/lib/db/cabinet";
import { requireCenterStore, type CenterActor } from "@/lib/db/centers";
import { requireCenterBooksStore } from "@/lib/db/centers/books";
import { handoverStore, requireHandoverStore, type Handed, type HandoverView, type StaleHandover } from "@/lib/db/centers/handover";
import { indexTokenHash, tokenHmac } from "@/lib/db/region-index";
import { familyRegion } from "@/lib/db/region-scope";
import { centerLinkToken, hashToken } from "@/lib/db/token-core";
import { tokenConfig } from "@/lib/db/token-service";
import { flag } from "@/lib/flags";
import { dataRegion } from "@/lib/hosting";
import { centerMailUrl, sendCenterMail } from "@/lib/mail/centers/send";
import { familyMailLang } from "@/lib/mail/lang";
import { kickLifecycle } from "@/lib/mail/lifecycle/kick";
import { regionInfo } from "@/lib/regions/registry";
import type { HandoverKind, OrgHandoverRow } from "@/lib/types";
import { mailManagers, mailTo, type Mail } from "./mail-account";
import { plainText } from "./brand-write";
import { CENTER } from "./settings";
import { centerOpen, centersForMe, centersShownTo } from "./shown";

const DAY = 86_400_000;
export const TAKE_RE = /^[0-9a-f]{64}$/;
export const NAME_MAX = 80;
/** Писем с одной передачей: адрес набирают руками, ошибиться можно, рассылать — нет. */
export const MAX_MAILS = 3;

const TTL: Record<HandoverKind, number> = { tablet: CENTER.handover.tabletMs, card: CENTER.handover.cardMs, link: CENTER.handover.linkMs };
export const cardDays = Math.round(TTL.card / DAY);
export const linkDays = Math.round(TTL.link / DAY);

const said = (what: string) => (e: unknown) => {
  console.error(`[centers] ${what}:`, e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  return null;
};

const hashOf = (token: string): string | null => {
  const pepper = tokenConfig().pepper;
  return pepper && TAKE_RE.test(token) ? hashToken(token, pepper) : null;
};

/** Адрес страницы передачи. Показывать — только сотруднику этого центра, пока передачу не забрали. */
export function takePath(id: string): string | null {
  const pepper = tokenConfig().pepper;
  return pepper ? `/take/${centerLinkToken(pepper, "center-take", id)}` : null;
}

export const isLive = (h: Pick<OrgHandoverRow, "status" | "expires_at">, now = Date.now()): boolean =>
  h.status === "waiting" || (h.status === "open" && Date.parse(h.expires_at) > now);

// ── центр ──

export interface NewTake {
  orgId: string;
  kind: HandoverKind;
  /** Первой — книга, с карточки которой начали; остальные — только связанные с ней */
  familyIds: readonly string[];
  by: string | null;
  actor: CenterActor;
  team?: boolean;
}

export type TakeError = "not_found" | "not_center" | "org_closed" | "demo" | "deleting" | "not_linked" | "err";
export type TakeMade = { ok: true; view: HandoverView; path: string } | { ok: false; error: TakeError };

export async function createHandover(i: NewTake, now: Date = new Date()): Promise<TakeMade> {
  const no = (error: TakeError) => ({ ok: false, error }) as const;
  const pepper = tokenConfig().pepper;
  const store = handoverStore();
  if (!pepper || !store) return no("err");
  const [main, ...rest] = [...new Set(i.familyIds)];
  if (!main) return no("not_found");
  if (rest.length) {
    const linked = new Set((await store.linked(i.orgId, main)).map((b) => b.familyId));
    if (!rest.every((f) => linked.has(f))) return no("not_linked");
  }
  for (const f of [main, ...rest]) {
    if ((await getFamilyStore().getFamilyById(f))?.family.is_demo) return no("demo"); // пример рассказывает о выдуманных людях
    if (await deletionScheduledAt(f)) return no("deleting");
  }
  const id = randomUUID();
  const token = centerLinkToken(pepper, "center-take", id);
  const r = await store.open(i.orgId, {
    id,
    tokenHmac: hashToken(token, pepper),
    kind: i.kind,
    familyIds: [main, ...rest],
    expiresAt: new Date(now.getTime() + TTL[i.kind]).toISOString(),
    by: i.by,
    actor: i.actor,
    team: i.team,
  });
  if (r.r !== "ok") return no(r.r);
  await toFamily(i.orgId, [main, ...rest], i.actor);
  return { ok: true, view: r.view, path: `/take/${token}` };
}

/**
 * «Кому книга» планшет не спрашивает: решение видно по передаче. Книгу, которая была «пока в центре», начали отдавать — помечаем
 * «семье позже», и она стоит в «Ждут передачи семье», даже если код не открыли. Пометка прав не даёт: не записалась — передача идёт.
 */
async function toFamily(orgId: string, familyIds: readonly string[], actor: CenterActor): Promise<void> {
  try {
    const rows = await requireCenterStore().rowsOf(familyIds);
    const books = requireCenterBooksStore();
    for (const f of familyIds) if ((rows.get(f)?.plan ?? "center") === "center") await books.setPlan(orgId, f, "later", actor);
  } catch (e) {
    said("пометка «семье позже»")(e);
  }
}

/**
 * Планшет закрыл экран с кодом. Код, который ещё никто не открыл, гаснет; открытый телефоном семьи дорабатывает свои 15 минут: экран
 * закрывается сам через две, а человек в это время вводит код с почты.
 */
export async function hideTabletCode(orgId: string, familyId: string, actor: CenterActor): Promise<void> {
  const view = await handoverStore()?.latest(orgId, familyId);
  if (view && view.row.kind === "tablet" && view.row.status === "open" && !view.row.opened_at) await requireHandoverStore().revoke(orgId, view.row.id, actor);
}

/** Письмо со ссылкой на адрес, который сотрудник набрал сам. Сам адрес не храним. */
export async function mailTakeLink(
  i: { view: HandoverView; email: string; origin: string; lang: string },
  mail: Mail = sendCenterMail,
): Promise<"mailed" | "bad_email" | "many" | "mail_err"> {
  const to = i.email.trim();
  if (to.length > 254 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(to)) return "bad_email";
  const path = takePath(i.view.row.id);
  if (!path) return "mail_err";
  const store = requireHandoverStore();
  let slot = false;
  for (let n = 1; n <= MAX_MAILS && !slot; n++) slot = await store.once(i.view.org.id, "handover_mailed", `mail:${i.view.row.id}-${n}`);
  if (!slot) return "many";
  try {
    const days = String(Math.max(1, Math.ceil((Date.parse(i.view.row.expires_at) - Date.now()) / DAY)));
    await mail(to, { kind: "take_link", center: i.view.org.name, url: centerMailUrl(path, i.origin), vars: { days } }, i.lang);
    return "mailed";
  } catch (e) {
    said("письмо take_link")(e);
    return "mail_err";
  }
}

const nameAad = (id: string) => `org:org_handovers:${id}:name`;
/** Ключ шифрования региона открытой базы — тот же, что у списка старейшин. */
function nameKey(): Buffer | null {
  const region = familyRegion();
  return regionAuthKeys(region, dataRegion(), regionInfo(region)?.envPrefix ?? null)?.key ?? null;
}

/** Кто хочет забрать: как назвался и почта под точками. Только центру этой передачи. */
export async function claimantOf(row: OrgHandoverRow, service: Pick<AuthService, "maskedEmail"> | null): Promise<{ name: string | null; email: string | null }> {
  if (row.status !== "waiting" || !row.claimed_account) return { name: null, email: null };
  const key = nameKey();
  return {
    name: key && row.claimed_name_enc ? decryptField(key, row.claimed_name_enc, nameAad(row.id)) : null,
    email: (await service?.maskedEmail(row.claimed_account).catch(() => null)) ?? null,
  };
}

export type ConfirmNote = "handed" | "gone" | "no_account";

/** «Да, это семья»: книга у человека, который ждёт; ему уходит письмо. */
export async function confirmHandover(
  i: { orgId: string; id: string; by: string | null; actor: CenterActor; center: string; origin: string; team?: boolean },
  mail?: Mail,
): Promise<ConfirmNote> {
  const r = await requireHandoverStore().confirm(i.orgId, i.id, i.by, i.actor, i.team);
  if (r.r !== "done") return r.r === "no_account" ? "no_account" : "gone";
  await afterHanded(r.handed);
  const path = takePath(i.id); // та же страница: она и расскажет, что книга у него, и спросит о показе
  const lang = await familyMailLang(r.handed.books[0]!.familyId).catch(() => null);
  await mailTo(i.orgId, r.handed.accountId, { kind: "take_yes", center: i.center, url: centerMailUrl(path ?? "/account", i.origin), vars: {} }, lang, mail);
  return "handed";
}

/** «Нет, это не семья»: передача закрыта, книга в центре. */
export async function refuseHandover(
  i: { orgId: string; id: string; by: string | null; actor: CenterActor; center: string; origin: string },
  mail?: Mail,
): Promise<"refused" | "gone"> {
  const r = await requireHandoverStore().refuse(i.orgId, i.id, i.by, i.actor);
  if (!r) return "gone";
  await mailTo(i.orgId, r.claimedAccount, { kind: "take_no", center: i.center, url: centerMailUrl("/", i.origin), vars: {} }, null, mail);
  return "refused";
}

/**
 * После записи: указатель регионов для новой ссылки семьи, первое письмо «по пути семьи», Род. Книга уже у владельца — ни один сбой здесь
 * передачу не отменяет.
 */
export async function afterHanded(h: Handed): Promise<void> {
  for (const b of h.books) {
    try {
      const hash = tokenHmac(b.token);
      if (hash) await indexTokenHash(hash, b.familyId, familyRegion());
      if (flag("rod_v1")) await (await import("@/lib/rod/service")).rodService()?.ownerChanged(b.familyId);
    } catch (e) {
      said("после передачи")(e);
    }
    kickLifecycle(b.familyId);
  }
}

// ── семья ──

/**
 * Что показать на /take/<код>. Одни и те же слова для отозванного и несуществующего кода: по странице нельзя понять, был ли такой код.
 *   open — можно забрать; busy — забирает другой; waiting — этот человек ждёт центр; mine — книга уже его; refused — центр ответил «нет».
 */
export type TakeState = "open" | "waiting" | "busy" | "mine" | "used" | "refused" | "expired" | "gone";

export interface TakeView {
  state: TakeState;
  view: HandoverView | null;
}

export async function openTake(token: string, accountId: string | null, now = Date.now()): Promise<TakeView> {
  const hash = hashOf(token);
  const store = handoverStore();
  const view = hash && store ? await store.byHash(hash) : null;
  // Ф3 (§20): центр не показан или человек не из списка — тот же ответ, что на несуществующий код
  if (!view || !(await centersShownTo(accountId)) || !(await centerOpen(view.org.id))) return { state: "gone", view: null };
  const { row } = view;
  const mine = Boolean(accountId && row.claimed_account === accountId);
  const show = (state: TakeState): TakeView => ({ state, view: state === "gone" ? null : view });
  switch (row.status) {
    case "done":
      return show(mine ? "mine" : "used");
    case "waiting":
      return show(mine ? "waiting" : "busy");
    case "expired":
      return show("expired");
    case "revoked":
      return show(mine ? "refused" : "gone");
    case "open":
      if (Date.parse(row.expires_at) <= now) return show("expired");
      if (view.books.every((b) => b.custody !== "center" && b.custody !== "closed")) return show("used");
      return show("open");
  }
}

/** Старая ссылка семьи, которая погасла при передаче: «книга теперь в кабинете семьи». Флаг выключен — как раньше. */
export async function linkHandedOver(token: string): Promise<boolean> {
  if (!(await centersForMe())) return false;
  const pepper = tokenConfig().pepper;
  return Boolean(pepper) && ((await handoverStore()?.oldLink(hashToken(token, pepper!)).catch(said("старая ссылка"))) ?? false);
}

/** Страницу открыли: центр увидит «семья открыла ссылку». Больше ничего не меняется — ссылку открывают и роботы мессенджеров. */
export async function markOpened(token: string): Promise<void> {
  const hash = hashOf(token);
  if (hash) await handoverStore()?.opened(hash, new Date().toISOString()).catch(said("передача открыта"));
}

export type TakeResult = TakeState | "need_name" | "err";

/** «Забрать книгу»: аккаунт уже вошёл. Планшет — книга сразу его; карточка и ссылка — ждём «Да, это семья». */
export async function claimTake(
  i: { token: string; accountId: string; name: string; origin: string },
  mail?: Mail,
): Promise<{ r: TakeResult; familyId?: string }> {
  const hash = hashOf(i.token);
  const now = await openTake(i.token, i.accountId);
  if (!hash || now.state !== "open" || !now.view) return { r: now.state };
  const { row, books } = now.view;
  for (const b of books) if (b.familyId && (await deletionScheduledAt(b.familyId))) return { r: "gone" };
  let nameEnc: string | null = null;
  if (row.kind !== "tablet") {
    const name = plainText(i.name, NAME_MAX);
    if (!name) return { r: "need_name" };
    const key = nameKey();
    if (!key) return { r: "err" }; // открытым текстом имя не пишем
    nameEnc = encryptField(key, name, nameAad(row.id));
  }
  const r = await requireHandoverStore().claim(hash, { accountId: i.accountId, nameEnc }, new Date().toISOString());
  if (r.r === "done") {
    await afterHanded(r.handed);
    return { r: "mine", familyId: r.handed.books[0]?.familyId };
  }
  if (r.r === "waiting") {
    await tellCenter(r.orgId, "take_ask", i.origin, mail).catch(said("письмо take_ask"));
    return { r: "waiting" };
  }
  return { r: r.r === "mine" ? (await openTake(i.token, i.accountId)).state : r.r };
}

/** Руководителям: семья ждёт ответа. Имени и книги в письме нет — они в кабинете. Возвращает, скольким людям ушло. */
export async function tellCenter(orgId: string, kind: "take_ask" | "take_wait", origin: string, mail?: Mail): Promise<number> {
  const org = await requireCenterStore().org(orgId);
  if (!org) return 0;
  // #1871: книгу закрытого центра передаёт команда — руководителю открыть уже нечего, поэтому строка в бот команды
  if (org.status === "closed") return (await closedCenterAlert(orgId, origin)) ? 1 : 0;
  return mailManagers(org, { kind, center: org.name, url: centerMailUrl("/center/books", origin), vars: { days: String(CENTER.handover.endDays - CENTER.handover.remindDays) } }, mail);
}

/** Центр молчал весь срок: тому, кто ждал. */
export async function tellOver(h: StaleHandover, origin: string, mail?: Mail): Promise<boolean> {
  const org = await requireCenterStore().org(h.orgId);
  return org ? mailTo(org.id, h.claimedAccount, { kind: "take_over", center: org.name, url: centerMailUrl("/", origin), vars: {} }, null, mail) : false;
}
