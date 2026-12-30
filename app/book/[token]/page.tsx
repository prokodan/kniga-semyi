import type { Metadata } from "next";
import Link from "next/link";
import { LinkNotFound } from "@/app/(family)/_ui/LinkNotFound";
import { BOOK_MIN_CHAPTERS, getBookLevel, getBookView } from "@/lib/book/build";
import { firstBuild } from "@/lib/book/first-build";
import { BEHEST_TITLES } from "@/lib/book/level/behest";
import { RECIPES_TITLE } from "@/lib/book/level/recipe";
import { KIN_LEAD, KIN_TITLE, kinAsker } from "@/lib/book/level/kin";
import { WORDS_TITLE, wordLine } from "@/lib/book/level/words";
import { lifeYears } from "@/lib/book/chapter";
import { bookNarrators, narratorNames } from "@/lib/book/narrators";
import { getFamilyByToken } from "@/lib/db/access";
import { familyShowLangs } from "@/lib/pipeline/book-langs";
import { addedLine, bookCountLine, conflictLine, langsLine, secondLangName } from "./page-text";
import { effectiveBookLangs, uiHasKorean } from "@/lib/pipeline/langs";
import { anyView, bookDisplay, langOwnName, spreadLangs } from "@/lib/book/display";
import { showLangFlags } from "@/lib/book/show-langs";
import { heavyOn } from "@/lib/jobs/client";
import { currentAccount } from "@/lib/auth/server";
import { familyPdfState } from "@/lib/book/family-pdf";
import { flag } from "@/lib/flags";
import { BookActions } from "./BookActions";
import { BackLink } from "@/components/ui/AppHeader";
import { buttonCls } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { RecipeCard } from "@/components/book/RecipeCard";
import { conflictKey } from "@/lib/decisions/items";
import { loadDecisions } from "@/lib/decisions/store";
import { lastSpellingAt } from "@/lib/spelling";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { shortFamilyId } from "@/lib/observability/scrub";
import { ClientFamily } from "@/app/_ui/ClientFamily";
import { BookShellV3 } from "@/components/book/v3/BookShellV3";
import { AccountNav } from "@/components/account-nav/AccountNav";
import { BOOK_V3 } from "@/components/book/v3/classes";
import { designV3For } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import { kinOn } from "@/lib/db/kin";
import { familyForAction } from "@/lib/authz/server";
import { flagFor } from "@/lib/source-flag";
import { env } from "@/lib/env";
import { requestOrigin } from "@/lib/book/chapter";
import { audiobookListenUrl, qrSvg } from "@/lib/book/qr";
import { audiobookRows } from "@/components/audiobook/server";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("pdf.meta"), robots: { index: false, follow: false } };
}

// Д3b (флаг design_v3): классы экрана — прежние (без флага, строки те же, что были) или v3: шапка семьи, обложка тёмным орехом,
// карточки v3, заголовки Cormorant. Содержимое, кнопки PDF (BookActions — без изменений, PDF — волна Д4) и ссылки — те же.
const LEGACY = {
  main: "mx-auto flex max-w-xl flex-col gap-6 px-5 py-8",
  eyebrow: "text-sm tracking-widest text-muted uppercase",
  cover: cardCls("deep", "none", "flex flex-col items-center gap-2 px-6 py-10 text-center wrap-anywhere"),
  coverRule: "mb-4 h-px w-12 bg-gold",
  coverName: "font-serif text-3xl leading-tight",
  coverKo: "font-serif text-xl text-ink-soft",
  coverMeta: "text-sm text-muted",
  coverTitle: "mt-6 border-t border-gold/60 pt-3 font-serif text-lg",
  status: "flex flex-col gap-2 text-elder",
  card: cardCls("paper", "none", "flex flex-col gap-4 px-5 py-5"),
  deep: cardCls("deep", "none", "flex flex-col gap-4 px-5 py-5"),
  h2: "font-serif text-xl",
};
const V3: typeof LEGACY = {
  main: BOOK_V3.main,
  eyebrow: BOOK_V3.eyebrow,
  cover: BOOK_V3.cover,
  coverRule: "mb-4 h-px w-12 bg-copper-light",
  coverName: "font-display text-display-2 font-bold text-paper",
  coverKo: "font-display text-2xl text-copper-light",
  coverMeta: "text-body-v3 text-on-dark",
  coverTitle: "mt-6 border-t border-copper-light/60 pt-3 font-display text-2xl font-semibold text-paper",
  status: "flex flex-col gap-2 text-elder text-walnut",
  card: "flex flex-col gap-4 rounded-card-v3 border border-line bg-paper px-5 py-5 text-walnut",
  deep: "flex flex-col gap-4 rounded-card-v3 border border-line bg-linen px-5 py-5 text-walnut",
  h2: BOOK_V3.h3,
};

// Экран книги /book/<токен семьи>: статус сборки, «открыть / скачать PDF», «собрать / пересобрать».
export default async function BookPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  await toFamilyRegion(token, `/book/${token}`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  const { family, storyteller } = view;
  // волна 3a: уровень книги — «Проверьте: …», «Слова нашей семьи», «Наказ внукам»; нет рассказчика или сбой — null
  const [book, level] = await Promise.all([getBookView(family.id), getBookLevel(family.id)]);
  // В2a (#1487, флаг book_editions): «Внуки спрашивают» — карточка ссылки для родных, только тому, кто вправе её раздавать
  const kinCard = (await kinOn(family)) && (await familyForAction(token, "kin_manage").catch(() => null)) !== null;
  const ready = book.chapters_ready;
  // #558: «Готово для книги» — главы-разделы, как в оглавлении PDF; рассказы — в подсказке
  const sections = book.sections_ready;
  // Л8e (#1177): дата «собрано …» — по языку интерфейса (без i18n_v1 — ru, как было)
  const { locale, t, tp } = await getT();
  // А3 (флаг audiobook_v1, #1552): QR «Аудиокнига» — только когда аудиокнига куплена; ведёт на страницу родных (без токена)
  const audiobookQr =
    flagFor("audiobook_v1", { familyId: family.id, labs: family.labs ?? [], source: family.source }) && (await audiobookRows(family.id)).length
      ? await qrSvg(audiobookListenUrl(env.prodUrl() ?? (await requestOrigin()), family.id, undefined, await (await import("@/lib/audiobook")).shareRev(family.id)), t("abu.qr.alt"))
      : null;
  const when = (iso: string) => new Date(iso).toLocaleString(locale === "ru" ? "ru-RU" : locale, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Almaty" });
  const builtAt = book.built_at ? when(book.built_at) : null;
  // Р4б (флаг family_names): «Добавить древо семьи» — только владельцу, у которого есть и другие книги; остальным экран прежний
  const familyTree = flag("family_names") ? await familyPdfState(await currentAccount(), family.id) : null;
  // Ф2 (#1614, флаг book_editions): книга нескольких рассказчиков — на мини-обложке все имена, как в PDF; годы — в книге
  const narrators = flagFor("book_editions", { familyId: family.id, labs: family.labs ?? null, source: family.source }) ? bookNarrators(storyteller, view.storytellers, view.stories) : [];
  const coverName = narrators.length > 1 ? narratorNames(narrators.map((n) => n.name), locale) : null;
  const meta = coverName ? "" : [lifeYears(storyteller), storyteller?.birth_place].filter(Boolean).join(" · ");
  // #299: подписи по языкам книги — RU + KR как было, RU + KZ / только RU без корейского
  const langs = familyShowLangs(family); // П3 (#1475): показ — и после отката book_any_lang
  const secondName = secondLangName(t, langs);
  // Л2c (флаг book_any_lang, новая пара): подписи интерфейса — по языку интерфейса, без «우리 이야기»; под обложкой — языки
  // книги «основной | второй» на них самих. Без флага и у ru,ko / ru,kk — как было (#411).
  const anyCtx = { familyId: family.id, labs: family.labs ?? null, source: family.source };
  // [Л11a] #1466: показ — без проверки book_any_lang (откат не прячет книгу kk | en); прежние пары — anyView = false
  const anyShow = bookDisplay(effectiveBookLangs(family, showLangFlags(anyCtx)), true);
  const any = anyShow && anyView(anyShow) ? anyShow : null;
  const ko = any ? false : uiHasKorean(langs); // #411: подписи — по базовой паре, докупленный корейский их не меняет
  const nameKo = any ? spreadLangs(any).includes("ko") : ko;
  const pair = langs.slice(0, 2); // волна 3a: заголовок вставки «Слова нашей семьи» — тоже по базовой паре
  // #452: противоречия, о которых семья в «Решениях» ответила «оставить как есть», здесь больше не показываем
  const kept = level?.conflicts.length ? new Set((await loadDecisions(family.id)).filter((d) => d.kind === "conflict" && d.choice === "keep").map((d) => d.key)) : new Set<string>();
  const conflicts = (level?.conflicts ?? []).filter((c) => !kept.has(conflictKey(c)));
  // #414 п. 3: после сборки записали ещё главы — пометка над «Пересобрать».
  // #673: с рассказами, как на /f: «Добавлена 1 глава (2 рассказа) после сборки»
  // чат U (флаг name_spelling): имена поправили после сборки PDF — в PDF старое написание, просим собрать заново
  const lastName = book.has_pdf ? await lastSpellingAt({ familyId: family.id, labs: family.labs }) : null;
  const namesChanged = Boolean(lastName && (!book.built_at || Date.parse(lastName) > Date.parse(book.built_at)));
  const added = addedLine(t, tp, book.added_since_build, book.added_stories_since_build);
  const v3 = await designV3For(family);
  const c = v3 ? V3 : LEGACY;

  const page = (
    <main className={c.main}>
      <ClientFamily id={shortFamilyId(family.id)} />
      <nav className="flex min-h-14 items-center border-b border-line">
        <BackLink href={`/f/${token}`}>← {family.name}</BackLink>
      </nav>

      <p className={c.eyebrow}>
        {ko ? (
          <>
            {t("brand")} · <span lang="ko">우리 이야기</span>
          </>
        ) : (
          t("brand")
        )}
      </p>

      {/* мини-обложка */}
      <section className={c.cover}>
        <div aria-hidden className={c.coverRule} />
        <h1 className={c.coverName} data-testid="book-cover-name">
          {coverName ?? storyteller?.name ?? family.name}
        </h1>
        {nameKo && storyteller?.name_ko && !coverName && (
          <p className={c.coverKo} lang="ko">
            {storyteller.name_ko}
          </p>
        )}
        {meta && <p className={c.coverMeta}>{meta}</p>}
        <p className={c.coverTitle}>{book.title ?? family.name}</p>
        {any ? (
          <p className={c.coverMeta} data-testid="book-langs" data-mode={any.mode}>
            {spreadLangs(any).map((l, i) => (
              <span key={l} lang={l}>
                {i > 0 ? " | " : ""}
                {langOwnName(l)}
              </span>
            ))}
          </p>
        ) : null}
      </section>

      <section className={c.status}>
        {book.status === "ready" && (
          <p>
            {t("pdf.ready.lead")} <b>{book.page_count}</b> {t("pdf.ready.pages")}
            {builtAt ? t("pdf.ready.built", { at: builtAt }) : ""}.
          </p>
        )}
        {/* #517: главы сборщика собраны или пересобраны после последнего PDF */}
        {book.chapters_updated && book.status !== "building" && (
          <p className="text-warning">{t("pdf.chaptersUpdated")}</p>
        )}
        {namesChanged && book.status !== "building" && (
          <p className="text-warning" data-testid="names-changed">
            {t("pdf.namesChanged")}.
          </p>
        )}
        {book.outdated && !book.chapters_updated && (
          <p>
            {t("pdf.outdated.a")}
            {builtAt ? t("pdf.outdated.afterBuild", { at: builtAt }) : ""}
            {`${t("pdf.outdated.b")}${secondName ? t("pdf.outdated.wait", { name: secondName }) : "."}`}
          </p>
        )}
        {added && book.status !== "building" && <p className="text-warning">{added}.</p>}
        {book.status === "building" && <p>{t("pdf.building")}</p>}
        {book.status === "failed" && (
          <p className="text-danger">
            {t("pdf.failed", { btn: book.has_pdf ? t("pdf.btn.rebuildShort") : t("pdf.btn.build") })}
          </p>
        )}
        <p className="text-ink-soft">
          {/* #673: те же слова счёта, что на /f (bookCountText) */}
          {t("pdf.readyFor")} {bookCountLine(t, tp, sections, ready)}.{" "}
          {ready === 0
            ? t("pdf.ready.none")
            : ready < BOOK_MIN_CHAPTERS
              ? t("pdf.ready.fewer", { min: BOOK_MIN_CHAPTERS })
              : t("pdf.ready.full", { langs: langsLine(t, langs) })}
        </p>
      </section>

      <BookActions familyId={family.id} token={token} hasPdf={book.has_pdf} building={book.status === "building"} canBuild={ready > 0} heavy={heavyOn()} auto={firstBuild({ on: flagFor("steps_forward", anyCtx), status: book.status, hasPdf: book.has_pdf, ready })} progress={book.progress} familyTree={familyTree && { file: familyTree.file && { at: when(familyTree.file.at), pages: familyTree.file.pages } }} />

      {/* волна 3a: противоречия между главами — сами не правим, просим семью посмотреть обе истории */}
      {level && conflicts.length > 0 && (
        <section aria-labelledby="book-check" className={c.card}>
          <div className="flex flex-col gap-1">
            <h2 id="book-check" className={c.h2}>
              {t("pdf.check.title")}
            </h2>
            <p className="text-ink-soft">{t("pdf.check.lead")}</p>
          </div>
          <ul className="flex flex-col gap-4">
            {conflicts.map((c, i) => (
              <li key={i} className="flex flex-col gap-2 border-t border-line pt-4 first:border-t-0 first:pt-0">
                <p className="text-elder">
                  {t("pdf.check.prefix")} {conflictLine(t, c)}
                </p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  {[c.a, c.b].map((side) => (
                    <Link
                      key={side.storyId}
                      href={`/chapter/${side.storyId}?token=${encodeURIComponent(token)}`}
                      className={buttonCls("secondary", "md", "justify-start text-left")}
                    >
                      «{side.title}» · {side.chapter}
                    </Link>
                  ))}
                </div>
              </li>
            ))}
          </ul>
          {/* #452: ответить «так и было — оставить как есть» можно в блоке «Решения» на странице семьи */}
          <Link href={`/f/${token}/decisions`} data-testid="book-decisions" className={buttonCls("quiet", "md", "justify-start self-start text-left")}>
            {t("pdf.check.decisions")}
          </Link>
        </section>
      )}

      {/* #452 (подфлаг family_recipe): «Рецепт семьи» — словами рассказчика; в книге встанет рядом с главой о блюде */}
      {level && level.recipeCards.length > 0 && (
        <section aria-labelledby="book-recipe" className={c.card}>
          <div className="flex flex-col gap-1">
            <h2 id="book-recipe" className={c.h2}>
              {level.recipeCards.length > 1 ? RECIPES_TITLE[locale] : t("pdf.recipe.one")}
            </h2>
            <p className="text-ink-soft">{t("pdf.recipe.lead")}</p>
          </div>
          {level.recipeCards.map((r) => (
            <div key={r.storyId} className="flex flex-col gap-3">
              <RecipeCard recipe={r} />
              {/* перевод — только годный (те же проверки, что у перевода главы); нет его — рецепт только по-русски */}
              {pair
                .filter((l): l is "ko" | "kk" => l !== "ru")
                .map((l) => (r.tr[l] ? <RecipeCard key={l} recipe={r.tr[l]!} lang={l} /> : null))}
            </div>
          ))}
        </section>
      )}

      {/* волна 3a: «Слова нашей семьи» — значения только из словаря семьи и глоссария пакета */}
      {level && level.words.words.length > 0 && (
        <section aria-labelledby="book-words" className={c.deep}>
          <div className="flex flex-col gap-1">
            <h2 id="book-words" className={c.h2}>
              {WORDS_TITLE[locale]}
            </h2>
            {pair
              .filter((l) => l !== locale && l !== "ru")
              .map((l) => (
                <p key={l} className="font-serif text-ink-soft" lang={l}>
                  {WORDS_TITLE[l]}
                </p>
              ))}
            <p className="text-ink-soft">{t("pdf.words.lead")}</p>
          </div>
          <dl className="flex flex-col gap-3">
            {level.words.words.map((w) => (
              <div key={w.word} className="flex flex-col border-t border-line pt-3 first:border-t-0 first:pt-0">
                <dt className="font-semibold text-elder">{w.word}</dt>
                <dd className="text-ink-soft">
                  {w.meaning}
                  {/* #545: значение на языке книги (по-казахски / по-корейски); нет его — только русское */}
                  {pair
                    .filter((l): l is "ko" | "kk" => l !== "ru")
                    .map((l) => {
                      const line = wordLine(w, l);
                      return line ? (
                        <span key={l} lang={l} className="block text-muted">
                          {line}
                        </span>
                      ) : null;
                    })}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* волна 3a: «Наказ внукам» — дословные фразы рассказчика из «Слов внукам», голос — те же истории */}
      {level && level.behestLines.length > 0 && (
        <section aria-labelledby="book-behest" className={c.deep}>
          <div className="flex flex-col gap-1">
            <h2 id="book-behest" className={c.h2}>
              {BEHEST_TITLES[locale]}
            </h2>
            <p className="text-ink-soft">{t("pdf.behest.lead")}</p>
          </div>
          <ul className="flex flex-col gap-3">
            {level.behestLines.map((p, i) => (
              <li key={i} className="border-l-2 border-seal pl-3 font-serif text-lg italic">
                «{p.text}»
                {/* #548: та же фраза на других языках книги — только годный перевод */}
                {pair
                  .filter((l): l is "ko" | "kk" => l !== "ru")
                  .map((l) =>
                    p.tr[l] ? (
                      <span key={l} lang={l} className="mt-1 block text-base text-ink-soft">
                        «{p.tr[l]}»
                      </span>
                    ) : null,
                  )}
              </li>
            ))}
          </ul>
          {level.behestVoicePath && (
            <a href={level.behestVoicePath} className={buttonCls("secondary", "md", "button")}>
              {t("pdf.behest.listen")}
            </a>
          )}
        </section>
      )}

      {/* Х3 (#1498, флаг book_editions, Полная): «Внуки спрашивают» — пары «вопрос родных → ответ рассказчика», как в PDF */}
      {level && level.kinPairs.length > 0 && (
        <section aria-labelledby="book-kin-pairs" data-testid="book-kin-pairs" className={c.card}>
          <div className="flex flex-col gap-1">
            <h2 id="book-kin-pairs" className={c.h2}>
              {KIN_TITLE[locale]}
            </h2>
            <p className="text-ink-soft">{KIN_LEAD[locale]}</p>
          </div>
          <ul className="flex flex-col gap-5">
            {level.kinPairs.map((k) => (
              <li key={k.id} data-testid="book-kin-pair" className="flex flex-col gap-2">
                <p className="font-semibold">«{k.question}»</p>
                <p className="text-sm text-muted">{kinAsker(k.by, k.age, locale)}</p>
                <p className="border-l-2 border-seal pl-3 font-serif text-lg">{k.answer}</p>
                {k.voiceUrl && (
                  <a href={k.voiceUrl} className={buttonCls("secondary", "md", "button self-start")}>
                    {t("kin.book.listen")}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Д8b (флаг family_recipe_v2): «Рецепты нашей семьи» — в книге после «Наказа внукам», страница на рецепт с QR голоса */}
      {level && level.voiceRecipeCards.length > 0 && (
        <section aria-labelledby="book-recipes" data-testid="book-recipes" className={c.card}>
          <div className="flex flex-col gap-1">
            <h2 id="book-recipes" className={c.h2}>
              {RECIPES_TITLE[locale]}
            </h2>
            <p className="text-ink-soft">
              {level.voiceRecipeCards.map((r) => r.dish ?? t("pdf.recipes.dish")).join(" · ")}
              {t("pdf.recipes.lead")}
            </p>
          </div>
          <Link href={`/f/${token}/recipes`} className={buttonCls("secondary", "md", "button self-start")}>
            {t("pdf.recipes.open")}
          </Link>
        </section>
      )}

      {audiobookQr && (
        <section aria-labelledby="book-audiobook" data-testid="book-audiobook" className={c.card}>
          <div className="flex items-center gap-4">
            <div className="size-28 shrink-0 rounded-card-v3 bg-paper p-2 text-walnut" dangerouslySetInnerHTML={{ __html: audiobookQr }} />
            <div className="flex flex-col gap-1">
              <h2 id="book-audiobook" className={c.h2}>
                {t("abu.title")}
              </h2>
              <p className="text-ink-soft">{t("abu.qr.note")}</p>
            </div>
          </div>
          <Link href={`/f/${token}/audiobook`} className={buttonCls("secondary", "md", "button self-start")}>
            {t("abu.hub.note.ready")}
          </Link>
        </section>
      )}

      {kinCard && (
        <section aria-labelledby="book-kin" data-testid="book-kin" className={c.card}>
          <div className="flex flex-col gap-1">
            <h2 id="book-kin" className={c.h2}>
              {t("kin.manage.card")}
            </h2>
            <p className="text-ink-soft">{t("kin.manage.cardNote")}</p>
          </div>
          <Link href={`/f/${token}/kin`} className={buttonCls("secondary", "md", "button self-start")}>
            {t("kin.manage.title")}
          </Link>
        </section>
      )}
    </main>
  );
  return v3 ? <BookShellV3 nav={<AccountNav family={family} token={token} />}>{page}</BookShellV3> : page;
}
