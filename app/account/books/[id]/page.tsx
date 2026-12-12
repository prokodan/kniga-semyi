import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmailCodeForm } from "@/app/(auth)/_ui/EmailCodeForm";
import { NARRATOR_LABEL, ROLE_LABEL } from "@/lib/auth/roles";
import type { FamilyAction } from "@/lib/authz";
import { accountsOn, requireAccount } from "@/lib/auth/server";
import type { Participant, PendingInvite } from "@/lib/auth/service";
import { can } from "@/lib/authz";
import { memberActor } from "@/lib/authz/server";
import { DELETION_GRACE_DAYS, REFUND_REQUEST_REASONS, type CabinetOrder, type FamilyLogRow } from "@/lib/db/cabinet/sql";
import { cabinetDeps } from "@/lib/jobs/cabinet/server";
import { exportProgress } from "@/lib/jobs/cabinet/export-chunked";
import { EXPORT_FAILED_TEXT, exportView } from "@/lib/jobs/cabinet/export-view";
import { deleteOnFor, EXPORT_KEEP_DAYS, exportLink } from "@/lib/jobs/cabinet/service";
import { track } from "@/lib/analytics/track";
import { flag } from "@/lib/flags";
import { TEMPLATE_OF } from "@/lib/mail/lifecycle/rules";
import { formatKzt } from "@/lib/payments/plans";
import { IN_PRINT_DELETE_RU, IN_PRINT_REFUND_RU, PRINT_STATUS_RU, printStatusOf } from "@/lib/payments/print";
import { ACTOR_RU, dateTimeRu, dayRu, LOG_ACTION_RU, ORDER_STATUS_RU, orderTitle, reasonRu, REFUND_REQUEST_RU, resourceRu } from "../../_lib/labels";
import {
  cancelDeletionAction,
  inviteAction,
  reissueOwnerLinkAction,
  removeMemberAction,
  setMemberRoleAction,
  requestExportAction,
  requestRefundAction,
  revokeInviteAction,
  scheduleDeletionAction,
} from "./actions";
import { ReportProblem } from "@/components/feedback/ReportProblem";
import { InviteForm } from "./_ui/InviteForm";
import { OwnerLinkForm } from "./_ui/OwnerLinkForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Кабинет книги · Книга семьи", robots: { index: false, follow: false }, referrer: "no-referrer" };

type Search = Promise<{ ok?: string; err?: string; reauth?: string; m?: string }>;

const card = "flex scroll-mt-4 flex-col gap-3 rounded-card border border-line bg-paper p-5";
const primary = "min-h-12 w-full rounded-button bg-seal px-6 py-4 text-center font-semibold text-paper active:bg-seal-dark";
const secondary = "min-h-12 w-full rounded-button border border-line bg-paper px-6 py-3 text-center text-ink";
const danger = "min-h-12 w-full rounded-button border border-danger px-6 py-3 text-center font-semibold text-danger";
const field = "min-h-12 w-full rounded-button border border-line bg-paper px-4 py-3 text-ink";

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

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-10" data-testid="book-cabinet">
      <header className="flex flex-col gap-2">
        <Link href="/account" className="min-h-12 py-3 text-ink-soft underline underline-offset-4">
          ← Мои книги
        </Link>
        <h1 className="font-serif text-3xl leading-tight">{book?.name ?? "Книга"}</h1>
        <p className="text-sm text-muted" data-testid="cabinet-role" data-role={role}>
          Вы — {ROLE_LABEL[role]}
        </p>
      </header>

      {sp.ok && (
        <p role="status" className="rounded-card border border-line bg-paper-deep p-4 text-ink" data-testid="cabinet-ok">
          {sp.ok}
        </p>
      )}
      {sp.err && (
        <p role="alert" className="rounded-card border border-danger/40 bg-paper p-4 text-danger" data-testid="cabinet-err">
          {sp.err}
        </p>
      )}
      {sp.reauth && (rights.owner || rights.membersOk) && (
        <section id="reauth" className={card} data-testid="cabinet-reauth">
          <h2 className="font-serif text-xl">Подтвердите, что это вы</h2>
          <p className="text-ink-soft">{sp.reauth} Введите почту, с которой входили.</p>
          <EmailCodeForm purpose="reauth" next={`/account/books/${id}`} />
        </section>
      )}

      {people && <Members id={id} people={people} membersOk={rights.membersOk} fresh={actor.fresh} owner={rights.owner} />}

      {!d ? (
        <p className="rounded-card border border-line bg-paper-deep p-4 text-ink">Кабинет книги пока не работает. Откройте книгу по ссылке — она работает как раньше.</p>
      ) : (
        <CabinetSections id={id} rights={rights} fresh={actor.fresh} d={d} />
      )}
      {/* Л3 (#1185): «Сообщить о проблеме» — книга по участию аккаунта (id), без ссылки семьи */}
      <ReportProblem page="cabinet" familyId={id} inline />
    </main>
  );
}

type Rights = { owner: boolean; exportOk: boolean; linkOk: boolean; membersOk: boolean };
type People = { members: Participant[]; invites: PendingInvite[] };

/**
 * Т9 (#1080) · Т10 (#1099): участники книги — владелец / соавтор / читатель / рассказчик; пригласить соавтором или читателем,
 * отменить приглашение, снять доступ (соавтора и читателя — только владелец; выйти из книги может сам участник).
 */
function Members({ id, people, membersOk, fresh, owner }: { id: string; people: People; membersOk: boolean; fresh: boolean; owner: boolean }) {
  return (
    <section id="members" className={card} aria-labelledby="members-h" data-testid="cabinet-members">
      <h2 id="members-h" className="font-serif text-2xl">
        Участники
      </h2>
      <ul className="flex flex-col gap-2" data-testid="members-list">
        {people.members.map((m) => (
          <li key={m.accountId} className="flex flex-col gap-2 rounded-card bg-paper-deep p-3" data-testid="member" data-role={m.role}>
            <p className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-ink">
                {m.masked ?? "Участник"}
                {m.me ? " (вы)" : ""}
              </span>
              <span className="text-sm text-muted">{ROLE_LABEL[m.role]}</span>
            </p>
            {m.role !== "owner" && !m.me && membersOk && owner ? (
              <form action={setMemberRoleAction} className="flex flex-wrap items-center gap-2" data-testid="member-role-form">
                <input type="hidden" name="family" value={id} />
                <input type="hidden" name="member" value={m.accountId} />
                <input type="hidden" name="role" value={m.role === "viewer" ? "editor" : "viewer"} />
                <button type="submit" className={secondary} data-testid="member-role">
                  {m.role === "viewer" ? "Сделать соавтором" : "Сделать читателем"}
                </button>
              </form>
            ) : null}
            {m.role !== "owner" && (m.me || (membersOk && owner)) ? (
              <form action={removeMemberAction}>
                <input type="hidden" name="family" value={id} />
                <input type="hidden" name="member" value={m.accountId} />
                <button type="submit" className={secondary} data-testid="member-remove">
                  {m.me ? "Выйти из книги" : "Снять доступ"}
                </button>
              </form>
            ) : null}
          </li>
        ))}
        <li className="flex flex-col gap-1 rounded-card border border-line p-3" data-testid="member" data-role="narrator">
          <p className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-ink">Все, у кого есть ссылка семьи</span>
            <span className="text-sm text-muted">{NARRATOR_LABEL}</span>
          </p>
          <p className="text-sm text-ink-soft">Записывают рассказы, читают книгу, правят свои истории и написание имён. Оплата, приглашения и архив — только в аккаунте.</p>
        </li>
      </ul>
      {people.invites.length > 0 && (
        <ul className="flex flex-col gap-2" data-testid="invites-list">
          {people.invites.map((v) => (
            <li key={v.id} className="flex flex-col gap-2 rounded-card border border-line p-3" data-testid="invite">
              <p className="text-ink">
                {v.masked ?? "Приглашение"}{" "}
                <span className="text-sm text-muted">
                  — {ROLE_LABEL[v.role]}, ждём ответа до {dayRu(v.expiresAt)}
                </span>
              </p>
              {membersOk ? (
                <form action={revokeInviteAction}>
                  <input type="hidden" name="family" value={id} />
                  <input type="hidden" name="invite" value={v.id} />
                  <button type="submit" className={secondary} data-testid="invite-revoke">
                    Отменить приглашение
                  </button>
                </form>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {membersOk ? (
        <>
          <p className="text-ink-soft">
            Соавтор записывает и правит книгу вместе с вами, приглашает родных и скачивает архив; читатель только читает и слушает. Оплачивать,
            удалять книгу и снимать доступ может только владелец. Мы пришлём на почту приглашённого код — без ссылки на книгу.
          </p>
          {!fresh ? <p className="text-sm text-muted">Перед приглашением попросим подтвердить вход кодом из письма.</p> : null}
          <InviteForm familyId={id} action={inviteAction} />
        </>
      ) : (
        <p className="text-sm text-ink-soft">Приглашать в книгу могут владелец и соавторы.</p>
      )}
    </section>
  );
}

async function CabinetSections({ id, rights, fresh, d }: { id: string; rights: Rights; fresh: boolean; d: NonNullable<ReturnType<typeof cabinetDeps>> }) {
  const { owner } = rights;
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
    <p className="text-sm text-muted">Перед этим действием попросим подтвердить вход кодом из письма — так книгу защищает только ваша почта.</p>
  ) : null;

  return (
    <>
      <section id="pay" className={card} aria-labelledby="pay-h" data-testid="cabinet-pay">
        <h2 id="pay-h" className="font-serif text-2xl">
          Оплата
        </h2>
        {orders.length === 0 ? (
          <p className="text-ink-soft">Оплат пока не было. Когда вы что-то купите, здесь появятся заказы и чеки.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {orders.map((o) => (
              <OrderItem key={o.id} o={o} id={id} owner={owner} />
            ))}
          </ul>
        )}
        <p className="text-sm text-muted" data-testid="refund-rule">
          Возврат: деньги вернём полностью в течение 14 дней после оплаты, если книга ещё не собрана; за печать — пока заказ не передан в
          типографию. Это черновик правила — точные условия появятся в оферте.
        </p>
      </section>

      {rights.exportOk && (
        <section id="export" className={card} aria-labelledby="export-h" data-testid="cabinet-export">
          <h2 id="export-h" className="font-serif text-2xl">
            Экспорт книги
          </h2>
          <p className="text-ink-soft">
            Соберём архив: книга в PDF (если уже собрана), тексты глав на всех языках, записи рассказов и семейное древо. Ссылка на скачивание
            будет здесь {EXPORT_KEEP_DAYS} дней, а на почту придёт письмо, когда архив будет готов.
          </p>
          {link ? (
            <a href={link.url} className={primary} data-testid="export-download" rel="noreferrer">
              Скачать архив (до {dayRu(link.until)})
            </a>
          ) : exp.kind === "pending" ? (
            <p className="rounded-card bg-paper-deep p-4 text-ink" data-testid="export-pending">
              {exp.pct === null
                ? "Собираем архив — обычно это несколько минут. Обновите страницу чуть позже."
                : `Собираем архив: ${exp.pct}% (файлов ${exp.done} из ${exp.total}). Страницу можно закрыть — пришлём письмо, когда архив будет готов.`}
            </p>
          ) : exp.kind === "failed" ? (
            <p role="alert" className="rounded-card border border-danger/40 bg-paper-deep p-4 text-ink" data-testid="export-failed" data-reason={exp.reason}>
              {EXPORT_FAILED_TEXT[exp.reason]}
            </p>
          ) : null}
          {reauthHint}
          <form action={requestExportAction}>
            <input type="hidden" name="family" value={id} />
            <button type="submit" className={link ? secondary : primary} data-testid="export-request">
              {link || exp.kind === "failed" ? (link ? "Собрать архив заново" : "Попробовать ещё раз") : "Собрать архив"}
            </button>
          </form>
        </section>
      )}

      {rights.linkOk && (
        <section id="link" className={card} aria-labelledby="link-h" data-testid="cabinet-link">
          <h2 id="link-h" className="font-serif text-2xl">
            Ссылка для родных
          </h2>
          {deletion?.isDemo ? (
            <p className="text-ink-soft">Это демонстрационная книга — её ссылку сменить нельзя.</p>
          ) : deletion?.scheduledAt ? (
            <p className="text-ink-soft">Пока книга удаляется, ссылка не открывается. Отмените удаление — и при желании выпустите новую ссылку.</p>
          ) : (
            <>
              <p className="text-ink-soft">
                Если ссылка на книгу попала не к тем людям, выпустите новую: прежняя ссылка и QR-коды с ней перестанут открывать книгу. Рассказы,
                главы и голос останутся на месте — новую ссылку нужно будет отправить родным ещё раз.
              </p>
              {reauthHint}
              <OwnerLinkForm familyId={id} action={reissueOwnerLinkAction} />
            </>
          )}
        </section>
      )}

      {owner && flag("regions_v1") ? (
        // А6-2 (#1115, решение Данила 11.12): переезд книги в другой регион владелец не запускает сам — только заявкой в поддержку
        <section id="region" className={card} aria-labelledby="region-h" data-testid="cabinet-region">
          <h2 id="region-h" className="font-serif text-2xl">
            Где хранится книга
          </h2>
          <p className="text-ink-soft">
            Нужно перенести книгу в другую страну хранения? Напишите нам — команда перевезёт её сама: запись закроется на 5–15 минут, ничего не
            потеряется, а прежняя копия будет уничтожена через 14 дней.
          </p>
        </section>
      ) : null}

      <section id="delete" className={card} aria-labelledby="delete-h" data-testid="cabinet-delete">
        <h2 id="delete-h" className="font-serif text-2xl">
          Удаление книги
        </h2>
        {deletion?.scheduledAt ? (
          <>
            <p className="rounded-card border border-danger/40 bg-paper-deep p-4 text-ink" data-testid="deletion-scheduled">
              Книга будет удалена <b>{dayRu(deleteOnFor(deletion.scheduledAt))}</b>
              {deletion.by === "operator" ? " — по вашему обращению в поддержку" : ""}. Пока идёт удаление, книга по ссылке не открывается.
            </p>
            {owner ? (
              <form action={cancelDeletionAction}>
                <input type="hidden" name="family" value={id} />
                <button type="submit" className={primary} data-testid="deletion-cancel">
                  Отменить удаление
                </button>
              </form>
            ) : (
              <p className="text-ink-soft">Отменить удаление может владелец книги.</p>
            )}
          </>
        ) : owner ? (
          deletion?.isDemo ? (
            <p className="text-ink-soft">Это демонстрационная книга — её удалить нельзя.</p>
          ) : printing ? (
            <p className="rounded-card bg-paper-deep p-4 text-ink" data-testid="deletion-in-print">
              {IN_PRINT_DELETE_RU}
            </p>
          ) : (
            <>
              <p className="text-ink-soft">
                Мы удалим всё: рассказы, голос, главы, фотографии и древо. После запроса будет {DELETION_GRACE_DAYS} дней, чтобы передумать, — потом
                восстановить книгу будет нельзя. Сначала можно скачать архив.
              </p>
              {reauthHint}
              <form action={scheduleDeletionAction} className="flex flex-col gap-3">
                <input type="hidden" name="family" value={id} />
                <label className="flex min-h-12 items-start gap-3 text-ink">
                  <input type="checkbox" name="confirm" value="yes" required className="mt-1 size-6 shrink-0" data-testid="deletion-confirm" />
                  Я понимаю, что через {DELETION_GRACE_DAYS} дней книгу нельзя будет восстановить
                </label>
                <button type="submit" className={danger} data-testid="deletion-request">
                  Удалить книгу
                </button>
              </form>
            </>
          )
        ) : (
          <p className="text-ink-soft">Удалить книгу может только её владелец.</p>
        )}
      </section>

      {owner && (
        <section id="log" className={card} aria-labelledby="log-h" data-testid="cabinet-log">
          <h2 id="log-h" className="font-serif text-2xl">
            Журнал доступа
          </h2>
          <p className="text-ink-soft">
            Здесь видно каждый раз, когда сотрудник сервиса открывал вашу книгу или что-то в ней менял: когда, кто по роли и зачем. Без вашего
            обращения мы книгу не открываем. Тут же — кто и когда приглашал в книгу, принимал приглашение и снимал доступ.
          </p>
          {log.length === 0 ? (
            <p className="rounded-card bg-paper-deep p-4 text-ink" data-testid="log-empty">
              Записей нет: никто из сотрудников вашу книгу не открывал, приглашений и снятия доступа не было.
            </p>
          ) : (
            <ul className="flex flex-col gap-2" data-testid="log-rows">
              {log.map((r, i) => (
                <li key={i} className="flex flex-col gap-1 rounded-card bg-paper-deep p-3 text-sm">
                  <span className="text-muted">{dateTimeRu(r.at)}</span>
                  <span className="text-ink">
                    <b>{ACTOR_RU[r.actor_kind] ?? "Сервис"}</b> {LOG_ACTION_RU[r.action] ?? "выполнил действие сервиса"}
                    {resourceRu(r.resource) ? ` (${resourceRu(r.resource)})` : ""}
                  </span>
                  {reasonRu(r.reason_code) && <span className="text-ink-soft">Причина: {reasonRu(r.reason_code)}</span>}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </>
  );
}

function OrderItem({ o, id, owner }: { o: CabinetOrder; id: string; owner: boolean }) {
  const demo = o.mode === "demo";
  // S3d (#1015): статус печатной книги; после передачи в типографию возврат за печать не принимаем (Р13)
  const print = printStatusOf(o);
  const printLocked = print === "sent_to_print" || print === "shipped";
  return (
    <li className="flex flex-col gap-2 rounded-card border border-line p-4" data-testid="order" data-order={o.number}>
      <p className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-semibold text-ink">Заказ № {o.number}</span>
        <span className="text-sm text-muted">{ORDER_STATUS_RU[o.status] ?? o.status}</span>
      </p>
      <p className="text-ink">{orderTitle(o.items)}</p>
      {print && print !== "draft" ? (
        <p className="text-sm text-ink-soft" data-testid="print-status" data-print-status={print}>
          Печать: {PRINT_STATUS_RU[print]}
        </p>
      ) : null}
      <p className="text-ink">
        {formatKzt(o.amount_kzt)}
        {o.discount_kzt > 0 ? <span className="text-sm text-muted"> (скидка и зачёт {formatKzt(o.discount_kzt)})</span> : null}
        {o.paid_at ? <span className="text-sm text-muted"> · {dayRu(o.paid_at)}</span> : null}
      </p>
      {o.status === "paid" || o.status === "partially_refunded" || o.status === "refunded" ? (
        <details className="text-sm" data-testid="receipt">
          <summary className="min-h-12 cursor-pointer py-3 text-ink-soft underline underline-offset-4">{demo ? "Демо-чек" : "Чек"}</summary>
          <div className="flex flex-col gap-1 rounded-card bg-paper-deep p-3 text-ink">
            {demo && <p className="text-muted">Демо-оплата: деньги не списывались. Настоящий чек появится с подключением оплаты.</p>}
            <p>Чек № {o.number}</p>
            {o.items.map((it, i) => (
              <p key={i}>
                • {it.title ?? "Позиция"}
                {typeof it.totalKzt === "number" ? ` — ${formatKzt(it.totalKzt)}` : ""}
              </p>
            ))}
            {o.discount_kzt > 0 && <p>Скидка и зачёт: −{formatKzt(o.discount_kzt)}</p>}
            <p className="font-semibold">Итого: {formatKzt(o.amount_kzt)}</p>
            {o.status === "partially_refunded" && o.refunded_kzt > 0 && <p>Возвращено {formatKzt(o.refunded_kzt)} — книга и права остаются</p>}
            {o.refunded_at && <p>Деньги возвращены {dayRu(o.refunded_at)}</p>}
          </div>
        </details>
      ) : null}
      {o.refund_requested_at && (o.status === "paid" || o.status === "partially_refunded") ? (
        <p className="rounded-card bg-paper-deep p-3 text-sm text-ink" data-testid="refund-requested">
          Заявка на возврат отправлена {dayRu(o.refund_requested_at)}. Мы ответим на почту.
        </p>
      ) : owner && (o.status === "paid" || o.status === "partially_refunded") && printLocked ? (
        <p className="text-sm text-muted" data-testid="refund-locked">
          {IN_PRINT_REFUND_RU}
        </p>
      ) : owner && (o.status === "paid" || o.status === "partially_refunded") ? (
        <details className="text-sm">
          <summary className="min-h-12 cursor-pointer py-3 text-ink-soft underline underline-offset-4" data-testid="refund-open">
            Запросить возврат
          </summary>
          <form action={requestRefundAction} className="flex flex-col gap-3 rounded-card bg-paper-deep p-3">
            <input type="hidden" name="family" value={id} />
            <input type="hidden" name="order" value={o.id} />
            <label className="flex flex-col gap-2 text-ink">
              Почему хотите вернуть деньги?
              <select name="reason" required defaultValue="" className={field} data-testid="refund-reason">
                <option value="" disabled>
                  Выберите причину…
                </option>
                {REFUND_REQUEST_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {REFUND_REQUEST_RU[r]}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className={secondary} data-testid="refund-send">
              Отправить заявку
            </button>
            <p className="text-muted">Заявку рассмотрит сотрудник поддержки и ответит на почту. Деньги вернутся тем же способом, каким вы платили.</p>
          </form>
        </details>
      ) : null}
    </li>
  );
}
