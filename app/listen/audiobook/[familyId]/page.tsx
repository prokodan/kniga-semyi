import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { familyById } from "@/lib/book/view/load";
import { verifyAudiobookListen } from "@/lib/book/qr";
import { listenRegionUrl } from "@/lib/regions/listen";
import { flagFor } from "@/lib/source-flag";
import { familyBookLangs } from "@/lib/pipeline/book-langs";
import { getT } from "@/lib/i18n/server";
import { FamilyScreen } from "@/components/ui/v3/FamilyScreen";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import { AudiobookPlayer } from "@/components/audiobook/AudiobookPlayer";
import { playerLabels } from "@/components/audiobook/labels";
import { audiobookRows, loadTracks } from "@/components/audiobook/server";
import { shareRev } from "@/lib/audiobook";
import { deletionScheduledAt } from "@/lib/db/cabinet";

export const dynamic = "force-dynamic";

// А3 (флаг audiobook_v1, #1552): аудиокнига для родных — /listen/audiobook/<семья>?s=<подпись>. Сюда ведут QR на обложке PDF,
// QR на странице книги и «Поделиться с родными». Только прослушивание: без токена семьи, без скачивания, без проверки и оплаты.
// Подпись — HMAC id семьи (lib/book/qr, как у QR голосов): неверная подпись, выключенный флаг или нет покупки → 404.
type Props = { params: Promise<{ familyId: string }>; searchParams: Promise<{ s?: string; r?: string }> };

const ID = /^[0-9a-f-]{8,64}$/i;

const load = cache(async (familyId: string, sig: string | undefined) => {
  // Х1 (#1570): подпись — только действующего номера ссылки (после «Отозвать ссылку» старые не открываются)
  if (!ID.test(familyId) || !verifyAudiobookListen(familyId, sig, undefined, await shareRev(familyId))) return null;
  const view = await familyById(familyId, false).catch(() => null);
  if (!view) return null;
  const { family } = view;
  if (!flagFor("audiobook_v1", { familyId: family.id, labs: family.labs ?? [], source: family.source })) return null;
  // П1 (#1606): владелец запросил удаление книги — в окне удаления страница родных закрыта (как и сама книга)
  if (await deletionScheduledAt(family.id)) return null;
  const rows = await audiobookRows(family.id);
  if (!rows.length) return null;
  return { family, rows };
});

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { t } = await getT();
  const [{ familyId }, { s }] = await Promise.all([params, searchParams]);
  const data = await load(familyId, s);
  return { title: data ? t("abu.l.meta") : t("abu.meta"), robots: { index: false, follow: false } };
}

export default async function AudiobookListenPage({ params, searchParams }: Props) {
  const [{ familyId }, { s, r }] = await Promise.all([params, searchParams]);
  // #1716: книга в другом регионе — подпись проверяет её хост: номер ссылки (shareRev) уехал вместе с книгой
  const away = ID.test(familyId) && s ? await listenRegionUrl({ path: `/listen/audiobook/${familyId}?s=${encodeURIComponent(s)}`, familyId, tried: r }) : null;
  if (away) redirect(away);
  const data = await load(familyId, s);
  if (!data) notFound();
  const { t, locale } = await getT();
  const tracks = await loadTracks(data.family.id, locale, { bookLangs: familyBookLangs(data.family), rows: data.rows });
  const anyReady = tracks.some((x) => x.chapters.some((c) => c.done && c.src));
  return (
    <FamilyScreen eyebrow={t("abu.eyebrow")} title={t("abu.title")} lead={t("abu.lead")} locale>
      <div data-testid="ab-listen">{anyReady ? <AudiobookPlayer tracks={tracks} labels={playerLabels(t)} /> : <p className={SHOP_V3.note}>{t("abu.l.soon")}</p>}</div>
    </FamilyScreen>
  );
}
