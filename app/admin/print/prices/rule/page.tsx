// П3 (docs/v3/PRINT.md §3): настройка цены одной строки «кому · страна · вид книги» — режим, прибыль, границы, предпросмотр, история, возврат.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Notice, Section } from "@/components/admin/ui";
import { buttonCls } from "@/components/ui/Button";
import { one, SuperShell, type Search } from "@/app/admin/_ui/SuperShell";
import { printAdmin } from "@/lib/db/print/admin";
import { formatKzt } from "@/lib/payments/plans";
import { almatyDay } from "@/lib/print/admin/forms";
import { isFresh, quiet } from "@/lib/print/admin/gate";
import { missingFor, newestVersion, onlyRule, ruleHref, ruleRef, startingRule } from "@/lib/print/admin/rules-page";
import { whoWas } from "@/lib/print/admin/who";
import { country, dateOf, KIND, MODE, SCOPE } from "@/lib/print/admin/words";
import { printStaffPage } from "@/lib/print/gate";
import { printRules, type PriceRuleVersion } from "@/lib/print/price/settings";
import { FreshNote } from "../_ui/parts";
import { RuleForm } from "../_ui/RuleForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Настройка цены · админка · Книга семьи", robots: { index: false, follow: false } };

const says = (v: PriceRuleVersion) => (v.mode === "fixed" && v.fixedKzt ? `${MODE.fixed}: ${formatKzt(v.fixedKzt)}` : v.mode === "tariff" ? `${MODE.tariff}, прибыль ${formatKzt(v.profitKzt)}` : MODE[v.mode]);

/** Первую настройку записала миграция («П0»): это не человек, и её пометка тут лишняя. */
const seeded = (v: PriceRuleVersion) => !v.author || v.author === "П0";

export default async function AdminPrintRulePage({ searchParams }: { searchParams: Search }) {
  const staff = await printStaffPage("print_money");
  const sp = await searchParams;
  const ref = ruleRef((n) => one(sp[n]));
  if (!ref) notFound();
  const title = `${SCOPE[ref.scope]}, ${country(ref.country)}, «${KIND[ref.kind]}»`;
  const rules = printRules();
  const back = (
    <Link href="/admin/print/prices" className="inline-flex min-h-12 items-center text-ink-soft underline underline-offset-4">
      Все цены
    </Link>
  );
  const got = rules
    ? await quiet("настройка цены", async () => {
        const [live, history, base] = await Promise.all([rules.live(ref.scope, ref.country, ref.kind), rules.history(ref.scope, ref.country, ref.kind), startingRule(ref)]);
        const start = live ? onlyRule(live) : base;
        return start ? { live, history, start } : null;
      })
    : null;
  if (!got) {
    return (
      <SuperShell title={title} ok={one(sp.ok)} err={one(sp.err)}>
        {back}
        <Notice tone={rules ? "err" : "info"}>{rules ? "Настройку сейчас не прочитать. Обновите страницу через минуту." : "Расчёт цены ещё считается: раздел откроется, когда он заработает. Пока действуют стартовые цены."}</Notice>
      </SuperShell>
    );
  }
  const { live, history, start } = got;
  const from = history.find((v) => v.id === one(sp.from));
  const [missing, carts, who] = await Promise.all([
    quiet("чего не хватает", () => missingFor(ref, start.rateDays)),
    ref.scope === "family" ? quiet("корзины", async () => (await printAdmin()?.carts(ref.country, ref.kind)) ?? null) : null,
    whoWas(),
  ]);
  const now = new Date();
  const today = almatyDay(now);
  const newest = [...history].sort((a, b) => b.version - a.version);
  const before = live ? newest.find((v) => v.version < live.version) : undefined;
  const here = ruleHref(ref);
  return (
    <SuperShell title={title} ok={one(sp.ok)} err={one(sp.err)}>
      {back}
      <FreshNote next={here} fresh={isFresh(staff)} />
      <Section title={from ? "Вернуть прежний режим" : "Настройка"} hint={live ? `Сейчас: ${says(live)}, с ${dateOf(live.validFrom)}.` : "Здесь печать ещё не настраивали: сейчас она закрыта."}>
        {from ? (
          <Notice tone="info">
            Подставили настройку от {dateOf(from.validFrom)}: {says(from)}. Проверьте «сейчас и станет» и подтвердите — сама она не включится.{" "}
            <Link href={here} className="inline-flex min-h-12 items-center underline underline-offset-4">
              Не возвращать
            </Link>
          </Notice>
        ) : before ? (
          <Link href={ruleHref(ref, before.id)} className={buttonCls("secondary")} data-testid="rule-revert">
            Вернуть прежний режим: {says(before)}
          </Link>
        ) : null}
        <RuleForm key={`${newestVersion(history)}-${from?.id ?? ""}`} rule={from ? onlyRule(from) : start} liveMode={live?.mode ?? null} after={newestVersion(history)} reverts={from?.id ?? null} missing={missing ?? []} carts={carts} today={today} />
      </Section>
      <Section title="История" hint="Прежние настройки не стираются. Любую можно вернуть.">
        {newest.length ? (
          <ul className="flex flex-col" data-testid="rule-history">
            {newest.slice(0, 30).map((v) => (
              <li key={v.id} className="flex flex-col gap-1 border-b border-line py-3 last:border-b-0">
                <span className="flex flex-wrap items-center gap-2 text-ink">
                  {says(v)}
                  {v.id === live?.id ? <Badge tone="ok">Действует</Badge> : Date.parse(v.validFrom) > now.getTime() ? <Badge tone="info">Начнётся {dateOf(v.validFrom)}</Badge> : null}
                </span>
                <span className="text-sm text-muted">
                  с {dateOf(v.validFrom)}, {seeded(v) ? "стартовая настройка" : who("us", v.author)}
                  {v.reverts ? ", возврат к прежней" : ""}
                  {v.note && !seeded(v) ? `. ${v.note}` : ""}
                </span>
                {v.id !== live?.id ? (
                  <Link href={ruleHref(ref, v.id)} className="inline-flex min-h-12 items-center self-start text-ink underline underline-offset-4">
                    Вернуть эту
                  </Link>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-ink-soft">Истории пока нет.</p>
        )}
      </Section>
    </SuperShell>
  );
}
