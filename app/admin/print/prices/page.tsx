// П3 (docs/v3/PRINT.md §3, §5; флаг print_partners_v1): цены печати — режим по странам и видам, что ждёт ответа, «уточняем цену», курсы, журнал.
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, btnCls, btnGhostCls, Card, fmtTime, inputCls, Notice, Section } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { one, SuperShell, type Search } from "@/app/admin/_ui/SuperShell";
import { printAdmin } from "@/lib/db/print/admin";
import { formatKzt } from "@/lib/payments/plans";
import { almatyDay } from "@/lib/print/admin/forms";
import { isFresh, quiet } from "@/lib/print/admin/gate";
import { missingForTariff, tariffHref } from "@/lib/print/admin/missing";
import { freshRates, ruleHref } from "@/lib/print/admin/rules-page";
import { tariffStates } from "@/lib/print/admin/tariff-state";
import { whoWas } from "@/lib/print/admin/who";
import { count, country, dateOf, KIND, MODE, reviewWord, SCOPE } from "@/lib/print/admin/words";
import { printStaffPage } from "@/lib/print/gate";
import { printRules, type PriceRuleVersion } from "@/lib/print/price/settings";
import { HOME_COUNTRY, PRICE_SCOPES, PRINT_KINDS, type PrintKind } from "@/lib/print/types";
import { recalcAction, setRateAction } from "./actions";
import { Field, FreshNote, Journal, NumberField } from "./_ui/parts";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Цены печати · админка · Книга семьи", robots: { index: false, follow: false } };

/** Курс старше — «по тарифу» в этой валюте не посчитать (docs/v3/PRINT.md §3.5). */
const RATE_DAYS = 30;

const says = (v: PriceRuleVersion | null): string =>
  !v ? "Не настроена: печать закрыта" : v.mode === "fixed" ? `${formatKzt(v.fixedKzt ?? 0)}, каждая следующая ${formatKzt(v.fixedCopyKzt ?? 0)}` : v.mode === "tariff" ? `Наша прибыль ${formatKzt(v.profitKzt)}` : "Купить печать нельзя";

export default async function AdminPrintPricesPage({ searchParams }: { searchParams: Search }) {
  const staff = await printStaffPage("print_money");
  const sp = await searchParams;
  const store = printAdmin();
  const rules = printRules();
  const cards = (await quiet("партнёры", async () => store?.partners())) ?? [];
  const countries = [...new Set([HOME_COUNTRY, ...cards.flatMap((c) => c.countries.map((x) => x.country))])];
  const [rows, tariffs, reviews, rates, interest, lines, who] = await Promise.all([
    rules
      ? quiet("режимы цены", () =>
          Promise.all(countries.flatMap((c) => PRICE_SCOPES.filter((s) => s === "family" || c === HOME_COUNTRY).flatMap((scope) => PRINT_KINDS.map(async (kind) => ({ scope, country: c, kind, live: await rules.live(scope, c, kind) }))))),
        )
      : null,
    quiet("тарифы", () => tariffStates(cards)),
    quiet("уточняем цену", async () => (await store?.reviews(50)) ?? null),
    rules ? quiet("курсы", () => rules.rates()) : null,
    quiet("ждут печать", async () => (await store?.interest()) ?? null),
    quiet("журнал", async () => (await store?.journal({ limit: 30 })) ?? null),
    whoWas(),
  ]);
  const names = new Map(cards.map((c) => [c.partner.id, c.partner.name]));
  const waiting = tariffs?.filter((t) => t.waiting === "partner") ?? [];
  const currencies = [...new Set(cards.map((c) => c.partner.currency).filter((c) => c !== "KZT"))];
  const live = rates ? freshRates(rates, RATE_DAYS) : [];
  const today = almatyDay();
  /** «По тарифу», а считать не по чему: семья платить не может, фиксированная цена сама не включится — говорим сразу, на списке */
  const stuck = (r: { country: string; kind: PrintKind; live: PriceRuleVersion | null }) =>
    r.live?.mode === "tariff" && tariffs ? missingForTariff({ ...r, cards, tariffs: tariffs.filter((t) => t.country === r.country && t.kind === r.kind), freshRates: live })[0] : undefined;
  const centerNote = rows?.some((r) => r.scope === "center" && r.live);
  return (
    <SuperShell title="Цены печати" ok={one(sp.ok)} err={one(sp.err)}>
      <FreshNote next="/admin/print/prices" fresh={isFresh(staff)} />

      {waiting.length ? (
        <Section title="Ждут вашего ответа">
          <ul className="flex flex-col" data-testid="tariffs-waiting">
            {waiting.map((t) => (
              <li key={`${t.partnerId}-${t.country}-${t.kind}`} className="border-b border-line last:border-b-0">
                <Link href={tariffHref(t.partnerId, t.country, t.kind)} className="flex min-h-14 flex-wrap items-center justify-between gap-2 py-2 text-ink underline underline-offset-4">
                  <span>
                    «{names.get(t.partnerId)}» предлагает цену: {country(t.country)}, «{KIND[t.kind]}»
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section title="Сколько платит семья и центр" hint="Нажмите строку, чтобы изменить режим, прибыль или границы.">
        {!rules ? (
          <p className="text-ink-soft" data-testid="prices-soon">
            Расчёт цены ещё считается: раздел откроется, когда он заработает. Пока действуют стартовые цены: «Стандарт» — 33 900 ₸, «Полная» — 42 900 ₸.
          </p>
        ) : !rows ? (
          <Notice tone="err">Цены сейчас не прочитать. Обновите страницу через минуту.</Notice>
        ) : (
          <ul className="flex flex-col gap-3" data-testid="price-rules">
            {rows.map((r) => ({ ...r, why: stuck(r) })).map((r) => (
              <li key={`${r.scope}-${r.country}-${r.kind}`} data-rule={`${r.scope}-${r.country}-${r.kind}`}>
                <Link href={ruleHref(r)} className="flex min-h-16 flex-col gap-1 rounded-card border border-line p-4">
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-ink">
                      {SCOPE[r.scope]}, {country(r.country)}, «{KIND[r.kind]}»
                    </span>
                    <Badge tone={r.why ? "over" : r.live?.mode === "closed" || !r.live ? "off" : r.live.mode === "tariff" ? "info" : "ok"}>{r.why ? "Оплата закрыта" : r.live ? MODE[r.live.mode] : "Закрыта"}</Badge>
                  </span>
                  <span className="text-ink-soft">{says(r.live)}</span>
                  {r.why ? <span className="text-danger">{r.why.text}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        )}
        {centerNote ? <p className="text-sm text-muted">Цена центра действует внутри пакета. Купленные пакеты и выставленные счета не меняются.</p> : null}
      </Section>

      <Section id="reviews" title="Уточняем цену" hint="Эти семьи хотят печать, но цена не сошлась, и оплата закрыта. Обещали ответить за один рабочий день.">
        {!reviews ? (
          <p className="text-ink-soft">Список сейчас не прочитать.</p>
        ) : !reviews.length ? (
          <p className="text-ink-soft">Никто не ждёт: у всех, кто собрал книгу, цена есть.</p>
        ) : (
          <ul className="flex flex-col gap-3" data-testid="price-reviews">
            {reviews.map((t) => (
              <li key={t.id}>
                <Card>
                  <div className="flex flex-col gap-2">
                    <span className="font-medium text-ink">
                      {country(t.country)}, «{KIND[t.kind]}», {count(t.copies, "книга", "книги", "книг")}
                    </span>
                    <span className="text-ink-soft">
                      Причина: {reviewWord(t.reason)}
                      {t.totalKzt ? `. Вышло ${formatKzt(t.totalKzt)}` : ""}
                      {t.partnerId ? `. Партнёр «${names.get(t.partnerId) ?? "закрыт"}»` : ""}.
                    </span>
                    <span className="text-sm text-muted">Ждёт с {fmtTime(t.createdAt)}</span>
                    <div className="flex flex-wrap gap-2">
                      <Link href={ruleHref({ scope: "family", country: t.country, kind: t.kind })} className={btnGhostCls}>
                        Поправить цену
                      </Link>
                      <ActionForm action={recalcAction}>
                        <input type="hidden" name="id" value={t.id} />
                        <SubmitButton busy="check" className={btnGhostCls}>
                          Пересчитать
                        </SubmitButton>
                      </ActionForm>
                    </div>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section id="rates" title="Курсы валют" hint={`Если партнёр считает не в тенге, переводим его цену по этому курсу. Курс старше ${RATE_DAYS} дней не действует: печать «по тарифу» закроется.`}>
        {rates?.length ? (
          <ul className="flex flex-col" data-testid="rates">
            {rates.map((r) => (
              <li key={r.currency} className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-2 last:border-b-0">
                <span className="text-ink tabular-nums">
                  1 {r.currency} = {String(r.kztPerUnit).replace(".", ",")} ₸
                </span>
                <span className="flex items-center gap-2 text-sm text-muted">
                  на {dateOf(r.asOf)}
                  <Badge tone={live.includes(r.currency) ? "ok" : "over"}>{live.includes(r.currency) ? "Свежий" : "Устарел"}</Badge>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-ink-soft">{currencies.length ? `Курс не задан, а партнёр считает в ${currencies.join(", ")}.` : "Все партнёры считают в тенге, курс не нужен."}</p>
        )}
        {rules ? (
          <ActionForm action={setRateAction} className="flex flex-col gap-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Валюта" hint="Три буквы: RUB, KGS, USD">
                <input name="currency" defaultValue={currencies[0] ?? ""} required minLength={3} maxLength={3} autoCapitalize="characters" autoComplete="off" className={inputCls} />
              </Field>
              <NumberField label="Тенге за единицу" name="kztPerUnit" value="" required />
              <Field label="На дату">
                <input type="date" name="asOf" defaultValue={today} max={today} required className={inputCls} />
              </Field>
            </div>
            <SubmitButton busy="save" className={btnCls}>
              Поставить курс
            </SubmitButton>
          </ActionForm>
        ) : null}
      </Section>

      <Section title="Где ждут печать" hint="Сколько семей нажали «Сообщить мне» в странах, куда мы ещё не печатаем. Только число.">
        {interest?.length ? (
          <ul className="flex flex-col" data-testid="interest">
            {interest.map((i) => (
              <li key={i.country} className="flex items-center justify-between border-b border-line py-2 last:border-b-0">
                <span className="text-ink">{country(i.country)}</span>
                <span className="font-medium text-ink tabular-nums">{count(i.families, "семья", "семьи", "семей")}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-ink-soft">Пока никто не просил.</p>
        )}
      </Section>

      <Section title="Журнал">
        <Journal lines={lines} who={who} names={names} />
      </Section>
    </SuperShell>
  );
}
