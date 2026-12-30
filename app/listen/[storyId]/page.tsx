import type { Metadata, Viewport } from "next";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { chapterAudioParts, lifeYears, loadChapter, photoSignedUrl } from "@/lib/book/chapter";
import { familySpeller, spellStory, spellStoryText } from "@/lib/spelling";
import { chapterText, type StoryTextRow } from "@/lib/book/texts";
import { LANG_UI, secondLang, targetLangs, type SecondLang } from "@/lib/pipeline/langs";
import type { BookLang } from "@/lib/types";
import { listenPath, verifyListen } from "@/lib/book/qr";
import { listenRegionUrl } from "@/lib/regions/listen";
import { cardCls } from "@/components/ui/Card";
import { Quote } from "@/components/chapter/Quote";
import { VoicePlayer } from "@/components/chapter/VoicePlayer";
import { listenAnyLangs, listenLangs } from "./langs";
import { ListenAlt, ListenEmpty, ListenFooter, ListenHeading, ListenPerson, ListenQuote, ListenQuotes, ListenScreen, listenT } from "@/components/ui/v3/ListenParts";
import { ListenPlayer } from "@/components/ui/v3/ListenPlayer";
import { LISTEN_THEME_COLOR, ListenPageStyle } from "../_v3/ListenPageStyle";
import { designV3 } from "@/lib/flags/preview";

export const dynamic = "force-dynamic";

// Публичная страница голоса /listen/<storyId>?s=<подпись> — сюда ведёт QR главы и книги.
// Без токена семьи и без входа: подпись открывает только эту историю; неверная подпись → 404.
// Серверный рендер, из JS — только плеер: открывается быстро и на мобильном интернете.
// Голос — вся глава: основной ответ и ответы на уточнения подряд (chapterAudioParts).
// #299 / #245: второй язык — по языкам книги семьи: RU + KR — корейский, как было; RU + KZ — казахское название и цитата
// из story_texts, без корейского; только RU — без второго языка.
// #374 (флаг lang_change, решение Данила 28.11): докупленный третий язык — название и цитата на всех языках книги
// (вторая, третья строка под русской); подпись «우리 이야기» и подвал — по второму языку, как было.
// Л8b (A-08, #1401): служебные подписи — на основном языке книги (mainLang; ключи listen.* словаря). Прежний путь — ru.
type Props = { params: Promise<{ storyId: string }>; searchParams: Promise<{ s?: string; r?: string }> };

const load = cache(async (storyId: string, sig: string | undefined) => {
  if (!verifyListen(storyId, sig)) return null;
  const raw = await loadChapter(storyId);
  if (!raw || raw.story.parent_story_id) return null;
  // чат U (флаг name_spelling): название и цитата — с правками имён семьи; без флага — как есть
  const spell = await familySpeller({ familyId: raw.family.id, labs: raw.family.labs });
  const data = spell.active ? { ...raw, story: spellStory(raw.story, spell), texts: raw.texts.map((r) => spellStoryText(r, spell)) } : raw;
  // Л2c (флаг book_any_lang, новая пара): название и цитата — на языках книги, основной первым; русский — только если выбран
  const any = await listenAnyLangs(data.story.family_id);
  if (any) {
    // Л3a (#1338): строки — в порядке языков книги; основной — верхней строкой (название, цитата, атрибут lang), остальные —
    // ниже. Русский — только если выбран (uk | ru — украинский сверху, русский второй строкой)
    const lines = any.map((lang) => ({ lang, ...(lang === "ru" ? { title: data.story.title, quote: data.story.quote } : langText(data.story, data.texts, lang)) }));
    const [top, ...alts] = lines;
    const story = { ...data.story, title: top?.title ?? null, quote: top?.quote ?? null };
    return { ...data, story, second: null, alts, mainLang: top?.lang ?? ("ru" as BookLang) };
  }
  const langs = await listenLangs(data.story.family_id);
  const second = secondLang(langs);
  const alts = targetLangs(langs).map((lang) => ({ lang, ...langText(data.story, data.texts, lang) }));
  return { ...data, second, alts, mainLang: "ru" as BookLang };
});

/**
 * Название и цитата на языке перевода: ko — колонки (как было), kk — строка story_texts.
 * #333: строки story_texts — те, что уже загрузил loadChapter (второго запроса нет).
 */
function langText(story: Parameters<typeof chapterText>[0], texts: readonly StoryTextRow[], lang: SecondLang): { title: string | null; quote: string | null } {
  if (lang === "ko") return { title: story.title_ko, quote: story.quote_ko };
  const kk = chapterText(story, texts, lang);
  return { title: kk.title, quote: kk.quote };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ storyId }, { s }] = await Promise.all([params, searchParams]);
  const data = await load(storyId, s);
  if (!data) return { title: listenT()("brand"), robots: { index: false, follow: false } };
  const t = listenT(data.mainLang);
  const brand = t("brand");
  const name = data.storyteller?.name ?? t("listen.voice");
  const title = data.story.title ? `${name} — «${data.story.title}»` : name;
  const tagline = data.second ? LANG_UI[data.second].tagline : null;
  const siteName = tagline ? `${brand} · ${tagline}` : brand;
  const description = data.story.quote ?? `${t("listen.metaDesc")}${tagline ? ` · ${tagline}` : ""}`;
  return {
    title: `${title} · ${brand}`,
    description,
    robots: { index: false, follow: false },
    openGraph: { title, description, type: "music.song", siteName },
  };
}

// Д3c (флаг design_v3): строка браузера iPhone — в цвет тёмной страницы; без флага — как у всего сайта
export async function generateViewport(): Promise<Viewport> {
  return (await designV3()) ? { themeColor: LISTEN_THEME_COLOR } : {};
}

export default async function ListenPage({ params, searchParams }: Props) {
  const [{ storyId }, { s, r }] = await Promise.all([params, searchParams]);
  const data = await load(storyId, s);
  // #1716: книга живёт в другом регионе (переехала; старая копия цела или уже уничтожена) — рассказ открывает её хост
  if (verifyListen(storyId, s)) {
    const away = await listenRegionUrl({ path: listenPath(storyId), familyId: data?.family.id ?? null, tried: r });
    if (away) redirect(away);
  }
  if (!data) notFound();

  const { story, storyteller, second, alts, mainLang } = data;
  const ui = second ? LANG_UI[second] : null;
  const [parts, photo] = await Promise.all([chapterAudioParts(story), photoSignedUrl(storyteller?.photo_url ?? null, 12 * 60 * 60)]);
  const t = listenT(mainLang);
  const name = storyteller?.name ?? t("listen.storyteller");
  const meta = [lifeYears(storyteller), storyteller?.birth_place].filter(Boolean).join(" · ");

  // Д3c (флаг design_v3): тёмный экран; то же содержимое и порядок. Без флага — разметка ниже, как была
  if (await designV3()) {
    return (
      <ListenScreen tagline={ui?.tagline ?? null} lang={second} book={mainLang}>
        <ListenPageStyle />
        <ListenPerson photo={photo} name={name} nameKo={alts.some((a) => a.lang === "ko") ? (storyteller?.name_ko ?? null) : null} meta={meta} />
        {(story.title || alts.some((a) => a.title)) && (
          <ListenHeading title={story.title ? mainLang === "ru" ? `«${story.title}»` : <span lang={mainLang}>«{story.title}»</span> : null}>
            {alts.map((a) =>
              a.title ? (
                <ListenAlt key={a.lang} lang={a.lang}>
                  {a.title}
                </ListenAlt>
              ) : null,
            )}
          </ListenHeading>
        )}
        {parts.length ? <ListenPlayer parts={parts} lang={mainLang} /> : <ListenEmpty>{t("listen.soon")}</ListenEmpty>}
        {(story.quote || alts.some((a) => a.quote)) && (
          <ListenQuotes>
            <ListenQuote text={story.quote} lang={mainLang} />
            {alts.map((a) => (
              <ListenQuote key={a.lang} text={a.quote ?? null} lang={a.lang} />
            ))}
          </ListenQuotes>
        )}
        <ListenFooter second={ui?.listenFooter ?? null} lang={second} book={mainLang} />
      </ListenScreen>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center gap-7 px-6 pt-10 pb-12 text-center">
      <p className="text-xs tracking-[0.25em] text-muted uppercase">
        {ui?.tagline ? (
          <>
            {t("brand")} · <span lang={second ?? undefined}>{ui.tagline}</span>
          </>
        ) : (
          t("brand")
        )}
      </p>

      <div className="flex flex-col items-center gap-3">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- подписанная ссылка Storage
          <img src={photo} alt={name} width={144} height={144} fetchPriority="high" className="size-36 rounded-full object-cover ring-4 ring-paper-deep" />
        ) : (
          <div aria-hidden className="flex size-36 items-center justify-center rounded-full border border-line bg-paper-deep font-serif text-5xl text-muted">
            {name.slice(0, 1)}
          </div>
        )}
        <div>
          <h1 className="font-serif text-3xl leading-tight">{name}</h1>
          {alts.some((a) => a.lang === "ko") && storyteller?.name_ko && (
            <p className="font-serif text-xl text-ink-soft" lang="ko">
              {storyteller.name_ko}
            </p>
          )}
          {meta && <p className="mt-1 text-sm text-muted">{meta}</p>}
        </div>
      </div>

      {(story.title || alts.some((a) => a.title)) && (
        <div className="flex flex-col gap-1">
          {story.title && (
            <h2 className="font-serif text-2xl leading-snug" {...(mainLang !== "ru" ? { lang: mainLang } : {})}>
              «{story.title}»
            </h2>
          )}
          {alts.map((a) =>
            a.title ? (
              <p key={a.lang} className={a.lang === "ko" ? "font-serif text-lg break-keep text-ink-soft" : "font-serif text-lg text-ink-soft"} lang={a.lang}>
                {a.title}
              </p>
            ) : null,
          )}
        </div>
      )}

      {parts.length ? (
        <VoicePlayer parts={parts} lang={mainLang} />
      ) : (
        <p className={cardCls("deep", "none", "px-5 py-4 text-ink-soft")}>{t("listen.soon")}</p>
      )}

      {(story.quote || alts.some((a) => a.quote)) && (
        <div className="flex w-full flex-col gap-4 text-left">
          <Quote text={story.quote} lang={mainLang} size="md" />
          {alts.map((a) => (
            <Quote key={a.lang} text={a.quote ?? null} lang={a.lang} size="md" />
          ))}
        </div>
      )}

      <footer className="mt-auto pt-4 text-sm text-muted">
        {t("listen.footer")}
        {ui?.listenFooter && (
          <>
            <br />
            <span lang={second ?? undefined}>{ui.listenFooter}</span>
          </>
        )}
      </footer>
    </main>
  );
}
