import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { canWriteHere, payGate } from "@/lib/authz/server";
import { crossBorderAsk, crossBorderBlocks, recordingAllowed } from "@/lib/consent";
import { recordLoopView } from "@/lib/book/view/load";
import { blockProgress, getFamilyByToken } from "@/lib/db/access";
import { flagFor } from "@/lib/source-flag";
import { after } from "next/server";
import { familyShowLangs } from "@/lib/pipeline/book-langs";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";
import { markWelcome, storyLocaleFor, welcomeState } from "@/lib/welcome/server";
import { getT } from "@/lib/i18n/server";
import { LinkNotFound } from "../../_ui/LinkNotFound";
import { ReportProblem } from "@/components/feedback/ReportProblem";
import { RecordChooser } from "./RecordChooser";
import { recipeState } from "@/lib/interview/recipe-server";
import { RecordFlow, type RecordTarget } from "./RecordFlow";
import { Welcome } from "./Welcome";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { shortFamilyId } from "@/lib/observability/scrub";
import { ClientFamily } from "@/app/_ui/ClientFamily";
import { REC_V3 } from "@/components/recorder/record-v3";
import { RecordShellV3 } from "@/components/recorder/RecordShellV3";
import { AccountNav } from "@/components/account-nav/AccountNav";
import { RecordBook } from "@/components/account-nav/BookFrame";
import { flag } from "@/lib/flags";
import { designV3For } from "@/lib/flags/preview";
import { kkQuestionVoice, tellsInKkOnly } from "@/lib/voice/kk";
import { spokenChoicesV3, spokenOnFrom } from "@/lib/interview/start-choices";
import { askVoiced, isNativeAskLang, isTextOnlyAskLang, recordAskLang } from "@/lib/voice/lang-voice";
import { startVoiceSamples } from "@/app/(family)/start/voice-samples";
import { QuestionLangChip } from "./QuestionLangChip";
import { chipVoicedLangs, spokenIdOf } from "./question-lang";
import { OwnerPaysWall } from "./PaywallCard";
import { StoryLocale } from "./StoryLocale";
import { familyEditionState } from "../../_ui/edition-server";
import { editionCards } from "@/components/edition/edition-view";
import { phrase } from "@/lib/interview/phrases";
import { atCenter } from "@/lib/centers/row";
import { photoStoryFor } from "@/lib/photos/story/server";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("record.meta.title")} · ${t("brand")}`, robots: { index: false, follow: false } };
}

// Экран записи по вопросам.
// #577: согласие любого вида (галочка или голосовое); нет — запасной экран /consent/<токен>?next=record.
// Чат G3 (#840): у семьи без историй — приветствие рассказчика, «К первому вопросу» → сюда же с ?welcome=done.
// #951 (чат Т1): согласие — первый экран; приветствие только после него (семья без согласия уходит на /consent
// до приветствия, после галочки /consent?next=record возвращает сюда, и тогда показывается приветствие).
export default async function RecordPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ welcome?: string; block?: string; q?: string; skipped?: string; resume?: string }>;
}) {
  const { token } = await params;
  await toFamilyRegion(token, `/record/${token}`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const sp = await searchParams;
  const view = await getFamilyByToken(token);
  if (!view || !view.storyteller) return <LinkNotFound token={token} />;
  // Д3a, #1222 (флаг design_v3): все экраны этого адреса — тёмные v3. Без флага — разметка как была.
  const v3 = await designV3For(view.family);
  // Т10 (#1099, флаг accounts_v1): читатель книгу читает и слушает — записи у него нет (сервер и так отвечает 403 на запись)
  if (!(await canWriteHere(token, view.family.id))) {
    const { t } = await getT();
    if (v3) {
      return (
        <RecordShellV3 data-testid="reader-no-record" className={`${REC_V3.main} justify-center`} nav={<AccountNav family={view.family} token={token} />}>
          <h1 className={REC_V3.h1}>{t("record.reader.title")}</h1>
          <p className={REC_V3.text}>{t("record.reader.text")}</p>
          <Link href={`/f/${token}`} className={REC_V3.primary}>
            {t("nav.toBook")}
          </Link>
        </RecordShellV3>
      );
    }
    return (
      <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-5 px-6 py-12" data-testid="reader-no-record">
        <h1 className="font-serif text-3xl">{t("record.reader.title")}</h1>
        <p className="text-elder text-ink-soft">
          {t("record.reader.text")}
        </p>
        <Link href={`/f/${token}`} className="button flex min-h-12 items-center justify-center rounded-button bg-seal px-6 py-4 font-semibold text-paper">
          {t("nav.toBook")}
        </Link>
      </main>
    );
  }
  const st = view.storyteller;
  // #1715 (флаг consent_v3): книга хранится в Казахстане — без согласия на передачу за рубеж рассказ не расшифровать, сначала экран согласия
  if (!(await recordingAllowed(view, st)) || crossBorderBlocks(await crossBorderAsk(view.family))) redirect(`/consent/${token}?next=record`);
  // З1 (решение Данила 20.12, флаг interview_lang_full): экраны рассказчика — приветствие, запись, пропущенное — на языке
  // рассказа (ru, «ru,kk», «ru,koryo» — ru); null — флаг выключен, всё на языке интерфейса, как раньше
  const storyLoc = storyLocaleFor(view);
  const welcome = welcomeState(view);
  if (welcome.show) {
    if (sp.welcome !== "done") {
      return (
        <RecordBook token={token}>
          <StoryLocale locale={storyLoc}>
            <Welcome token={token} title={welcome.text.title} paragraphs={welcome.text.paragraphs} autoplay={welcome.autoplay} v3={v3} />
          </StoryLocale>
        </RecordBook>
      );
    }
    // «К первому вопросу» нажали, а запись с телефона не дошла — повторяем на сервере
    const familyId = view.family.id;
    after(() => markWelcome(familyId, "done").catch((e: unknown) => console.warn("[welcome] done:", e instanceof Error ? e.message : e)));
  }

  // #894: книга записана — «Дополнить рассказ / выбрать главу» и «Ответить на пропущенное» вместо
  // первого «пустого» вопроса; ?skipped=1 — список пропущенного и до конца книги. Выбор (?block, ?q) — запись с него;
  // ?resume=1 — продолжить открытую сессию (после выбора экран сам меняет адрес на него: перезагрузка не начинает заново).
  const target = recordTarget(sp);
  // Д8b (флаг family_recipe_v2): книга записана — приглашение «Запишите рецепт семьи?» (выбор и экран «Спасибо»)
  // — пока рецептов меньше трёх или один не дописан; сбой чтения — без приглашения
  const center = await atCenter(view.family);
  const recipeOn =
    flagFor("family_recipe_v2", { familyId: view.family.id, labs: view.family.labs ?? null, source: view.family.source }) &&
    !center &&
    (await recipeState(view.family.id, view.stories, st.id)
      .then((r) => Boolean(r.ask || r.canMore))
      .catch(() => false));
  const photoStory = v3 && !center && photoStoryFor(view.family); // Ф2 (флаг photo_story_v1): рассказ по снимку
  if (!target && sp.resume !== "1") {
    const uiLocale = (await getT()).locale;
    let loop = await recordLoopView(view, uiLocale).catch(() => null);
    // З1: «Ответить на пропущенное» — экран рассказчика: тексты петли и экрана — на языке рассказа
    const skippedLoc = loop && !loop.complete && sp.skipped === "1" && storyLoc && storyLoc !== uiLocale ? storyLoc : undefined;
    if (skippedLoc) loop = await recordLoopView(view, skippedLoc).catch(() => loop);
    // Л5a (#1362): приглашение рецепта — на языке вопросов рассказчика (ko / en / uk; ТР4 — tr), если у языка есть голос
    const chooserAsk = recordAskLang(st.spoken_langs, (f) => flagFor(f, { familyId: view.family.id, labs: view.family.labs ?? null, source: view.family.source }));
    const recipeLang = isNativeAskLang(chooserAsk) && askVoiced(chooserAsk) ? chooserAsk : undefined;
    if (loop && (loop.complete || (sp.skipped === "1" && loop.skippedQuestions.length > 0)))
      return (
        <RecordBook token={token}>
          <RecordChooser
            token={token}
            name={st.name}
            loop={loop}
            v3={v3}
            recipe={recipeOn && loop.complete}
            {...(recipeLang ? { recipeLang } : {})}
            {...(photoStory && loop.complete ? { photoStory: true } : {})}
            {...(skippedLoc ? { locale: skippedLoc } : {})}
            nav={<AccountNav family={view.family} token={token} />}
          />
        </RecordBook>
      );
  }

  // Д9: казахская строка под вопросом — рассказчик говорит по-казахски; казахский голос — только «По-казахски» и готовые клипы
  const showKk = flagFor("spoken_kk", { familyId: view.family.id, labs: view.family.labs ?? null, source: view.family.source }) && (st.spoken_langs ?? []).includes("kk");
  const kkVoice = showKk && tellsInKkOnly(st.spoken_langs) ? await kkQuestionVoice().catch(() => undefined) : undefined;

  // Л1d (флаг lang_live): чип «Вопросы: <язык> ▾» — язык вопросов меняется со следующего вопроса; варианты — как на /start
  const langCtx = { familyId: view.family.id, labs: view.family.labs ?? null, source: view.family.source };
  const chipChoices = v3 && flagFor("lang_live", langCtx) ? spokenChoicesV3(spokenOnFrom((f) => flagFor(f, langCtx))) : null;
  // Л4c (#1352): ▶ образцы в листе — первый вопрос банка с готовым клипом библиотеки. З1 (#5): языки — из реестра (голос
  // вопросов есть, флаг spoken_<язык> включён), а не жёстким списком: у ko есть ▶ и нет пометки «вопросы будут текстом»
  // А2-доп: startVoiceSamples — образцы всех языков с голосом (реестр), тот же источник, что ▶ на /start
  const sampleLangs = chipVoicedLangs((f) => flagFor(f, langCtx), chipChoices).filter((l) => askVoiced(l));
  const voiceSamples = chipChoices ? await startVoiceSamples() : {};
  const langChip = chipChoices ? (
    <QuestionLangChip
      token={token}
      storytellerId={st.id}
      spoken={spokenIdOf(st.spoken_langs)}
      choices={chipChoices}
      voice={voiceSamples}
      // Л4c → З1 (#5): у языков с голосом (реестр) — без образца пометки «вопросы будут текстом» нет
      voiced={sampleLangs}
      v3
    />
  ) : null;

  // Л2d → Л4c (#1352): вопросы на языке рассказа (движок переводит их при interview_lang_full и флаге языка) — голосом:
  // клипы библиотеки на этом языке, остальное живым синтезом, как у ru. Только текстом — когда у языка голоса нет (реестр).
  const askLang = recordAskLang(st.spoken_langs, (f) => flagFor(f, langCtx));
  const nativeAsk = isNativeAskLang(askLang) ? askLang : null;
  // ТР2 (#1540) → ТР4: tr — вопросы на турецком голосом, как en / uk (TEXT_ONLY_ASK_LANGS теперь пуст — для следующего языка)
  const textOnly = (nativeAsk !== null && !askVoiced(nativeAsk)) || isTextOnlyAskLang(askLang);

  // #1897: у книги есть владелец, а открыл её рассказчик по ссылке — стена без цен и версий, на языке рассказчика (payIn не нужен).
  // «Отправить семье» — пока нет письма владельцу «Корни готовы» (mail_lifecycle).
  const gate = await payGate(token, view.family.id);
  const ownerPays = gate.ok ? null : { masked: gate.masked, shareTitle: flag("mail_lifecycle") ? null : view.family.name, ...(flagFor("narrator_link", langCtx) ? { finish: true } : {}) };

  // В1d (флаг book_editions): версии ещё нет — стена оплаты после «Корней» показывает три версии книги
  const editionState = ownerPays ? null : await familyEditionState(view.family);
  const editionWall = editionState && !editionState.current ? editionCards(editionState, view.family.culture_packs ?? []) : null;

  // #1677 (решение Данила 21.12): стену оплаты читает плательщик — она на языке интерфейса; без interview_lang_full — как было
  const payLocale = storyLoc && !ownerPays ? (await getT()).locale : null;

  // Д3a (флаг design_v3): экран записи v3 — RecordFlow рисует тёмный экран с шапкой семьи сам; «Сообщить о проблеме» — ниже,
  // на светлой полосе (форма в прежних светлых токенах). Без флага — разметка как была.
  return (
    <>
      <ClientFamily id={shortFamilyId(view.family.id)} />
      {/* Р2б (флаг books_nav): в ту ли книгу запись — до экрана записи; вопрос — на языке интерфейса */}
      <RecordBook token={token}>
      <OwnerPaysWall info={ownerPays}>
      <StoryLocale locale={storyLoc}>
      <RecordFlow
      // Р2б: другой рассказчик — другой экран записи: вопрос, запись и сессия одной книги в другую не переходят
      key={st.id}
      v3={v3}
      token={token}
      {...(target ? { target } : {})}
      familyId={view.family.id}
      storyteller={{ id: st.id, name: st.name }}
      initialCovered={blockProgress(view.stories, st.id).covered}
      answeredQuestionIds={answeredQuestionIds(view.stories, st.id)}
      showKo={familyShowLangs(view.family).includes("ko")}
      // #553: казахская строка под вопросом — рассказчик говорит по-казахски (флаг spoken_kk; киоск и центр — правило источника)
      showKk={showKk}
      {...(kkVoice ? { kkVoice } : {})}
      {...(recipeOn ? { recipeInvite: true } : {})}
      {...(photoStory ? { photoStory: true } : {})}
      {...(langChip ? { langChip } : {})}
      // #816: «Готово» само отправляет рассказ (10 секунд на «Отменить»)
      {...(flagFor("send_on_done", langCtx) ? { autoSend: true } : {})}
      {...(editionWall ? { editionWall } : {})}
      {...(payLocale ? { payIn: { locale: payLocale, text: phrase("paywall:locked", payLocale) } } : {})}
      // Л2d: рассказ на языке без голоса — вопросы только текстом; Л4c: ko / en / uk (ТР4 — tr) с голосом — речь на этом языке
      {...(textOnly ? { textOnly: true } : nativeAsk ? { askLang: nativeAsk } : {})}
      />
      </StoryLocale>
      </OwnerPaysWall>
      </RecordBook>
      {/* Л3 (#1185, флаг accounts_v1): «Сообщить о проблеме» под записью; киоску не показываем — там волонтёр рядом */}
      {center ? null : v3 ? (
        <div className="bg-paper pt-6" data-testid="record-v3-feedback" data-design="v3">
          <ReportProblem page="record" token={token} />
        </div>
      ) : (
        <ReportProblem page="record" token={token} />
      )}
    </>
  );
}

/** Вопросы, на которые у рассказчика уже есть основные рассказы (новая сессия их пролистывает). */
function answeredQuestionIds(stories: readonly { storyteller_id: string; parent_story_id?: string | null; question_id?: string | null }[], storytellerId: string): string[] {
  const mine = stories.filter((s) => s.storyteller_id === storytellerId && !s.parent_story_id);
  return [...new Set(mine.map((s) => s.question_id).filter((q): q is string => Boolean(q)))];
}

/** #894: выбор семьи из адреса — глава (?block, с ?skipped=1 — её пропущенное) или один вопрос (?q). */
function recordTarget(sp: { block?: string; q?: string; skipped?: string }): RecordTarget | null {
  const block = sp.block && (LIFE_BLOCKS as readonly string[]).includes(sp.block) ? (sp.block as LifeBlock) : undefined;
  const questionId = sp.q && /^[a-z0-9-]{1,60}$/.test(sp.q) ? sp.q : undefined;
  if (!block && !questionId) return null;
  return { ...(block ? { block } : {}), ...(questionId ? { questionId } : {}), ...(block && sp.skipped === "1" ? { skipped: true } : {}) };
}
