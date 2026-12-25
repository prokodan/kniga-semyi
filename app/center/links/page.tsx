// Ц7 (флаг centers_v1, docs/v3/CENTERS.md §8.4): две ссылки центра. «В подарок» — одному человеку, платит центр; «со скидкой общины» — одна на
// всех, платит семья. Кто платит, написано до нажатия. В админском режиме имён, контактов и самих ссылок нет.
import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { randomUUID } from "node:crypto";
import { Confirm } from "@/components/center/money/Confirm";
import { CopyButton } from "@/components/center/money/CopyButton";
import { SetupNext } from "@/components/center/setup/SetupNext";
import { CenterShell } from "@/components/center/Shell";
import { StatusChip } from "@/components/center/StatusChip";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { requestOrigin } from "@/lib/auth/server";
import { qrSvg, qrSvgFile } from "@/lib/book/qr";
import { centerPage } from "@/lib/centers/gate";
import { linkViews, type LinkView } from "@/lib/centers/links";
import { STATUS } from "@/lib/centers/status";
import { requireMoneyStore } from "@/lib/db/centers/money";
import { siteUrl } from "@/lib/hosting";
import { getT } from "@/lib/i18n/server";
import type { T } from "@/lib/i18n/translate";
import { COMMUNITY_PCT } from "@/lib/payments/catalog";
import { communityAction, communityOffAction, giftAction, revokeAction } from "./actions";
import { isGood, isLinkNote } from "./notes";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).t("ce.nav.links"), robots: { index: false, follow: false } };
}

const SMALL = "text-body-v3 text-ink-soft";
const URL_BOX = "rounded-card-v3 border border-line bg-linen px-4 py-3 text-base break-all text-walnut select-all";

export default async function LinksPage({ searchParams }: { searchParams: Promise<{ r?: string; tab?: string; setup?: string }> }) {
  const { org, actor } = await centerPage("org_links");
  const [{ r, tab, setup }, { t, locale }, h] = await Promise.all([searchParams, getT(), headers()]);
  const community = tab === "community";
  const masked = actor.role === "org_support";
  const origin = siteUrl() ?? requestOrigin(h) ?? "";
  const views = await linkViews(org.id);
  const day = (at: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: org.tz }).format(new Date(at));
  return (
    <CenterShell title={t("ce.nav.links")} tab="links" demoToggle={false}>
      <nav aria-label={t("cm.l.tabs")} className={CV3.tabs}>
        <Link href="/center/links" aria-current={community ? undefined : "page"} className={`${CV3.tab} ${community ? CV3.tabOff : CV3.tabOn}`}>
          {t("cm.l.tab.gift")}
        </Link>
        <Link href="/center/links?tab=community" aria-current={community ? "page" : undefined} className={`${CV3.tab} ${community ? CV3.tabOn : CV3.tabOff}`} data-testid="tab-community">
          {t("cm.l.tab.community")}
        </Link>
      </nav>
      {isLinkNote(r) && (
        <p role={isGood(r) ? "status" : "alert"} className={isGood(r) ? "rounded-card-v3 border border-line bg-linen px-4 py-3 text-walnut" : CV3.error} data-testid="links-note" data-note={r}>
          {t(`cm.l.r.${r}`)}
        </p>
      )}
      {community ? (
        <Community orgId={org.id} live={views.find((v) => v.kind === "community" && v.path) ?? null} on={views.some((v) => v.kind === "community" && !v.revoked_at)} origin={origin} masked={masked} t={t} />
      ) : (
        <Gifts orgId={org.id} free={org.billing === "free"} gifts={views.filter((v) => v.kind === "gift")} origin={origin} masked={masked} day={day} t={t} />
      )}
      <SetupNext on={setup} t={t} />
    </CenterShell>
  );
}

async function Gifts({ orgId, free, gifts, origin, masked, day, t }: { orgId: string; free: boolean; gifts: LinkView[]; origin: string; masked: boolean; day: (at: string) => string; t: T }) {
  const left = free ? null : ((await requireMoneyStore().balance(orgId)).find((b) => b.unit === "book")?.available ?? 0);
  return (
    <>
      <section className={CV3.card} aria-labelledby="gift-new">
        <h2 id="gift-new" className={CV3.h2}>
          {t("cm.g.title")}
        </h2>
        <p className="text-lg text-ink-soft">{t("cm.g.lead")}</p>
        {left === 0 ? (
          <div className="flex flex-col gap-3" data-testid="gift-empty">
            <p role="status" className="rounded-card-v3 border border-gold bg-linen px-4 py-3 text-walnut">
              {t("cm.g.empty")}
            </p>
            <Link href="/center/balance/buy" className={`${CV3.btn} self-start`}>
              {t("cm.b.buy")}
            </Link>
          </div>
        ) : (
          <ActionForm action={giftAction} className="flex max-w-xl flex-col gap-4" data-testid="gift-form">
            <input type="hidden" name="id" value={randomUUID()} />
            <label className="flex flex-col gap-1 font-semibold text-walnut">
              {t("cm.g.name")}
              <input name="name" required maxLength={80} autoComplete="off" className={CV3.input} />
              <span className={`font-normal ${SMALL}`}>{t("cm.g.name.hint")}</span>
            </label>
            <label className="flex flex-col gap-1 font-semibold text-walnut">
              {t("cm.g.contact")}
              <input name="contact" maxLength={120} autoComplete="off" className={CV3.input} />
              <span className={`font-normal ${SMALL}`}>{t("cm.g.contact.hint")}</span>
            </label>
            <SubmitButton busy="create" className={`${CV3.btn} self-start`}>
              {t("cm.g.go")}
            </SubmitButton>
            <p className={SMALL}>{left === null ? t("cm.g.go.free") : t("cm.g.go.hint", { n: left })}</p>
          </ActionForm>
        )}
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="gift-list">
        <h2 id="gift-list" className={CV3.h2}>
          {t("cm.g.list")}
        </h2>
        {gifts.length === 0 ? (
          <p className={CV3.empty}>{t("cm.g.none")}</p>
        ) : (
          <ul className="flex flex-col gap-3" data-testid="gift-list">
            {gifts.map((g, i) => (
              <li key={g.id} className={CV3.card} data-gift={g.status}>
                <h3 className="text-lg font-semibold text-walnut">{(!masked && g.recipient?.name) || t("cm.g.masked", { n: gifts.length - i })}</h3>
                <StatusChip status={STATUS.gift[g.status]} t={t} />
                <p className={SMALL}>
                  {t("cm.g.made", { date: day(g.created_at) })}
                  {g.bookNumber !== null && ` · ${t("cm.w.book", { n: g.bookNumber })}`}
                  {!masked && g.recipient?.contact && ` · ${g.recipient.contact}`}
                </p>
                {g.path && !masked && (
                  <div className="flex flex-col gap-2">
                    <p className={SMALL}>{t("cm.g.send")}</p>
                    <p className={URL_BOX} aria-label={t("cm.g.link")} data-testid="gift-url">
                      {`${origin}${g.path}`}
                    </p>
                    <CopyButton url={`${origin}${g.path}`} className={`${CV3.ghost} self-start`} />
                  </div>
                )}
                {(g.status === "created" || g.status === "opened") && (
                  <Confirm open={t("cm.g.revoke")} text={t(free ? "cm.g.revoke.free" : "cm.g.revoke.text")} yes={t("cm.g.revoke.yes")} id={g.id} action={revokeAction} testId="gift-revoke" />
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

async function Community({ orgId, live, on, origin, masked, t }: { orgId: string; live: LinkView | null; on: boolean; origin: string; masked: boolean; t: T }) {
  const url = live && !masked ? `${origin}${live.path}` : null;
  const [count, qr, file] = await Promise.all([requireMoneyStore().communityBooks(orgId), url ? qrSvg(url, t("cm.c.qr")) : null, url ? qrSvgFile(url) : null]);
  const fresh = <input type="hidden" name="id" value={randomUUID()} />;
  return (
    <section className={CV3.card} aria-labelledby="community">
      <h2 id="community" className={CV3.h2}>
        {t("cm.c.title")}
      </h2>
      <p className="text-lg text-ink-soft">{t("cm.c.lead", { pct: COMMUNITY_PCT })}</p>
      {!on ? (
        <ActionForm action={communityAction} className="flex flex-col gap-2" data-testid="community-form">
          {fresh}
          <SubmitButton busy="create" className={`${CV3.btn} self-start`}>
            {t("cm.c.make")}
          </SubmitButton>
          <p className={SMALL}>{t("cm.c.make.hint")}</p>
        </ActionForm>
      ) : (
        <>
          {url && qr && file && (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="size-48 shrink-0 text-walnut [&_svg]:size-full" dangerouslySetInnerHTML={{ __html: qr }} />
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <p className={URL_BOX} aria-label={t("cm.c.url")} data-testid="community-url">
                  {url}
                </p>
                <CopyButton url={url} className={`${CV3.btn} self-start`} />
                <a href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(file)}`} download="qr.svg" className="flex min-h-12 items-center self-start text-walnut underline underline-offset-4">
                  {t("cm.c.qr.save")}
                </a>
              </div>
            </div>
          )}
        </>
      )}
      {(on || count > 0) && (
        <div className={CV3.tile} data-testid="community-count" data-n={count}>
          <p className="text-lg text-walnut">{t("cm.c.count", { n: count })}</p>
          <p className={SMALL}>{t("cm.c.count.hint")}</p>
        </div>
      )}
      {on && (
        <div className="flex flex-wrap items-start gap-x-6">
          <Confirm open={t("cm.c.new")} text={t("cm.c.new.text")} yes={t("cm.c.new.yes")} action={communityAction} testId="community-new">
            {fresh}
          </Confirm>
          <Confirm open={t("cm.c.off")} text={t("cm.c.off.text")} yes={t("cm.c.off.yes")} action={communityOffAction} testId="community-off" />
        </div>
      )}
    </section>
  );
}
