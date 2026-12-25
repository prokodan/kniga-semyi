// В2b (#1485, флаг book_editions): /listen/voice/<семья>/<id>?s=<подпись> — страница QR голоса родного из главы «Голоса
// семьи» (книга и PDF). Без токена семьи и входа: подпись (ключ voice:<семья>:<id>) открывает только этот голос; неверная — 404.
// Подписи — на основном языке книги. Цитата — текст голоса, подпись «Имя, кто»; голос — /api/voices/audio (та же подпись).
import type { Metadata, Viewport } from "next";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { familyShowLangs } from "@/lib/pipeline/book-langs";
import type { BookLang } from "@/lib/types";
import { ListenEmpty, ListenFooter, ListenHeading, ListenQuote, ListenQuotes, ListenScreen, listenT } from "@/components/ui/v3/ListenParts";
import { ListenPlayer } from "@/components/ui/v3/ListenPlayer";
import { LISTEN_THEME_COLOR, ListenPageStyle } from "../../../_v3/ListenPageStyle";
import { voiceSignature, voiceText } from "@/lib/voices/core";
import { listenRegionUrl } from "@/lib/regions/listen";
import { voicesOn } from "@/lib/voices/flag";
import { bookDeleting, enterFamilyRegion, familyForVoices, voiceAudioPath, voiceById, voiceListenPath, voiceSigOk } from "@/lib/voices/server";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ familyId: string; id: string }>; searchParams: Promise<{ s?: string; r?: string }> };

const load = cache(async (familyId: string, id: string, sig: string | undefined) => {
  if (!voiceSigOk(familyId, id, sig)) return null;
  await enterFamilyRegion(familyId);
  const fam = await familyForVoices(familyId);
  if (!fam || !(await voicesOn(fam.family))) return null;
  if (await bookDeleting(fam.family.id)) return null; // #1912: книга назначена к удалению — QR голоса закрыт, как сама книга и аудиокнига
  const v = await voiceById(familyId, id);
  if (!v || !v.content) return null;
  const lang: BookLang = familyShowLangs(fam.family)[0] ?? "ru";
  const t = listenT(lang);
  return {
    lang,
    signature: voiceSignature(v.content, (r) => t(`fv.rel.${r}`)),
    text: v.row.status === "ready" ? voiceText(v.content) : "",
    quoteLang: (v.row.lang as BookLang | null) ?? lang,
    audio: voiceAudioPath(familyId, id),
    durationSec: v.row.duration_sec,
  };
});

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ familyId, id }, { s }] = await Promise.all([params, searchParams]);
  const data = await load(familyId, id, s).catch(() => null);
  const t = listenT(data?.lang ?? "ru");
  return { title: data ? `${data.signature} · ${t("brand")}` : t("brand"), robots: { index: false, follow: false } };
}

export const viewport: Viewport = { themeColor: LISTEN_THEME_COLOR };

export default async function VoiceListenPage({ params, searchParams }: Props) {
  const [{ familyId, id }, { s, r }] = await Promise.all([params, searchParams]);
  const away = voiceSigOk(familyId, id, s) ? await listenRegionUrl({ path: voiceListenPath(familyId, id), familyId, tried: r }) : null; // #1716
  if (away) redirect(away);
  const data = await load(familyId, id, s);
  if (!data) notFound();
  const t = listenT(data.lang);
  return (
    <ListenScreen tagline={null} lang={null} book={data.lang}>
      <ListenPageStyle />
      <ListenHeading kicker={t("fv.listen.title")} title={data.signature} level="h1" />
      <ListenPlayer parts={[{ src: data.audio, durationSec: data.durationSec }]} lang={data.lang} />
      {data.text ? (
        <ListenQuotes>
          <ListenQuote text={data.text} lang={data.quoteLang} />
        </ListenQuotes>
      ) : (
        <ListenEmpty>{t("listen.soon")}</ListenEmpty>
      )}
      <ListenFooter second={null} lang={null} book={data.lang} />
    </ListenScreen>
  );
}
