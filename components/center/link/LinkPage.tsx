import "server-only";
// Ц7 (флаг centers_v1, docs/v3/CENTERS.md §8.4): страница ссылки центра — подарок и скидка общины. Кто платит и сколько, видно до первого
// нажатия. Отозванная, чужая и битая ссылки — один экран: по нему не понять, была ли такая.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { EntryShellV3 } from "@/app/_ui/EntryShellV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { currentAccount } from "@/lib/auth/server";
import { openLink, type LinkKind } from "@/lib/centers/links";
import { movedLinkUrl } from "@/lib/centers/moved";
import { centersForMe } from "@/lib/centers/shown";
import { getT } from "@/lib/i18n/server";
import { COMMUNITY_PCT } from "@/lib/payments/catalog";
import { formatKzt } from "@/lib/payments/plans";
import { quote } from "@/lib/payments/pricing";
import { loadPriceBook, paymentsV2, serverPayments } from "@/lib/payments/server";
import { startAction } from "./actions";
import { Opened } from "./Opened";

/** Одинаково для любой ссылки: превью в мессенджере не выдаёт ни центра, ни имени, ни того, действует ли она. */
export async function linkMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("cm.p.meta")} · ${t("brand")}`, robots: { index: false, follow: false }, referrer: "same-origin" };
}

/** Цена «Стандарта» для семьи — тем же расчётом, что в оплате. Не посчиталась — null: числа не обещаем. */
async function communityPrice(): Promise<{ now: string; was: string } | null> {
  if (!paymentsV2()) return null;
  try {
    const book = await loadPriceBook(serverPayments().store);
    const line = quote({ items: [{ sku: "book.digital.standard" }], book, paidBooks: 0, community: { ref: "center", pct: COMMUNITY_PCT } }).lines[0];
    return line ? { now: formatKzt(line.totalKzt), was: formatKzt(line.unitKzt) } : null;
  } catch {
    return null;
  }
}

export async function LinkPage({ kind, token }: { kind: LinkKind; token: string }) {
  if (!(await centersForMe())) notFound();
  const [opened, { t }] = await Promise.all([openLink(kind, token), getT()]);
  if (!opened) {
    const url = await movedLinkUrl("org_links", token, `/${kind}/${token}`); // #1819: центр теперь в другом регионе
    if (url) redirect(url);
  }
  if (!opened || opened.state === "started") {
    const used = Boolean(opened);
    return (
      <EntryShellV3 title={t(used ? "cm.p.used.title" : "cm.p.gone.title")} lead={t(used ? "cm.p.used.text" : "cm.p.gone.text")} testId={used ? "link-used" : "link-gone"}>
        <Link href={used ? "/account" : "/"} className={ENTRY_V3.secondary}>
          {t(used ? "cm.p.used.go" : "cm.p.gone.go")}
        </Link>
      </EntryShellV3>
    );
  }
  const center = opened.link.orgName;
  const gift = kind === "gift";
  const [me, price] = await Promise.all([gift ? currentAccount() : null, gift ? null : communityPrice()]);
  return (
    <EntryShellV3
      title={t(gift ? "cm.p.gift.title" : "cm.p.community.title")}
      lead={gift ? (opened.recipient ? t("cm.p.gift.for", { name: opened.recipient.name }) : undefined) : t("cm.p.community.from", { pct: COMMUNITY_PCT, center })}
      testId={`link-${kind}`}
    >
      <Opened kind={kind} token={token} />
      <section className={ENTRY_V3.noteGold} data-testid="link-pays">
        <p className="text-elder font-semibold">
          {gift ? t("cm.p.gift.pays", { center }) : price ? t("cm.p.community.pays", price) : t("cm.p.community.noPrice", { pct: COMMUNITY_PCT })}
        </p>
        {!gift && <p className={ENTRY_V3.soft}>{t("cm.p.community.later")}</p>}
      </section>
      <section className="flex flex-col gap-2 text-elder text-walnut">
        <p>{t("cm.p.what")}</p>
        <p className={ENTRY_V3.soft}>{t("cm.p.own")}</p>
      </section>
      <ActionForm action={startAction} className="flex flex-col gap-3">
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="token" value={token} />
        <SubmitButton busy="open" className={ENTRY_V3.primary} data-testid="link-start">
          {t("cm.p.go")}
        </SubmitButton>
        <p className={ENTRY_V3.hint}>{t(gift && !me ? "cm.p.go.login" : "cm.p.go.next")}</p>
      </ActionForm>
    </EntryShellV3>
  );
}
