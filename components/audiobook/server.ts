import "server-only";
// А3 (флаг audiobook_v1, #1552): данные экранов аудиокниги поверх порта А1 (lib/audiobook) — дорожки семьи, главы с подписями
// «Глава N. Название» на языке дорожки и ссылки на час. Права проверяет вызывающий (страница — токен семьи через lib/authz,
// страница родных — подпись ссылки lib/book/qr). Пути хранилища наружу не уходят.
import { chapters as audiobookChapterList, isRefunded, status as listAudiobooks, urls as audiobookUrls, type AudiobookView } from "@/lib/audiobook";
import { audiobookChapters, chapterLabel } from "@/lib/audiobook/intro";
import { audiobookLangName } from "@/lib/payments/audiobook";
import { isEdition } from "@/content/editions";
import type { Locale } from "@/lib/i18n/locales";
import type { PlayerChapter, PlayerTrack, ProgressRow } from "./types";
import { orderTracks, purchased } from "./order";

/** Строки аудиокниги семьи после оплаты (строки «ждёт оплаты» экрану не нужны); порт недоступен — пусто. */
export async function audiobookRows(familyId: string): Promise<AudiobookView[]> {
  const rows = await listAudiobooks(familyId).catch(() => [] as AudiobookView[]);
  return rows.filter(purchased);
}

/** #1981: аудиокнига была, деньги вернули, другой нет — экран говорит про возврат, а не «аудиокниги пока нет». */
export async function audiobookRefunded(familyId: string): Promise<boolean> {
  const rows = await listAudiobooks(familyId).catch(() => [] as AudiobookView[]);
  return rows.some(isRefunded) && !rows.some(purchased);
}

export const toProgress = (v: AudiobookView): ProgressRow => ({
  id: v.id,
  track: v.track,
  lang: v.lang,
  status: v.status,
  chaptersDone: v.chaptersDone,
  chaptersTotal: v.chaptersTotal,
  error: v.error,
  // Ф1 (#1620): новая версия ещё не готова — прежнюю слушают (экран пишет это под статусом)
  ...(v.listen?.previous ? { prev: true } : {}),
});

/** Имя файла .m4b для скачивания — без имён семьи (приватность №1): «audiobook-ru-a.m4b». */
export const m4bName = (v: Pick<AudiobookView, "lang" | "track">) => `audiobook-${v.lang}-${v.track.toLowerCase()}.m4b`;

/**
 * Дорожки для плеера: B первой, затем A по порядку языков книги. withBook — ссылка на .m4b (страница семьи; родным — нет).
 * Главы — по готовности (ссылки только у готовых), подписи — по версии книги строки.
 */
export async function loadTracks(
  familyId: string,
  locale: Locale,
  o: { bookLangs?: readonly string[]; withBook?: boolean; rows?: AudiobookView[] } = {},
): Promise<PlayerTrack[]> {
  const rows = o.rows ?? (await audiobookRows(familyId));
  const out: PlayerTrack[] = [];
  for (const v of orderTracks(rows, o.bookLangs ?? [])) {
    const [files, chs] = await Promise.all([
      audiobookUrls(familyId, v.id, o.withBook ? { downloadName: m4bName(v) } : {}).catch(() => null),
      audiobookChapterList(familyId, v.id).catch(() => []),
    ]);
    // Ф1 (#1620): подписи глав — по версии книги той версии аудиокниги, которую слушают (прежней, пока новая собирается)
    const ed = v.listen ? v.listen.edition : v.edition;
    const edition = isEdition(ed) ? ed : null;
    const complete = v.listen ? v.listen.complete : v.status === "ready";
    const list = audiobookChapters(edition);
    const src = new Map((files?.chapters ?? []).map((c) => [c.n, c.m4a ?? c.mp3]));
    const chapters: PlayerChapter[] = chs.map((c) => {
      const ch = list.find((x) => x.id === c.id);
      return { n: c.n, title: ch ? chapterLabel(ch, v.lang, c.n) : String(c.n), durationSec: c.duration_sec, done: c.done && Boolean(src.get(c.n)), src: src.get(c.n) ?? null };
    });
    out.push({
      id: v.id,
      track: v.track,
      lang: v.lang,
      langName: audiobookLangName(locale, v.lang),
      status: v.status,
      chaptersDone: v.chaptersDone,
      chaptersTotal: v.chaptersTotal,
      durationSec: v.listen ? v.listen.durationSec : v.durationSec,
      chapters,
      complete,
      book: o.withBook && complete ? (files?.book ?? null) : null,
    });
  }
  return out;
}
