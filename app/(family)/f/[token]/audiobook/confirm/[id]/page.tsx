import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { familyForAction } from "@/lib/authz/server";
import { flagFor } from "@/lib/source-flag";
import { get as getAudiobook } from "@/lib/audiobook";
import { loadTrackAText } from "@/lib/audiobook/text-source";
import { isEdition } from "@/content/editions";
import { entityService } from "@/lib/entities";
import { AUDIOBOOK_REDO_SKU, audiobookLangName } from "@/lib/payments/audiobook";
import { DEFAULT_PRICES } from "@/lib/payments/catalog";
import { audiobookPrices } from "@/lib/payments/audiobook-server";
import { formatKzt } from "@/lib/payments/plans";
import { getT } from "@/lib/i18n/server";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { FamilyScreen } from "@/components/ui/v3/FamilyScreen";
import { AccountNav } from "@/components/account-nav/AccountNav";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import { buttonCls } from "@/components/ui/v3/Button";
import { LinkNotFound } from "../../../../../_ui/LinkNotFound";
import { buildChecklist, head } from "../../checklist";
import { ConfirmForm } from "./ConfirmForm";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("abu.c.meta"), robots: { index: false, follow: false } };
}

// А3 (флаг audiobook_v1, #1552): проверка перед озвучкой «Книги вслух» — /f/<токен>/audiobook/confirm/<id>. Предупреждение
// «переозвучка платная» (цена из каталога), ссылка на книгу, чек-лист (главы, имена, города, годы — из словаря семьи и фактов
// глав), «Прослушать имена» (порт А2), «Всё верно — начать озвучку». Без этой кнопки синтез A не стартует: строка стоит в
// «ждёт подтверждения», ручка confirm переводит её в очередь. Открывает тот, у кого pay (кто оплатил); остальные — на экран
// аудиокниги со строкой «ждёт проверки владельца».
export default async function ConfirmPage({ params }: { params: Promise<{ token: string; id: string }> }) {
  const { token, id } = await params;
  await toFamilyRegion(token, `/f/${token}/audiobook/confirm/${id}`);
  const reader = await familyForAction(token, "read");
  if (!reader) return <LinkNotFound token={token} />;
  const { family } = reader;
  if (!flagFor("audiobook_v1", { familyId: family.id, labs: family.labs ?? [], source: family.source })) redirect(`/f/${token}`);
  if (!(await familyForAction(token, "pay"))) redirect(`/f/${token}/audiobook`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const row = await getAudiobook(family.id, id).catch(() => null);
  if (!row || row.track !== "A") notFound();

  const { t, locale } = await getT();
  const lang = audiobookLangName(locale, row.lang);
  const back = { href: `/f/${token}/audiobook`, label: t("abu.back") };
  if (row.status !== "awaiting_confirm") {
    return (
      <FamilyScreen nav={<AccountNav family={family} token={token} />} eyebrow={t("abu.eyebrow")} title={t("abu.c.title")} back={back} locale>
        <p className={SHOP_V3.note} data-testid="ab-confirm-already">
          {t("abu.c.already")}
        </p>
        <Link href={back.href} className={SHOP_V3.primary}>
          {t("abu.title")}
        </Link>
      </FamilyScreen>
    );
  }

  const svc = entityService();
  const edition = isEdition(row.edition) ? row.edition : null;
  // #1981: главы — из того же плана, по которому читает диктор: пустых разделов в списке нет
  const [entities, chapters, prices, text] = await Promise.all([
    svc.list(family.id).catch(() => []),
    svc.chapters(family.id).catch(() => []),
    audiobookPrices().catch(() => null),
    loadTrackAText({ family_id: family.id, lang: row.lang, edition }).catch(() => null),
  ]);
  const list = buildChecklist({
    edition,
    lang: row.lang,
    chapters: text?.plan.chapters.map((c) => c.label),
    entities,
    facts: chapters.flatMap((c) => c.facts ?? []),
    storyteller: reader.storyteller,
  });
  const items = (["chapters", "people", "places", "dates"] as const).map((k) => {
    const h = head(list[k]);
    return { key: k, title: t(`abu.c.${k}`), shown: h.shown, more: h.more ? t("abu.c.more", { n: h.more }) : null };
  });

  return (
    <FamilyScreen nav={<AccountNav family={family} token={token} />} eyebrow={t("abu.eyebrow")} title={t("abu.c.title")} lead={t("abu.c.lead", { lang })} back={back} locale>
      <p className="rounded-card-v3 border border-copper/40 bg-linen px-5 py-4 text-walnut" data-testid="ab-confirm-paid" role="note">
        {t("abu.c.paid", { price: formatKzt(prices?.redo || DEFAULT_PRICES[AUDIOBOOK_REDO_SKU] || 0) })}
      </p>
      <Link href={`/book/${token}`} className={buttonCls("secondary", "md", "light", "w-full")} data-testid="ab-confirm-book">
        {t("abu.c.book")}
      </Link>
      <ConfirmForm
        token={token}
        id={row.id}
        items={items}
        namesHref={`/f/${token}/names`}
        labels={{
          list: t("abu.c.list"),
          empty: t("abu.c.empty"),
          names: t("abu.c.names"),
          namesNote: t("abu.c.namesNote"),
          namesWait: t("abu.c.namesWait"),
          namesError: t("abu.c.namesError"),
          namesBusy: t("abu.c.namesBusy"),
          namesEmpty: t("abu.c.namesEmpty"),
          namesFix: t("abu.c.namesFix"),
          go: t("abu.c.go"),
          goWait: t("abu.c.goWait"),
          error: t("abu.c.error"),
        }}
      />
    </FamilyScreen>
  );
}
