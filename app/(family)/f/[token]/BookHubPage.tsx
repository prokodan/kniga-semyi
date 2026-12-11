// U1 (#770): страница семьи /f/<токен> — короткий хаб книжного модуля. Шапка семьи (фото, годы),
// прогресс и «Продолжить запись», оглавление со статусами, плитки (components/book/BookHub). Текстов глав здесь нет —
// глава открывается своей страницей. Модель — loadBookView(familyId, { audience: "family" }). Чат 2C-7 (#922): прежней
// страницы без хаба больше нет.
import Link from "next/link";
import { after } from "next/server";
import { PolicyFooter } from "@/components/legal/PolicyLink";
import { BookHub } from "@/components/book/BookHub";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { requestOrigin } from "@/lib/book/chapter";
import { completionLeftText } from "@/lib/book/complete";
import { loadBookCompletion } from "@/lib/book/complete-db";
import { capabilitiesFor } from "@/lib/book/view/capabilities";
import { loadBookView } from "@/lib/book/view/load";
import { skippedButtonText } from "@/lib/book/view/record-status";
import { getFamilyStore, type FamilyView } from "@/lib/db/access";
import { photoUrls } from "@/lib/db/photos";
import { flagFor } from "@/lib/source-flag";
import { addLangOffers, baseChoiceOf, langsLocked } from "@/lib/payments/langs";
import { SECOND_BOOK_PCT } from "@/lib/payments/catalog";
import { langPriceKzt, ownedBooks, paymentsV2 } from "@/lib/payments/server";
import { choiceOf, effectiveBookLangs, extraBookLangs, LANG_UI } from "@/lib/pipeline/langs";
import { entityPhotoPath } from "@/lib/tree";
import { BlockProgress } from "../../_ui/BlockProgress";
import { ShareLink } from "../../_ui/ShareLink";
import { WelcomeLink } from "../../_ui/WelcomeLink";
import { BookLangs } from "./BookLangs";
import { StorytellerPhoto } from "./StorytellerPhoto";

// D2: главное действие хаба — primary (печать + тень), ≥ 56 px
const cta = `button ${buttonCls("primary", "lg", `w-full ${MAIN}`)}`;

export async function BookHubPage({
  token,
  family: fv,
  isNew,
  welcome = false,
  readOnly = false,
}: {
  token: string;
  family: FamilyView;
  isNew: boolean;
  /** Чат G3 (#840): впереди приветствие рассказчика — ссылка разблокирует звук в жесте */
  welcome?: boolean;
  /** Т10 (#1099, флаг accounts_v1): «читатель» — видит и слушает книгу; записи, правок, покупок и приглашений нет. */
  readOnly?: boolean;
}) {
  const { family, storyteller } = fv;
  const ctx = { familyId: family.id, labs: family.labs, source: family.source };
  const caps = capabilitiesFor("family");
  const langKk = flagFor("lang_kk", ctx);
  const langChange = langKk && flagFor("lang_change", ctx);
  const [view, photo, gift, langPrice, hasPaidBook] = await Promise.all([
    loadBookView(family.id, { audience: "family", family: fv }),
    storytellerPhoto(fv),
    storyteller ? loadBookCompletion(family, storyteller.id).catch(() => null) : null,
    // #998: цена доп. языка — из каталога prices (payments_v2), как на странице оплаты; сбой — константа старого пути
    langChange ? langPriceKzt().catch(() => undefined) : undefined,
    // #997 (payments_v2): после оплаченной книги — «Записать книгу для ещё одного родственника» со скидкой на вторую книгу
    paymentsV2() ? ownedBooks(family.id).then((b) => b.length > 0, () => false) : false,
  ]);
  if (!view) return null;
  // перевод «Рецепта семьи» на второй язык книги — своей функцией после ответа страницы (как прежняя страница)
  if (view.pendingRecipes) {
    const origin = await requestOrigin();
    after(() => fetch(`${origin}/f/${encodeURIComponent(token)}/recipe`, { method: "POST", signal: AbortSignal.timeout(2_500) }).catch(() => undefined));
  }
  const st = view.storyteller;
  const { progress } = view;

  const top = (
    <>
      {readOnly && (
        <p className={cardCls("deep", "md", "text-ink")} data-testid="reader-note">
          Вы читатель этой книги: можно читать главы и слушать рассказы. Записывать и править книгу могут рассказчик и соавторы.
        </p>
      )}
      {isNew && !readOnly && (
        <section id="invite" className={`flex scroll-mt-4 flex-col gap-3 ${cardCls("paper", "md", "", "border-jade/40")}`}>
          <h2 className="font-serif text-2xl">Книга создана ✓</h2>
          <p className="text-ink-soft">Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля.</p>
          <ShareLink token={token} title={family.name} />
        </section>
      )}
      {st && storyteller ? (
        <section className="flex items-center gap-4">
          <StorytellerPhoto token={token} name={st.name} photo={photo} editable={!readOnly} />
          <div className="flex flex-col">
            <p className="font-serif text-2xl">{st.name}</p>
            {view.ko && st.nameKo && (
              <p className="text-ink-soft" lang="ko">
                {st.nameKo}
              </p>
            )}
            <p className="text-sm text-muted">{[st.years, st.birthPlace].filter(Boolean).join(" · ")}</p>
          </div>
        </section>
      ) : null}
      <section>
        <BlockProgress covered={progress.covered} />
        <p className="mt-3 text-sm text-muted">
          {progress.bookCount ? `Готово для книги: ${progress.bookCount}` : `Записано рассказов: ${progress.stories}`}
          {family.gift_date ? ` · подарить к ${new Date(family.gift_date).toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}` : ""}
        </p>
      </section>
      {readOnly ? null : storyteller && welcome ? (
        <WelcomeLink href={`/record/${token}`} data-testid="continue-record" className={cta}>
          Записать первый рассказ
        </WelcomeLink>
      ) : storyteller ? (
        <Link href={`/record/${token}`} data-testid="continue-record" className={cta}>
          {/* 1B: после вехи — «Дополнить рассказ» (экран выбора главы из 1A) */}
          {view.loop?.complete ? "Дополнить рассказ" : progress.stories > 0 ? "Продолжить запись" : "Записать первый рассказ"}
        </Link>
      ) : null}
      {/* #894: пропущенное можно записать в любой момент — по главе или по вопросу */}
      {/* 1B: после вехи, если есть пропущенные главы, — «Записать пропущенную главу» (тот же список ?skipped=1) */}
      {!readOnly && storyteller && view.loop && view.loop.skippedQuestions.length > 0 ? (
        <Link href={`/record/${token}?skipped=1`} data-testid="answer-skipped" className={buttonCls("secondary", "md", "w-full")}>
          {skippedButtonText(view.loop)}
        </Link>
      ) : null}
    </>
  );

  const bottom = (
    <>
      {gift ? (
        <Link href={`/extras/${token}/little-story`} className={`press flex min-h-14 items-center justify-between gap-3 ${cardCls("paper", "md", "", "border-jade/40")}`}>
          <span className="flex flex-col">
            <span className="font-semibold">Подарок: история для самых маленьких</span>
            <span className="text-sm text-ink-soft">{gift.complete ? "Книга записана целиком — подарок ждёт вас" : `Откроется, когда книга будет записана целиком: ${completionLeftText(gift)}`}</span>
          </span>
          <span className="text-seal">{gift.complete ? "открыть →" : "→"}</span>
        </Link>
      ) : null}
      {readOnly ? null : langChange ? (
        <BookLangs
          token={token}
          current={baseChoiceOf(effectiveBookLangs(family, true))}
          change={{ locked: langsLocked(fv.stories), extras: extraBookLangs(family).map((l) => LANG_UI[l].name), offers: addLangOffers(effectiveBookLangs(family, true), langPrice) }}
          compact
        />
      ) : (
        langKk && <BookLangs token={token} current={choiceOf(effectiveBookLangs(family, true))} />
      )}
      {hasPaidBook && !readOnly && (
        <Link
          href={`/start?from=${encodeURIComponent(token)}`}
          data-testid="second-book"
          className={`press flex min-h-14 items-center justify-between gap-3 ${cardCls("paper", "md", "", "border-gold")}`}
        >
          <span className="flex flex-col">
            <span className="font-semibold">Записать книгу для ещё одного родственника</span>
            <span className="text-sm text-ink-soft">Вторая книга — со скидкой {SECOND_BOOK_PCT} %</span>
          </span>
          <span className="text-seal">→</span>
        </Link>
      )}
      {!isNew && !readOnly && (
        <section id="invite" className="flex scroll-mt-4 flex-col gap-3 border-t border-line pt-5">
          <p className="text-ink-soft">Пригласить родных записывать вместе:</p>
          <ShareLink token={token} title={family.name} />
        </section>
      )}
      <PolicyFooter from={`/f/${token}`} />
    </>
  );

  return <BookHub view={view} caps={caps} top={top} bottom={bottom} />;
}

/** Фото рассказчика: с древа (#414), иначе со /start. */
async function storytellerPhoto(fv: FamilyView): Promise<string | null> {
  const { family, storyteller } = fv;
  if (!storyteller) return null;
  const treePhoto = await entityPhotoPath(family.id, storyteller.entity_id).catch(() => null);
  if (treePhoto) return (await photoUrls([treePhoto]).catch(() => ({}) as Record<string, string>))[treePhoto] ?? null;
  return storyteller.photo_url ? getFamilyStore().photoUrl(storyteller.photo_url) : null;
}
