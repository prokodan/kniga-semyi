// П7 (docs/v3/PRINT.md §7, флаг print_partners_v1): просьбы типографий о доплате. Решаем мы, до закрытия месяца; цена для семьи не меняется.
import type { Metadata } from "next";
import Link from "next/link";
import { one, SuperShell, type Search } from "@/app/admin/_ui/SuperShell";
import { Section } from "@/components/admin/ui";
import { NeedCode, SurchargeCard } from "@/components/print-settle/admin";
import { printStaffPage } from "@/lib/print/gate";
import { printSettle } from "@/lib/print/settle";
import { hasFreshCode, quiet } from "@/lib/print/settle/gate";
import { decideSurchargeAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Доплаты типографиям · админка · Книга семьи", robots: { index: false, follow: false } };

const PAGE = "/admin/print/surcharges";
const DONE_MAX = 50;

export default async function AdminSurchargesPage({ searchParams }: { searchParams: Search }) {
  const staff = await printStaffPage("print_money");
  const sp = await searchParams;
  const settle = printSettle();
  const data = settle ? await quiet("доплаты", async () => ({ all: await settle.surcharges({}), names: await settle.names() })) : null;
  const fresh = hasFreshCode(staff);
  const asked = data?.all.filter((s) => s.status === "asked") ?? [];
  const done = data?.all.filter((s) => s.status !== "asked") ?? [];
  const card = (s: (typeof asked)[number]) => <SurchargeCard key={s.id} s={s} partner={data?.names.get(s.partnerId ?? "") ?? "Типография"} fresh={fresh} action={decideSurchargeAction} back={PAGE} />;
  return (
    <SuperShell title="Доплаты типографиям" ok={one(sp.ok)} err={one(sp.err)}>
      <Link href="/admin/print/money" className="flex min-h-12 items-center self-start text-ink-soft underline underline-offset-4">
        К деньгам печати
      </Link>
      {!data ? (
        <p className="text-ink-soft">Доплаты сейчас не прочитать. Обновите страницу через минуту.</p>
      ) : (
        <>
          {asked.length ? <NeedCode next={PAGE} fresh={fresh} what="Чтобы ответить" /> : null}
          <Section title="Ждут ответа" hint="Типография просит до начала печати. Пока ответа нет, её месяц не закрыть.">
            {asked.length ? (
              <ul className="flex flex-col" data-testid="surcharges-asked">
                {asked.map(card)}
              </ul>
            ) : (
              <p className="text-ink-soft">Новых просьб нет.</p>
            )}
          </Section>
          {done.length ? (
            <Section title="Решённые" {...(done.length > DONE_MAX ? { hint: `Последние ${DONE_MAX} из ${done.length}.` } : {})}>
              <ul className="flex flex-col" data-testid="surcharges-done">
                {done.slice(0, DONE_MAX).map(card)}
              </ul>
            </Section>
          ) : null}
        </>
      )}
    </SuperShell>
  );
}
