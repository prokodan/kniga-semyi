import type { Metadata } from "next";
import Link from "next/link";
import { LinkNotFound } from "@/app/(family)/_ui/LinkNotFound";
import { BOOK_MIN_CHAPTERS, getBookLevel, getBookView } from "@/lib/book/build";
import { BEHEST_TITLE } from "@/lib/book/level/behest";
import { RECIPES_TITLE } from "@/lib/book/level/recipe";
import { conflictText } from "@/lib/book/level/conflicts";
import { WORDS_TITLE, wordLine } from "@/lib/book/level/words";
import { lifeYears } from "@/lib/book/chapter";
import { getFamilyByToken } from "@/lib/db/access";
import { familyBookLangs } from "@/lib/pipeline/book-langs";
import { addedNote, bookCountText } from "@/lib/book/added";
import { bookLangsPhrase, effectiveBookLangs, langUi, uiHasKorean } from "@/lib/pipeline/langs";
import { flagFor } from "@/lib/source-flag";
import { anyView, bookDisplay, langOwnName, spreadLangs } from "@/lib/book/display";
import { heavyOn } from "@/lib/jobs/client";
import { BookActions } from "./BookActions";
import { BackLink } from "@/components/ui/AppHeader";
import { buttonCls } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { RecipeCard } from "@/components/book/RecipeCard";
import { conflictKey } from "@/lib/decisions/items";
import { loadDecisions } from "@/lib/decisions/store";
import { lastSpellingAt, NAMES_CHANGED_NOTE } from "@/lib/spelling";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { shortFamilyId } from "@/lib/observability/scrub";
import { ClientFamily } from "@/app/_ui/ClientFamily";
import { BookShellV3 } from "@/components/book/v3/BookShellV3";
import { BOOK_V3 } from "@/components/book/v3/classes";
import { designV3For } from "@/lib/flags/preview";
import { getLocale } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Книга · Книга семьи", robots: { index: false, follow: false } };

// Д3b (флаг design_v3): классы экрана — прежние (без флага, строки те же, что были) или v3: шапка семьи, обложка тёмным орехом,
// карточки v3, заголовки Cormorant. Содержимое, кнопки PDF (BookActions — без изменений, PDF — волна Д4) и ссылки — те же.
const LEGACY = {
  main: "mx-auto flex max-w-xl flex-col gap-6 px-5 py-8",
  eyebrow: "text-sm tracking-widest text-muted uppercase",
  cover: cardCls("deep", "none", "flex flex-col items-center gap-2 px-6 py-10 text-center"),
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
  const ready = book.chapters_ready;
  // #558: «Готово для книги» — главы-разделы, как в оглавлении PDF; рассказы — в подсказке
  const sections = book.sections_ready;
  // Л8e (#1177): дата «собрано …» — по языку интерфейса (без i18n_v1 — ru, как было)
  const locale = await getLocale();
  const builtAt = book.built_at
    ? new Date(book.built_at).toLocaleString(locale === "ru" ? "ru-RU" : locale, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Almaty" })
    : null;
  const meta = [lifeYears(storyteller), storyteller?.birth_place].filter(Boolean).join(" · ");
  // #299: подписи по языкам книги — RU + KR как было, RU + KZ / только RU без корейского
  const langs = familyBookLangs(family);
  const ui = langUi(langs);
  // Л2c (флаг book_any_lang, новая пара): подписи интерфейса — по языку интерфейса, без «우리 이야기»; под обложкой — языки
  // книги «основной | второй» на них самих. Без флага и у ru,ko / ru,kk — как было (#411).
  const anyCtx = { familyId: family.id, labs: family.labs ?? null, source: family.source };
  const anyShow = flagFor("book_any_lang", anyCtx) ? bookDisplay(effectiveBookLangs(family, { kk: flagFor("lang_kk", anyCtx), any: true }), true) : null;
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
  const added = addedNote(book.added_since_build, book.added_stories_since_build);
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
            Книга семьи · <span lang="ko">우리 이야기</span>
          </>
        ) : (
          "Книга семьи"
        )}
      </p>

      {/* мини-обложка */}
      <section className={c.cover}>
        <div aria-hidden className={c.coverRule} />
        <h1 className={c.coverName}>{storyteller?.name ?? family.name}</h1>
        {nameKo && storyteller?.name_ko && (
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
            Книга готова: <b>{book.page_count}</b> стр. формата A5{builtAt ? `, собрана ${builtAt}` : ""}.
          </p>
        )}
        {/* #517: главы сборщика собраны или пересобраны после последнего PDF */}
        {book.chapters_updated && book.status !== "building" && (
          <p className="text-warning">Главы обновились — пересоберите книгу, чтобы в PDF был новый текст.</p>
        )}
        {namesChanged && book.status !== "building" && (
          <p className="text-warning" data-testid="names-changed">
            {NAMES_CHANGED_NOTE}.
          </p>
        )}
        {book.outdated && !book.chapters_updated && (
          <p>
            В главах поправили имена{builtAt ? ` после сборки ${builtAt}` : ""}
            {`. Нажмите «Пересобрать», чтобы PDF обновился${ui ? ` — когда ${ui.name} перевод исправленных глав будет готов (обычно пара минут).` : "."}`}
          </p>
        )}
        {added && book.status !== "building" && <p className="text-warning">{added}.</p>}
        {book.status === "building" && <p>Книга собирается — это меньше минуты.</p>}
        {book.status === "failed" && (
          <p className="text-danger">
            В прошлый раз собрать не получилось. Нажмите «{book.has_pdf ? "Пересобрать" : "Собрать книгу"}» ещё раз — обычно это помогает.
          </p>
        )}
        <p className="text-ink-soft">
          {/* #673: те же слова счёта, что на /f (bookCountText) */}
          Готово для книги: {bookCountText(sections, ready)}.{" "}
          {ready === 0
            ? "Запишите первый рассказ — и здесь появится книга."
            : ready < BOOK_MIN_CHAPTERS
              ? `Книга будет полнее с ${BOOK_MIN_CHAPTERS} рассказами, но собрать можно уже сейчас.`
              : `В книге будут обложка, оглавление, главы ${bookLangsPhrase(langs)}, QR-коды на голос.`}
        </p>
      </section>

      <BookActions familyId={family.id} token={token} hasPdf={book.has_pdf} building={book.status === "building"} canBuild={ready > 0} heavy={heavyOn()} progress={book.progress} />

      {/* волна 3a: противоречия между главами — сами не правим, просим семью посмотреть обе истории */}
      {level && conflicts.length > 0 && (
        <section aria-labelledby="book-check" className={c.card}>
          <div className="flex flex-col gap-1">
            <h2 id="book-check" className={c.h2}>
              Проверьте, пожалуйста
            </h2>
            <p className="text-ink-soft">
              В разных главах одно и то же названо по-разному. Мы ничего не меняли — посмотрите оба рассказа и поправьте тот, где закралась неточность.
            </p>
          </div>
          <ul className="flex flex-col gap-4">
            {conflicts.map((c, i) => (
              <li key={i} className="flex flex-col gap-2 border-t border-line pt-4 first:border-t-0 first:pt-0">
                <p className="text-elder">Проверьте: {conflictText(c)}</p>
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
            Если всё так и было — ответьте в «Решениях» на странице семьи →
          </Link>
        </section>
      )}

      {/* #452 (подфлаг family_recipe): «Рецепт семьи» — словами рассказчика; в книге встанет рядом с главой о блюде */}
      {level && level.recipeCards.length > 0 && (
        <section aria-labelledby="book-recipe" className={c.card}>
          <div className="flex flex-col gap-1">
            <h2 id="book-recipe" className={c.h2}>
              {level.recipeCards.length > 1 ? "Рецепты нашей семьи" : "Рецепт нашей семьи"}
            </h2>
            <p className="text-ink-soft">Собран из рассказа — словами рассказчика, мы ничего не добавляли. В книге он встанет рядом с главой, где о нём рассказано.</p>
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
              {WORDS_TITLE.ru}
            </h2>
            {pair
              .filter((l) => l !== "ru")
              .map((l) => (
                <p key={l} className="font-serif text-ink-soft" lang={l}>
                  {WORDS_TITLE[l]}
                </p>
              ))}
            <p className="text-ink-soft">Эти слова стоят в книге так, как их говорят у вас дома. В книге они будут отдельной страницей — со значением.</p>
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
              {BEHEST_TITLE}
            </h2>
            <p className="text-ink-soft">Этими словами книга закончится — они взяты из рассказов дословно.</p>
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
              Послушать эти слова
            </a>
          )}
        </section>
      )}

      {/* Д8b (флаг family_recipe_v2): «Рецепты нашей семьи» — в книге после «Наказа внукам», страница на рецепт с QR голоса */}
      {level && level.voiceRecipeCards.length > 0 && (
        <section aria-labelledby="book-recipes" data-testid="book-recipes" className={c.card}>
          <div className="flex flex-col gap-1">
            <h2 id="book-recipes" className={c.h2}>
              {RECIPES_TITLE.ru}
            </h2>
            <p className="text-ink-soft">
              {level.voiceRecipeCards.map((r) => r.dish ?? "Рецепт").join(" · ")} — в книге после «Наказа внукам», страница на рецепт и QR-код с голосом.
            </p>
          </div>
          <Link href={`/f/${token}/recipes`} className={buttonCls("secondary", "md", "button self-start")}>
            Открыть рецепты
          </Link>
        </section>
      )}
    </main>
  );
  return v3 ? <BookShellV3>{page}</BookShellV3> : page;
}
