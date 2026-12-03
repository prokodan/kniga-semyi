import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BLOCKS } from "@/content/questions/blocks";
import { lifeYears, photoSignedUrl } from "@/lib/book/chapter";
import { storytellerPhotoPath } from "@/lib/book/photo";
import { isLifeBlock, loadChapterVoices } from "@/lib/book/chapters-db";
import { listenPath, verifyChapterListen } from "@/lib/book/qr";
import { LANG_UI, secondLang, uiLangs } from "@/lib/pipeline/langs";
import { bookLangs } from "@/lib/book/texts";
import { Quote } from "@/components/chapter/Quote";
import { ChapterVoices } from "@/components/chapter/ChapterVoices";

export const dynamic = "force-dynamic";

// #464 (флаг book_assembler): публичная страница голосов главы /listen/chapter/<рассказчик>/<раздел>?s=<подпись> —
// сюда ведёт ОДИН QR главы в книге и ссылка на странице семьи. Все голоса главы по порядку главы: большая кнопка
// играет их подряд (каждый рассказ — основной ответ и ответы на уточнения), ниже — рассказы главы с подписью пункта;
// каждый открывается и своей страницей голоса (/listen/<id> — страницы историй остаются).
// #516: плеер показывает, какой рассказ звучит, «Назад / Дальше» по рассказам; нажатие на рассказ — играть с него.
// Без токена семьи и входа: подпись открывает голоса только этого раздела этого рассказчика; неверная подпись → 404.
type Props = { params: Promise<{ storytellerId: string; block: string }>; searchParams: Promise<{ s?: string }> };

const load = cache(async (storytellerId: string, block: string, sig: string | undefined) => {
  if (!isLifeBlock(block) || !verifyChapterListen(storytellerId, block, sig)) return null;
  return loadChapterVoices(storytellerId, block);
});

const blockOf = (id: string) => BLOCKS.find((b) => b.id === id);

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ storytellerId, block }, { s }] = await Promise.all([params, searchParams]);
  const data = await load(storytellerId, block, s);
  if (!data) return { title: "Книга семьи", robots: { index: false, follow: false } };
  const title = `${data.storyteller.name} — глава «${blockOf(data.block)?.ru ?? "Рассказы"}»`;
  const description = data.chapter?.texts.ru.epigraph ?? "Живой голос из «Книги семьи»";
  return { title: `${title} · Книга семьи`, description, robots: { index: false, follow: false }, openGraph: { title, description, type: "music.playlist", siteName: "Книга семьи" } };
}

export default async function ChapterListenPage({ params, searchParams }: Props) {
  const [{ storytellerId, block }, { s }] = await Promise.all([params, searchParams]);
  const data = await load(storytellerId, block, s);
  if (!data) notFound();

  const { storyteller, chapter, voices } = data;
  const b = blockOf(data.block);
  // подписи — по базовой паре языков книги, как на странице голоса истории
  const second = secondLang(uiLangs(bookLangs(data.family)));
  const ui = second ? LANG_UI[second] : null;
  // #516: фото рассказчика с древа (флаг family_tree), как на странице семьи; иначе — со /start
  const photo = await photoSignedUrl(await storytellerPhotoPath(data.family, storyteller), 12 * 60 * 60);
  const name = storyteller.name;
  const meta = [lifeYears(storyteller), storyteller.birth_place].filter(Boolean).join(" · ");
  const items = voices.map((v) => ({ storyId: v.storyId, title: v.title, caption: v.caption, captionSecond: v.captionSecond, href: listenPath(v.storyId), seconds: v.seconds, parts: v.parts, ...(v.source ? { source: v.source } : {}) }));
  const ru = chapter?.texts.ru ?? null;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center gap-7 px-6 pt-10 pb-12 text-center">
      <p className="text-xs tracking-[0.25em] text-muted uppercase">
        {ui?.tagline ? (
          <>
            Книга семьи · <span lang={second ?? undefined}>{ui.tagline}</span>
          </>
        ) : (
          "Книга семьи"
        )}
      </p>

      <div className="flex flex-col items-center gap-3">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- подписанная ссылка Storage
          <img src={photo} alt={name} width={144} height={144} fetchPriority="high" className="size-36 rounded-full object-cover shadow-card ring-4 ring-paper-deep" />
        ) : (
          <div aria-hidden className="flex size-36 items-center justify-center rounded-full bg-paper-deep font-serif text-5xl text-muted shadow-card">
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
        <p className="text-sm tracking-widest text-seal uppercase">Глава</p>
        <h2 className="font-serif text-2xl leading-snug">
          «{b?.ru ?? "Рассказы"}»
          {second === "ko" && b?.ko ? (
            <span lang="ko" className="text-lg text-ink-soft">
              {" "}
              · {b.ko}
            </span>
          ) : null}
        </h2>
        {ru?.title && <p className="font-serif text-lg text-ink-soft">{ru.title}</p>}
      </div>

      {/* #516: какой рассказ звучит, «Назад / Дальше», полоса главы по рассказам, список с подсветкой */}
      <ChapterVoices
        items={items}
        artist={name}
        album={`Книга семьи · ${b?.ru ?? "Рассказы"}`}
        between={
          ru?.epigraph ? (
            <div className="w-full text-left">
              <Quote text={ru.epigraph} lang="ru" size="md" />
            </div>
          ) : null
        }
      />

      <footer className="mt-auto pt-4 text-sm text-muted">
        Голос записан семьёй для книги внукам.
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
