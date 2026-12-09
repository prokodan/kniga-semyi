import { groupBySection } from "@/lib/book/order";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PolicyFooter } from "@/components/legal/PolicyLink";
import { requestOrigin } from "@/lib/book/chapter";
import { consentV2, needsConsentScreen } from "@/lib/consent";
import { blockProgress, getFamilyByToken, getFamilyStore } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import { flagFor } from "@/lib/source-flag";
import { addLangOffers, baseChoiceOf, langsLocked } from "@/lib/payments/langs";
import { familyBookLangs } from "@/lib/pipeline/book-langs";
import { healFamily } from "@/lib/pipeline/heal";
import { choiceOf, effectiveBookLangs, extraBookLangs, LANG_UI, uiHasKorean } from "@/lib/pipeline/langs";
import { addedNote, bookCountText } from "@/lib/book/added";
import { completionLeftText } from "@/lib/book/complete";
import { loadBookCompletion } from "@/lib/book/complete-db";
import { getBookView } from "@/lib/book/build";
import { BlockProgress } from "../../_ui/BlockProgress";
import { LinkNotFound } from "../../_ui/LinkNotFound";
import { ShareLink } from "../../_ui/ShareLink";
import { BookLangs } from "./BookLangs";
import { entityPhotoPath } from "@/lib/tree";
import { photoUrls } from "@/lib/db/photos";
import { StorytellerPhoto } from "./StorytellerPhoto";
import { chapterNumber, readyChapters, storiesInChapterOrder } from "@/lib/book/chapters";
import { loadChapterRows } from "@/lib/book/chapters-db";
import { narratorGender } from "@/lib/book/narrator";
import { chapterListenPath } from "@/lib/book/qr";
import { ChapterSection } from "./ChapterSection";
import { chapterForeign, orphanPieces, withPieceSections } from "@/lib/book/pieces";
import { OrphanPieces } from "@/components/chapter/ForeignPieces";
import { after } from "next/server";
import { getBookLevel } from "@/lib/book/build";
import { recipesToTranslate } from "@/lib/book/level/recipe";
import { decisionsCountText, decisionsView } from "@/lib/decisions/items";
import { loadDecisions } from "@/lib/decisions/store";
import { Decisions } from "./Decisions";
import { BookHubPage } from "./BookHubPage";
import { familySpeller, spellChapterRow, spellStory } from "@/lib/spelling";
import { WelcomeLink } from "../../_ui/WelcomeLink";
import { prepareWelcomeVoice, welcomeState } from "@/lib/welcome/server";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { groupListCls, groupRowCls } from "@/components/ui/GroupList";

// D2 «Переплёт»: строка-ссылка карточкой (книга, словарь, древо, оплата) — линия, без тени
const rowCls = (line = "border-line", extra = "", tone: "paper" | "deep" = "paper") =>
  `press flex min-h-14 items-center justify-between gap-3 active:bg-paper-deep ${cardCls(tone, "none", `px-4 py-3 ${extra}`, line)}`;

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Книга семьи", robots: { index: false, follow: false } };

/**
 * #166: подпись главы — её название, даже пока идёт перевод («Пигоди в школе»), а не название раздела.
 * Названия ещё нет — «глава собирается…»; готовая глава без названия — раздел, как раньше.
 */
function chapterLabel(c: { status: string; title?: string | null }, section: string): string {
  const title = c.title?.trim();
  if (title) return title;
  return c.status === "ready" ? section : "глава собирается…";
}

const cta = `button ${buttonCls("primary", "lg", `w-full ${MAIN}`)}`;

// Главная семьи по ссылке /f/<token>: рассказчик, прогресс «3 из 8», «записать».
export default async function FamilyPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ new?: string; decided?: string; undecided?: string }> }) {
  const { token } = await params;
  const { new: isNew, decided, undecided } = await searchParams;
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  // #577 (флаг consent_v2): семья без согласия (создана админкой / кабинетом АКНЦ / до флага) — сначала запасной экран
  if (await needsConsentScreen(view)) redirect(`/consent/${token}`);
  const consentOn = consentV2(view.family);

  // #166: открыли страницу семьи — подтолкнуть главы, которые стоят на шаге (после ответа страницы, в after())
  healFamily(await requestOrigin(), token);

  // Чат G3 (флаг welcome_intro, #840): впереди приветствие рассказчика — синтез его голоса фоном уже сейчас (к нажатию
  // «Записать первый рассказ» звук готов), а ссылка разблокирует звук в жесте. Флаг выключен — welcome = false, всё как было.
  const welcome = Boolean(view.storyteller) && welcomeState(view).show;
  if (welcome) after(() => prepareWelcomeVoice(view).catch(() => undefined));

  // U1 (#770, флаг book_nav): короткий хаб книжного модуля; без флага — страница ниже, как была
  if (flag("book_nav", { familyId: view.family.id, labs: view.family.labs })) return <BookHubPage token={token} family={view} isNew={Boolean(isNew)} consentOn={consentOn} welcome={welcome} />;

  const { family, storyteller } = view;
  // #231: «Языки книги» (RU + KR / RU + KZ / RU) — только с флагом lang_kk
  const langKk = flagFor("lang_kk", { familyId: family.id, labs: family.labs, source: family.source });
  const tree = flag("family_tree", { familyId: family.id, labs: family.labs }); // #235
  // #306: смена языков — согласие галочкой, блокировка после первой готовой главы, «Добавить язык»
  const langChange = langKk && flagFor("lang_change", { familyId: family.id, labs: family.labs, source: family.source });
  // #304: корейские подписи — только у книги с корейским (как #299); RU + KR — байт в байт как было
  // #411: подписи — по базовой паре семьи: докупленный корейский у RU + KZ их не меняет
  const langs = familyBookLangs(family);
  const ko = uiHasKorean(langs);
  // #414 п. 3, 4 (флаг family_review): «добавлено N глав после сборки», «Языки книги» после первой главы — только «Добавить язык»
  const review = flag("family_review", { familyId: family.id, labs: family.labs });
  const progress = blockProgress(view.stories, storyteller?.id);
  // #414: с древом — фото человека древа (добавили на древе — видно и здесь), иначе фото со /start
  const treePhoto = tree && storyteller ? await entityPhotoPath(family.id, storyteller.entity_id).catch(() => null) : null;
  const photo = treePhoto
    ? ((await photoUrls([treePhoto]).catch(() => ({}) as Record<string, string>))[treePhoto] ?? null)
    : storyteller?.photo_url
      ? await getFamilyStore().photoUrl(storyteller.photo_url)
      : null;
  // чат U (флаг name_spelling): правки имён семьи — при показе рассказов и глав; без флага — тексты как есть
  const sp = await familySpeller({ familyId: family.id, labs: family.labs });
  const chapters = view.stories.filter((s) => !s.parent_story_id && s.storyteller_id === storyteller?.id).map((s) => spellStory(s, sp));
  // #464 (флаг book_assembler): глава = раздел одним связным текстом из слоя book_chapters. Готовой главы нет (флаг
  // выключен, глава собирается или отклонена проверками) — раздел показываем рассказами, как раньше.
  const assembler = flag("book_assembler", { familyId: family.id, labs: family.labs });
  const chapterFast = flag("chapter_fast", { familyId: family.id, labs: family.labs }); // чат T: подпись «собирается»
  // #623 (флаг book_assembler): одна цифра глав с экраном книги — главы-разделы, рассказы рядом: «2 главы (4 рассказа)»,
  // «Добавлена 1 глава (2 рассказа) после сборки». Без флага — как было (глава = рассказ).
  const bookView = (review || assembler) && chapters.length > 0 ? await getBookView(family.id) : null;
  const added = review && bookView ? addedNote(bookView.added_since_build, assembler ? bookView.added_stories_since_build : null) : null;
  const bookCount = assembler && bookView && bookView.sections_ready !== null && bookView.chapters_ready > 0 ? bookCountText(bookView.sections_ready, bookView.chapters_ready) : null;
  const chapterRows = (assembler && storyteller && chapters.length > 0 ? await loadChapterRows(family.id) : []).map((r) => spellChapterRow(r, sp));
  const assembled = readyChapters(chapterRows, storyteller?.id);
  const assembling = new Set(
    chapterRows.filter((r) => r.lang === "ru" && r.storyteller_id === storyteller?.id && (r.status === "assembling" || r.status === "checking")).map((r) => r.block),
  );
  // #684, #685 (флаг multi_topic): куски, перенесённые между главами, — ссылка на исходный рассказ у главы и сам кусок
  // у раздела, показанного рассказами, пока его глава не показана главой (lib/book/pieces.ts). Без флага — не считаем.
  const pieces = assembler && storyteller && chapterRows.length > 0 && flag("multi_topic", { familyId: family.id, labs: family.labs }) ? storyteller.id : null;
  const orphans = pieces ? orphanPieces(chapterRows, pieces, chapters) : null;
  // #735: раздел без своих рассказов, у которого есть глава из одних кусков или куски, — тоже раздел страницы
  const byStories = groupBySection(chapters);
  const sections = pieces ? withPieceSections(byStories, [...assembled.keys(), ...(orphans?.keys() ?? [])]) : byStories;
  // #452 (волна 5, чат E; флаг book_assembler): блок «Решения» — вопросы уровня книги (противоречия между главами, сверка
  // с анкетой, неразборчивые места), «Рецепт семьи» и «главой / рассказами». Только здесь, в PDF не идёт.
  const level = assembler && storyteller && chapters.length > 0 ? await getBookLevel(family.id) : null;
  const stored = level ? await loadDecisions(family.id) : [];
  const decisions = level ? decisionsView({ token, level, rows: chapterRows, storytellerId: storyteller?.id, blocks: sections.map((x) => x.block), stored }) : null;
  const decisionNote = decided ? { text: decided.slice(0, 300), ok: true } : undecided ? { text: undecided.slice(0, 300), ok: false } : null;
  // перевод рецепта на второй язык книги — своей функцией после ответа страницы (если его ещё не пробовали)
  if (level && recipesToTranslate(level.recipes, stored, langs.slice(0, 2)).length) {
    const origin = await requestOrigin();
    after(() => fetch(`${origin}/f/${encodeURIComponent(token)}/recipe`, { method: "POST", signal: AbortSignal.timeout(2_500) }).catch(() => undefined));
  }
  const chapterLangs = effectiveBookLangs(family, langKk);
  const gender = narratorGender({ storyteller: storyteller?.gender ?? null, name: storyteller?.name });
  // #532 (флаг little_story): подарок «История для самых маленьких» — открывается, когда книга записана целиком.
  // Рассказы читает сам: view.stories без ответов-отказов (skipped), а осознанный пропуск темы закрывает её.
  const gift = storyteller && flag("little_story", { familyId: family.id, labs: family.labs }) ? await loadBookCompletion(family, storyteller.id).catch(() => null) : null;
  let n = 0; // сквозной номер главы — как в книге (без book_assembler)
  // #515: с флагом book_assembler нумеруются главы-разделы — и собранные, и пока рассказами; номера рассказов не нужны
  const numbered = assembler;
  const blocks = sections.map((x) => x.block);
  const years = storyteller?.birth_year ? `${storyteller.birth_year}${storyteller.death_year ? `–${storyteller.death_year}` : ""} г. р.` : null;

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <p className="text-sm tracking-widest text-muted uppercase">{ko ? "Книга семьи · 우리 이야기" : "Книга семьи"}</p>

      {isNew && (
        <section className={cardCls("paper", "md", "flex flex-col gap-3", "border-jade/40")}>
          <h2 className="font-serif text-2xl">Книга создана ✓</h2>
          <p className="text-ink-soft">
            Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля.
          </p>
          <ShareLink token={token} title={family.name} />
        </section>
      )}

      <h1 className="font-serif text-3xl leading-tight">{family.name}</h1>

      {storyteller && (
        <section className={cardCls("deep", "md", "flex items-center gap-4")}>
          <StorytellerPhoto token={token} name={storyteller.name} photo={photo} editable={tree} />
          <div className="flex flex-col">
            <p className="font-serif text-2xl">{storyteller.name}</p>
            {ko && storyteller.name_ko && <p className="text-ink-soft" lang="ko">{storyteller.name_ko}</p>}
            <p className="text-sm text-muted">{[years, storyteller.birth_place].filter(Boolean).join(" · ")}</p>
          </div>
        </section>
      )}

      <section className="rounded-card bg-paper p-1">
        <BlockProgress covered={progress.covered} />
        <p className="mt-3 text-sm text-muted">
          {bookCount ? `Готово для книги: ${bookCount}` : `Записано рассказов: ${progress.stories}`}
          {family.gift_date ? ` · подарить к ${new Date(family.gift_date).toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}` : ""}
        </p>
      </section>

      {storyteller && !storyteller.consent_at && !consentOn ? (
        <div className="flex flex-col gap-2">
          <Link href={`/consent/${token}`} className={cta}>
            Начать: согласие на запись
          </Link>
          <p className="text-center text-sm text-muted">Один короткий шаг перед первым рассказом — меньше минуты.</p>
        </div>
      ) : storyteller && welcome ? (
        <WelcomeLink href={`/record/${token}`} className={cta}>
          Записать первый рассказ
        </WelcomeLink>
      ) : storyteller ? (
        <Link href={`/record/${token}`} className={cta}>
          {progress.stories > 0 ? "Записать ещё рассказ" : "Записать первый рассказ"}
        </Link>
      ) : null}

      {/* #452: вопросы ждут ответа — короткая строка над главами; сам блок «Решения» — под главами, не заслоняя книгу */}
      {decisions && decisions.count > 0 ? (
        <a href="#decisions" data-testid="decisions-pointer" className={rowCls("border-seal/40")}>
          <span>
            <span className="font-semibold">Решения</span> <span className="text-ink-soft">· {decisionsCountText(decisions.count)}</span>
          </span>
          <span className="text-seal">↓</span>
        </a>
      ) : null}

      {chapters.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="font-serif text-2xl">Главы</h2>
          {sections.map((sec) => {
            const ready = sec.block ? assembled.get(sec.block) : undefined;
            if (ready && sec.block && storyteller) {
              const link = (c: (typeof sec.items)[number]) => ({ id: c.id, title: chapterLabel(c, sec.ru), status: c.status });
              const { inChapter, later } = storiesInChapterOrder(ready.storyOrder, sec.items);
              return (
                <ChapterSection
                  key={sec.block}
                  token={token}
                  anchor={`chapter-${sec.block}`}
                  number={chapterNumber(sec.block, blocks)}
                  title={sec.ru}
                  titleKo={ko ? sec.ko : null}
                  texts={chapterLangs.flatMap((l) => (ready.texts[l] ? [ready.texts[l]] : []))}
                  byStories={chapterLangs.filter((l): l is "ko" | "kk" => (l === "ko" || l === "kk") && !ready.texts[l])}
                  listenHref={chapterListenPath(storyteller.id, sec.block)}
                  gender={gender}
                  stories={inChapter.map(link)}
                  later={later.map(link)}
                  foreign={pieces ? chapterForeign(chapterRows, pieces, sec.block, chapters) : []}
                />
              );
            }
            return (
              // #436: с флагом у раздела есть якорь #chapter-<раздел> и до сборки главы — «Посмотреть главу «Корни»» ведёт сюда
              <div key={sec.block ?? "none"} id={assembler && sec.block ? `chapter-${sec.block}` : undefined} className={assembler ? "flex scroll-mt-4 flex-col gap-2" : "flex flex-col gap-2"}>
                {/* #515 (флаг book_assembler): раздел без готовой главы — тоже «Глава N · раздел», рассказы без сквозных номеров */}
                {ko ? (
                  <h3 className="mt-2 text-sm tracking-widest text-seal uppercase">
                    {numbered && sec.block ? `Глава ${chapterNumber(sec.block, blocks)} · ` : ""}
                    {sec.ru} <span lang="ko">· {sec.ko}</span>
                  </h3>
                ) : (
                  <h3 className="mt-2 text-sm tracking-widest text-seal uppercase">
                    {numbered && sec.block ? `Глава ${chapterNumber(sec.block, blocks)} · ` : ""}
                    {sec.ru}
                  </h3>
                )}
                {sec.block && assembling.has(sec.block) ? (
                  <p className="text-sm text-muted">
                    {chapterFast
                      ? "Глава собирается из этих рассказов в один связный текст — обычно 1–2 минуты. Пока рассказы можно читать по одному."
                      : "Глава собирается из этих рассказов в один связный текст — обычно это 10–15 минут. Пока рассказы можно читать по одному."}
                  </p>
                ) : null}
                <ul className={groupListCls}>
                  {sec.items.map((c) => (
                    <li key={c.id}>
                      <Link
                        href={`/chapter/${c.id}?token=${token}`}
                        className={`press ${groupRowCls("md", "justify-between active:bg-paper-deep")}`}
                      >
                        {numbered ? (
                          <span>{chapterLabel(c, sec.ru)}</span>
                        ) : (
                          <span>
                            {++n}. {chapterLabel(c, sec.ru)}
                          </span>
                        )}
                        <span className={`text-sm ${c.status === "ready" ? "text-jade" : c.status === "failed" ? "text-danger" : "text-muted"}`}>
                          {c.status === "ready" ? "читать →" : c.status === "failed" ? "нужна помощь" : "готовится…"}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                {sec.block && orphans?.get(sec.block)?.length ? <OrphanPieces token={token} pieces={orphans.get(sec.block)!} /> : null}
              </div>
            );
          })}
          <Link
            href={`/book/${token}`}
            className={rowCls("border-line", "mt-2 font-semibold", "deep")}
          >
            <span className="flex flex-col">
              <span>Книга целиком (PDF)</span>
              {added ? <span className="text-sm font-normal text-warning">{added}</span> : null}
            </span>
            <span className="text-seal">открыть →</span>
          </Link>
          <Link
            href={`/f/${token}/names`}
            className={rowCls()}
          >
            <span>
              Словарь имён <span className="text-ink-soft">· люди, места, слова</span>
            </span>
            <span className="text-seal">→</span>
          </Link>
          {tree && (
            <Link
              href={`/f/${token}/tree`}
              className={rowCls()}
            >
              <span>
                Древо семьи <span className="text-ink-soft">· кто кому кем приходится</span>
              </span>
              <span className="text-seal">→</span>
            </Link>
          )}
          <Link
            href={`/checkout/${token}`}
            className={rowCls()}
          >
            <span>Выбрать книгу: цифровая или печатная</span>
            <span className="text-seal">→</span>
          </Link>
        </section>
      )}

      {decisions ? <Decisions token={token} view={decisions} message={decisionNote} /> : null}

      {gift ? (
        <Link
          href={`/extras/${token}/little-story`}
          className={rowCls("border-jade/40")}
        >
          <span className="flex flex-col">
            <span className="font-semibold">Подарок: история для самых маленьких</span>
            <span className="text-sm text-ink-soft">
              {gift.complete ? "Книга записана целиком — подарок ждёт вас" : `Откроется, когда книга будет записана целиком: ${completionLeftText(gift)}`}
            </span>
          </span>
          <span className="text-seal">{gift.complete ? "открыть →" : "→"}</span>
        </Link>
      ) : null}

      {langChange ? (
        <BookLangs
          token={token}
          current={baseChoiceOf(effectiveBookLangs(family, true))}
          change={{
            locked: langsLocked(view.stories),
            extras: extraBookLangs(family).map((l) => LANG_UI[l].name),
            offers: addLangOffers(effectiveBookLangs(family, true)),
          }}
          compact={review}
        />
      ) : (
        langKk && <BookLangs token={token} current={choiceOf(effectiveBookLangs(family, true))} />
      )}

      {!isNew && (
        <section className="flex flex-col gap-3 border-t border-line pt-5">
          <p className="text-ink-soft">Пригласить родных записывать вместе:</p>
          <ShareLink token={token} title={family.name} />
        </section>
      )}
      {consentOn && <PolicyFooter from={`/f/${token}`} />}
    </main>
  );
}
