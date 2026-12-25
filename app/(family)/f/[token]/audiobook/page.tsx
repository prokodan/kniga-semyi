import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { familyForAction } from "@/lib/authz/server";
import { flagFor } from "@/lib/source-flag";
import { familyBookLangs } from "@/lib/pipeline/book-langs";
import { audiobookOn } from "@/lib/payments/audiobook-server";
import { audiobookLangName } from "@/lib/payments/audiobook";
import { audiobookListenUrl, qrSvg } from "@/lib/book/qr";
import { requestOrigin } from "@/lib/book/chapter";
import { env } from "@/lib/env";
import { getT } from "@/lib/i18n/server";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { FamilyScreen } from "@/components/ui/v3/FamilyScreen";
import { AccountNav } from "@/components/account-nav/AccountNav";
import { buttonCls } from "@/components/ui/v3/Button";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import { AudiobookPlayer } from "@/components/audiobook/AudiobookPlayer";
import { AudiobookProgress } from "@/components/audiobook/AudiobookProgress";
import { ShareAudiobook } from "@/components/audiobook/ShareAudiobook";
import { chaptersAddedRecently, shareRev } from "@/lib/audiobook";
import { playerLabels, progressLabels } from "@/components/audiobook/labels";
import { audiobookRefunded, audiobookRows, loadTracks, toProgress } from "@/components/audiobook/server";
import { LinkNotFound } from "../../../_ui/LinkNotFound";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("abu.meta"), robots: { index: false, follow: false } };
}

// А3 (флаг audiobook_v1, #1552): /f/<токен>/audiobook — аудиокнига семьи. Сверху — статусы дорожек (в очереди / собирается
// N из M глав / ждёт проверки), ниже — плеер по главам (обе дорожки, язык «Книги вслух»), скачивание (.m4b и MP3 zip, когда
// дорожка готова) и «Поделиться с родными» (ссылка и QR только на прослушивание). Права: смотреть и слушать — read; проверку
// перед озвучкой открываем тому, у кого pay (тот же, кто платил: озвучка тратит оплаченную первую озвучку). Вид — v3.
export default async function AudiobookPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  await toFamilyRegion(token, `/f/${token}/audiobook`);
  const view = await familyForAction(token, "read");
  if (!view) return <LinkNotFound token={token} />;
  const { family } = view;
  if (!flagFor("audiobook_v1", { familyId: family.id, labs: family.labs ?? [], source: family.source })) redirect(`/f/${token}`);

  const { t, locale } = await getT();
  const bookLangs = familyBookLangs(family);
  const rows = await audiobookRows(family.id);
  const canConfirm = Boolean(await familyForAction(token, "pay"));
  const back = { href: `/f/${token}`, label: t("abu.back") };

  if (!rows.length) {
    return (
      <FamilyScreen nav={<AccountNav family={family} token={token} />} eyebrow={t("abu.eyebrow")} title={t("abu.title")} lead={t("abu.lead")} back={back} locale>
        {(await audiobookRefunded(family.id)) ? (
          <p className={SHOP_V3.note} data-testid="ab-refunded">
            {t("abu.status.refunded")}
          </p>
        ) : (
          <p className={SHOP_V3.note}>{t("abu.none")}</p>
        )}
        {canConfirm && audiobookOn(family) && (
          <Link href={`/checkout/${token}/audiobook?add=base&lang=${bookLangs[0] ?? "ru"}`} className={SHOP_V3.primary} data-testid="ab-buy">
            {t("abu.buy")}
          </Link>
        )}
      </FamilyScreen>
    );
  }

  const tracks = await loadTracks(family.id, locale, { bookLangs, withBook: true, rows });
  const langNames = Object.fromEntries(rows.map((r) => [r.lang, audiobookLangName(locale, r.lang)]));
  const anyReady = tracks.some((x) => x.chapters.some((c) => c.done && c.src));
  const shareUrl = audiobookListenUrl(env.prodUrl() ?? (await requestOrigin()), family.id, undefined, await shareRev(family.id));
  // Ф1 (#1620): скачать можно и прежнюю версию, пока новая собирается рядом
  const ready = tracks.filter((x) => x.complete);

  return (
    <FamilyScreen nav={<AccountNav family={family} token={token} />} eyebrow={t("abu.eyebrow")} title={t("abu.title")} lead={t("abu.lead")} back={back} locale>
      {chaptersAddedRecently(rows) && (
        <p className={SHOP_V3.note} data-testid="ab-added">
          {t("abu.added")}
        </p>
      )}
      <AudiobookProgress token={token} rows={rows.map(toProgress)} langNames={langNames} labels={progressLabels(t, !canConfirm)} confirmBase={canConfirm ? `/f/${token}/audiobook/confirm` : null} />

      {anyReady && <AudiobookPlayer tracks={tracks} labels={playerLabels(t)} />}

      <section className="flex flex-col gap-3" data-testid="ab-download">
        <h2 className={SHOP_V3.h3}>{t("abu.download.title")}</h2>
        {ready.length ? (
          ready.map((x) => (
            <div key={x.id} className="flex flex-col gap-2 rounded-card-v3 border border-line bg-paper p-5 text-walnut">
              <p className="font-semibold">{t(x.track === "B" ? "abu.track.B" : "abu.track.A")} · {x.langName}</p>
              {x.book && (
                <a href={x.book} className={buttonCls("secondary", "md", "light", "w-full")} data-testid={`ab-m4b-${x.track}-${x.lang}`}>
                  {t("abu.download.m4b")}
                </a>
              )}
              <a href={`/api/families/${encodeURIComponent(token)}/audiobook/${x.id}/zip`} className={buttonCls("secondary", "md", "light", "w-full")} data-testid={`ab-zip-${x.track}-${x.lang}`}>
                {t("abu.download.zip")}
              </a>
            </div>
          ))
        ) : (
          <p className="text-ink-soft">{t("abu.download.wait")}</p>
        )}
      </section>

      {anyReady && (
        <ShareAudiobook
          url={shareUrl}
          qr={await qrSvg(shareUrl, t("abu.qr.alt"))}
          labels={{ title: t("abu.share.title"), note: t("abu.share.note"), copy: t("abu.share.copy"), copied: t("abu.share.copied"), send: t("abu.share.send"), qrNote: t("abu.qr.note"), revoke: t("abu.share.revoke"), revokeAsk: t("abu.share.revokeAsk"), revokeFailed: t("abu.share.revokeFailed") }}
          revokeUrl={canConfirm ? `/api/families/${encodeURIComponent(token)}/audiobook/share` : null}
        />
      )}
    </FamilyScreen>
  );
}
