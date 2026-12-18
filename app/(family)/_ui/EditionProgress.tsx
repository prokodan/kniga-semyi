// В1d (флаг book_editions): прогресс на хабе книги вместо «Глав начато: N из 8», когда семья в режиме версий.
//   • До оплаты: «Глава «Корни» — бесплатно. Дальше — 5 или 8 глав, по версии книги» (числа — из профилей) и ссылка сравнить версии.
//   • После оплаты: «Глава 2 из 5» по профилю версии, отметки глав и спокойная строка апгрейда «Хотите полнее? +2 000 ₸ — ещё 3 главы»
//     (после оплаченной печати строки нет — #1491). Читателю — без ссылок на покупки.
import Link from "next/link";
import { EDITION_PROFILES, FREE_CHAPTER } from "@/content/editions";
import { getT } from "@/lib/i18n/server";
import { formatKzt } from "@/lib/payments/plans";
import type { LifeBlock } from "@/lib/types";
import { chapterCounts, hubChapters, upgradeOffer, type EditionSituation } from "@/components/edition/edition-view";

export async function EditionProgress({
  token,
  covered,
  state,
  readOnly = false,
  v3 = false,
}: {
  token: string;
  covered: readonly LifeBlock[];
  state: EditionSituation;
  readOnly?: boolean;
  v3?: boolean;
}) {
  const { t, tp, locale } = await getT();
  const soft = "text-ink-soft";
  const link = v3
    ? "press inline-flex min-h-12 items-center self-start font-semibold text-copper underline underline-offset-4"
    : "press inline-flex min-h-12 items-center self-start font-semibold text-seal underline underline-offset-4";

  if (!state.current) {
    const [a, b] = chapterCounts();
    const roots = covered.includes(FREE_CHAPTER);
    return (
      <div className="flex flex-col gap-2" data-testid="edition-pre">
        <ol className="flex gap-1.5" aria-label={t("ed.pre.aria")}>
          <li className={`h-2 flex-1 rounded-full ${roots ? "bg-jade" : "bg-line"}`} aria-label={`${EDITION_PROFILES.short.chapters[0]!.title[locale]}: ${roots ? t("book.block.has") : t("book.block.none")}`} />
        </ol>
        <p className={soft}>
          <b className="text-ink">{t("ed.pre.free")}</b> {t("ed.pre.next", { a: a ?? 5, b: b ?? a ?? 8 })}
        </p>
        {!readOnly && (
          <Link href={`/checkout/${token}`} data-testid="edition-compare-link" className={link}>
            {t("ed.pre.compare")}
          </Link>
        )}
      </div>
    );
  }

  const hub = hubChapters(state.current, covered);
  const profile = EDITION_PROFILES[state.current];
  const up = readOnly ? null : upgradeOffer(state);
  return (
    <div className="flex flex-col gap-2" data-testid="edition-progress" data-edition={state.current}>
      <p className={soft}>
        <b className="text-ink" data-testid="edition-chapter">
          {t("ed.hub.chapter", { n: hub.number, total: hub.total })}
        </b>{" "}
        · {t("ed.hub.edition", { title: profile.title[locale] })}
      </p>
      <ol className="flex gap-1.5" aria-label={t("ed.hub.aria")}>
        {hub.chapters.map((c, i) => {
          const title = profile.chapters[i]!.title[locale];
          return (
            <li
              key={c.id}
              title={title}
              data-chapter={c.id}
              className={`h-2 flex-1 rounded-full ${c.state === "done" ? "bg-jade" : c.state === "started" ? "bg-gold" : "bg-line"}`}
              aria-label={`${title}: ${t(c.state === "done" ? "ed.ch.done" : c.state === "started" ? "ed.ch.started" : "ed.ch.future")}`}
            />
          );
        })}
      </ol>
      {up && (
        <Link href={`/checkout/${token}?plan=${up.planId}`} data-testid="edition-upgrade" data-to={up.to} className={`${link} flex-wrap gap-x-1`}>
          <span className="font-normal text-ink-soft">{t("ed.up.lead")}</span>
          <span>{up.moreChapters > 0 ? tp("ed.up.chapters", up.moreChapters, { price: formatKzt(up.diffKzt) }) : t("ed.up.new", { price: formatKzt(up.diffKzt) })}</span>
        </Link>
      )}
    </div>
  );
}
