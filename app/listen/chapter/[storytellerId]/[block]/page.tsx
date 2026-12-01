import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BLOCKS } from "@/content/questions/blocks";
import { lifeYears, photoSignedUrl } from "@/lib/book/chapter";
import { isLifeBlock, loadChapterVoices } from "@/lib/book/chapters-db";
import { listenPath, verifyChapterListen } from "@/lib/book/qr";
import { LANG_UI, secondLang, uiLangs } from "@/lib/pipeline/langs";
import { bookLangs } from "@/lib/book/texts";
import { Quote } from "@/components/chapter/Quote";
import { VoicePlayer } from "@/components/chapter/VoicePlayer";

export const dynamic = "force-dynamic";

// #464 (флаг book_assembler): публичная страница голосов главы /listen/chapter/<рассказчик>/<раздел>?s=<подпись> —
// сюда ведёт ОДИН QR главы в книге и ссылка на странице семьи. Все голоса главы по порядку главы: большая кнопка
// играет их подряд (каждый рассказ — основной ответ и ответы на уточнения), ниже — рассказы главы с подписью пункта;
// каждый открывается и своей страницей голоса (/listen/<id> — страницы историй остаются).
// Без токена семьи и входа: подпись открывает голоса только этого раздела этого рассказчика; неверная подпись → 404.
type Props = { params: Promise<{ storytellerId: string; block: string }>; searchParams: Promise<{ s?: string }> };

const load = cache(async (storytellerId: string, block: string, sig: string | undefined) => {
  if (!isLifeBlock(block) || !verifyChapterListen(storytellerId, block, sig)) return null;
  return loadChapterVoices(storytellerId, block);
});

const blockOf = (id: string) => BLOCKS.find((b) => b.id === id);

function fmt(sec: number): string {
  const m = Math.floor(sec / 60);
  return `${m}:${String(Math.round(sec % 60)).padStart(2, "0")}`;
}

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
  const photo = await photoSignedUrl(storyteller.photo_url ?? null, 12 * 60 * 60);
  const name = storyteller.name;
  const meta = [lifeYears(storyteller), storyteller.birth_place].filter(Boolean).join(" · ");
  const playable = voices.filter((v) => v.parts.length);
  const parts = playable.flatMap((v) => v.parts);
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

      {parts.length ? (
        <div className="flex w-full flex-col items-center gap-2">
          <VoicePlayer parts={parts} />
          <p className="text-sm text-muted">Все голоса главы подряд · рассказов: {playable.length}</p>
        </div>
      ) : (
        <p className="rounded-card bg-paper-deep px-5 py-4 text-ink-soft">Записи скоро появятся здесь.</p>
      )}

      {ru?.epigraph && (
        <div className="w-full text-left">
          <Quote text={ru.epigraph} lang="ru" size="md" />
        </div>
      )}

      <section className="flex w-full flex-col gap-2 text-left" aria-labelledby="voices-title">
        <h3 id="voices-title" className="text-sm tracking-widest text-muted uppercase">
          Рассказы главы по порядку
        </h3>
        <ol className="flex flex-col gap-2">
          {voices.map((v, i) => (
            <li key={v.storyId}>
              <a
                href={listenPath(v.storyId)}
                data-testid="chapter-voice"
                className="button flex min-h-12 items-center justify-between gap-3 rounded-card border border-line bg-paper px-4 py-3"
              >
                <span className="flex min-w-0 flex-col">
                  {v.caption && <span className="text-xs tracking-widest text-seal uppercase">{v.caption}</span>}
                  <span className="font-serif text-lg leading-snug">
                    {i + 1}. {v.title ?? "Рассказ"}
                  </span>
                </span>
                <span className="shrink-0 text-sm text-ink-soft">{v.parts.length ? (v.seconds ? `${fmt(v.seconds)} ▶` : "▶") : "нет записи"}</span>
              </a>
            </li>
          ))}
        </ol>
      </section>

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
