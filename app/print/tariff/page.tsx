// П2 (docs/v3/PRINT.md §3.5, §5): тариф типографии: действующий, предложение и ответ, калькулятор, история. Только её цена: наших денег порт не даёт.
import Link from "next/link";
import { CV3 } from "@/components/center/v3";
import { PrintEmpty, PrintShell } from "@/components/print-partner/Shell";
import { TermsForm } from "@/components/print-partner/TermsForm";
import { TermsList } from "@/components/print-partner/TermsList";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { can } from "@/lib/authz/can";
import { getT } from "@/lib/i18n/server";
import { partnerPage } from "@/lib/print/gate";
import { dayYear, money } from "@/lib/print/partner/show";
import { almatyDay, readCalc } from "@/lib/print/partner/tariff-form";
import { printTariffs, type TariffVersion } from "@/lib/print/price/settings";
import { COPIES_MAX, HOME_COUNTRY, isPrintKind, PRINT_KINDS, type PrintKind } from "@/lib/print/types";
import { acceptOfferAction, declineOfferAction, proposeAction, withdrawOfferAction } from "./actions";
import { isGoodTariffNote, isTariffNote, TARIFF_NOTES } from "./notes";

export const dynamic = "force-dynamic";

const SOFT = "text-body-v3 text-ink-soft";
const GOOD = "rounded-card-v3 border border-line bg-linen px-4 py-3 text-walnut";
const FOLD = "flex min-h-12 cursor-pointer items-center self-start text-walnut underline underline-offset-4";

export default async function PrintTariffPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const entry = await partnerPage("print_tariff");
  const [raw, { t, locale }] = await Promise.all([searchParams, getT()]);
  const get = (k: string) => (typeof raw[k] === "string" ? (raw[k] as string).trim() : "");
  const port = printTariffs();
  if (!port) {
    return (
      <PrintShell entry={entry} section="tariff">
        <PrintEmpty text={t("pp.t.down")} />
      </PrintShell>
    );
  }
  const partnerId = entry.partner.id;
  const kind: PrintKind = isPrintKind(get("kind")) ? (get("kind") as PrintKind) : "standard";
  const all = await port.history(partnerId);
  const countries = [...new Set([HOME_COUNTRY, ...all.map((v) => v.country)])];
  const country = countries.find((c) => c === get("country")) ?? HOME_COUNTRY;
  const live = await port.live({ partnerId, country, kind });
  const mine = all.filter((v) => v.country === country && v.kind === kind).sort((a, b) => b.version - a.version);
  const offer = mine.find((v) => v.status === "proposed") ?? null;
  const past = mine.filter((v) => v.id !== offer?.id);
  const act = can(entry.actor, { action: "print_offer", partner: entry.partner }) === "ok";
  const r = get("r");
  const now = new Date();
  const today = almatyDay(now);
  const until = almatyDay(new Date(now.getTime() + 365 * 86_400_000));
  const place = new Intl.DisplayNames([locale], { type: "region" });
  const href = (k: PrintKind, c: string) => `/print/tariff?${new URLSearchParams({ kind: k, country: c })}`;
  const who = (v: TariffVersion) => (v.proposedBy === "us" ? t("pp.us") : (v.author ?? t("pp.you")));
  const by = (v: TariffVersion) => t("pp.t.by", { who: who(v), date: dayYear(v.createdAt, locale) });
  const ids = (id?: string) => (
    <>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="country" value={country} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
    </>
  );

  const asked = get("calc") === "1";
  const calc = asked ? readCalc(get, COPIES_MAX) : null;
  const total = live && calc ? port.sum(live, calc) : null;

  return (
    <PrintShell entry={entry} section="tariff">
      <p className="text-lg text-ink-soft">{t("pp.t.lead")}</p>
      <nav aria-label={t("pp.f.kind")} className={CV3.tabs} data-testid="tariff-kinds">
        {PRINT_KINDS.map((k) => (
          <Link key={k} href={href(k, country)} aria-current={k === kind ? "page" : undefined} className={`${CV3.tab} ${k === kind ? CV3.tabOn : CV3.tabOff}`}>
            {t(`pp.kind.${k}`)}
          </Link>
        ))}
      </nav>
      {countries.length > 1 ? (
        <nav aria-label={t("pp.t.country")} className="flex flex-wrap gap-x-4">
          {countries.map((c) => (
            <Link key={c} href={href(kind, c)} aria-current={c === country ? "page" : undefined} className={`flex min-h-12 items-center underline-offset-4 ${c === country ? "font-semibold text-walnut" : "text-ink-soft underline"}`}>
              {place.of(c) ?? c}
            </Link>
          ))}
        </nav>
      ) : null}
      {isTariffNote(r) ? (
        <p role={isGoodTariffNote(r) ? "status" : "alert"} className={isGoodTariffNote(r) ? GOOD : CV3.error} data-testid="tariff-note" data-note={r}>
          {t(TARIFF_NOTES[r])}
        </p>
      ) : null}

      {offer ? (
        <section className={`${CV3.card} border-2 border-copper`} aria-labelledby="tariff-offer" data-testid="tariff-offer" data-by={offer.proposedBy}>
          <h2 id="tariff-offer" className={CV3.h2}>
            {t(offer.proposedBy === "us" ? "pp.t.offer.us" : "pp.t.offer.you")}
          </h2>
          <p className={SOFT}>{by(offer)}</p>
          {offer.comment ? (
            <p className="break-words whitespace-pre-line text-walnut">
              <span className="text-ink-soft">{t("pp.t.comment")}: </span>
              {offer.comment}
            </p>
          ) : null}
          <TermsList terms={offer} />
          {act && offer.proposedBy === "us" ? (
            <>
              <ActionForm action={acceptOfferAction} className="flex flex-col gap-3 sm:max-w-md">
                {ids(offer.id)}
                <label className="flex flex-col gap-1 text-walnut">
                  {t("pp.t.from")}
                  <input type="date" name="from" required defaultValue={today} min={today} max={until} className={CV3.input} />
                </label>
                <p className={SOFT}>{t("pp.t.from.hint")}</p>
                <SubmitButton busy="save" className={`${CV3.btn} self-start`} data-testid="tariff-accept">
                  {t("pp.t.accept")}
                </SubmitButton>
              </ActionForm>
              <details data-testid="tariff-counter">
                <summary className={FOLD}>{t("pp.t.counter")}</summary>
                <TermsForm key={offer.id} kind={kind} country={country} currency={entry.partner.currency} base={plain(offer)} reply={offer.id} action={proposeAction} />
              </details>
              <details data-testid="tariff-decline">
                <summary className={`${FOLD} text-danger`}>{t("pp.t.decline")}</summary>
                <ActionForm action={declineOfferAction} className="flex flex-col gap-3 pt-2 sm:max-w-md">
                  {ids(offer.id)}
                  <label className="flex flex-col gap-1 text-walnut">
                    {t("pp.t.decline.why")}
                    <textarea name="comment" maxLength={500} className={`${CV3.input} min-h-24 py-3`} />
                  </label>
                  <SubmitButton busy="send" className="min-h-12 self-start rounded-button border border-danger px-5 font-semibold text-danger">
                    {t("pp.t.decline.yes")}
                  </SubmitButton>
                </ActionForm>
              </details>
            </>
          ) : null}
          {offer.proposedBy === "partner" ? <p className="text-walnut">{t("pp.t.offer.you.text")}</p> : null}
          {act && offer.proposedBy === "partner" ? (
            <ActionForm action={withdrawOfferAction}>
              {ids(offer.id)}
              <SubmitButton busy="wait" className={CV3.ghost} data-testid="tariff-withdraw">
                {t("pp.t.withdraw")}
              </SubmitButton>
            </ActionForm>
          ) : null}
        </section>
      ) : null}

      {live || !offer ? (
        <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
          <section className={CV3.card} aria-labelledby="tariff-live" data-testid="tariff-live">
            <h2 id="tariff-live" className={CV3.h2}>
              {t("pp.t.live")}
            </h2>
            {live ? (
              <>
                <p className={SOFT}>{t("pp.t.since", { n: live.version, date: dayYear(live.validFrom ?? live.createdAt, locale) })}</p>
                {live.validTo ? <p className={SOFT}>{t("pp.t.till", { date: dayYear(live.validTo, locale) })}</p> : null}
                <TermsList terms={live} />
              </>
            ) : (
              <p className="text-walnut">{t(act ? "pp.t.live.none" : "pp.t.live.none.view")}</p>
            )}
          </section>

          {live ? (
            <section className={CV3.card} aria-labelledby="tariff-calc" data-testid="tariff-calc">
              <h2 id="tariff-calc" className={CV3.h2}>
                {t("pp.t.calc")}
              </h2>
              <p className={SOFT}>{t("pp.t.calc.text")}</p>
              <form action="/print/tariff#tariff-calc" className="flex flex-col gap-4">
                <input type="hidden" name="calc" value="1" />
                {ids()}
                <div className="grid grid-cols-2 items-end gap-3">
                  {(
                    [
                      ["bw", "pp.f.bw", "80"],
                      ["color", "pp.f.color", "0"],
                      ["photo", "pp.f.photo", "0"],
                      ["copies", "pp.f.copies", "1"],
                    ] as const
                  ).map(([name, label, start]) => (
                    <label key={name} className="flex min-w-0 flex-col gap-1 text-walnut">
                      {t(label)}
                      <input name={name} inputMode="numeric" autoComplete="off" maxLength={5} defaultValue={asked ? get(name) : start} className={CV3.input} />
                    </label>
                  ))}
                </div>
                <button type="submit" className={`${CV3.ghost} self-start`}>
                  {t("pp.t.calc.go")}
                </button>
              </form>
              {asked ? (
                total !== null ? (
                  <p role="status" className="text-lg text-walnut" data-testid="calc-sum">
                    {t("pp.t.calc.sum")}: <span className="font-semibold tabular-nums">{money(total, live.currency, locale)}</span>
                  </p>
                ) : (
                  <p role="alert" className={CV3.error} data-testid="calc-no">
                    {calc ? t("pp.t.calc.out", { a: live.minPages, b: live.maxPages }) : t("pp.t.calc.bad", { n: COPIES_MAX })}
                  </p>
                )
              ) : null}
            </section>
          ) : null}
        </div>
      ) : null}

      {act && !offer ? (
        <details className={`${CV3.card} group`} open={!live} data-testid="tariff-propose">
          <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-4">
            <span className={CV3.h2}>{t("pp.t.propose")}</span>
            <span aria-hidden className="text-ink-soft group-open:rotate-180">
              ▾
            </span>
          </summary>
          <TermsForm key={`${kind}-${country}-${live?.id ?? ""}`} kind={kind} country={country} currency={entry.partner.currency} base={live ? plain(live) : null} action={proposeAction} />
        </details>
      ) : null}

      <section className={CV3.card} aria-labelledby="tariff-history">
        <h2 id="tariff-history" className={CV3.h2}>
          {t("pp.t.history")}
        </h2>
        {past.length ? (
          <ol className="flex flex-col gap-4" data-testid="tariff-history">
            {past.map((v) => (
              <li key={v.id} className="flex flex-col gap-1 border-b border-line pb-4 last:border-b-0 last:pb-0" data-status={v.status}>
                <span className="text-walnut">
                  <span className="font-semibold">{t("pp.t.version", { n: v.version })}</span> · {t(v.id === live?.id ? "pp.t.live" : `pp.t.s.${v.status}`)}
                </span>
                <span className={SOFT}>{by(v)}</span>
                {v.status === "accepted" && v.validFrom ? <span className={SOFT}>{t("pp.t.valid", { date: dayYear(v.validFrom, locale) })}</span> : null}
                {v.comment ? <span className="break-words whitespace-pre-line text-walnut">{v.comment}</span> : null}
                <details>
                  <summary className="flex min-h-12 cursor-pointer items-center self-start text-ink-soft underline underline-offset-4">{t("pp.t.terms")}</summary>
                  <TermsList terms={v} />
                </details>
              </li>
            ))}
          </ol>
        ) : (
          <p className={SOFT}>{t("pp.t.history.none")}</p>
        )}
      </section>
    </PrintShell>
  );
}

/** В браузер уходят только условия: ни автора, ни id партнёра. */
const plain = ({ currency, vatIncluded, vatBp, leadDays, minPages, maxPages, body }: TariffVersion) => ({ currency, vatIncluded, vatBp, leadDays, minPages, maxPages, body });
