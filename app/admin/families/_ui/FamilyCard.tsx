// Карточка семьи в /admin/families. А1е (принцип приватности №1): у не-демо семьи — псевдоним вместо имени, без ссылок с
// токеном; «Показать данные семьи» с обязательной причиной (журнал access_log + тревога в бот) открывает имя и ссылки
// на 15 минут. Без server action внутри (они приходят пропсами) — компонент рисуется в тесте-стороже
// (_ui/FamilyCard.test.ts): фикстура с именем и токеном → в HTML их нет, кроме демо и раскрытых.
// А1б: «Перевыпустить ссылку» (./ReissueForm) — у любой семьи, включая демо; новая ссылка показывается один раз.
import { Fragment } from "react";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { Badge, fmtUsd, inputCls } from "@/components/admin/ui";
import { flagValues, FLAG_NAMES, FLAGS, isLabOff } from "@/lib/flags";
import { formatKzt } from "@/lib/payments/plans";
import { REASON_CODES, REASON_RU, REVEAL_MINUTES } from "@/lib/privacy/config";
import { gapsLabel, priceLabel, type AdminFamily, type FamilyPrice } from "../_lib/families";
import { REFUND_REASONS, REFUND_REASON_RU } from "../_lib/refund";
import { DELETE_REASONS, DELETE_REASON_RU } from "@/app/account/_lib/labels";
import { ReissueForm, type ReissueState } from "./ReissueForm";

type Action = (fd: FormData) => void | Promise<void>;
type ReissueAction = (prev: ReissueState, fd: FormData) => Promise<ReissueState>;

const BOOK: Record<AdminFamily["book"]["status"], { label: string; tone: "ok" | "near" | "over" | "off" | "info" }> = {
  none: { label: "нет книги", tone: "off" },
  draft: { label: "черновик", tone: "info" },
  building: { label: "собирается", tone: "near" },
  ready: { label: "готова", tone: "ok" },
  failed: { label: "ошибка сборки", tone: "over" },
};

const date = (iso: string) =>
  new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Almaty", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

const link = "flex min-h-12 items-center rounded-button border border-line bg-paper px-4 text-sm";

/**
 * #871: кнопки флагов (≈ 9–35 на карточку × 65+ семей) — в закрытом <details>: закрытый блок браузер не раскладывает и не рисует,
 * пока его не откроют, поэтому слабый телефон не раскладывает сотни кнопок на каждое обновление страницы. В HTML они остаются
 * (серверный рендер тот же), после действия блок этой семьи открыт (`labsOpen`, ?lab=<id>) — чтобы переключить следующий флаг.
 */
function LabToggles({ f, returnTo, labAction, open }: { f: AdminFamily; returnTo: string; labAction: Action; open: boolean }) {
  // #587: глобальные флаги семьёй не включаются — кнопок для них нет
  const names = FLAG_NAMES.filter((n) => FLAGS[n].scope !== "global");
  if (names.length === 0) return null;
  // #868: одна форма на карточку, флаг и действие — в name/value нажатой кнопки (см. labAction)
  const onCount = names.filter((n) => f.labs.includes(n) || Boolean(FLAGS[n].v2plus && !isLabOff(f.labs, n))).length;
  return (
    <details className="disclosure text-sm" data-labs={f.id} open={open || undefined}>
      <summary className="flex min-h-12 cursor-pointer items-center underline-offset-4 hover:underline">
        Флаги семьи · включено {onCount} из {names.length}
      </summary>
      <ActionForm action={labAction} className="disclosure-body flex flex-wrap gap-2">
      <input type="hidden" name="family" value={f.id} />
      <input type="hidden" name="return" value={returnTo} />
      {names.map((n) => {
        // флаг, включённый всем по умолчанию, у семьи включён и без записи в labs — пока нет «!имя»; «выключить» ставит «!имя»
        const on = f.labs.includes(n) || Boolean(FLAGS[n].v2plus && !isLabOff(f.labs, n));
        // «!имя» в labs — флаг выключен семье поверх окружения; кнопка снимает запрет
        if (!on && isLabOff(f.labs, n)) {
          return (
            <SubmitButton busy="save"
              key={n}
              name="lab"
              value={`clear:${n}`}
              className="flex min-h-12 items-center rounded-button border border-dashed border-line bg-paper-deep px-4 text-sm text-ink-soft"
            >
              ⊘ {n} — выключен семье, снять запрет
            </SubmitButton>
          );
        }
        return (
          <SubmitButton busy="save"
            key={n}
            name="lab"
            value={`${on ? "off" : "on"}:${n}`}
            className={`flex min-h-12 items-center rounded-button border px-4 text-sm ${on ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink"}`}
          >
            {on ? `✓ ${n} — выключить семье` : `${n} — включить семье`}
          </SubmitButton>
        );
      })}
      </ActionForm>
    </details>
  );
}

/** А1е: раскрытие до суперадминки (А5) — причина обязательна, номер обращения без ПД. */
/** S1а (флаг payments_v2): «Вернуть» оплаченный заказ orders — причина обязательна, права заказа снимаются. */
function RefundForm({ p, returnTo, refundAction, secondBook }: { p: FamilyPrice; returnTo: string; refundAction?: Action; secondBook?: boolean }) {
  if (!refundAction || !p.order?.refundable) return null;
  return (
    <details className="disclosure text-sm">
      <summary className="press min-h-12 cursor-pointer py-3 text-ink-soft">Вернуть заказ № {p.order.number}</summary>
      <ActionForm action={refundAction} className="disclosure-body flex flex-wrap items-center gap-2 rounded-card bg-paper-deep p-3">
        <input type="hidden" name="return" value={returnTo} />
        <input type="hidden" name="order" value={p.order.id} />
        <input type="hidden" name="left" value={p.order.remainingKzt} />
        <p className="w-full" data-testid="refund-question">
          {secondBook ? "Вернём покупателю до" : "Вернём покупателю"} <b>{formatKzt(p.order.remainingKzt)}</b>, платные возможности заказа закроются. Отменить возврат нельзя.
        </p>
        <select name="reason" required defaultValue="" className={inputCls}>
          <option value="" disabled>
            причина возврата
          </option>
          {REFUND_REASONS.map((r) => (
            <option key={r} value={r}>
              {REFUND_REASON_RU[r]}
            </option>
          ))}
        </select>
        <SubmitButton className="min-h-12 rounded-button border border-danger px-4 text-danger">
          {p.order.remainingKzt < p.amountKzt ? `Вернуть остаток ${formatKzt(p.order.remainingKzt)} и снять права` : "Вернуть и снять права"}
        </SubmitButton>
        {secondBook ? (
          <label className="flex min-h-12 w-full items-center gap-2 text-ink-soft">
            <input type="checkbox" name="net" value="yes" className="size-6 shrink-0" />
            Скидку второй книги проверил, сумма верная. Без отметки сначала покажем сумму
          </label>
        ) : null}
      </ActionForm>
    </details>
  );
}

/** Р6а: книгу возвращают, а зачёт за неё уже потрачен — сумму возврата решает оператор */
function RodCreditNote({ p }: { p: FamilyPrice }) {
  if (!p.rodCredit || !p.order?.refundable) return null;
  return (
    <p className="text-sm text-ink-soft">
      Скидка родне {formatKzt(p.rodCredit.kzt)} уже потрачена в заказе № {p.rodCredit.number} — учтите это в сумме возврата за книгу.
    </p>
  );
}

/** Т12 (#1126, флаг payments_v2): «Вернуть часть» — сумма ≤ остатка и причина; права остаются, пока остаток не возвращён целиком. */
function PartialRefundForm({ p, returnTo, refundAction }: { p: FamilyPrice; returnTo: string; refundAction?: Action }) {
  if (!refundAction || !p.order?.refundable || p.order.remainingKzt < 2) return null;
  return (
    <details className="disclosure text-sm" data-partial-refund={p.order.number}>
      <summary className="press min-h-12 cursor-pointer py-3 text-ink-soft">Вернуть часть заказа № {p.order.number}</summary>
      <ActionForm action={refundAction} className="disclosure-body flex flex-wrap items-center gap-2 rounded-card bg-paper-deep p-3">
        <input type="hidden" name="return" value={returnTo} />
        <input type="hidden" name="order" value={p.order.id} />
        <p className="w-full text-ink-soft">
          Можно вернуть до {formatKzt(p.order.remainingKzt - 1)}: права на книгу и допы остаются. Весь остаток — кнопкой «Вернуть» выше (права снимутся).
        </p>
        <label className="flex items-center gap-2">
          <span className="text-ink-soft">Сумма, ₸</span>
          <input name="amount" type="number" inputMode="numeric" min={1} max={p.order.remainingKzt - 1} step={1} required className={inputCls} />
        </label>
        <select name="reason" required defaultValue="" className={inputCls}>
          <option value="" disabled>
            причина возврата
          </option>
          {REFUND_REASONS.map((r) => (
            <option key={r} value={r}>
              {REFUND_REASON_RU[r]}
            </option>
          ))}
        </select>
        <SubmitButton className="min-h-12 rounded-button border border-line px-4 text-ink">
          Вернуть часть
        </SubmitButton>
      </ActionForm>
    </details>
  );
}

/** S2d (флаг accounts_v1): «Удалить по обращению» — тот же путь, что у владельца: 7 дней на отмену, запись в журнал доступа. */
function DeleteForm({ f, returnTo, deleteAction }: { f: AdminFamily; returnTo: string; deleteAction?: Action }) {
  if (!deleteAction || f.isDemo) return null;
  return (
    <details className="disclosure text-sm" data-delete={f.id}>
      <summary className="flex min-h-12 cursor-pointer items-center text-danger underline-offset-4 hover:underline">Удалить по обращению</summary>
      <ActionForm action={deleteAction} className="disclosure-body flex flex-col gap-2 rounded-card bg-paper-deep p-3">
        <input type="hidden" name="family" value={f.id} />
        <input type="hidden" name="return" value={returnTo} />
        <p className="text-ink-soft">
          Книга перестанет открываться по ссылке сразу, удалится через 7 дней (до этого — «Отменить удаление» здесь или у владельца в кабинете).
          Запись — в журнал доступа; семья её увидит.
        </p>
        <select name="reason" required defaultValue="" className={inputCls}>
          <option value="" disabled>
            причина удаления
          </option>
          {DELETE_REASONS.map((r) => (
            <option key={r} value={r}>
              {DELETE_REASON_RU[r]}
            </option>
          ))}
        </select>
        <input name="ticket" maxLength={40} placeholder="№ обращения, например #123 (без имён)" className={inputCls} />
        <input name="confirm" required autoComplete="off" placeholder={`УДАЛИТЬ ${f.id.slice(0, 8)}`} className={inputCls} />
        <SubmitButton busy="delete" className="flex min-h-12 items-center justify-center rounded-button border border-danger px-4 text-danger">
          Запланировать удаление
        </SubmitButton>
      </ActionForm>
    </details>
  );
}

function RevealForm({ f, returnTo, revealAction }: { f: AdminFamily; returnTo: string; revealAction: Action }) {
  return (
    <details className="disclosure text-sm" data-reveal={f.id}>
      <summary className="flex min-h-12 cursor-pointer items-center underline-offset-4 hover:underline">Показать данные семьи</summary>
      <ActionForm action={revealAction} className="disclosure-body flex flex-col gap-2 rounded-card bg-paper-deep p-3">
        <input type="hidden" name="family" value={f.id} />
        <input type="hidden" name="return" value={returnTo} />
        <p className="text-ink-soft">
          Имя, ссылки семьи и тексты в админке откроются на {REVEAL_MINUTES} минут. Запись — в журнал доступа (кто, когда, причина), тревога —
          сразу в бот. Открывайте только по делу.
        </p>
        <label className="flex flex-col gap-1">
          Причина
          <select name="reason" required defaultValue="" className={inputCls}>
            <option value="" disabled>
              Выберите причину…
            </option>
            {REASON_CODES.map((c) => (
              <option key={c} value={c}>
                {REASON_RU[c]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          Номер обращения или issue (необязательно; без имён и контактов)
          <input name="ticket" maxLength={40} placeholder="#123" className={inputCls} />
        </label>
        <SubmitButton busy="open" className="flex min-h-12 items-center justify-center rounded-button border border-ink bg-ink px-4 text-paper">
          Показать данные семьи
        </SubmitButton>
      </ActionForm>
    </details>
  );
}

/** А5-1 (staff_v1): break-glass вместо «Показать данные семьи» — ссылка на запрос с причиной на странице «Открыть данные семьи». */
function BreakGlassLink({ f }: { f: AdminFamily }) {
  return (
    <a className="flex min-h-12 items-center text-sm underline-offset-4 hover:underline" href={`/admin/access?family=${f.id}`} data-break-glass={f.id}>
      Запросить доступ к данным семьи на час →
    </a>
  );
}

/** А6-2 (#1115): «Отменить переезд» — пока старая копия есть (canRollback); суперадмин, причина, свежий код. */
function RollbackForm({ f, returnTo, action }: { f: AdminFamily; returnTo: string; action: Action }) {
  return (
    <ActionForm action={action} className="flex flex-col gap-2 rounded-card border border-line bg-paper p-3" data-move-rollback={f.id}>
      <input type="hidden" name="family" value={f.id} />
      <input type="hidden" name="return" value={returnTo} />
      <p className="text-ink-soft">Книга вернётся в прежний регион со всем, что записали после переезда; копия в новом регионе будет уничтожена.</p>
      <label className="flex flex-col gap-1">
        Причина отмены
        <select name="reason" required defaultValue="" className={inputCls}>
          <option value="" disabled>
            Выберите причину…
          </option>
          {REASON_CODES.map((c) => (
            <option key={c} value={c}>
              {REASON_RU[c]}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        Номер обращения (необязательно; без имён и контактов)
        <input name="ticket" maxLength={40} placeholder="#123" className={inputCls} />
      </label>
      <SubmitButton className="flex min-h-12 items-center justify-center rounded-button border border-danger bg-paper px-4 text-danger">
        Отменить переезд
      </SubmitButton>
    </ActionForm>
  );
}

/** А5-1 (staff_v1): «Перевезти семью» — суперадмин, с причиной; статус переезда; А6-2 — «Отменить переезд», пока можно. */
function MoveForm({
  f,
  returnTo,
  action,
  regions,
  status,
  rollback,
}: {
  f: AdminFamily;
  returnTo: string;
  action: Action;
  regions: readonly string[];
  status: string;
  rollback?: Action;
}) {
  return (
    <details className="disclosure text-sm" data-move={f.id}>
      <summary className="flex min-h-12 cursor-pointer items-center underline-offset-4 hover:underline">Перевезти семью</summary>
      <ActionForm action={action} className="disclosure-body flex flex-col gap-2 rounded-card bg-paper-deep p-3">
        <input type="hidden" name="family" value={f.id} />
        <input type="hidden" name="return" value={returnTo} />
        <p className="text-ink-soft" data-move-status>
          {status}
        </p>
        <label className="flex flex-col gap-1">
          Куда
          <select name="to" required className={inputCls}>
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          Причина
          <select name="reason" required defaultValue="" className={inputCls}>
            <option value="" disabled>
              Выберите причину…
            </option>
            {REASON_CODES.map((c) => (
              <option key={c} value={c}>
                {REASON_RU[c]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          Номер обращения (необязательно; без имён и контактов)
          <input name="ticket" maxLength={40} placeholder="#123" className={inputCls} />
        </label>
        <SubmitButton className="flex min-h-12 items-center justify-center rounded-button border border-ink bg-ink px-4 text-paper">
          Перевезти
        </SubmitButton>
      </ActionForm>
      {rollback ? <RollbackForm f={f} returnTo={returnTo} action={rollback} /> : null}
    </details>
  );
}

export function FamilyCard({
  f,
  returnTo,
  labAction,
  revealAction,
  reissueAction,
  refundAction,
  secondBook,
  deleteAction,
  audiobookAction,
  labsOpen = false,
  breakGlass = false,
  move,
}: {
  f: AdminFamily;
  returnTo: string;
  /** Нет права менять флаги — кнопок нет */
  labAction?: Action;
  revealAction: Action;
  /** А1б: «Перевыпустить ссылку» (и у демо). Нет — кнопки нет. */
  reissueAction?: ReissueAction;
  /** S1а: возврат заказа orders (флаг payments_v2) */
  refundAction?: Action;
  /** П2 (#1055, флаг refund_second_book): первую книгу возвращаем за вычетом скидки второй — оператор подтверждает сумму */
  secondBook?: boolean;
  /** S2d: удаление по обращению (флаг accounts_v1) */
  deleteAction?: Action;
  /** Х1 (#1567): повтор остановившейся сборки аудиокниги; возврат денег не повторяется */
  audiobookAction?: Action;
  /** #871: блок «Флаги семьи» раскрыт (после действия с флагом этой семьи) */
  labsOpen?: boolean;
  /** А5-1 (staff_v1): данные семьи — только break-glass (вместо «Показать данные семьи» на 15 мин) */
  breakGlass?: boolean;
  /** А5-1 (staff_v1): «Перевезти семью» — суперадмин; нет — кнопки нет */
  move?: { action: Action; regions: readonly string[]; status: string; rollback?: Action };
}) {
  const b = BOOK[f.book.status];
  // какие флаги действуют у семьи на этом окружении (окружение + флаги «всем» + labs с «!»)
  const values = flagValues({ familyId: f.id, labs: f.labs });
  const flagsOn = FLAG_NAMES.filter((n) => values[n] && FLAGS[n].scope !== "global");
  return (
    <li id={`family-${f.id}`} className="flex scroll-mt-4 flex-col gap-2 rounded-card border border-line bg-paper p-3" data-family={f.id} data-flags-on={flagsOn.join(" ")} data-open={f.open ? "1" : "0"}>
      <div className="flex flex-wrap items-center gap-2">
        <p className={`min-w-0 flex-1 truncate font-medium ${f.open ? "" : "font-mono"}`} data-family-label>
          {f.label}
        </p>
        <Badge tone={b.tone}>
          книга: {b.label}
          {f.book.pages ? `, ${f.book.pages} стр.` : ""}
        </Badge>
      </div>
      <p className="flex flex-wrap gap-x-3 text-sm text-ink-soft">
        <span>{f.place ?? "сами (/start)"}</span>
        {f.isDemo ? <span className="text-warning">демо</span> : null}
        {f.revealed ? <span className="text-warning">🔓 данные открыты (журнал доступа)</span> : null}
        {f.open && f.pseudo ? <span className="font-mono text-muted">{f.pseudo}</span> : null}
        <span className="font-mono text-muted">{f.shortId}</span>
        <span className="text-muted">создана {date(f.createdAt)}</span>
      </p>
      {f.labs.length > 0 ? <p className="text-sm text-ink-soft">Свои настройки функций: {f.labs.join(", ")}</p> : null}
      {/* #446: пробелы костяка — пустые обязательные пункты в начатых главах (названия пунктов банка, не ответы) */}
      {f.gaps ? (
        <p className="text-sm text-ink-soft" data-gaps={f.gaps.length}>
          Пробелы костяка: {f.gaps.length === 0 ? <b>нет</b> : <span className="text-warning">{gapsLabel(f.gaps)}</span>}
        </p>
      ) : null}
      <p className="flex flex-wrap gap-x-3 text-sm">
        <span>
          главы: <b>{f.chapters.ready}</b> готово / {f.chapters.total} всего
        </span>
        {f.chapters.failed > 0 ? <span className="text-danger">⚠ ошибка {f.chapters.failed}</span> : null}
        {f.aiUsd > 0 ? <span className="text-ink-soft">ИИ {fmtUsd(f.aiUsd)}</span> : null}
      </p>
      <p className="text-sm">
        <span className="text-muted">Цена книги: </span>
        {f.price ? (
          <>
            <b>{priceLabel(f.price)}</b> <span className="text-muted">· {f.price.status}</span>
          </>
        ) : (
          <span className="text-muted">не выбран</span>
        )}
      </p>
      {f.price ? <RodCreditNote p={f.price} /> : null}
      {f.price ? <RefundForm p={f.price} returnTo={returnTo} refundAction={refundAction} secondBook={secondBook} /> : null}
      {f.price ? <PartialRefundForm p={f.price} returnTo={returnTo} refundAction={refundAction} /> : null}
      {f.addons.length > 0 ? (
        <p className="text-sm">
          <span className="text-muted">Отдельные покупки: </span>
          {f.addons.map((a, i) => (
            <span key={i}>
              {i > 0 ? "; " : ""}
              <b>{priceLabel(a)}</b> <span className="text-muted">· {a.status}</span>
            </span>
          ))}
        </p>
      ) : null}
      {f.addons.map((a, i) => (
        <Fragment key={i}>
          <RefundForm p={a} returnTo={returnTo} refundAction={refundAction} secondBook={secondBook} />
          <PartialRefundForm p={a} returnTo={returnTo} refundAction={refundAction} />
        </Fragment>
      ))}
      {f.links ? (
        <div className="flex flex-wrap gap-2">
          <a className={link} href={f.links.family}>
            Семья и главы
          </a>
          <a className={link} href={f.links.book}>
            Книга
          </a>
          <a className={link} href={f.links.names}>
            Словарь имён
          </a>
        </div>
      ) : breakGlass ? (
        <BreakGlassLink f={f} />
      ) : (
        <RevealForm f={f} returnTo={returnTo} revealAction={revealAction} />
      )}
      {move && !f.isDemo ? <MoveForm f={f} returnTo={returnTo} action={move.action} regions={move.regions} status={move.status} rollback={move.rollback} /> : null}
      {reissueAction ? <ReissueForm familyId={f.id} action={reissueAction} /> : null}
      {audiobookAction ? (
        <ActionForm action={audiobookAction}>
          <input type="hidden" name="family" value={f.id} />
          <input type="hidden" name="return" value={returnTo} />
          <SubmitButton className="flex min-h-12 items-center text-sm underline-offset-4 hover:underline">
            Собрать аудиокнигу ещё раз
          </SubmitButton>
        </ActionForm>
      ) : null}
      <DeleteForm f={f} returnTo={returnTo} deleteAction={deleteAction} />
      {labAction ? <LabToggles f={f} returnTo={returnTo} labAction={labAction} open={labsOpen} /> : null}
    </li>
  );
}
