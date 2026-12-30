import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BLOCKS } from "@/content/questions/blocks";
import { lifeYears, loadChapter, photoSignedUrl, requestOrigin } from "@/lib/book/chapter";
import { storytellerPhotoPath } from "@/lib/book/photo";
import { listenUrl } from "@/lib/book/qr";
import { familyBookLangsById } from "@/lib/pipeline/book-langs";
import { statusMessage } from "@/lib/pipeline/engine";
import { flag } from "@/lib/flags";
import { canWriteHere } from "@/lib/authz/server";
import { pullQuote } from "@/lib/book/layout";
import { AdditionBanner } from "@/components/chapter/AdditionBanner";
import { QrCode } from "@/components/chapter/QrCode";
import { ShareButton } from "@/components/chapter/ShareButton";
import { Spread } from "@/components/chapter/Spread";
import { StoryWaiting } from "@/components/chapter/StoryWaiting";
import { BackLink } from "@/components/ui/AppHeader";
import { buttonCls } from "@/components/ui/Button";
import { chooseBookHref } from "../../_ui/choose-book";
import { LinkNotFound } from "../../_ui/LinkNotFound";
import { familySpeller, spellStory, spellStoryText } from "@/lib/spelling";
import { NamesNote } from "./NamesNote";
import { namesNoteFromQuery } from "./names-note";
import { ExtraLang } from "./ExtraLang";
import { getT } from "@/lib/i18n/server";
import type { Locale } from "@/lib/i18n/locales";
import { loadKkChapter } from "./kk";
import { SpreadKk } from "./SpreadKk";
import { shortFamilyId } from "@/lib/observability/scrub";
import { ClientFamily } from "@/app/_ui/ClientFamily";
import { BookShellV3 } from "@/components/book/v3/BookShellV3";
import { AccountNav } from "@/components/account-nav/AccountNav";
import { BookTop } from "@/components/account-nav/BookFrame";
import { BOOK_V3 } from "@/components/book/v3/classes";
import { SpreadV3 } from "@/components/book/v3/SpreadV3";
import { designV3For } from "@/lib/flags/preview";
import { storyNeedsCheck, storyTextFor } from "@/lib/book/texts";
import { MANUAL_CHECK_NOTE } from "@/lib/book/assemble/manual";
import { Forward } from "@/components/book/Forward";
import { loadBookView } from "@/lib/book/view/load";
import { storyForward } from "@/lib/book/view/next-story";
import { getFamilyByToken } from "@/lib/db/access";
import { flagFor } from "@/lib/source-flag";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("ch.meta"), robots: { index: false, follow: false } };
}

// Разворот главы /chapter/<storyId>?token=<токен семьи>: RU | KR, фото, цитата крупно, QR на голос, «отправить семье».
// Текст — те же поля, что GET /api/stories/:id; пока история не ready — экран ожидания с опросом этой ручки.
// #274 (флаг lang_kk): книга RU + KZ → разворот RU | KZ (казахский — из story_texts); книга RU + KR — как было.
// #299: подписи (QR, шаги ожидания, «우리 이야기», имя по-корейски) — по языкам книги; только RU — без корейского.
export default async function ChapterPage({
  params,
  searchParams,
}: {
  params: Promise<{ storyId: string }>;
  searchParams: Promise<{ token?: string; t?: string; names?: string }>;
}) {
  const { storyId } = await params;
  const sp = await searchParams;
  const token = sp.token ?? sp.t;
  if (!token) return <LinkNotFound />;

  const { t, locale } = await getT();
  const data = await loadChapter(storyId, { token });
  if (!data || data.story.status === "skipped") return <LinkNotFound token={token} />; // ответ-отказ — не глава
  const { storyteller, family } = data;
  // чат U (флаг name_spelling): правки имён семьи — при показе разворота RU | KR; без флага — тексты как есть
  const spell = await familySpeller({ familyId: family.id, labs: family.labs });
  const story = spellStory(data.story, spell);

  // Ответ на уточнение — часть основной главы.
  if (story.parent_story_id) redirect(`/chapter/${story.parent_story_id}?token=${encodeURIComponent(token)}`);

  const [photo, origin, kkRaw, langs, canWrite] = await Promise.all([
    // #454 (флаг family_tree): фото с древа, как на странице семьи и на обложке книги
    storytellerPhotoPath(family, storyteller).then((p) => photoSignedUrl(p)),
    requestOrigin(),
    loadKkChapter(story, token),
    familyBookLangsById(story.family_id),
    canWriteHere(token, family.id), // #1968: читатель — без «Исправить имена и даты» и «Пересобрать»
  ]);
  const kk = kkRaw?.page && spell.active ? { page: spellStoryText({ lang: "kk", ...kkRaw.page }, spell) } : kkRaw;
  // #306: докупленный язык (третий в книге) — отдельной страницей под разворотом базовой пары; без него — как было
  const extra = langs.slice(2);
  // Л4e (#1323): история на языке рассказа без русского текста — на месте русской страницы текст первого языка книги, у
  // которого он есть (иначе — оригинал); тот же язык второй страницей не повторяем. Старые истории — как было (text_ru).
  const rows = data.texts ?? [];
  const nativeMain = story.text_ru ? null : storyTextFor(story, rows, langs);
  const main = nativeMain ? { title: nativeMain.title, quote: nativeMain.quote, text: nativeMain.text } : { title: story.title, quote: story.quote, text: story.text_ru };
  const kkSpread = kk && !extra.includes("kk") && nativeMain?.lang !== "kk" ? kk : null;
  const ko = !kkSpread && langs.includes("ko") && !extra.includes("ko") && nativeMain?.lang !== "ko";
  // #1322: правка семьи на каком-то языке сохранена, а оригинал с тех пор изменился — «ваша правка сохранена — проверьте»
  const needsCheck = langs.some((l) => storyNeedsCheck(story, rows, l));
  const block = BLOCKS.find((b) => b.id === story.block);
  const ready = story.status === "ready";
  const voice = listenUrl(origin, story.id);
  const name = storyteller?.name ?? t("listen.storyteller");
  // Ф2 (флаг accounts_v1): у короткой истории выноски нет, выноска не повторяет первое предложение (lib/book/layout.ts);
  // переводы — по тому же правилу; «короткая» — по русскому тексту (в переводе слов меньше, история та же)
  const ux = flag("accounts_v1", { familyId: family.id, labs: family.labs });
  const shownQuote = (quote: string | null | undefined, text: string | null | undefined): string | null =>
    ux ? pullQuote(quote, text, main.text) : (quote ?? null);
  const meta = [lifeYears(storyteller), storyteller?.birth_place].filter(Boolean).join(" · ");
  // #442: правка имени в /draft попала и в словарь — плашка «В словаре имён тоже поправили…»
  const namesNote = namesNoteFromQuery(sp.names);
  const sectionBack = { href: `/f/${encodeURIComponent(token)}/chapter/${block?.id ?? "other"}`, label: block ? t("ch.back.block", { title: block[locale] ?? block.ru }) : t("ch.back.other") };

  // П1 (флаг steps_forward): внизу готового рассказа — следующий рассказ (или глава) и «Выбрать книгу»; правка имён — на прежнем месте
  const forward = ready && flag("steps_forward", { familyId: family.id, labs: family.labs }) ? await forwardFrom(token, story, canWrite, locale) : null;

  // Д3b (флаг design_v3): рассказ в виде v3 — шапка семьи, разворот на льне, Cormorant; те же действия, адреса и data-testid
  // («← Глава», QR и страница голоса, «Отправить семье», «✎ Исправить имена и даты», «Словарь имён»). Без флага — как было.
  if (await designV3For(family)) {
    const ruPage = { block: block?.ru ?? null, title: main.title, quote: shownQuote(main.quote, main.text), text: main.text };
    const second = kkSpread
      ? kkSpread.page
        ? { lang: "kk" as const, page: { block: null, ...kkSpread.page, quote: shownQuote(kkSpread.page.quote, kkSpread.page.text) } }
        : null
      : ko
        ? { lang: "ko" as const, page: { block: block?.ko ?? null, title: story.title_ko, quote: shownQuote(story.quote_ko, story.text_ko), text: story.text_ko } }
        : null;
    return (
      <>
      <BookTop token={token} />
      <BookShellV3 nav={<AccountNav family={family} token={token} />}>
        <main className={BOOK_V3.mainWide}>
          <ClientFamily id={shortFamilyId(family.id)} />
          <nav className={BOOK_V3.topbar}>
            <Link href={sectionBack.href} data-testid="back-to-section" className={BOOK_V3.back}>
              ← {sectionBack.label}
            </Link>
            <p className={`hidden sm:block ${BOOK_V3.eyebrow}`}>
              {t("brand")}{ko ? <> · <span lang="ko">우리 이야기</span></> : null}
            </p>
          </nav>

          <header className="flex items-center gap-5">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- подписанная ссылка Storage на час
              <img src={photo} alt={name} className="size-24 rounded-card-v3 border border-line object-cover md:size-32" />
            ) : (
              <div aria-hidden className="flex size-24 items-center justify-center rounded-card-v3 border border-line bg-linen font-display text-5xl font-bold text-seal md:size-32">
                {name.slice(0, 1)}
              </div>
            )}
            <div className="flex flex-col gap-1">
              <p className={BOOK_V3.h2}>{name}</p>
              {ko && storyteller?.name_ko && (
                <p className={BOOK_V3.second} lang="ko">
                  {storyteller.name_ko}
                </p>
              )}
              {meta && <p className={BOOK_V3.hint}>{meta}</p>}
            </div>
          </header>

          {namesNote ? <NamesNote text={namesNote} token={token} /> : null}

          {canWrite ? <AdditionBanner story={story} token={token} place="chapter" texts={rows} /> : null}

          {needsCheck ? (
            <p data-testid="story-needs-check" className={BOOK_V3.hint}>
              {MANUAL_CHECK_NOTE}
            </p>
          ) : null}

          {ready ? (
            <>
              <SpreadV3 ru={ruPage} second={second} />

              {extra.includes("kk") && kk?.page && <ExtraLang t={t} lang="kk" page={{ block: null, ...kk.page, quote: shownQuote(kk.page.quote, kk.page.text) }} />}
              {extra.includes("ko") && story.text_ko && (
                <ExtraLang t={t} lang="ko" page={{ block: null, title: story.title_ko, quote: shownQuote(story.quote_ko, story.text_ko), text: story.text_ko }} />
              )}

              <div className="grid gap-6 md:grid-cols-[1fr_minmax(0,22rem)] md:items-center">
                <QrCode url={voice} fileName={`qr-${story.id.slice(0, 8)}.svg`} langs={langs} />
                <ShareButton
                  url={voice}
                  title={story.title ?? family.name}
                  text={story.title ? t("ch.shareTextTitled", { name, title: story.title }) : t("ch.shareText", { name })}
                />
              </div>

              {canWrite ? (
                <Link href={`/draft/${story.id}?token=${encodeURIComponent(token)}`} className={BOOK_V3.secondaryAuto}>
                  {t("ch.fixNames")}
                </Link>
              ) : null}
              <Link href={`/f/${token}/names`} className={canWrite ? `-mt-4 ${BOOK_V3.link}` : BOOK_V3.link}>
                {t("ch.namesAll")}
              </Link>
              {forward ? <Forward {...forward} v3 t={t} /> : null}
            </>
          ) : (
            <StoryWaiting
              storyId={story.id}
              token={token}
              langs={langs}
              pollBackoff={flag("poll_backoff", { familyId: family.id, labs: family.labs ?? null })}
              initial={{ status: story.status, done: false, message: statusMessage(story.status, langs), error: story.error, updatedAt: story.updated_at }}
            />
          )}
        </main>
      </BookShellV3>
      </>
    );
  }

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-6 md:px-8 md:py-10">
      <ClientFamily id={shortFamilyId(family.id)} />
      <nav className="flex min-h-14 items-center justify-between gap-4 border-b border-line">
        {/* U1 (#770): «назад» — к странице раздела книги, откуда пришли */}
        <BackLink href={sectionBack.href} data-testid="back-to-section">
          ← {sectionBack.label}
        </BackLink>
        <p className="hidden text-xs tracking-widest text-muted uppercase sm:block">
          {t("brand")}{ko ? <> · <span lang="ko">우리 이야기</span></> : null}
        </p>
      </nav>

      <header className="flex items-center gap-5">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- подписанная ссылка Storage на час
          <img src={photo} alt={name} className="size-24 rounded-card border border-line object-cover md:size-32" />
        ) : (
          <div aria-hidden className="flex size-24 items-center justify-center rounded-card border border-line bg-paper-deep font-serif text-4xl text-muted md:size-32">
            {name.slice(0, 1)}
          </div>
        )}
        <div className="flex flex-col gap-1">
          <p className="font-serif text-2xl leading-tight md:text-3xl">{name}</p>
          {ko && storyteller?.name_ko && (
            <p className="font-serif text-xl text-ink-soft" lang="ko">
              {storyteller.name_ko}
            </p>
          )}
          {meta && <p className="text-sm text-muted">{meta}</p>}
        </div>
      </header>

      {namesNote ? <NamesNote text={namesNote} token={token} /> : null}

      {canWrite ? <AdditionBanner story={story} token={token} place="chapter" texts={rows} /> : null}

      {needsCheck ? (
        <p data-testid="story-needs-check" className="rounded-card border border-line bg-paper-deep px-4 py-3 text-sm text-ink-soft">
          {MANUAL_CHECK_NOTE}
        </p>
      ) : null}

      {ready ? (
        <>
          {kkSpread ? (
            <SpreadKk
              ru={{ block: block?.ru ?? null, title: main.title, quote: shownQuote(main.quote, main.text), text: main.text }}
              kk={kkSpread.page && { block: null, ...kkSpread.page, quote: shownQuote(kkSpread.page.quote, kkSpread.page.text) }}
            />
          ) : (
            <Spread
              ru={{ block: block?.ru ?? null, title: main.title, quote: shownQuote(main.quote, main.text), text: main.text }}
              ko={ko ? { block: block?.ko ?? null, title: story.title_ko, quote: shownQuote(story.quote_ko, story.text_ko), text: story.text_ko } : { block: null, title: null, quote: null, text: null }}
            />
          )}

          {extra.includes("kk") && kk?.page && <ExtraLang t={t} lang="kk" page={{ block: null, ...kk.page, quote: shownQuote(kk.page.quote, kk.page.text) }} />}
          {extra.includes("ko") && story.text_ko && (
            <ExtraLang t={t} lang="ko" page={{ block: null, title: story.title_ko, quote: shownQuote(story.quote_ko, story.text_ko), text: story.text_ko }} />
          )}

          <div className="grid gap-6 md:grid-cols-[1fr_minmax(0,22rem)] md:items-center">
            <QrCode url={voice} fileName={`qr-${story.id.slice(0, 8)}.svg`} langs={langs} />
            <ShareButton
              url={voice}
              title={main.title ?? family.name}
              text={main.title ? t("ch.shareTextTitled", { name, title: main.title }) : t("ch.shareText", { name })}
            />
          </div>

          {canWrite ? (
            <Link
              href={`/draft/${story.id}?token=${encodeURIComponent(token)}`}
              className={buttonCls("secondary", "md", "self-start")}
            >
              {t("ch.fixNames")}
            </Link>
          ) : null}
          <Link
            href={`/f/${token}/names`}
            className={buttonCls("quiet", "md", canWrite ? "-mt-4 self-start" : "self-start")}
          >
            {t("ch.namesAll")}
          </Link>
          {forward ? <Forward {...forward} v3={false} t={t} /> : null}
        </>
      ) : (
        <StoryWaiting
          storyId={story.id}
          token={token}
          langs={langs}
          pollBackoff={flag("poll_backoff", { familyId: family.id, labs: family.labs ?? null })}
          initial={{ status: story.status, done: false, message: statusMessage(story.status, langs), error: story.error, updatedAt: story.updated_at }}
        />
      )}
    </main>
  );
}

/** П1 (steps_forward): куда дальше от рассказа. Сбой — без кнопок: сам рассказ важнее. */
async function forwardFrom(token: string, story: { id: string; block: string | null }, canWrite: boolean, locale: Locale) {
  try {
    const fv = await getFamilyByToken(token);
    if (!fv || !flagFor("steps_forward", { familyId: fv.family.id, labs: fv.family.labs ?? null, source: fv.family.source })) return null;
    const [view, choose] = await Promise.all([loadBookView(fv.family.id, { audience: "family", family: fv, locale }), chooseBookHref(token, fv.family, canWrite)]);
    return { next: view ? storyForward(view, story) : null, choose };
  } catch (e) {
    console.warn(`[chapter] следующий рассказ: ${e instanceof Error ? e.message : e}`);
    return null;
  }
}
