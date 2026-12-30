// Ц2 (docs/v3/CENTERS.md §12.2): сводка сотрудника и команды в админском режиме. Одно главное действие, четыре числа и то, что ждёт
// человека. Центр ещё не работает или уже закрыт — вместо действия объяснение, что происходит. Имён здесь нет — только числа.
import Link from "next/link";
import { InviteCard } from "@/components/center/InviteCard";
import { can } from "@/lib/authz/can";
import type { OrgAction } from "@/lib/authz/types";
import type { OrgEntry } from "@/lib/authz/server";
import { AKNC } from "@/lib/centers/ids";
import { CENTER } from "@/lib/centers/settings";
import { loadReport } from "@/lib/centers/stats";
import { orgInviteSummary } from "@/lib/community/server";
import { requireDeskStore, type DeskHome, type OrgCounts } from "@/lib/db/centers/desk";
import { getT } from "@/lib/i18n/server";
import type { T, TP } from "@/lib/i18n/translate";
import type { OrgRow } from "@/lib/types";
import { CenterShell } from "../Shell";
import { CV3 } from "../v3";

const TEXT = "text-body-v3 text-ink-soft";

/** «Сегодня» по часам центра — день старейшин и сводки. */
export const dayIn = (tz: string, now: Date = new Date()): string => new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(now);

interface Numbers {
  recorded: number;
  ready: number;
  handed: number;
  home: DeskHome;
  counts: OrgCounts;
}

async function numbersOf(org: OrgRow): Promise<Numbers | null> {
  try {
    const desk = requireDeskStore();
    // #1954: числа — те же, что в «Статистике» за всё время: «Готово» — готовы все главы, а не собранный файл книги
    const [{ all }, home, counts] = await Promise.all([loadReport(org), desk.home(org.id, dayIn(org.tz)), desk.counts(org.id)]);
    return { recorded: all.recorded, ready: all.ready, handed: all.handed, home, counts };
  } catch (e) {
    console.error("[center] сводка:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  }
}

export async function CenterHome({ actor, org }: OrgEntry) {
  const { t, tp } = await getT();
  const may = (action: OrgAction) => ["ok", "need_reauth"].includes(can(actor, { action, org }));
  const n = await numbersOf(org);
  const works = org.status === "active";
  // карточка со словами и скидкой АКНЦ; у остальных центров ссылка общины — в разделе «Ссылки»
  const invite = works && org.id === AKNC && may("org_links") ? await orgInviteSummary(org.id) : null;
  return (
    <CenterShell title={t("ce.nav.home")} tab="home" demoToggle={false}>
      {works ? n && <Start org={org} n={n} canConnect={may("org_tablets")} t={t} /> : <State org={org} brand={may("org_brand")} t={t} />}
      {n ? (
        <section className="flex flex-col gap-3" aria-labelledby="home-numbers">
          <h2 id="home-numbers" className={CV3.h2}>
            {t("ce.home.numbers")}
          </h2>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4" data-testid="center-numbers">
            <Num label={t("ce.home.n.recorded")} value={n.recorded} />
            <Num label={t("ce.home.n.ready")} value={n.ready} />
            <Num label={t("ce.home.n.handed")} value={n.handed} />
            <Num label={t("ce.home.n.balance")} value={org.billing === "free" ? t("ce.status.paid.none") : (n.home.balance ?? 0)} />
          </dl>
        </section>
      ) : (
        <p role="alert" className={CV3.error}>
          {t("ce.home.err")}
        </p>
      )}
      {n && (works || org.status === "leaving") && <Waiting org={org} home={n.home} books={may("org_books")} money={may("org_money")} t={t} tp={tp} />}
      {invite ? <InviteCard url={invite.url} total={invite.total} today={invite.today} v3 /> : null}
    </CenterShell>
  );
}

function Num({ label, value }: { label: string; value: number | string }) {
  return (
    <div className={CV3.tile}>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className={typeof value === "number" ? "font-display text-4xl leading-none font-bold text-walnut" : "text-lg font-semibold text-walnut"}>{value}</dd>
    </div>
  );
}

function Start({ org, n, canConnect, t }: { org: OrgRow; n: Numbers; canConnect: boolean; t: T }) {
  if (!n.counts.tablets && org.id !== AKNC) {
    return (
      <section className={CV3.card} data-testid="center-start" data-state="tablet">
        <p className="text-lg text-walnut">{t(canConnect ? "ce.home.tablet.text" : "ce.home.tablet.ask")}</p>
        {canConnect && (
          <div className="flex flex-wrap gap-3">
            <Link href="/center/tablets" className={CV3.btn}>
              {t("ce.home.tablet")}
            </Link>
            <Link href="/center/setup" className={CV3.ghost}>
              {t("ce.nav.setup")}
            </Link>
          </div>
        )}
      </section>
    );
  }
  return (
    <section className={CV3.card} data-testid="center-start" data-state="book">
      <details className="group">
        <summary className={`${CV3.btn} w-fit cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>{t("ce.home.start")}</summary>
        <p className="pt-3 text-lg text-walnut">{t("ce.home.start.how")}</p>
      </details>
      <p className={TEXT}>{t(org.billing === "free" ? "ce.home.start.free" : "ce.home.start.held")}</p>
    </section>
  );
}

function State({ org, brand, t }: { org: OrgRow; brand: boolean; t: T }) {
  if (org.status === "active") return null;
  const text = org.status === "declined" ? (org.decline_reason ? t("ce.state.declined.text", { reason: org.decline_reason }) : t("ce.state.declined.none")) : t(`ce.state.${org.status}.text`);
  return (
    <section className={CV3.card} role="status" data-testid="center-state" data-state={org.status}>
      <h2 className={CV3.h2}>{t(`ce.state.${org.status}.title`)}</h2>
      <p className="text-lg text-ink-soft">{text}</p>
      {org.status === "declined" && (
        <Link href="/center/help" className={`${CV3.btn} self-start`}>
          {t("ce.state.write")}
        </Link>
      )}
      {org.status === "review" && brand && (
        <div className="flex flex-wrap gap-3">
          <Link href="/center/settings/brand" className={CV3.btn}>
            {t("ce.set.brand")}
          </Link>
          <Link href="/center/example" className={CV3.ghost}>
            {t("cs.demo.open")}
          </Link>
        </div>
      )}
    </section>
  );
}

function Waiting({ org, home, books, money, t, tp }: { org: OrgRow; home: DeskHome; books: boolean; money: boolean; t: T; tp: TP }) {
  const left = home.balance ?? 0;
  const rows = [
    ...(home.confirm ? [{ key: "confirm", text: tp("ce.home.wait.confirm", home.confirm), href: books ? "/center/books" : null }] : []),
    ...(home.eldersToday ? [{ key: "elders", text: tp("ce.home.wait.elders", home.eldersToday), href: books ? "/center/elders" : null }] : []),
    ...(org.billing === "balance" && left <= CENTER.lowBalance ? [{ key: "low", text: tp("ce.home.wait.low", left), href: money ? "/center/balance" : null }] : []),
  ];
  return (
    <section className="flex flex-col gap-3" aria-labelledby="home-wait" data-testid="center-waiting">
      <h2 id="home-wait" className={CV3.h2}>
        {t("ce.home.wait")}
      </h2>
      {rows.length === 0 ? (
        <p className={TEXT}>{t("ce.home.wait.none")}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {rows.map((r) => (
            <li key={r.key} data-wait={r.key}>
              {r.href ? (
                <Link href={r.href} className="flex min-h-14 items-center justify-between gap-3 rounded-card-v3 border border-line bg-paper px-4 text-lg text-walnut hover:bg-linen">
                  {r.text}
                  <span aria-hidden>→</span>
                </Link>
              ) : (
                <p className="flex min-h-14 items-center rounded-card-v3 border border-line bg-paper px-4 text-lg text-walnut">{r.text}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
