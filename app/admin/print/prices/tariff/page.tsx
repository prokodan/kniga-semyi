// П3 (docs/v3/PRINT.md §3.3): тариф одного партнёра на страну и вид — что действует, предложение и ответ, цена семьи до согласия, история.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Confirm } from "@/components/admin/Confirm";
import { Badge, btnGhostCls, inputCls, Notice, Section } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { Disclosure } from "@/components/ui/Disclosure";
import { one, SuperShell, type Search } from "@/app/admin/_ui/SuperShell";
import { printAdmin } from "@/lib/db/print/admin";
import { almatyDay } from "@/lib/print/admin/forms";
import { isFresh, quiet } from "@/lib/print/admin/gate";
import { tariffHref } from "@/lib/print/admin/missing";
import { ruleHref, ruleRef } from "@/lib/print/admin/rules-page";
import { country, dateOf, KIND, TARIFF_STATUS } from "@/lib/print/admin/words";
import { printStaffPage } from "@/lib/print/gate";
import { isPartnerId } from "@/lib/print/partners";
import { printTariffs, type TariffVersion } from "@/lib/print/price/settings";
import { acceptAction, declineAction, withdrawAction } from "../actions";
import { previewOf } from "../_lib/preview-of";
import { Field, FreshNote } from "../_ui/parts";
import { PriceTable } from "../_ui/PriceTable";
import { TariffForm } from "../_ui/TariffForm";
import { Terms } from "../_ui/Terms";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Тариф партнёра · админка · Книга семьи", robots: { index: false, follow: false } };

const TONE = { proposed: "near", accepted: "ok", declined: "off", countered: "info", withdrawn: "off" } as const satisfies Record<TariffVersion["status"], string>;

export default async function AdminPrintTariffPage({ searchParams }: { searchParams: Search }) {
  const staff = await printStaffPage("print_money");
  const sp = await searchParams;
  const partnerId = one(sp.partner);
  const ref = ruleRef((n) => (n === "scope" ? "family" : one(sp[n])));
  if (!ref || !isPartnerId(partnerId)) notFound();
  const card = await quiet("партнёр", async () => (await printAdmin()?.card(partnerId)) ?? null);
  if (!card) notFound();
  const { name, currency } = card.partner;
  const at = { partnerId, country: ref.country, kind: ref.kind };
  const place = `${country(ref.country)}, «${KIND[ref.kind]}»`;
  const port = printTariffs();
  const links = (
    <nav className="flex flex-wrap gap-x-5">
      <Link href="/admin/print/prices" className="inline-flex min-h-12 items-center text-ink-soft underline underline-offset-4">
        Все цены
      </Link>
      <Link href={`/admin/print/partners/${partnerId}`} className="inline-flex min-h-12 items-center text-ink-soft underline underline-offset-4">
        Карточка партнёра
      </Link>
    </nav>
  );
  const got = port ? await quiet("тариф", async () => ({ live: await port.live(at), history: await port.history(partnerId, { country: ref.country, kind: ref.kind }) })) : null;
  if (!got) {
    return (
      <SuperShell title={`Тариф: ${place}`} ok={one(sp.ok)} err={one(sp.err)}>
        {links}
        <Notice tone={port ? "err" : "info"}>{port ? "Тариф сейчас не прочитать. Обновите страницу через минуту." : "Согласование цены ещё не подключено: раздел откроется, когда оно заработает."}</Notice>
      </SuperShell>
    );
  }
  const { live, history } = got;
  const open = history.find((t) => t.status === "proposed") ?? null;
  const theirs = open?.proposedBy === "partner" ? open : null;
  const ours = open?.proposedBy === "us" ? open : null;
  const preview = open ? await quiet("предпросмотр тарифа", () => previewOf(ref, open, live)) : null;
  const newest = [...history].sort((a, b) => b.version - a.version);
  const hidden = { partner: partnerId, country: ref.country, kind: ref.kind, id: open?.id ?? "" };
  const today = almatyDay();
  const authors = (t: TariffVersion) => (t.proposedBy === "us" ? "мы" : `«${name}»${t.author ? `, ${t.author}` : ""}`);
  return (
    <SuperShell title={`Тариф: ${place}`} ok={one(sp.ok)} err={one(sp.err)}>
      {links}
      <p className="text-lg text-ink">
        Партнёр: <strong>{name}</strong>
      </p>
      <FreshNote next={tariffHref(partnerId, ref.country, ref.kind)} fresh={isFresh(staff)} />

      {open ? (
        <Section
          id="open"
          title={theirs ? "Партнёр предложил цену" : "Ждём ответа партнёра"}
          hint={theirs ? "Пока вы не согласитесь, цена не меняется." : "Предложили мы. Пока партнёр не согласится, цена не меняется."}
        >
          {open.comment ? <blockquote className="border-l-2 border-line pl-3 whitespace-pre-line text-ink">{open.comment}</blockquote> : null}
          <Terms was={live} next={open} testId="terms-diff" />
          {preview ? (
            <>
              <h3 className="font-medium text-ink">Цена семьи и наша прибыль с этим тарифом</h3>
              <PriceTable was={preview.now} next={preview.next} partner={preview.partner} scope="family" />
              <Link href={ruleHref(ref)} className="inline-flex min-h-12 items-center self-start text-ink underline underline-offset-4">
                Изменить нашу прибыль или режим
              </Link>
            </>
          ) : null}
          {theirs ? (
            <div className="flex flex-col gap-3">
              <Confirm
                action={acceptAction}
                fields={hidden}
                label="Согласиться"
                yes="Да, согласны"
                testId="tariff-accept"
                question={<span>Тариф начнёт действовать с выбранного дня. {live ? "Прежний закончится в тот же момент." : ""} Режим цены он сам не переключит.</span>}
              >
                <Field label="Действует с" hint="Сегодня — значит сразу">
                  <input type="date" name="validFrom" defaultValue={today} min={today} required className={inputCls} />
                </Field>
              </Confirm>
              <Confirm action={declineAction} fields={hidden} label="Отклонить" yes="Да, отклонить" testId="tariff-decline" question={<span>Партнёр увидит ваш ответ и сможет предложить снова.</span>}>
                <Field label="Что не подошло">
                  <textarea name="comment" required rows={2} maxLength={500} className={`${inputCls} py-3`} />
                </Field>
              </Confirm>
            </div>
          ) : (
            <ActionForm action={withdrawAction}>
              {Object.entries(hidden).map(([k, v]) => (
                <input key={k} type="hidden" name={k} value={v} />
              ))}
              <SubmitButton className={btnGhostCls} data-testid="tariff-withdraw">
                Отозвать предложение
              </SubmitButton>
            </ActionForm>
          )}
        </Section>
      ) : null}

      <Section title="Действует сейчас">
        {live ? (
          <>
            <p className="text-ink-soft">
              С {dateOf(live.validFrom ?? live.createdAt)}, предложили: {authors(live)}.
            </p>
            {open ? null : <Terms next={live} testId="terms-live" />}
          </>
        ) : (
          <p className="text-ink-soft" data-testid="no-tariff">
            Тарифа ещё нет. {open ? "Он появится, когда вторая сторона согласится." : "Предложите свои цифры ниже или попросите партнёра назвать свои в кабинете."}
          </p>
        )}
      </Section>

      {ours ? null : (
        <Section id="propose" title={theirs ? "Ответить своими цифрами" : live ? "Предложить другую цену" : "Предложить цену"} hint={`Суммы в валюте партнёра: ${currency === "KZT" ? "тенге" : currency}.`}>
          <TariffForm key={open?.id ?? live?.id ?? "new"} partnerId={partnerId} partnerName={name} currency={currency} place={{ country: ref.country, kind: ref.kind }} terms={theirs ?? live} answerTo={theirs?.id ?? null} />
        </Section>
      )}

      <Section title="История" hint="Старые версии не меняются: видно, кто, что и когда предложил.">
        {newest.length ? (
          <ul className="flex flex-col" data-testid="tariff-history">
            {newest.slice(0, 30).map((t) => (
              <li key={t.id} className="border-b border-line py-1 last:border-b-0">
                <Disclosure
                  summary={
                    <span className="flex flex-wrap items-center gap-2 py-2">
                      <span className="text-ink">
                        № {t.version}, {authors(t)}, {dateOf(t.createdAt)}
                      </span>
                      <Badge tone={TONE[t.status]}>{TARIFF_STATUS[t.status]}</Badge>
                    </span>
                  }
                  bodyClassName="flex flex-col gap-2 pb-3"
                >
                  {t.comment ? <p className="whitespace-pre-line text-ink">{t.comment}</p> : null}
                  {t.validFrom ? (
                    <p className="text-sm text-muted">
                      Действует с {dateOf(t.validFrom)}
                      {t.validTo ? ` по ${dateOf(t.validTo)}` : ""}
                    </p>
                  ) : null}
                  <Terms next={t} />
                </Disclosure>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-ink-soft">Предложений ещё не было.</p>
        )}
      </Section>
    </SuperShell>
  );
}
