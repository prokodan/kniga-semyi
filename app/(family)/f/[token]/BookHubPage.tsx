// U1 (#770): страница семьи /f/<токен> — короткий хаб книжного модуля. Шапка семьи (фото, годы),
// прогресс и «Продолжить запись», оглавление со статусами, плитки (components/book/BookHub). Текстов глав здесь нет —
// глава открывается своей страницей. Модель — loadBookView(familyId, { audience: "family" }). Чат 2C-7 (#922): прежней
// страницы без хаба больше нет.
import { recordedPacks } from "@/content/packs";
import { getT } from "@/lib/i18n/server";
import Link from "next/link";
import { after } from "next/server";
import type { ReactNode } from "react";
import { PolicyFooter } from "@/components/legal/PolicyLink";
import { NextBook, UnlessNextBook } from "@/components/account-nav/NextBook";
import { BookHub } from "@/components/book/BookHub";
import { BookHubV3 } from "@/components/book/v3/BookHubV3";
import { BOOK_V3 } from "@/components/book/v3/classes";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { bookNavFamily } from "@/lib/account/books";
import { bookReady } from "@/lib/account/next-book";
import { requestOrigin } from "@/lib/book/chapter";
import { completionLeftText } from "@/lib/book/complete";
import { loadBookCompletion } from "@/lib/book/complete-db";
import { capabilitiesFor } from "@/lib/book/view/capabilities";
import { loadBookView } from "@/lib/book/view/load";
import { skippedButtonText } from "@/lib/book/view/record-status";
import { crossBorderAsk } from "@/lib/consent";
import { getFamilyStore, type FamilyView } from "@/lib/db/access";
import { photoUrls } from "@/lib/db/photos";
import { flagFor } from "@/lib/source-flag";
import { addLangOffers, baseChoiceOf, langsLocked } from "@/lib/payments/langs";
import { SECOND_BOOK_PCT } from "@/lib/payments/catalog";
import { newBookOffer } from "@/lib/payments/second-book";
import { langPriceKzt, ownedBooks, paidCard, paymentsV2 } from "@/lib/payments/server";
import { familyBookLangs, familyLangFlags, familyShowLangs } from "@/lib/pipeline/book-langs";
import { choiceOf, extraBookLangs, LANG_UI } from "@/lib/pipeline/langs";
import { bookLangRows } from "@/lib/book/lang-rows";
import { earlierBookLangs } from "@/lib/book/earlier-langs";
import { entityPhotoPath } from "@/lib/tree";
import { BlockProgress } from "../../_ui/BlockProgress";
import { EditionProgress } from "../../_ui/EditionProgress";
import { familyEditionState } from "../../_ui/edition-server";
import { addedLeft } from "@/components/edition/edition-view";
import { ShareLink } from "../../_ui/ShareLink";
import { WelcomeLink } from "../../_ui/WelcomeLink";
import { BookLangs } from "./BookLangs";
import { AddLangSheet } from "@/components/lang/AddLangSheet";
import { addLangView } from "@/components/lang/add-lang";
import { familyForAction, payGate } from "@/lib/authz/server";
import { kinOn } from "@/lib/db/kin";
import { kinWithVoices } from "@/lib/voices/flag";
import { LANG_EXTRA_KZT } from "@/lib/payments";
import { hubKinRows } from "./kin/hub-row";
import { PaidCard } from "./PaidCard";
import { StorytellerPhoto } from "./StorytellerPhoto";
import { audiobookRows } from "@/components/audiobook/server";
import { hubState } from "@/components/audiobook/order";
import { lowestFrom, PrintEntry } from "@/components/print-family/PrintEntry";
import { PrintSteps } from "@/components/print-family/PrintSteps";
import { familyPrintOn, familyPrintOrder, printFrom } from "@/components/print-family/view";

// D2: главное действие хаба — primary (печать + тень), ≥ 56 px
const cta = `button ${buttonCls("primary", "lg", `w-full ${MAIN}`)}`;

// Д3b (флаг design_v3): классы шапки и низа хаба — прежние (без флага, строки те же, что были) или v3 (components/book/v3/classes.ts).
// Содержимое, ссылки, порядок и data-testid одни и те же; меняется только вид.
const LEGACY = {
  cta,
  readerNote: cardCls("deep", "md", "text-ink"),
  created: `flex scroll-mt-4 flex-col gap-3 ${cardCls("paper", "md", "", "border-jade/40")}`,
  createdTitle: "font-serif text-2xl",
  soft: "text-ink-soft",
  name: "font-serif text-2xl",
  nameKo: "text-ink-soft",
  meta: "text-sm text-muted",
  count: "mt-3 text-sm text-muted",
  skipped: buttonCls("secondary", "md", "w-full"),
  gift: `press flex min-h-14 items-center justify-between gap-3 ${cardCls("paper", "md", "", "border-jade/40")}`,
  second: `press flex min-h-14 items-center justify-between gap-3 ${cardCls("paper", "md", "", "border-gold")}`,
  cardNote: "text-sm text-ink-soft",
  invite: "flex scroll-mt-4 flex-col gap-3 border-t border-line pt-5",
};
const V3: typeof LEGACY = {
  cta: BOOK_V3.primary,
  readerNote: BOOK_V3.inset,
  created: "flex scroll-mt-4 flex-col gap-3 rounded-card-v3 border border-jade/50 bg-paper p-6 text-walnut",
  createdTitle: BOOK_V3.h2,
  soft: BOOK_V3.soft,
  name: BOOK_V3.h2,
  nameKo: BOOK_V3.second,
  meta: BOOK_V3.hint,
  count: `mt-3 ${BOOK_V3.hint}`,
  skipped: BOOK_V3.secondary,
  gift: `${BOOK_V3.linkCard} border-jade/50`,
  second: `${BOOK_V3.linkCard} border-gold`,
  cardNote: BOOK_V3.soft,
  invite: "flex scroll-mt-4 flex-col gap-3 border-t border-line pt-6",
};

export async function BookHubPage({
  token,
  family: fv,
  isNew,
  justPaid = false,
  welcome = false,
  readOnly = false,
  v3 = false,
  notices = null,
}: {
  token: string;
  family: FamilyView;
  isNew: boolean;
  /** 2А: вернулись из оплаты (?paid=1) — «Спасибо» и дополнения или «ждём подтверждения банка» */
  justPaid?: boolean;
  /** Чат G3 (#840): впереди приветствие рассказчика — ссылка разблокирует звук в жесте */
  welcome?: boolean;
  /** Т10 (#1099, флаг accounts_v1): «читатель» — видит и слушает книгу; записи, правок, покупок и приглашений нет. */
  readOnly?: boolean;
  /** Д3b (флаг design_v3): вид v3 — components/book/v3/BookHubV3.tsx и классы V3 */
  v3?: boolean;
  /** #1897: баннеры страницы («Тестовый запуск», «Сохраните книгу») — под главной кнопкой */
  notices?: ReactNode;
}) {
  const c = v3 ? V3 : LEGACY;
  const { family, storyteller } = fv;
  const ctx = { familyId: family.id, labs: family.labs, source: family.source };
  const caps = capabilitiesFor("family");
  const langKk = flagFor("lang_kk", ctx);
  const langChange = langKk && flagFor("lang_change", ctx);
  // Л2d (флаг book_any_lang — общий порт языков книги Л2b-1, вид v3): «Добавить язык» листом с поиском — после первой главы и
  // только при праве «pay» (та же проверка, что requireFamily(token, "pay") у ручки заказа языка)
  const anyLang = flagFor("book_any_lang", ctx);
  const { locale, t } = await getT();
  // А3 (флаг audiobook_v1, #1552): карточка «Аудиокнига» — после покупки допа (без покупки строк нет — карточки нет)
  const audiobookFlag = flagFor("audiobook_v1", ctx);
  // П3 (№ 9): всё, что не ждёт друг друга, читаем вместе — страница ждёт самое долгое чтение, а не сумму
  const [langSheet, canPay, kin, view, photo, gift, langPrice, owned, audiobook, printed, printPrice] = await Promise.all([
    v3 && !readOnly && langChange && anyLang && langsLocked(fv.stories) ? familyForAction(token, "pay").then(Boolean) : false,
    // #1897: книгу с владельцем рассказчик по ссылке не оплачивает — «Сравнить версии», «Хотите полнее?» и цены языков ему не показываем
    // (то же правило, что на экранах оплаты; сбой проверки — кнопки как раньше)
    readOnly ? false : payGate(token, family.id).then((g) => g.ok),
    // #1898: «Внуки спрашивают» — строкой у оглавления, рядом с «Голосами семьи» (условие — как у карточки в «Переплёте»)
    kinOn(family).then(async (on) => (on && (await familyForAction(token, "kin_manage").catch(() => null)) ? { title: t("kin.manage.card"), note: t("kin.manage.cardNote"), href: `/f/${token}/kin` } : null)),
    loadBookView(family.id, { audience: "family", family: fv, locale }),
    storytellerPhoto(fv),
    storyteller ? loadBookCompletion(family, storyteller.id).catch(() => null) : null,
    // #998: цена доп. языка — из каталога prices (payments_v2), как на странице оплаты; сбой — константа старого пути
    langChange ? langPriceKzt().catch(() => undefined) : undefined,
    // #997 (payments_v2): после оплаченной книги — «Записать книгу для ещё одного родственника» со скидкой на вторую книгу
    paymentsV2() ? ownedBooks(family.id).catch(() => []) : [],
    audiobookFlag ? audiobookRows(family.id).then(hubState) : null,
    // П4 (флаг print_partners_v1): где сейчас печатная книга и «от N ₸» у входа к ней; флаг выключен — null без запросов
    readOnly || !paymentsV2() ? null : familyPrintOrder(family.id),
    readOnly || !paymentsV2() || !familyPrintOn() ? null : printFrom(),
  ]);
  if (!view) return null;
  const hasPaidBook = owned.length > 0;
  const next = async () => {
    // И6 (#1709, books_nav): книга готова — «Кого запишем следующим?»; флаг выключен — false без единого запроса
    const askNext = v3 && !readOnly && !isNew && bookReady(view.loop?.complete, fv.stories, storyteller?.id) && Boolean(await bookNavFamily(token));
    if (readOnly || !(hasPaidBook || askNext)) return { askNext, secondBookPayer: false, secondBookOffer: false };
    // #1680: скидку на вторую книгу обещаем только тому, кому её дадут: связь с плательщиком пишется по праву «pay» (та же проверка,
    // что у POST /api/families). Рассказчик по ссылке и соавтор могут начать новую книгу, но без обещания; сбой проверки — тоже без него.
    const [payer, offer] = await Promise.all([familyForAction(token, "pay").catch(() => null), newBookOffer(token)]);
    // И2 (books_nav, #1684): обещание — тем же счётом, что цена; связь с плательщиком остаётся и без скидки. Флаг выключен — null, как раньше
    return { askNext, secondBookPayer: Boolean(payer), secondBookOffer: offer?.discount ?? Boolean(payer) };
  };
  const [{ askNext, secondBookPayer, secondBookOffer }, editions, paid] = await Promise.all([
    next(),
    // В1d (флаг book_editions): режим версий — «Глава «Корни» бесплатно…» до оплаты, «Глава 2 из 5» и строка апгрейда после;
    // флаг выключен или книга куплена без версии — null, прежняя «Глав начато: N из 8»
    familyEditionState(family, owned),
    // 2А (решение Данила: «После оплаты — сразу в книгу. Дополнения предлагать там»): только тому, кто платит, и только в payments_v2
    justPaid && paymentsV2() && !readOnly ? familyForAction(token, "pay").then((v) => (v ? paidCard(family.id, locale) : null), () => null) : null,
  ]);
  // П1 (#2064, флаг kin_one_screen): голоса и вопросы внуков — одной строкой, на одном экране
  const rows = hubKinRows(view, kin, kinWithVoices(family), t);
  const showLangs = familyShowLangs(family);
  const locked = langsLocked(fv.stories);
  // перевод «Рецепта семьи» на второй язык книги — своей функцией после ответа страницы (как прежняя страница)
  if (view.pendingRecipes) {
    const origin = await requestOrigin();
    after(() => fetch(`${origin}/f/${encodeURIComponent(token)}/recipe`, { method: "POST", signal: AbortSignal.timeout(2_500) }).catch(() => undefined));
  }
  const st = view.storyteller;
  const { progress } = view;
  // П1 (#2064, флаг narrator_link): ссылка рассказчику — сразу к вопросам, родным — на книгу
  const narratorLink = Boolean(storyteller) && flagFor("narrator_link", ctx);
  const secondBookHref = secondBookPayer ? `/start?from=${encodeURIComponent(token)}` : "/start";

  const top = (
    <>
      {readOnly && (
        <p className={c.readerNote} data-testid="reader-note">
          {t("book.reader")}
        </p>
      )}
      {paid ? <PaidCard token={token} view={paid} t={t} cls={{ card: c.created, title: c.createdTitle, soft: c.soft, button: c.skipped }} /> : null}
      {printed && canPay ? (
        <section className={c.created} data-testid="hub-print">
          <h2 className={c.createdTitle}>{t("pf.order")}</h2>
          <PrintSteps state={printed.state} tracking={printed.tracking} carrier={printed.carrier} t={t} />
        </section>
      ) : null}
      {isNew && !readOnly && (
        <section id="invite" className={c.created}>
          <h2 className={c.createdTitle}>{t("book.created")}</h2>
          <p className={c.soft}>{t("book.created.text")}</p>
          <ShareLink token={token} title={family.name} narrator={narratorLink} />
        </section>
      )}
      {askNext && <NextBook familyId={family.id} name={storyteller?.name ?? family.name} href={secondBookHref} discountPct={secondBookOffer ? SECOND_BOOK_PCT : null} />}
      {st && storyteller ? (
        <section className="flex items-center gap-4">
          <StorytellerPhoto token={token} name={st.name} photo={photo} editable={!readOnly} />
          {/* #2146: слово длиннее экрана переносится, а не растягивает страницу */}
          <div className="flex min-w-0 flex-col wrap-anywhere">
            <p className={c.name}>{st.name}</p>
            {view.ko && st.nameKo && (
              <p className={c.nameKo} lang="ko">
                {st.nameKo}
              </p>
            )}
            <p className={c.meta}>{[st.years, st.birthPlace].filter(Boolean).join(" · ")}</p>
          </div>
        </section>
      ) : null}
      <section>
        {editions ? (
          <EditionProgress
            token={token}
            covered={progress.covered}
            state={editions}
            readOnly={readOnly}
            canPay={canPay}
            v3={v3}
            added={addedLeft(editions.from, editions.current, recordedPacks(family.culture_packs), new Set(fv.stories.flatMap((s) => (s.question_id ? [s.question_id] : []))))}
          />
        ) : (
          <BlockProgress covered={progress.covered} />
        )}
        <p className={c.count}>
          {progress.bookCount ? t("book.readyCount", { n: progress.bookCount }) : t("book.storiesCount", { n: progress.stories })}
          {family.gift_date ? t("book.giftBy", { date: new Date(family.gift_date).toLocaleDateString(locale === "ru" ? "ru-RU" : locale, { day: "numeric", month: "long" }) }) : ""}
        </p>
      </section>
      {readOnly ? null : storyteller && welcome ? (
        <WelcomeLink href={`/record/${token}`} data-testid="continue-record" className={c.cta}>
          {t("book.recordFirst")}
        </WelcomeLink>
      ) : storyteller ? (
        <Link href={`/record/${token}`} data-testid="continue-record" className={c.cta}>
          {/* 1B: после вехи — «Дополнить рассказ» (экран выбора главы из 1A) */}
          {view.loop?.complete ? t("book.addStory") : progress.stories > 0 ? t("record.continue") : t("book.recordFirst")}
        </Link>
      ) : null}
      {/* #894: пропущенное можно записать в любой момент — по главе или по вопросу */}
      {/* 1B: после вехи, если есть пропущенные главы, — «Записать пропущенную главу» (тот же список ?skipped=1) */}
      {!readOnly && storyteller && view.loop && view.loop.skippedQuestions.length > 0 ? (
        <Link href={`/record/${token}?skipped=1`} data-testid="answer-skipped" className={c.skipped}>
          {skippedButtonText(view.loop, locale)}
        </Link>
      ) : null}
      {/* поля баннеров — свои (они стояли над книгой): снимаем поля хаба; пусто — места не занимает */}
      {notices ? <div className="-mx-5 -mt-6 empty:hidden sm:-mx-8">{notices}</div> : null}
    </>
  );

  const secondBook = hasPaidBook && !readOnly && (
    <Link href={secondBookHref} data-testid="second-book" data-offer={secondBookOffer ? "discount" : "none"} className={c.second}>
      <span className="flex flex-col">
        <span className="font-semibold">{t("book.second.title")}</span>
        {secondBookOffer && <span className={c.cardNote}>{t("book.second.note", { pct: SECOND_BOOK_PCT })}</span>}
      </span>
      <span className="text-seal">→</span>
    </Link>
  );
  const abroad = readOnly || !storyteller ? null : await crossBorderAsk(family);
  const bottom = (
    <>
      {printPrice && canPay && progress.bookCount ? <PrintEntry token={token} from={lowestFrom(printPrice)} t={t} className={c.second} noteCls={c.cardNote} /> : null}
      {audiobook ? (
        <Link href={`/f/${token}/audiobook`} className={c.second} data-testid="hub-audiobook" data-state={audiobook}>
          <span className="flex flex-col">
            <span className="font-semibold">{t("abu.title")}</span>
            <span className={c.cardNote}>{t(audiobook === "ready" ? "abu.hub.note.ready" : audiobook === "confirm" && !readOnly ? "abu.hub.note.confirm" : "abu.hub.note.wait")}</span>
          </span>
          <span className="text-seal">→</span>
        </Link>
      ) : null}
      {gift ? (
        <Link href={`/extras/${token}/little-story`} className={c.gift}>
          <span className="flex flex-col">
            <span className="font-semibold">{t("book.gift.title")}</span>
            <span className={c.cardNote}>{gift.complete ? t("book.gift.ready") : t("book.gift.later", { left: completionLeftText(gift, locale) })}</span>
          </span>
          <span className="text-seal">{gift.complete ? t("book.gift.open") : "→"}</span>
        </Link>
      ) : null}
      {langSheet ? (
        <AddLangSheet
          token={token}
          priceKzt={langPrice ?? LANG_EXTRA_KZT}
          view={addLangView({
            bookLangs: familyBookLangs(family), // langSheet: lang_kk и book_any_lang включены (проверка выше)
            flags: { kk: true, any: true, tr: familyLangFlags(family).tr },
            spokenLangs: storyteller?.spoken_langs ?? [],
            packs: family.culture_packs ?? [],
          })}
        />
      ) : readOnly ? null : langChange ? (
        <BookLangs
          token={token}
          current={baseChoiceOf(showLangs)}
          change={{
            locked,
            extras: extraBookLangs(family).map((l) => LANG_UI[l].name),
            offers: canPay ? addLangOffers(showLangs, langPrice, familyLangFlags(family)) : [],
            // #1932: пара семьи видна всегда, прежняя — чтобы вернуться
            rows: bookLangRows(showLangs, locked || !anyLang ? [] : await earlierBookLangs(family.id), familyLangFlags(family)),
          }}
          compact
        />
      ) : (
        langKk && <BookLangs token={token} current={choiceOf(showLangs)} />
      )}
      {secondBook && (askNext ? <UnlessNextBook familyId={family.id}>{secondBook}</UnlessNextBook> : secondBook)}
      {!isNew && !readOnly && (
        <section id="invite" className={c.invite}>
          <p className={c.soft}>{t("book.invite")}</p>
          <ShareLink token={token} title={family.name} narrator={narratorLink} />
        </section>
      )}
      {/* #1715 (флаг consent_v3): второе согласие — дать или отозвать */}
      {abroad && (
        <Link href={`/consent/${token}`} className={c.second} data-testid="hub-abroad" data-state={abroad.state}>
          <span className="flex flex-col">
            <span className="font-semibold">{t("consent.abroad.title")}</span>
            <span className={c.cardNote}>{t(`consent.abroad.card.${abroad.state}`)}</span>
          </span>
          <span className="text-seal">→</span>
        </Link>
      )}
      <PolicyFooter from={`/f/${token}`} label={t("policy.link")} />
    </>
  );

  // #1206 (багфикс, без флага): читатель — без плиток «Пригласить родных» и покупок (components/book/hub-tiles.ts)
  return v3 ? (
    <BookHubV3 view={rows.view} caps={caps} top={top} bottom={bottom} locale={locale} reader={readOnly} kin={rows.kin} />
  ) : (
    <BookHub view={rows.view} caps={caps} top={top} bottom={bottom} locale={locale} reader={readOnly} kin={rows.kin} />
  );
}

/** Фото рассказчика: с древа (#414), иначе со /start. */
async function storytellerPhoto(fv: FamilyView): Promise<string | null> {
  const { family, storyteller } = fv;
  if (!storyteller) return null;
  const treePhoto = await entityPhotoPath(family.id, storyteller.entity_id).catch(() => null);
  if (treePhoto) return (await photoUrls([treePhoto]).catch(() => ({}) as Record<string, string>))[treePhoto] ?? null;
  return storyteller.photo_url ? getFamilyStore().photoUrl(storyteller.photo_url) : null;
}
