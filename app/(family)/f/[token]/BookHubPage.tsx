// U1 (#770, флаг book_nav): страница семьи /f/<токен> — короткий хаб книжного модуля. Шапка семьи (фото, годы),
// прогресс и «Продолжить запись», оглавление со статусами, плитки (components/book/BookHub). Текстов глав здесь нет —
// глава открывается своей страницей. Модель — loadBookView(familyId, { audience: "family" }); без флага — прежняя страница.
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
import { flag } from "@/lib/flags";
import { flagFor } from "@/lib/source-flag";
import { addLangOffers, baseChoiceOf, langsLocked } from "@/lib/payments/langs";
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
  consentOn,
  welcome = false,
}: {
  token: string;
  family: FamilyView;
  isNew: boolean;
  consentOn: boolean;
  /** Чат G3 (флаг welcome_intro, #840): впереди приветствие рассказчика — ссылка разблокирует звук в жесте */
  welcome?: boolean;
}) {
  const { family, storyteller } = fv;
  const ctx = { familyId: family.id, labs: family.labs, source: family.source };
  const caps = capabilitiesFor("family");
  const tree = flag("family_tree", ctx);
  const langKk = flagFor("lang_kk", ctx);
  const langChange = langKk && flagFor("lang_change", ctx);
  const [view, photo, gift] = await Promise.all([
    loadBookView(family.id, { audience: "family", family: fv }),
    storytellerPhoto(fv, tree),
    storyteller && flag("little_story", ctx) ? loadBookCompletion(family, storyteller.id).catch(() => null) : null,
  ]);
  if (!view) return null;
  // перевод «Рецепта семьи» на второй язык книги — своей функцией после ответа страницы (как прежняя страница)
  if (view.pendingRecipes) {
    const origin = await requestOrigin();
    after(() => fetch(`${origin}/f/${encodeURIComponent(token)}/recipe`, { method: "POST", signal: AbortSignal.timeout(2_500) }).catch(() => undefined));
  }
  const st = view.storyteller;
  const needConsent = storyteller && !storyteller.consent_at && !consentOn;
  const { progress } = view;

  const top = (
    <>
      {isNew && (
        <section id="invite" className={`flex scroll-mt-4 flex-col gap-3 ${cardCls("paper", "md", "", "border-jade/40")}`}>
          <h2 className="font-serif text-2xl">Книга создана ✓</h2>
          <p className="text-ink-soft">Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля.</p>
          <ShareLink token={token} title={family.name} />
        </section>
      )}
      {st && storyteller ? (
        <section className="flex items-center gap-4">
          <StorytellerPhoto token={token} name={st.name} photo={photo} editable={tree} />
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
      {needConsent ? (
        <div className="flex flex-col gap-2">
          <Link href={`/consent/${token}`} className={cta}>
            Начать: согласие на запись
          </Link>
          <p className="text-center text-sm text-muted">Один короткий шаг перед первым рассказом — меньше минуты.</p>
        </div>
      ) : storyteller && welcome ? (
        <WelcomeLink href={`/record/${token}`} data-testid="continue-record" className={cta}>
          Записать первый рассказ
        </WelcomeLink>
      ) : storyteller ? (
        <Link href={`/record/${token}`} data-testid="continue-record" className={cta}>
          {/* 1B (флаг record_loop): после вехи — «Дополнить рассказ» (экран выбора главы из 1A) */}
          {view.loop?.complete ? "Дополнить рассказ" : progress.stories > 0 ? "Продолжить запись" : "Записать первый рассказ"}
        </Link>
      ) : null}
      {/* #894 (флаг record_loop): пропущенное можно записать в любой момент — по главе или по вопросу */}
      {/* 1B: после вехи, если есть пропущенные главы, — «Записать пропущенную главу» (тот же список ?skipped=1) */}
      {!needConsent && storyteller && view.loop && view.loop.skippedQuestions.length > 0 ? (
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
      {langChange ? (
        <BookLangs
          token={token}
          current={baseChoiceOf(effectiveBookLangs(family, true))}
          change={{ locked: langsLocked(fv.stories), extras: extraBookLangs(family).map((l) => LANG_UI[l].name), offers: addLangOffers(effectiveBookLangs(family, true)) }}
          compact
        />
      ) : (
        langKk && <BookLangs token={token} current={choiceOf(effectiveBookLangs(family, true))} />
      )}
      {!isNew && (
        <section id="invite" className="flex scroll-mt-4 flex-col gap-3 border-t border-line pt-5">
          <p className="text-ink-soft">Пригласить родных записывать вместе:</p>
          <ShareLink token={token} title={family.name} />
        </section>
      )}
      {consentOn && <PolicyFooter from={`/f/${token}`} />}
    </>
  );

  return <BookHub view={view} caps={caps} top={top} bottom={bottom} />;
}

/** Фото рассказчика — как на прежней странице: с древа (#414), иначе со /start. */
async function storytellerPhoto(fv: FamilyView, tree: boolean): Promise<string | null> {
  const { family, storyteller } = fv;
  if (!storyteller) return null;
  const treePhoto = tree ? await entityPhotoPath(family.id, storyteller.entity_id).catch(() => null) : null;
  if (treePhoto) return (await photoUrls([treePhoto]).catch(() => ({}) as Record<string, string>))[treePhoto] ?? null;
  return storyteller.photo_url ? getFamilyStore().photoUrl(storyteller.photo_url) : null;
}
