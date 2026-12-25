import type { Metadata, Viewport } from "next";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { BLOCKS } from "@/content/questions/blocks";
import { lifeYears, photoSignedUrl } from "@/lib/book/chapter";
import { storytellerPhotoPath } from "@/lib/book/photo";
import { isLifeBlock, loadChapterVoices } from "@/lib/book/chapters-db";
import { chapterListenPath, listenPath, verifyChapterListen } from "@/lib/book/qr";
import { listenRegionUrl } from "@/lib/regions/listen";
import { LANG_UI, secondLang, uiLangs } from "@/lib/pipeline/langs";
import { bookLangs } from "@/lib/book/texts";
import { Quote } from "@/components/chapter/Quote";
import { ChapterVoices } from "@/components/chapter/ChapterVoices";
import { ListenChapter } from "@/components/ui/v3/ListenChapter";
import { ListenAlt, ListenFooter, ListenHeading, ListenPerson, ListenQuote, ListenQuotes, ListenScreen, listenT } from "@/components/ui/v3/ListenParts";
import { LISTEN_THEME_COLOR, ListenPageStyle } from "../../../_v3/ListenPageStyle";
import { designV3 } from "@/lib/flags/preview";
import { blockTitle } from "@/lib/book/display";
import { familySpeller, spellChapterVoices } from "@/lib/spelling";
import type { BookLang } from "@/lib/types";

export const dynamic = "force-dynamic";

// #464 (флаг book_assembler): публичная страница голосов главы /listen/chapter/<рассказчик>/<раздел>?s=<подпись> —
// сюда ведёт ОДИН QR главы в книге и ссылка на странице семьи. Все голоса главы по порядку главы: большая кнопка
// играет их подряд (каждый рассказ — основной ответ и ответы на уточнения), ниже — рассказы главы с подписью пункта;
// каждый открывается и своей страницей голоса (/listen/<id> — страницы историй остаются).
// #516: плеер показывает, какой рассказ звучит, «Назад / Дальше» по рассказам; нажатие на рассказ — играть с него.
// Без токена семьи и входа: подпись открывает голоса только этого раздела этого рассказчика; неверная подпись → 404.
type Props = { params: Promise<{ storytellerId: string; block: string }>; searchParams: Promise<{ s?: string; r?: string }> };

const load = cache(async (storytellerId: string, block: string, sig: string | undefined) => {
  if (!isLifeBlock(block) || !verifyChapterListen(storytellerId, block, sig)) return null;
  const data = await loadChapterVoices(storytellerId, block);
  if (!data) return null;
  // #883: правки имён семьи — и здесь, как на странице голоса рассказа
  const spell = await familySpeller({ familyId: data.family.id, labs: data.family.labs });
  return spellChapterVoices(data, spell);
});

const blockOf = (id: string) => BLOCKS.find((b) => b.id === id);

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ storytellerId, block }, { s }] = await Promise.all([params, searchParams]);
  const data = await load(storytellerId, block, s);
  if (!data) return { title: listenT()("brand"), robots: { index: false, follow: false } };
  // Л2c (флаг book_any_lang, новая пара): название и эпиграф — на основном языке книги; Л8b (A-08): подписи — тоже
  const d = data.display;
  const t = listenT(d?.main);
  const brand = t("brand");
  const title = t("listen.chapterMeta", { name: data.storyteller.name, title: d ? blockTitle(data.block, d.main) : (blockOf(data.block)?.ru ?? t("listen.stories")) });
  const description = (d ? data.anyChapter?.texts[d.main]?.epigraph : data.chapter?.texts.ru.epigraph) ?? t("listen.metaDesc");
  return { title: `${title} · ${brand}`, description, robots: { index: false, follow: false }, openGraph: { title, description, type: "music.playlist", siteName: brand } };
}

// Д3c (флаг design_v3): строка браузера iPhone — в цвет тёмной страницы
export async function generateViewport(): Promise<Viewport> {
  return (await designV3()) ? { themeColor: LISTEN_THEME_COLOR } : {};
}

export default async function ChapterListenPage({ params, searchParams }: Props) {
  const [{ storytellerId, block }, { s, r }] = await Promise.all([params, searchParams]);
  const data = await load(storytellerId, block, s);
  if (isLifeBlock(block) && verifyChapterListen(storytellerId, block, s)) {
    const away = await listenRegionUrl({ path: chapterListenPath(storytellerId, block), familyId: data?.family.id ?? null, tried: r }); // #1716
    if (away) redirect(away);
  }
  if (!data) notFound();

  const { storyteller, chapter, voices } = data;
  const b = blockOf(data.block);
  // Л2c (флаг book_any_lang, новая пара): глава на основном языке книги, второй — вторым; подписи интерфейса — без
  // строки второго языка (они по языку интерфейса, а не по паре книги). Без флага и у ru,ko / ru,kk — как было.
  const d = data.display ?? null;
  // подписи — по базовой паре языков книги, как на странице голоса истории
  const second = d ? (d.langs.slice(0, 2).includes("ko") ? ("ko" as const) : null) : secondLang(uiLangs(bookLangs(data.family)));
  const ui = d ? null : second ? LANG_UI[second] : null;
  const t = listenT(d?.main);
  const mainTitle = d ? blockTitle(data.block, d.main) : (b?.ru ?? t("listen.stories"));
  const secondTitle: { lang: BookLang; text: string } | null = d ? (d.second ? { lang: d.second, text: blockTitle(data.block, d.second) } : null) : second === "ko" && b?.ko ? { lang: "ko", text: b.ko } : null;
  const mainLang: BookLang = d ? d.main : "ru";
  // #516: фото рассказчика с древа (флаг family_tree), как на странице семьи; иначе — со /start
  const photo = await photoSignedUrl(await storytellerPhotoPath(data.family, storyteller), 12 * 60 * 60);
  const name = storyteller.name;
  const meta = [lifeYears(storyteller), storyteller.birth_place].filter(Boolean).join(" · ");
  const items = voices.map((v) => ({ storyId: v.storyId, title: v.title, caption: v.caption, captionSecond: v.captionSecond, href: listenPath(v.storyId), seconds: v.seconds, parts: v.parts, ...(v.source ? { source: v.source } : {}) }));
  const ru = d ? (data.anyChapter?.texts[d.main] ?? null) : (chapter?.texts.ru ?? null);

  // Д3c (флаг design_v3): тёмный экран; то же содержимое и порядок. Без флага — разметка ниже, как была
  if (await designV3()) {
    return (
      <ListenScreen tagline={ui?.tagline ?? null} lang={second} book={mainLang}>
        <ListenPageStyle />
        <ListenPerson photo={photo} name={name} nameKo={second === "ko" ? (storyteller.name_ko ?? null) : null} meta={meta} />
        <ListenHeading
          kicker={t("listen.chapter")}
          title={
            <>
              {d ? <span lang={mainLang}>«{mainTitle}»</span> : <>«{mainTitle}»</>}
              {secondTitle ? <span lang={secondTitle.lang}> · {secondTitle.text}</span> : null}
            </>
          }
        >
          {ru?.title && <ListenAlt>{ru.title}</ListenAlt>}
        </ListenHeading>
        <ListenChapter
          items={items}
          artist={name}
          album={`${t("brand")} · ${mainTitle}`}
          lang={mainLang}
          between={
            ru?.epigraph ? (
              <ListenQuotes>
                <ListenQuote text={ru.epigraph} lang={mainLang} />
              </ListenQuotes>
            ) : null
          }
        />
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
          {second === "ko" && storyteller.name_ko && (
            <p className="font-serif text-xl text-ink-soft" lang="ko">
              {storyteller.name_ko}
            </p>
          )}
          {meta && <p className="mt-1 text-sm text-muted">{meta}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <p className="text-sm tracking-widest text-seal uppercase">{t("listen.chapter")}</p>
        <h2 className="font-serif text-2xl leading-snug">
          {d ? <span lang={mainLang}>«{mainTitle}»</span> : <>«{mainTitle}»</>}
          {secondTitle ? (
            <span lang={secondTitle.lang} className="text-lg text-ink-soft">
              {" "}
              · {secondTitle.text}
            </span>
          ) : null}
        </h2>
        {ru?.title && <p className="font-serif text-lg text-ink-soft">{ru.title}</p>}
      </div>

      {/* #516: какой рассказ звучит, «Назад / Дальше», полоса главы по рассказам, список с подсветкой */}
      <ChapterVoices
        lang={mainLang}
        items={items}
        artist={name}
        album={`${t("brand")} · ${mainTitle}`}
        between={
          ru?.epigraph ? (
            <div className="w-full text-left">
              <Quote text={ru.epigraph} lang={mainLang} size="md" />
            </div>
          ) : null
        }
      />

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
