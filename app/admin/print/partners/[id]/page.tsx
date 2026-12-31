// П3 (docs/v3/PRINT.md §5–§7): карточка партнёра — состояние, страны и приоритет, люди и просмотр кабинета, тарифы, требования к файлу, журнал.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Confirm } from "@/components/admin/Confirm";
import { Badge, btnCls, btnGhostCls, Card, inputCls, Notice, Section } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { one, SuperShell, type Search } from "@/app/admin/_ui/SuperShell";
import { printAdmin } from "@/lib/db/print/admin";
import { GATE_REGION_OPTIONS } from "@/lib/family-region";
import { quiet } from "@/lib/print/admin/gate";
import { tariffHref } from "@/lib/print/admin/missing";
import type { PartnerCard } from "@/lib/print/admin/store";
import { viewedPartner } from "@/lib/print/admin/view-cabinet";
import { tariffStates } from "@/lib/print/admin/tariff-state";
import { count, country, isCountry, KIND, PARTNER_STATUS, PARTNER_STATUS_HINT } from "@/lib/print/admin/words";
import { whoWas } from "@/lib/print/admin/who";
import { printStaffPage } from "@/lib/print/gate";
import { printInvites } from "@/lib/print/partner/invites";
import { isPartnerId } from "@/lib/print/partners";
import { printRules } from "@/lib/print/price/settings";
import { HOME_COUNTRY, PRINT_KINDS, type PartnerStatus } from "@/lib/print/types";
import { Fact, Field, Journal, NumberField } from "../../prices/_ui/parts";
import { countryAction, inviteAction, openCabinetAction, savePartnerAction, statusAction } from "../actions";
import { Viewing } from "../_ui/Viewing";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Партнёр · админка · Книга семьи", robots: { index: false, follow: false } };

const TONE = { active: "ok", draft: "info", paused: "near", closed: "off" } as const satisfies Record<PartnerStatus, string>;

/** Где «По тарифу» держится только на этом партнёре: пауза закроет там оплату. */
async function closesPrice(me: PartnerCard, all: readonly PartnerCard[]): Promise<string[]> {
  const rules = printRules();
  if (!rules || me.partner.status !== "active") return [];
  const out: string[] = [];
  for (const c of me.countries.filter((x) => x.active)) {
    const other = all.some((p) => p.partner.id !== me.partner.id && p.partner.status === "active" && p.countries.some((x) => x.active && x.country === c.country && x.kind === c.kind));
    if (!other && (await rules.live("family", c.country, c.kind))?.mode === "tariff") out.push(`${country(c.country)}, «${KIND[c.kind]}»`);
  }
  return out;
}

export default async function AdminPrintPartnerPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Search }) {
  await printStaffPage("print_partners");
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!isPartnerId(id)) notFound();
  const store = printAdmin();
  const all = await quiet("партнёры", async () => (await store?.partners()) ?? null);
  const me = all?.find((c) => c.partner.id === id);
  if (all && !me) notFound();
  if (!all || !me) {
    return (
      <SuperShell title="Партнёр" ok={one(sp.ok)} err={one(sp.err)}>
        <Notice tone="err">Карточку сейчас не прочитать. Обновите страницу через минуту.</Notice>
      </SuperShell>
    );
  }
  const p = me.partner;
  const [lines, who, closes, tariffs, viewing] = await Promise.all([
    quiet("журнал", async () => (await store?.journal({ partnerId: id, limit: 30 })) ?? null),
    whoWas(),
    quiet("режимы цены", () => closesPrice(me, all)),
    quiet("тарифы", () => tariffStates([me])),
    viewedPartner(),
  ]);
  const live = me.countries.filter((c) => c.active);
  const steps = [
    { done: live.length > 0, text: "Выбрать страну и вид книги", href: "#countries" },
    { done: me.members.manager > 0, text: me.invites ? "Руководитель ещё не вошёл по приглашению" : "Пригласить руководителя", href: "#cabinet" },
    { done: Boolean(tariffs?.some((t) => t.live)), text: "Согласовать тариф", href: "#tariffs" },
    { done: p.status === "active", text: "Включить партнёра", href: "#state" },
  ];
  const left = steps.filter((s) => !s.done);
  const hidden = { partner: p.id };
  return (
    <SuperShell title={p.name} ok={one(sp.ok)} err={one(sp.err)}>
      <Link href="/admin/print/partners" className="inline-flex min-h-12 items-center text-ink-soft underline underline-offset-4">
        Все партнёры
      </Link>
      <Viewing name={viewing === p.id ? p.name : null} />

      {left.length && p.status !== "closed" ? (
        <Section title="Что осталось до первого заказа">
          <ul className="flex flex-col" data-testid="partner-steps">
            {steps.map((s) => (
              <li key={s.href} className="flex min-h-12 items-center gap-3 border-b border-line last:border-b-0">
                <Badge tone={s.done ? "ok" : "near"}>{s.done ? "Готово" : "Ждёт"}</Badge>
                {s.done ? <span className="text-muted">{s.text}</span> : <a href={s.href} className="text-ink underline underline-offset-4">{s.text}</a>}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section id="state" title="Состояние">
        <div className="flex flex-col items-start gap-2" data-testid="partner-state" data-status={p.status}>
          <Badge tone={TONE[p.status]}>{PARTNER_STATUS[p.status]}</Badge>
          <p className="text-ink-soft">{PARTNER_STATUS_HINT[p.status]}</p>
          {p.pauseReason ? <p className="text-ink">Причина: {p.pauseReason}</p> : null}
        </div>
        {p.status === "draft" || p.status === "paused" ? (
          <ActionForm action={statusAction}>
            <input type="hidden" name="partner" value={p.id} />
            <input type="hidden" name="to" value="active" />
            <SubmitButton className={btnCls} data-testid="partner-activate">
              {p.status === "draft" ? "Включить партнёра" : "Снять с паузы"}
            </SubmitButton>
          </ActionForm>
        ) : null}
        {p.status === "active" || p.status === "closed" ? (
          <Confirm
            action={statusAction}
            fields={{ ...hidden, to: "paused" }}
            label={p.status === "active" ? "Поставить на паузу" : "Открыть снова"}
            yes={p.status === "active" ? "Да, на паузу" : "Да, открыть на паузе"}
            testId="partner-pause"
            question={
              p.status === "active" ? (
                <>
                  <span>Новых заказов партнёр не получит. Начатые закончит ({me.openOrders}). Паузу можно снять в любой момент.</span>
                  {closes?.length ? <span className="text-danger">Цена «по тарифу» держится только на этом партнёре: оплата печати закроется — {closes.join("; ")}.</span> : null}
                </>
              ) : (
                <span>Партнёр снова увидит кабинет. Заказы пойдут, когда вы снимете паузу.</span>
              )
            }
          >
            <Field label="Причина" hint="Её увидит партнёр в кабинете.">
              <input name="reason" required maxLength={300} className={inputCls} />
            </Field>
          </Confirm>
        ) : null}
        {p.status !== "closed" ? (
          me.openOrders ? (
            <p className="text-sm text-muted">Закрыть партнёра можно, когда у него не останется заказов. Сейчас: {count(me.openOrders, "заказ", "заказа", "заказов")}.</p>
          ) : (
            <Confirm
              action={statusAction}
              fields={{ ...hidden, to: "closed" }}
              label="Закрыть партнёра"
              yes="Да, закрыть"
              testId="partner-close"
              question={
                <>
                  <span>У партнёра останутся только история и расчёты. Открыть снова можно.</span>
                  {closes?.length ? <span className="text-danger">Оплата печати «по тарифу» закроется: {closes.join("; ")}.</span> : null}
                </>
              }
            />
          )
        ) : null}
      </Section>

      <Section id="countries" title="Страны и приоритет" hint="Заказ получает работающий партнёр с наименьшим числом. У двух партнёров поставьте 10 и 20: второй подстрахует первого.">
        {me.countries.length ? (
          <ul className="flex flex-col gap-3" data-testid="partner-countries">
            {me.countries.map((c) => (
              <li key={`${c.country}-${c.kind}`} data-country={c.country} data-kind={c.kind}>
                <Card>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-ink">
                      {country(c.country)}, «{KIND[c.kind]}»
                    </span>
                    <Badge tone={c.active ? "ok" : "off"}>{c.active ? "Печатает" : "Выключено"}</Badge>
                  </div>
                  <ActionForm action={countryAction} className="mt-3 flex flex-wrap items-end gap-2">
                    <input type="hidden" name="partner" value={p.id} />
                    <input type="hidden" name="country" value={c.country} />
                    <input type="hidden" name="kind" value={c.kind} />
                    <div className="w-32">
                      <NumberField label="Приоритет" name="priority" value={c.priority} required />
                    </div>
                    <SubmitButton busy="save" name="active" value={c.active ? "yes" : "no"} className={btnGhostCls}>
                      Сохранить
                    </SubmitButton>
                    <SubmitButton name="active" value={c.active ? "no" : "yes"} className={btnGhostCls}>
                      {c.active ? "Выключить" : "Включить"}
                    </SubmitButton>
                  </ActionForm>
                </Card>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-ink-soft">Стран пока нет: заказы этому партнёру не пойдут.</p>
        )}
        <ActionForm action={countryAction} className="flex flex-col gap-3 border-t border-line pt-4" data-testid="country-add">
          <input type="hidden" name="partner" value={p.id} />
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Страна" hint="Код из двух букв: KZ, KG, UZ. Начните писать — подскажем.">
              <input name="country" defaultValue={me.countries.length ? "" : HOME_COUNTRY} required minLength={2} maxLength={2} autoCapitalize="characters" autoComplete="off" list="print-countries" className={inputCls} />
              <datalist id="print-countries">
                {GATE_REGION_OPTIONS.filter((r) => isCountry(r.id)).map((r) => (
                  <option key={r.id} value={r.id}>
                    {country(r.id)}
                  </option>
                ))}
              </datalist>
            </Field>
            <Field label="Вид книги">
              <select name="kind" className={inputCls} defaultValue={me.countries.some((c) => c.kind === "standard") ? "full" : "standard"}>
                {PRINT_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {KIND[k]}
                  </option>
                ))}
              </select>
            </Field>
            <NumberField label="Приоритет" hint="Меньше — раньше" name="priority" value={10} required />
          </div>
          <SubmitButton busy="add" className={btnGhostCls}>
            Добавить страну
          </SubmitButton>
        </ActionForm>
      </Section>

      <Section id="tariffs" title="Тарифы" hint="Цена партнёра — на страну и вид книги. Менять её можно только обоюдно.">
        {!me.countries.length ? (
          <p className="text-ink-soft">Сначала добавьте страну: тариф согласуют для неё.</p>
        ) : !tariffs ? (
          <p className="text-ink-soft">Согласование цены ещё не подключено.</p>
        ) : (
          <ul className="flex flex-col" data-testid="partner-tariffs">
            {me.countries.map((c) => {
              const t = tariffs.find((x) => x.country === c.country && x.kind === c.kind);
              return (
                <li key={`${c.country}-${c.kind}`} className="border-b border-line last:border-b-0">
                  <Link href={tariffHref(p.id, c.country, c.kind)} className="flex min-h-14 flex-wrap items-center justify-between gap-2 py-2">
                    <span className="text-ink underline underline-offset-4">
                      {country(c.country)}, «{KIND[c.kind]}»
                    </span>
                    <span className="flex flex-wrap gap-1">
                      {t?.live ? <Badge tone="ok">Действует</Badge> : <Badge tone="near">Нет тарифа</Badge>}
                      {t?.waiting === "partner" ? <Badge tone="near">Ждёт нашего ответа</Badge> : t?.waiting === "us" ? <Badge tone="info">Ждём партнёра</Badge> : null}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      <Section id="cabinet" title="Кабинет и люди">
        <dl>
          <Fact name="Руководителей">{me.members.manager}</Fact>
          <Fact name="Сотрудников">{me.members.staff}</Fact>
          <Fact name="Приглашений без ответа">
            <span data-testid="partner-invites">{me.invites}</span>
          </Fact>
        </dl>
        {p.status === "closed" ? null : printInvites() ? (
          <ActionForm action={inviteAction} className="flex flex-col gap-3">
            <input type="hidden" name="partner" value={p.id} />
            <Field label="Почта руководителя" hint="Придёт письмо со ссылкой на 7 дней. Своих сотрудников руководитель приглашает сам.">
              <input type="email" name="email" required maxLength={200} autoComplete="off" className={inputCls} data-testid="invite-email" />
            </Field>
            <SubmitButton busy="send" className={btnCls} data-testid="invite-send">
              Отправить приглашение
            </SubmitButton>
          </ActionForm>
        ) : (
          <p className="text-ink-soft">Приглашения в кабинет ещё не подключены.</p>
        )}
        <ActionForm action={openCabinetAction} className="flex flex-col items-start gap-2 border-t border-line pt-4">
          <input type="hidden" name="partner" value={p.id} />
          <SubmitButton busy="open" className={btnGhostCls} data-testid="open-cabinet">
            Открыть кабинет партнёра
          </SubmitButton>
          <span className="text-sm text-muted">Только посмотреть, на час: кнопок партнёра не будет. Вход запишется в журнал.</span>
        </ActionForm>
      </Section>

      <Section id="file" title="Карточка и требования к файлу" hint="По этим размерам собираем файл для типографии. Числа даст сам партнёр.">
        <ActionForm action={savePartnerAction} className="flex flex-col gap-4">
          <input type="hidden" name="partner" value={p.id} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Название">
              <input name="name" defaultValue={p.name} required maxLength={80} className={inputCls} />
            </Field>
            <Field label="Валюта расчётов" hint={me.hasTariffs ? "Тариф уже есть, валюту не меняем." : undefined}>
              <input name="currency" defaultValue={p.currency} readOnly={me.hasTariffs} required minLength={3} maxLength={3} className={inputCls} />
            </Field>
            <NumberField label="Ширина, мм" name="trimWidthMm" value={p.spec.trimWidthMm} required />
            <NumberField label="Высота, мм" name="trimHeightMm" value={p.spec.trimHeightMm} required />
            <NumberField label="Вылеты, мм" hint="Запас по краям под обрез" name="bleedMm" value={p.spec.bleedMm} required />
            <NumberField label="Кратность страниц" hint="Блок дополним пустыми до этого числа" name="pageMultiple" value={p.spec.pageMultiple} required />
            <NumberField label="Толщина листа, мкм" hint="Из неё считаем корешок" name="sheetUm" value={p.spec.sheetUm} required />
            <NumberField label="Надбавка на обложку, мкм" name="coverUm" value={p.spec.coverUm} required />
            <NumberField label="Точек на дюйм" hint="Меньше — предупредим семью о фото" name="imageDpi" value={p.spec.imageDpi} required />
          </div>
          <Field label="Заметка о файле" hint="Профиль цвета, имена файлов, что ещё просит партнёр">
            <textarea name="fileNote" defaultValue={p.fileNote ?? ""} maxLength={1000} rows={3} className={`${inputCls} py-3`} />
          </Field>
          <SubmitButton busy="save" className={btnCls}>
            Сохранить
          </SubmitButton>
        </ActionForm>
      </Section>

      <Section id="log" title="Журнал">
        <Journal lines={lines} who={who} />
      </Section>
    </SuperShell>
  );
}
