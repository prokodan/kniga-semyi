import type { Metadata } from "next";
import Link from "next/link";
import { LinkNotFound } from "@/app/(family)/_ui/LinkNotFound";
import { BOOK_MIN_CHAPTERS, getBookLevel, getBookView } from "@/lib/book/build";
import { BEHEST_TITLE } from "@/lib/book/level/behest";
import { conflictText } from "@/lib/book/level/conflicts";
import { WORDS_TITLE, wordLine } from "@/lib/book/level/words";
import { lifeYears } from "@/lib/book/chapter";
import { getFamilyByToken } from "@/lib/db/access";
import { familyBookLangs } from "@/lib/pipeline/book-langs";
import { addedNote } from "@/lib/book/added";
import { flag } from "@/lib/flags";
import { bookLangsPhrase, langUi, uiHasKorean } from "@/lib/pipeline/langs";
import { BookActions } from "./BookActions";
import { RecipeCard } from "@/app/(family)/f/[token]/RecipeCard";
import { conflictKey } from "@/lib/decisions/items";
import { loadDecisions } from "@/lib/decisions/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Книга · Книга семьи", robots: { index: false, follow: false } };

function chaptersWord(n: number): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "глава";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "главы";
  return "глав";
}

/** #558: «с 5 рассказами» / «4 рассказа» — подсказка «полнее с N» считает рассказы, а не главы-разделы. */
function storiesWord(n: number): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "рассказ";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "рассказа";
  return "рассказов";
}

// Экран книги /book/<токен семьи>: статус сборки, «открыть / скачать PDF», «собрать / пересобрать».
export default async function BookPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound />;
  const { family, storyteller } = view;
  // волна 3a (флаг book_assembler): уровень книги — «Проверьте: …», «Слова нашей семьи», «Наказ внукам»; без флага — null
  const [book, level] = await Promise.all([getBookView(family.id), getBookLevel(family.id)]);
  const ready = book.chapters_ready;
  // #558 (флаг book_assembler): «Готово для книги» — главы-разделы, как в оглавлении PDF; рассказы — в подсказке. Без флага — null
  const sections = book.sections_ready;
  const builtAt = book.built_at
    ? new Date(book.built_at).toLocaleString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Almaty" })
    : null;
  const meta = [lifeYears(storyteller), storyteller?.birth_place].filter(Boolean).join(" · ");
  // #299: подписи по языкам книги — RU + KR как было, RU + KZ / только RU без корейского
  const langs = familyBookLangs(family);
  const ui = langUi(langs);
  const ko = uiHasKorean(langs); // #411: подписи — по базовой паре, докупленный корейский их не меняет
  const pair = langs.slice(0, 2); // волна 3a: заголовок вставки «Слова нашей семьи» — тоже по базовой паре
  // #452: противоречия, о которых семья в «Решениях» ответила «оставить как есть», здесь больше не показываем
  const kept = level?.conflicts.length ? new Set((await loadDecisions(family.id)).filter((d) => d.kind === "conflict" && d.choice === "keep").map((d) => d.key)) : new Set<string>();
  const conflicts = (level?.conflicts ?? []).filter((c) => !kept.has(conflictKey(c)));
  // #414 п. 3 (флаг family_review): после сборки записали ещё главы — пометка над «Пересобрать»
  const added = flag("family_review", { familyId: family.id, labs: family.labs }) ? addedNote(book.added_since_build) : null;

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <nav>
        <Link href={`/f/${token}`} className="inline-flex min-h-12 items-center text-ink-soft underline-offset-4 hover:underline">
          ← {family.name}
        </Link>
      </nav>

      <p className="text-sm tracking-widest text-muted uppercase">
        {ko ? (
          <>
            Книга семьи · <span lang="ko">우리 이야기</span>
          </>
        ) : (
          "Книга семьи"
        )}
      </p>

      {/* мини-обложка */}
      <section className="flex flex-col items-center gap-2 rounded-card bg-paper-deep px-6 py-10 text-center shadow-card">
        <div aria-hidden className="mb-4 h-px w-12 bg-gold" />
        <h1 className="font-serif text-3xl leading-tight">{storyteller?.name ?? family.name}</h1>
        {ko && storyteller?.name_ko && (
          <p className="font-serif text-xl text-ink-soft" lang="ko">
            {storyteller.name_ko}
          </p>
        )}
        {meta && <p className="text-sm text-muted">{meta}</p>}
        <p className="mt-6 border-t border-gold/60 pt-3 font-serif text-lg">{book.title ?? family.name}</p>
      </section>

      <section className="flex flex-col gap-2 text-elder">
        {book.status === "ready" && (
          <p>
            Книга готова: <b>{book.page_count}</b> стр. формата A5{builtAt ? `, собрана ${builtAt}` : ""}.
          </p>
        )}
        {/* #517: главы сборщика собраны или пересобраны после последнего PDF */}
        {book.chapters_updated && book.status !== "building" && (
          <p className="text-warning">Главы обновились — пересоберите книгу, чтобы в PDF был новый текст.</p>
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
          Готово для книги: {sections ?? ready} {chaptersWord(sections ?? ready)}
          {sections !== null && ready > 0 ? ` (${ready} ${storiesWord(ready)})` : ""}.{" "}
          {ready === 0
            ? "Запишите первый рассказ — и здесь появится книга."
            : ready < BOOK_MIN_CHAPTERS
              ? sections !== null
                ? `Книга будет полнее с ${BOOK_MIN_CHAPTERS} рассказами, но собрать можно уже сейчас.`
                : `Книга будет полнее с ${BOOK_MIN_CHAPTERS} главами, но собрать можно уже сейчас.`
              : `В книге будут обложка, оглавление, главы ${bookLangsPhrase(langs)}, QR-коды на голос.`}
        </p>
      </section>

      <BookActions familyId={family.id} token={token} hasPdf={book.has_pdf} building={book.status === "building"} canBuild={ready > 0} />

      {/* волна 3a: противоречия между главами — сами не правим, просим семью посмотреть обе истории */}
      {level && conflicts.length > 0 && (
        <section aria-labelledby="book-check" className="flex flex-col gap-4 rounded-card border border-line bg-paper px-5 py-5">
          <div className="flex flex-col gap-1">
            <h2 id="book-check" className="font-serif text-xl">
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
                      className="inline-flex min-h-12 items-center rounded-button bg-paper-deep px-4 text-ink underline-offset-4 hover:underline"
                    >
                      «{side.title}» · {side.chapter}
                    </Link>
                  ))}
                </div>
              </li>
            ))}
          </ul>
          {/* #452: ответить «так и было — оставить как есть» можно в блоке «Решения» на странице семьи */}
          <Link href={`/f/${token}#decisions`} data-testid="book-decisions" className="inline-flex min-h-12 items-center text-ink underline underline-offset-4">
            Если всё так и было — ответьте в «Решениях» на странице семьи →
          </Link>
        </section>
      )}

      {/* #452 (подфлаг family_recipe): «Рецепт семьи» — словами рассказчика; в книге встанет рядом с главой о блюде */}
      {level && level.recipeCards.length > 0 && (
        <section aria-labelledby="book-recipe" className="flex flex-col gap-4 rounded-card bg-paper px-5 py-5 shadow-card">
          <div className="flex flex-col gap-1">
            <h2 id="book-recipe" className="font-serif text-xl">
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
        <section aria-labelledby="book-words" className="flex flex-col gap-4 rounded-card bg-paper-deep px-5 py-5 shadow-card">
          <div className="flex flex-col gap-1">
            <h2 id="book-words" className="font-serif text-xl">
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
        <section aria-labelledby="book-behest" className="flex flex-col gap-4 rounded-card bg-paper-deep px-5 py-5 shadow-card">
          <div className="flex flex-col gap-1">
            <h2 id="book-behest" className="font-serif text-xl">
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
            <a href={level.behestVoicePath} className="button flex min-h-12 items-center justify-center rounded-button border border-line bg-paper px-6 py-3 font-semibold text-ink">
              Послушать эти слова
            </a>
          )}
        </section>
      )}
    </main>
  );
}
