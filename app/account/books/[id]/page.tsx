import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmailCodeForm } from "@/app/(auth)/_ui/EmailCodeForm";
import type { FamilyAction } from "@/lib/authz";
import { accountsOn, currentAccount, requireAccount } from "@/lib/auth/server";
import type { Participant, PendingInvite } from "@/lib/auth/service";
import { can } from "@/lib/authz";
import { memberActor } from "@/lib/authz/server";
import { DELETION_GRACE_DAYS, REFUND_REQUEST_REASONS, type CabinetOrder, type FamilyLogRow } from "@/lib/db/cabinet/sql";
import { cabinetDeps } from "@/lib/jobs/cabinet/server";
import { exportProgress } from "@/lib/jobs/cabinet/export-chunked";
import { exportView } from "@/lib/jobs/cabinet/export-view";
import { deleteOnFor, EXPORT_KEEP_DAYS, exportLink } from "@/lib/jobs/cabinet/service";
import { track } from "@/lib/analytics/track";
import { flag } from "@/lib/flags";
import { memberLinkToken } from "@/lib/db/access";
import { writtenTales } from "@/lib/tale";
import { paymentsV2, refundPlanOf, refundSecondBookOn } from "@/lib/payments/server";
import { TEMPLATE_OF } from "@/lib/mail/lifecycle/rules";
import { formatKzt } from "@/lib/payments/plans";
import { receiptOf } from "@/lib/payments/receipt";
import { DeliveryFieldsForm } from "@/components/pay/DeliveryFields";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { hasDelivery } from "@/lib/payments/delivery-server";
import { printStatusOf } from "@/lib/payments/print";
import { PrintSteps } from "@/components/print-family/PrintSteps";
import { cabinetPrint } from "@/components/print-family/view";
import { getT } from "@/lib/i18n/server";
import { actorText, dateTimeText, dayText, logActionText, orderStatusText, orderTitle, printStatusText, reasonText, refundRequestText, resourceText, ROLE_KEY } from "../../_lib/labels";
import { rich } from "../../_lib/rich";
import {
  cancelDeletionAction,
  cancelTransferAction,
  inviteAction,
  narratorTreeAction,
  reissueOwnerLinkAction,
  removeMemberAction,
  setMemberRoleAction,
  requestExportAction,
  requestRefundAction,
  saveDeliveryAction,
  requestTransferAction,
  revokeInviteAction,
  scheduleDeletionAction,
} from "./actions";
import { ReportProblem } from "@/components/feedback/ReportProblem";
import { CenterShow } from "./_ui/CenterShow";
import { InviteForm } from "./_ui/InviteForm";
import { OwnerLinkForm } from "./_ui/OwnerLinkForm";
import { TransferForm } from "./_ui/TransferForm";
import { EntryShellV3 } from "@/app/_ui/EntryShellV3";
import { AccountPageNav } from "@/components/account-nav/AccountPageNav";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { designV3 } from "@/lib/flags/preview";
import { narratorTree } from "@/lib/tree/family-layer";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("acc.book.meta"), robots: { index: false, follow: false }, referrer: "same-origin" };
}

type Search = Promise<{ ok?: string; err?: string; reauth?: string; m?: string }>;

const card = "flex scroll-mt-4 flex-col gap-3 rounded-card border border-line bg-paper p-5";
const primary = "min-h-12 w-full rounded-button bg-seal px-6 py-4 text-center font-semibold text-paper active:bg-seal-dark";
const secondary = "min-h-12 w-full rounded-button border border-line bg-paper px-6 py-3 text-center text-ink";
const danger = "min-h-12 w-full rounded-button border border-danger px-6 py-3 text-center font-semibold text-danger";
const field = "min-h-12 w-full rounded-button border border-line bg-paper px-4 py-3 text-ink";

// Д2d (флаг design_v3): классы кабинета книги — прежние (без флага) или v3 (app/_ui/entry-v3.ts). Разделы, их порядок, формы,
// права и data-testid те же; в v3 «Удаление книги» — отдельной рамкой danger с красным заголовком.
const LEGACY = {
  card,
  primary,
  secondary,
  danger,
  field,
  note: "rounded-card border border-line bg-paper-deep p-4 text-ink",
  error: "rounded-card border border-danger/40 bg-paper p-4 text-danger",
  h2: "font-serif text-2xl",
  h2sm: "font-serif text-xl",
  soft: "text-ink-soft",
  text: "text-ink",
  muted: "text-sm text-muted",
  small: "text-sm text-ink-soft",
  mutedPlain: "text-muted",
  inset: "rounded-card bg-paper-deep p-4 text-ink",
  alertBox: "rounded-card border border-danger/40 bg-paper-deep p-4 text-ink",
  item: "flex flex-col gap-2 rounded-card bg-paper-deep p-3",
  itemLine: "flex flex-col gap-1 rounded-card border border-line p-3",
  itemBox: "flex flex-col gap-2 rounded-card border border-line p-3",
  dangerSection: card,
  dangerTitle: "font-serif text-2xl",
  check: "flex min-h-12 items-start gap-3 text-ink",
  checkbox: "mt-1 size-6 shrink-0",
  logItem: "flex flex-col gap-1 rounded-card bg-paper-deep p-3 text-sm",
  order: "flex flex-col gap-2 rounded-card border border-line p-4",
  orderNo: "font-semibold text-ink",
  details: "text-sm",
  summary: "min-h-12 cursor-pointer py-3 text-ink-soft underline underline-offset-4",
  receipt: "flex flex-col gap-1 rounded-card bg-paper-deep p-3 text-ink",
  requested: "rounded-card bg-paper-deep p-3 text-sm text-ink",
  refundForm: "flex flex-col gap-3 rounded-card bg-paper-deep p-3",
  label: "flex flex-col gap-2 text-ink",
};
const V3: typeof LEGACY = {
  card: ENTRY_V3.card,
  primary: ENTRY_V3.primary,
  secondary: ENTRY_V3.secondary,
  danger: ENTRY_V3.danger,
  field: ENTRY_V3.field,
  note: ENTRY_V3.note,
  error: ENTRY_V3.error,
  h2: ENTRY_V3.h3,
  h2sm: ENTRY_V3.h3,
  soft: ENTRY_V3.soft,
  text: ENTRY_V3.text,
  muted: ENTRY_V3.hint,
  small: "text-body-v3 text-ink-soft",
  mutedPlain: "text-muted",
  inset: ENTRY_V3.inset,
  alertBox: "rounded-card-v3 border border-danger/40 bg-linen p-4 text-walnut",
  item: "flex flex-col gap-2 rounded-card-v3 bg-linen p-4",
  itemLine: "flex flex-col gap-1 rounded-card-v3 border border-line p-4",
  itemBox: "flex flex-col gap-2 rounded-card-v3 border border-line p-4",
  dangerSection: `mt-4 ${ENTRY_V3.dangerZone}`,
  dangerTitle: ENTRY_V3.dangerTitle,
  check: "flex min-h-12 items-start gap-3 text-walnut",
  checkbox: "mt-1 size-6 shrink-0 accent-danger",
  logItem: "flex flex-col gap-1 rounded-card-v3 bg-linen p-4 text-body-v3",
  order: "flex flex-col gap-2 rounded-card-v3 border border-line p-4",
  orderNo: "font-semibold text-walnut",
  details: "text-body-v3",
  summary: "min-h-12 cursor-pointer py-3 text-ink-soft underline underline-offset-4",
  receipt: "flex flex-col gap-1 rounded-card-v3 bg-linen p-4 text-walnut",
  requested: "rounded-card-v3 bg-linen p-4 text-body-v3 text-walnut",
  refundForm: "flex flex-col gap-3 rounded-card-v3 bg-linen p-4",
  label: ENTRY_V3.label,
};
/** Классы экрана: флаг design_v3 решается окружением — читаем в каждом серверном компоненте страницы. */
const cls = async (): Promise<typeof LEGACY> => ((await designV3()) ? V3 : LEGACY);

// S2d (флаг accounts_v1): кабинет одной книги — оплата (заказы, демо-чеки, заявка на возврат), экспорт архива, удаление с
// отменой 7 дней, журнал доступа сотрудников. Видят участники книги; действия и журнал — владелец (экспорт и удаление — со
// свежим кодом). Без данных других семей; почта — только маской.
/** Время запроса (страница — серверная, на каждый запрос своя; отдельной функцией — правило чистоты рендера её не трогает). */
const nowMs = (): number => Date.now();

export default async function BookCabinetPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Search }) {
  if (!accountsOn()) notFound();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const sp = await searchParams;
  const me = await requireAccount(`/account/books/${id}`);
  // S4 (#1167): кабинет открыт по ссылке из письма «по пути семьи» — обезличенное событие (семья по id, в props только код письма)
  if (sp.m && (Object.values(TEMPLATE_OF) as string[]).includes(sp.m)) track("mail_opened", id, { t: sp.m });
  // права — lib/authz: участник книги видит страницу; журнал и действия — владелец (view_access_log без кода, export / delete — с кодом)
  const actor = await memberActor(id).catch(() => null);
  if (!actor || actor.kind !== "member") notFound();
  const role = actor.role;
  const book = (await me.service.myFamilies(me.accountId)).find((b) => b.family_id === id);
  const owner = can(actor, { action: "view_access_log", family: { id } }) === "ok";
  // Т9: экспорт, новая ссылка и приглашения — владелец и соавтор (свежий код спросим при действии); оплата и удаление — владелец
  const may = (action: FamilyAction) => ["ok", "need_reauth"].includes(can(actor, { action, family: { id } }));
  const rights = { owner, exportOk: may("export"), linkOk: may("manage_links"), membersOk: may("manage_members") };
  const people = await me.service.participants(id, me.accountId).catch(() => null);
  const d = cabinetDeps();
  const c = await cls();
  const { t } = await getT();

  const body = (
    <>
      {sp.ok && (
        <p role="status" className={c.note} data-testid="cabinet-ok">
          {sp.ok}
        </p>
      )}
      {sp.err && (
        <p role="alert" className={c.error} data-testid="cabinet-err">
          {sp.err}
        </p>
      )}
      {sp.reauth && (rights.owner || rights.membersOk) && (
        <section id="reauth" className={c.card} data-testid="cabinet-reauth">
          <h2 className={c.h2sm}>{t("acc.book.reauth.title")}</h2>
          <p className={c.soft}>{sp.reauth} {t("acc.book.reauth.text")}</p>
          <EmailCodeForm purpose="reauth" next={`/account/books/${id}`} />
        </section>
      )}

      {people && <Members id={id} people={people} membersOk={rights.membersOk} fresh={actor.fresh} owner={rights.owner} />}
      {rights.owner && flag("family_tree") ? <NarratorTreeSection id={id} /> : null}
      {rights.owner ? <CenterShow familyId={id} /> : null}

      {!d ? (
        <p className={c.note}>{t("acc.book.noCabinet")}</p>
      ) : (
        <CabinetSections id={id} rights={rights} fresh={actor.fresh} d={d} />
      )}
      {/* Л3 (#1185): «Сообщить о проблеме» — книга по участию аккаунта (id), без ссылки семьи */}
      <ReportProblem page="cabinet" familyId={id} inline />
    </>
  );
  if (c === V3) {
    return (
      <EntryShellV3
        eyebrow={t("acc.book.eyebrow")}
        title={book?.name ?? t("acc.book.fallback")}
        aside={<AccountPageNav next={`/account/books/${id}`} />}
        back={{ href: "/account", label: t("acc.back.books") }}
        testId="book-cabinet"
        hero={
          <p className={ENTRY_V3.lead} data-testid="cabinet-role" data-role={role}>
            {t("account.youAre", { role: t(ROLE_KEY[role]) })}
          </p>
        }
      >
        {body}
      </EntryShellV3>
    );
  }
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-10" data-testid="book-cabinet">
      <header className="flex flex-col gap-2">
        <Link href="/account" className="min-h-12 py-3 text-ink-soft underline underline-offset-4">
          {t("acc.back.books")}
        </Link>
        <h1 className="font-serif text-3xl leading-tight">{book?.name ?? t("acc.book.fallback")}</h1>
        <p className="text-sm text-muted" data-testid="cabinet-role" data-role={role}>
          {t("account.youAre", { role: t(ROLE_KEY[role]) })}
        </p>
      </header>
      {body}
    </main>
  );
}

/**
 * #1797 (ROD.md, случай 8): книгу удаляют — сказка уходит с ней, а в архив она не входит. Показываем, только если сказка уже
 * написана (подарок или купленная), и ведём на её страницу: там PDF.
 */
async function TaleGoesToo({ id }: { id: string }) {
  const tales = await writtenTales(id).catch(() => []);
  if (!tales.length) return null;
  const me = await currentAccount();
  const token = me ? await memberLinkToken(id, me.accountId).catch(() => null) : null;
  const c = await cls();
  const { t } = await getT();
  return (
    <div className="flex flex-col gap-3" data-testid="deletion-tale">
      <p className={c.inset}>{t("acc.book.del.tale")}</p>
      {token
        ? tales.map((kind) => (
            <Link key={kind} href={`/extras/${encodeURIComponent(token)}/${kind === "tale2" ? "tale2" : "little-story"}`} className={c.secondary} data-testid={`deletion-tale-${kind}`}>
              {t("acc.book.del.taleOpen", { title: t(kind === "tale2" ? "tale.tale2.title" : "tale.little.title") })}
            </Link>
          ))
        : null}
    </div>
  );
}

/** Р3б (флаг family_tree): владелец решает, видит ли рассказчик по ссылке древо из всех его книг. По умолчанию — нет. */
async function NarratorTreeSection({ id }: { id: string }) {
  const on = await narratorTree(await currentAccount(), id).catch(() => null);
  if (on === null) return null;
  const c = await cls();
  const { t } = await getT();
  return (
    <section id="narrator-tree" className={c.card} aria-labelledby="narrator-tree-h" data-testid="cabinet-narrator-tree" data-on={on}>
      <h2 id="narrator-tree-h" className={c.h2}>
        {t("acc.book.ntree.title")}
      </h2>
      <p className={c.soft}>{t("acc.book.ntree.text")}</p>
      <p className={c.soft}>{t("acc.book.ntree.who")}</p>
      <p className={c.inset} data-testid="narrator-tree-state">
        {t(on ? "acc.book.ntree.on" : "acc.book.ntree.off")}
      </p>
      <ActionForm action={narratorTreeAction}>
        <input type="hidden" name="family" value={id} />
        <input type="hidden" name="on" value={on ? "no" : "yes"} />
        <SubmitButton busy="save" className={c.secondary} data-testid="narrator-tree-toggle">
          {t(on ? "acc.book.ntree.turnOff" : "acc.book.ntree.turnOn")}
        </SubmitButton>
      </ActionForm>
    </section>
  );
}

type Rights = { owner: boolean; exportOk: boolean; linkOk: boolean; membersOk: boolean };
type People = { members: Participant[]; invites: PendingInvite[] };

/**
 * Т9 (#1080) · Т10 (#1099): участники книги — владелец / соавтор / читатель / рассказчик; пригласить соавтором или читателем,
 * отменить приглашение, снять доступ (соавтора и читателя — только владелец; выйти из книги может сам участник).
 */
async function Members({ id, people, membersOk, fresh, owner }: { id: string; people: People; membersOk: boolean; fresh: boolean; owner: boolean }) {
  const c = await cls();
  const { t, locale } = await getT();
  return (
    <section id="members" className={c.card} aria-labelledby="members-h" data-testid="cabinet-members">
      <h2 id="members-h" className={c.h2}>
        {t("acc.book.members")}
      </h2>
      <ul className="flex flex-col gap-2" data-testid="members-list">
        {people.members.map((m) => (
          <li key={m.accountId} className={c.item} data-testid="member" data-role={m.role}>
            <p className="flex flex-wrap items-baseline justify-between gap-2">
              <span className={c.text}>
                {m.masked ?? t("acc.book.member")}
                {m.me ? ` ${t("acc.book.you")}` : ""}
              </span>
              <span className={c.muted}>{t(ROLE_KEY[m.role])}</span>
            </p>
            {m.role !== "owner" && !m.me && membersOk && owner ? (
              <ActionForm action={setMemberRoleAction} className="flex flex-wrap items-center gap-2" data-testid="member-role-form">
                <input type="hidden" name="family" value={id} />
                <input type="hidden" name="member" value={m.accountId} />
                <input type="hidden" name="role" value={m.role === "viewer" ? "editor" : "viewer"} />
                <SubmitButton busy="save" className={c.secondary} data-testid="member-role">
                  {m.role === "viewer" ? t("acc.book.makeEditor") : t("acc.book.makeViewer")}
                </SubmitButton>
              </ActionForm>
            ) : null}
            {m.role !== "owner" && (m.me || (membersOk && owner)) ? (
              <ActionForm action={removeMemberAction}>
                <input type="hidden" name="family" value={id} />
                <input type="hidden" name="member" value={m.accountId} />
                <SubmitButton busy={m.me ? "wait" : "delete"} className={c.secondary} data-testid="member-remove">
                  {m.me ? t("acc.book.leave") : t("acc.book.remove")}
                </SubmitButton>
              </ActionForm>
            ) : null}
          </li>
        ))}
        <li className={c.itemLine} data-testid="member" data-role="narrator">
          <p className="flex flex-wrap items-baseline justify-between gap-2">
            <span className={c.text}>{t("acc.book.linkHolders")}</span>
            <span className={c.muted}>{t("acc.role.narrator")}</span>
          </p>
          <p className={c.small}>{t("acc.book.linkHoldersText")}</p>
        </li>
      </ul>
      {people.invites.length > 0 && (
        <ul className="flex flex-col gap-2" data-testid="invites-list">
          {people.invites.map((v) => (
            <li key={v.id} className={c.itemBox} data-testid="invite">
              <p className={c.text}>
                {v.masked ?? t("acc.book.invite.fallback")}{" "}
                <span className={c.muted}>
                  {t("acc.book.invite.wait", { role: t(ROLE_KEY[v.role]), date: dayText(v.expiresAt, locale) })}
                </span>
              </p>
              {membersOk ? (
                <ActionForm action={revokeInviteAction}>
                  <input type="hidden" name="family" value={id} />
                  <input type="hidden" name="invite" value={v.id} />
                  <SubmitButton busy="wait" className={c.secondary} data-testid="invite-revoke">
                    {t("acc.book.invite.revoke")}
                  </SubmitButton>
                </ActionForm>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {membersOk ? (
        <>
          <p className={c.soft}>{t("acc.book.invite.intro")}</p>
          {!fresh ? <p className={c.muted}>{t("acc.book.invite.reauth")}</p> : null}
          <InviteForm familyId={id} action={inviteAction} />
        </>
      ) : (
        <p className={c.small}>{t("acc.book.invite.who")}</p>
      )}
    </section>
  );
}

async function CabinetSections({ id, rights, fresh, d }: { id: string; rights: Rights; fresh: boolean; d: NonNullable<ReturnType<typeof cabinetDeps>> }) {
  const { owner } = rights;
  const c = await cls();
  const { t, locale } = await getT();
  const [orders, deletion, exportState, link, log] = await Promise.all([
    d.store.ordersOf(id),
    d.store.deletionState(id),
    rights.exportOk ? d.store.exportState(id) : null,
    rights.exportOk ? exportLink(d, id).catch(() => null) : null,
    owner ? d.store.familyLog(id) : ([] as FamilyLogRow[]),
  ]);
  // А2д: архив в работе — прогресс из манифеста (частями по тикам), «не получилось» вместо вечного «Собираем»
  const waiting = Boolean(exportState?.requestedAt && !exportState.readyAt && !exportState.failedAt);
  const progress = waiting ? await exportProgress(d.files, id).catch(() => null) : null;
  const exp = exportView(exportState, progress, nowMs());
  // S3d (#1005): книга в типографии — удаление владельцем недоступно (тёплый текст вместо формы)
  const printing = orders.some((o) => printStatusOf(o) === "sent_to_print");
  const reauthHint = !fresh ? (
    <p className={c.muted}>{t("acc.book.reauthHint")}</p>
  ) : null;

  return (
    <>
      <section id="pay" className={c.card} aria-labelledby="pay-h" data-testid="cabinet-pay">
        <h2 id="pay-h" className={c.h2}>
          {t("acc.book.pay.title")}
        </h2>
        {orders.length === 0 ? (
          <p className={c.soft}>{t("acc.book.pay.none")}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {orders.map((o) => (
              <OrderItem key={o.id} o={o} id={id} owner={owner} />
            ))}
          </ul>
        )}
        <p className={c.muted} data-testid="refund-rule">
          {t("acc.book.pay.refundRule")}
          {refundSecondBookOn() ? ` ${t("acc.book.pay.refundSecond")}` : null}
        </p>
      </section>

      {rights.exportOk && (
        <section id="export" className={c.card} aria-labelledby="export-h" data-testid="cabinet-export">
          <h2 id="export-h" className={c.h2}>
            {t("acc.book.export.title")}
          </h2>
          <p className={c.soft}>{t("acc.book.export.text", { days: EXPORT_KEEP_DAYS })}</p>
          {link ? (
            <a href={link.url} className={c.primary} data-testid="export-download" rel="noreferrer">
              {t("acc.book.export.download", { date: dayText(link.until, locale) })}
            </a>
          ) : exp.kind === "pending" ? (
            <p className={c.inset} data-testid="export-pending">
              {exp.pct === null
                ? t("acc.book.export.pending")
                : t("acc.book.export.progress", { pct: exp.pct, done: exp.done ?? 0, total: exp.total ?? 0 })}
            </p>
          ) : exp.kind === "failed" ? (
            <p role="alert" className={c.alertBox} data-testid="export-failed" data-reason={exp.reason}>
              {t(`acc.export.failed.${exp.reason}`)}
            </p>
          ) : null}
          {reauthHint}
          <ActionForm action={requestExportAction}>
            <input type="hidden" name="family" value={id} />
            <SubmitButton busy="wait" className={link ? c.secondary : c.primary} data-testid="export-request">
              {link || exp.kind === "failed" ? (link ? t("acc.book.export.again") : t("acc.book.export.retry")) : t("acc.book.export.build")}
            </SubmitButton>
          </ActionForm>
        </section>
      )}

      {rights.linkOk && (
        <section id="link" className={c.card} aria-labelledby="link-h" data-testid="cabinet-link">
          <h2 id="link-h" className={c.h2}>
            {t("acc.book.link.title")}
          </h2>
          {deletion?.isDemo ? (
            <p className={c.soft}>{t("acc.book.link.demo")}</p>
          ) : deletion?.scheduledAt ? (
            <p className={c.soft}>{t("acc.book.link.deleting")}</p>
          ) : (
            <>
              <p className={c.soft}>{t("acc.book.link.text")}</p>
              {reauthHint}
              <OwnerLinkForm familyId={id} action={reissueOwnerLinkAction} />
            </>
          )}
        </section>
      )}

      {owner && flag("regions_v1") ? (
        // А6-2 (#1115, решение Данила 11.12): переезд книги в другой регион владелец не запускает сам — только заявкой в поддержку
        <section id="region" className={c.card} aria-labelledby="region-h" data-testid="cabinet-region">
          <h2 id="region-h" className={c.h2}>
            {t("acc.book.region.title")}
          </h2>
          <p className={c.soft}>{t("acc.book.region.text")}</p>
        </section>
      ) : null}

      {owner && flag("account_nav", { familyId: id }) ? <TransferSection id={id} fresh={fresh} /> : null}

      <section id="delete" className={c.dangerSection} aria-labelledby="delete-h" data-testid="cabinet-delete">
        <h2 id="delete-h" className={c.dangerTitle}>
          {t("acc.book.del.title")}
        </h2>
        {deletion?.scheduledAt ? (
          <>
            <p className={c.alertBox} data-testid="deletion-scheduled">
              {rich(t, deletion.by === "operator" ? "acc.book.del.scheduledOp" : "acc.book.del.scheduled", {}, { date: <b>{dayText(deleteOnFor(deletion.scheduledAt), locale)}</b> })}
            </p>
            {owner ? (
              <ActionForm action={cancelDeletionAction}>
                <input type="hidden" name="family" value={id} />
                <SubmitButton busy="wait" className={c.primary} data-testid="deletion-cancel">
                  {t("acc.book.del.cancel")}
                </SubmitButton>
              </ActionForm>
            ) : (
              <p className={c.soft}>{t("acc.book.del.cancelOwner")}</p>
            )}
          </>
        ) : owner ? (
          deletion?.isDemo ? (
            <p className={c.soft}>{t("acc.book.del.demo")}</p>
          ) : printing ? (
            <p className={c.inset} data-testid="deletion-in-print">
              {t("acc.print.inPrintDelete")}
            </p>
          ) : (
            <>
              <p className={c.soft}>{t("acc.book.del.text", { days: DELETION_GRACE_DAYS })}</p>
              <TaleGoesToo id={id} />
              {reauthHint}
              <ActionForm action={scheduleDeletionAction} className="flex flex-col gap-3">
                <input type="hidden" name="family" value={id} />
                <label className={c.check}>
                  <input type="checkbox" name="confirm" value="yes" required className={c.checkbox} data-testid="deletion-confirm" />
                  {t("acc.book.del.confirm", { days: DELETION_GRACE_DAYS })}
                </label>
                <SubmitButton busy="wait" className={c.danger} data-testid="deletion-request">
                  {t("acc.book.del.submit")}
                </SubmitButton>
              </ActionForm>
            </>
          )
        ) : (
          <p className={c.soft}>{t("acc.book.del.ownerOnly")}</p>
        )}
      </section>

      {owner && (
        <section id="log" className={c.card} aria-labelledby="log-h" data-testid="cabinet-log">
          <h2 id="log-h" className={c.h2}>
            {t("acc.book.log.title")}
          </h2>
          <p className={c.soft}>{t("acc.book.log.text")}</p>
          {log.length === 0 ? (
            <p className={c.inset} data-testid="log-empty">
              {t("acc.book.log.empty")}
            </p>
          ) : (
            <ul className="flex flex-col gap-2" data-testid="log-rows">
              {log.map((r, i) => (
                <li key={i} className={c.logItem}>
                  <span className={c.mutedPlain}>{dateTimeText(r.at, locale)}</span>
                  <span className={c.text}>
                    <b>{actorText(t, r.actor_kind)}</b> {logActionText(t, r.action)}
                    {resourceText(t, r.resource) ? ` (${resourceText(t, r.resource)})` : ""}
                  </span>
                  {reasonText(t, r.reason_code) && <span className={c.soft}>{t("acc.book.log.reason", { reason: reasonText(t, r.reason_code)! })}</span>}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </>
  );
}

/**
 * А2 (#1667, решение Данила 20.12, флаг account_nav): «Передать книгу» — владелец выбирает соавтора → свежий код → письмо получателю
 * → он подтверждает по ссылке (7 дней) → он владелец, вы — соавтор. Открытая передача — кому и до какого дня, «Отменить».
 * Соавторов нет — подсказка «Пригласите соавтора, чтобы передать книгу, или удалите книгу». Почта — только маской.
 */
async function TransferSection({ id, fresh }: { id: string; fresh: boolean }) {
  const c = await cls();
  const { t, locale } = await getT();
  const me = await currentAccount();
  if (!me) return null;
  const [open, candidates] = await Promise.all([me.service.openTransfer(id).catch(() => null), me.service.transferCandidates(id).catch(() => [])]);
  return (
    <section id="transfer" className={c.card} aria-labelledby="transfer-h" data-testid="cabinet-transfer">
      <h2 id="transfer-h" className={c.h2}>
        {t("at.tr.title")}
      </h2>
      <p className={c.soft}>{t("at.tr.text")}</p>
      {open ? (
        <>
          <p className={c.inset} data-testid="transfer-pending">
            {t("at.tr.pending", { email: open.toMasked ?? "—", date: dayText(open.expiresAt, locale) })}
          </p>
          <ActionForm action={cancelTransferAction}>
            <input type="hidden" name="family" value={id} />
            <SubmitButton busy="wait" className={c.secondary} data-testid="transfer-cancel">
              {t("at.tr.cancel")}
            </SubmitButton>
          </ActionForm>
        </>
      ) : candidates.length === 0 ? (
        <p className={c.inset} data-testid="transfer-none">
          {t("at.tr.none")}
        </p>
      ) : (
        <TransferForm familyId={id} candidates={candidates} fresh={fresh} action={requestTransferAction} />
      )}
    </section>
  );
}

async function OrderItem({ o, id, owner }: { o: CabinetOrder; id: string; owner: boolean }) {
  const demo = o.mode === "demo";
  // S3d (#1015): статус печатной книги; после передачи в типографию возврат за печать не принимаем (Р13)
  const print = printStatusOf(o);
  // П4 (флаг print_partners_v1): шаги тиража и трек-номер; null — прежняя строка статуса
  const run = print && print !== "draft" ? await cabinetPrint(o) : null;
  const printLocked = print === "sent_to_print" || print === "shipped" || (run !== null && run.state !== "paid");
  const c = await cls();
  const { t, locale } = await getT();
  // П2 (#1055, флаг refund_second_book): первую книгу возвращаем за вычетом скидки второй — сумму видно до заявки
  const plan = owner && !o.refund_requested_at && !printLocked && (o.status === "paid" || o.status === "partially_refunded") ? await refundPlanOf(o.id) : null;
  // 2А (#1910): кому и куда отправить печатную книгу — владельцу; сам адрес не показываем, только «сохранён»
  const wantsAddress = owner && paymentsV2() && (print === "paid" || print === "sent_to_print") && (o.status === "paid" || o.status === "partially_refunded");
  const hasAddress = wantsAddress ? await hasDelivery({ id: o.id, family_id: id }) : false;
  const v3 = wantsAddress ? await designV3() : false;
  const receipt = receiptOf(o);
  const netRefund = o.status === "refunded" && o.refunded_kzt > 0 && o.refunded_kzt < o.amount_kzt;
  return (
    <li className={c.order} data-testid="order" data-order={o.number}>
      <p className="flex flex-wrap items-baseline justify-between gap-2">
        <span className={c.orderNo}>{t("acc.book.order.no", { n: o.number })}</span>
        <span className={c.muted}>{orderStatusText(t, o.status)}</span>
      </p>
      <p className={c.text}>{orderTitle(t, o.items)}</p>
      {run ? (
        <PrintSteps state={run.state} tracking={run.tracking} carrier={run.carrier} t={t} />
      ) : print && print !== "draft" ? (
        <p className={c.small} data-testid="print-status" data-print-status={print}>
          {t("acc.book.order.print", { status: printStatusText(t, print) })}
        </p>
      ) : null}
      {wantsAddress ? (
        <div className={hasAddress ? undefined : c.alertBox} data-testid="print-delivery" data-has={hasAddress ? "1" : "0"}>
          <p className={hasAddress ? c.small : undefined}>{hasAddress ? t("acc.delivery.have") : t("acc.delivery.missing")}</p>
          {hasAddress && print !== "paid" ? null : (
            <details className={c.details} open={!hasAddress}>
              <summary className={c.summary}>{hasAddress ? t("acc.delivery.change") : t("pay.delivery.title")}</summary>
              <ActionForm action={saveDeliveryAction} className="flex flex-col gap-3">
                <input type="hidden" name="family" value={id} />
                <input type="hidden" name="order" value={o.id} />
                <DeliveryFieldsForm v3={v3} id={`delivery-${o.number}`} />
                <SubmitButton busy="save" className={hasAddress ? c.secondary : c.primary} data-testid="delivery-save">
                  {t("acc.delivery.save")}
                </SubmitButton>
              </ActionForm>
            </details>
          )}
        </div>
      ) : null}
      <p className={c.text}>
        {formatKzt(o.amount_kzt)}
        {o.discount_kzt > 0 ? <span className={c.muted}> {t("acc.book.order.discount", { amount: formatKzt(o.discount_kzt) })}</span> : null}
        {o.paid_at ? <span className={c.muted}> · {dayText(o.paid_at, locale)}</span> : null}
      </p>
      {o.status === "paid" || o.status === "partially_refunded" || o.status === "refunded" ? (
        <details className={c.details} data-testid="receipt">
          <summary className={c.summary}>{demo ? t("acc.book.receipt.demo") : t("acc.book.receipt")}</summary>
          <div className={c.receipt}>
            {demo && <p className={c.mutedPlain}>{t("acc.book.receipt.demoNote")}</p>}
            <p>{t("acc.book.receipt.no", { n: o.number })}</p>
            {receipt.lines.map((it, i) => (
              <p key={i}>
                • {it.title || t("acc.book.receipt.item")}
                {it.priceKzt !== null ? ` — ${formatKzt(it.priceKzt)}` : ""}
              </p>
            ))}
            {receipt.discountKzt > 0 && <p>{t("acc.book.receipt.discount", { amount: formatKzt(receipt.discountKzt) })}</p>}
            <p className="font-semibold">{t("acc.book.receipt.total", { amount: formatKzt(o.amount_kzt) })}</p>
            {o.status === "partially_refunded" && o.refunded_kzt > 0 && <p>{t("acc.book.receipt.partRefund", { amount: formatKzt(o.refunded_kzt) })}</p>}
            {netRefund && <p>{t("acc.book.receipt.netRefund", { amount: formatKzt(o.refunded_kzt) })}</p>}
            {o.refunded_at && <p>{t("acc.book.receipt.refundedOn", { date: dayText(o.refunded_at, locale) })}</p>}
          </div>
        </details>
      ) : null}
      {o.refund_requested_at && (o.status === "paid" || o.status === "partially_refunded") ? (
        <p className={c.requested} data-testid="refund-requested">
          {t("acc.book.refund.requested", { date: dayText(o.refund_requested_at, locale) })}
        </p>
      ) : owner && (o.status === "paid" || o.status === "partially_refunded") && printLocked ? (
        <p className={c.muted} data-testid="refund-locked">
          {t("acc.print.inPrintRefund")}
        </p>
      ) : owner && (o.status === "paid" || o.status === "partially_refunded") ? (
        <details className={c.details}>
          <summary className={c.summary} data-testid="refund-open">
            {t("acc.book.refund.open")}
          </summary>
          <ActionForm action={requestRefundAction} className={c.refundForm}>
            <input type="hidden" name="family" value={id} />
            <input type="hidden" name="order" value={o.id} />
            <label className={c.label}>
              {t("acc.book.refund.why")}
              <select name="reason" required defaultValue="" className={c.field} data-testid="refund-reason">
                <option value="" disabled>
                  {t("acc.book.refund.choose")}
                </option>
                {REFUND_REQUEST_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {refundRequestText(t, r)}
                  </option>
                ))}
              </select>
            </label>
            {plan && plan.withheldKzt > 0 ? (
              <p className={c.text} data-testid="refund-second-book">
                {t("acc.book.refund.second", { amount: formatKzt(plan.returnKzt), held: formatKzt(plan.withheldKzt) })}
              </p>
            ) : null}
            <SubmitButton busy="send" className={c.secondary} data-testid="refund-send">
              {t("acc.book.refund.send")}
            </SubmitButton>
            <p className={c.mutedPlain}>{t("acc.book.refund.note")}</p>
          </ActionForm>
        </details>
      ) : null}
    </li>
  );
}
