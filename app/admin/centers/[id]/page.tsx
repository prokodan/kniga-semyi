// Ц2 (флаг centers_v1, docs/v3/CENTERS.md §5.7, §6, §12.5): один центр глазами команды — состояние и числа, вход в его кабинет (с причиной),
// общий PIN, начало закрытия. Имён семей, людей и адресов нет: их нет и в данных страницы.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Notice, Section, btnCls, btnGhostCls, inputCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { StatusChip } from "@/components/center/StatusChip";
import { dayIn } from "@/components/center/desk/Home";
import { AKNC, isOrgId } from "@/lib/centers/ids";
import { CENTER } from "@/lib/centers/settings";
import { STATUS } from "@/lib/centers/status";
import { requireCenterStore } from "@/lib/db/centers";
import { requireDeskStore } from "@/lib/db/centers/desk";
import { makeT } from "@/lib/i18n/translate";
import { REASON_CODES, REASON_RU, type ReasonCode } from "@/lib/privacy/config";
import { one, SuperShell, type Search } from "../../_ui/SuperShell";
import { centersPage } from "../_lib/gate";
import { openCabinetAction, setPinAction, startBalanceAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Центр · Книга семьи", robots: { index: false, follow: false } };

const REASON: Record<ReasonCode, string> = { ...REASON_RU, support_request: "обращение центра", data_repair: "настройка центра" };

export default async function CenterAdminPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Search }) {
  await centersPage();
  const { id } = await params;
  const org = isOrgId(id) ? await requireCenterStore().org(id) : null;
  if (!org) notFound();
  const desk = requireDeskStore();
  const [counts, books, home, sp] = await Promise.all([desk.counts(id), requireCenterStore().books(id), desk.home(id, dayIn(org.tz)), searchParams]);
  const canDrop = counts.managers > 0 && counts.tablets > 0;
  const numbers: [string, string | number][] = [
    ["Книг", books.length],
    ["Передано семьям", home.handed],
    ["Баланс", org.billing === "free" ? "Без баланса" : `${home.balance ?? 0} книг`],
    ["Руководителей", counts.managers],
    ["Сотрудников", counts.staff],
    ["Планшетов", counts.tablets],
  ];
  return (
    <SuperShell title={org.name} ok={one(sp.ok)} err={one(sp.err)}>
      <StatusChip status={STATUS.org[org.status]} t={makeT("ru")} />
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3" data-testid="admin-center-numbers">
        {numbers.map(([label, value]) => (
          <div key={label} className="rounded-card border border-line bg-paper p-3">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="text-xl font-semibold text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      {org.status === "review" ? (
        <Link href="/admin/centers/requests" className={btnGhostCls}>
          Открыть заявку
        </Link>
      ) : null}

      <Section title="Кабинет центра" hint="Откроется на час. Имена, рассказы и счета скрыты. Вход и каждое действие видны центру в его журнале.">
        <ActionForm action={openCabinetAction} className="flex flex-col gap-3" data-testid="admin-center-open">
          <input type="hidden" name="id" value={id} />
          <label className="flex flex-col gap-1">
            Зачем
            <select name="reason" required defaultValue="" className={inputCls}>
              <option value="" disabled>
                Выберите причину
              </option>
              {REASON_CODES.map((c) => (
                <option key={c} value={c}>
                  {REASON[c]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            Номер обращения, если есть
            <input name="ticket" maxLength={40} autoComplete="off" pattern="[A-Za-z0-9#\/._\-]{1,40}" className={inputCls} />
          </label>
          <SubmitButton busy="open" className={btnCls}>
            Открыть кабинет центра
          </SubmitButton>
        </ActionForm>
        {counts.managers === 0 ? <p className="pt-3 text-sm text-ink-soft">Руководителя ещё нет. Первого приглашает суперадмин со свежим кодом: в кабинете «Настройки» → «Сотрудники».</p> : null}
      </Section>

      {id === AKNC && org.billing === "free" && org.status === "active" ? (
        <Section title="Баланс" hint="Сейчас книги для АКНЦ бесплатны. Перевести на баланс может суперадмин со свежим кодом, один раз.">
          <details data-testid="admin-center-balance">
            <summary className="flex min-h-12 cursor-pointer items-center underline underline-offset-4">Перевести АКНЦ на баланс</summary>
            <ActionForm action={startBalanceAction} className="flex flex-col gap-3 pt-2">
              <input type="hidden" name="id" value={id} />
              <ul className="list-disc pl-5 text-ink-soft">
                <li>На балансе сразу появятся {CENTER.startBooks} книг.</li>
                <li>Каждая новая книга возьмёт одну с баланса: в начале записи отложим, после первой главы спишем.</li>
                <li>Когда книги кончатся, новую запись не начать, пока центр не купит ещё. Начатые книги допишут.</li>
                <li>За прежние книги АКНЦ ничего не спишем.</li>
                <li>Сказка и язык откроются всем книгам АКНЦ: центр покупает их себе на баланс.</li>
              </ul>
              <p className="text-ink-soft">Вернуть «бесплатно» кнопкой нельзя.</p>
              <SubmitButton className={btnGhostCls}>
                Да, перевести и добавить {CENTER.startBooks} книг
              </SubmitButton>
            </ActionForm>
          </details>
        </Section>
      ) : null}

      {id === AKNC ? (
        <Section title="Общий PIN" hint="Прежний вход АКНЦ по общему коду — в кабинет и на планшет. Ссылки, QR и книги от него не зависят.">
          <p data-testid="admin-center-pin" data-on={org.pin_login ? "1" : "0"}>
            Сейчас {org.pin_login ? "включён" : "выключен"}.
          </p>
          {org.pin_login && !canDrop ? (
            <Notice tone="info">Выключить можно, когда есть чем войти: хотя бы один руководитель с почтой и один подключённый планшет.</Notice>
          ) : (
            <details>
              <summary className="flex min-h-12 cursor-pointer items-center underline underline-offset-4">{org.pin_login ? "Выключить общий PIN" : "Включить общий PIN"}</summary>
              <ActionForm action={setPinAction} className="flex flex-col gap-3 pt-2">
                <input type="hidden" name="id" value={id} />
                <input type="hidden" name="on" value={org.pin_login ? "0" : "1"} />
                <p className="text-ink-soft">
                  {org.pin_login
                    ? "Кто сейчас вошёл по общему коду, сразу потеряет доступ к кабинету и планшету. Записи останутся. Вернуть можно этой же кнопкой."
                    : "Кабинет и планшет снова откроются по прежнему общему коду — всем, кто его знает."}
                </p>
                <SubmitButton busy="save" className={btnGhostCls}>
                  {org.pin_login ? "Да, выключить" : "Да, включить"}
                </SubmitButton>
              </ActionForm>
            </details>
          )}
        </Section>
      ) : null}

      {org.status === "active" ? (
        <Section title="Закрытие центра" hint="Книги семей не пропадут: сначала их передают семьям. Последствия — на следующем экране.">
          <Link href={`/admin/centers/${id}/leave`} className={btnGhostCls}>
            Начать закрытие
          </Link>
        </Section>
      ) : null}
    </SuperShell>
  );
}
