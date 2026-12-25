import type { Metadata } from "next";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import Link from "next/link";
import { redirect } from "next/navigation";
import { loadChapter } from "@/lib/book/chapter";
import { AdditionBanner } from "@/components/chapter/AdditionBanner";
import { additionView } from "@/components/chapter/addition";
import { DraftEditor } from "@/components/draft/DraftEditor";
import { canWriteHere } from "@/lib/authz/server";
import { getFamilyByToken } from "@/lib/db/access";
import { flagFor } from "@/lib/source-flag";
import { familyBookLangsById, familyShowLangs } from "@/lib/pipeline/book-langs";
import { langUi, shownBookLangs } from "@/lib/pipeline/langs";
import { retranslateNoticeIn } from "@/lib/i18n/tails";
import { BookTop } from "@/components/account-nav/BookFrame";
import { LinkNotFound } from "../../_ui/LinkNotFound";
import { isNativeStory, storyLang, storyTextFor, storyTextIn } from "@/lib/book/texts";
import type { BookLang } from "@/lib/types";
import { getT } from "@/lib/i18n/server";
import { langOwnName } from "@/lib/book/display";
import { secondLang } from "@/lib/pipeline/langs";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("dr.meta"), robots: { index: false, follow: false } };
}

// Правка черновика /draft/<storyId>?token=<токен семьи>: заголовок, цитата, текст RU.
// После сохранения перевод (второй язык книги) пересобирается сам (PATCH /api/stories/:id/edit).
// #299 / #245: текст RU — из story_texts (loadChapter), подпись про перевод — по языкам книги семьи.
// #411: «… перевод соберётся заново» перед сохранением — по языкам книги (докупленный — с флагом lang_change, как словарь).
// #412 (флаг family_review): цитата и предложение в тексте правятся вместе.
export default async function DraftPage({
  params,
  searchParams,
}: {
  params: Promise<{ storyId: string }>;
  searchParams: Promise<{ token?: string; t?: string; was?: string; now?: string; where?: string; lang?: string; add?: string }>;
}) {
  const { storyId } = await params;
  const sp = await searchParams;
  const { t, locale } = await getT();
  const token = sp.token ?? sp.t;
  if (!token) return <LinkNotFound />;

  const data = await loadChapter(storyId, { token });
  if (!data) return <LinkNotFound token={token} />;
  const { story, family } = data;
  if (story.parent_story_id) redirect(`/draft/${story.parent_story_id}?token=${encodeURIComponent(token)}`);

  const chapterUrl = `/chapter/${story.id}?token=${encodeURIComponent(token)}`;
  // #1968: читатель править не может — вместо формы, которая откажет при сохранении, сразу рассказ
  if (!(await canWriteHere(token, story.family_id))) redirect(chapterUrl);
  const fam = (await getFamilyByToken(token))?.family ?? null;
  const all = fam ? familyShowLangs(fam) : await familyBookLangsById(story.family_id);
  // Л4e (#1322): история на языке рассказа — правка на любом её языке (?lang=…), по умолчанию — первый язык книги с текстом;
  // русской истории — как было (text_ru)
  const rows = data.texts ?? [];
  const native = isNativeStory(story, rows) ? (storyTextIn(story, rows, sp.lang as BookLang) ?? storyTextFor(story, rows, all)) : null;
  const editable = Boolean(story.text_ru || native?.text) && story.status !== "transcribing" && story.status !== "editing";
  const initial = native ? { title: native.title ?? "", quote: native.quote ?? "", text_ru: native.text ?? "" } : { title: story.title ?? "", quote: story.quote ?? "", text_ru: story.text_ru ?? "" };
  // #1996: ждёт поздний ответ — вписали его руками, плашка уходит
  const addition = additionView(story, { edited: false, hasText: Boolean(initial.text_ru) });
  const ui = langUi(all);
  const shown = all.length > 2 ? shownBookLangs(all, flagFor("lang_change", { familyId: story.family_id, labs: fam?.labs ?? null, source: fam?.source ?? "family" })) : all;
  // #772 (флаг book_nav): «Как в главе «…»» со страницы «Решения» — подсказка значения; сами текст не правим
  const hint = draftHintOf(sp);

  return (
    <>
    <BookTop token={token} />
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6 md:px-8 md:py-10">
      <nav className="flex items-center justify-between gap-4">
        <Link href={chapterUrl} className="inline-flex min-h-12 items-center text-ink-soft underline-offset-4 hover:underline">
          {t("dr.back")}
        </Link>
        <Link href={`/f/${token}`} className="inline-flex min-h-12 items-center text-sm text-muted underline-offset-4 hover:underline">
          {family.name}
        </Link>
      </nav>

      <header className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl leading-tight">{t("dr.title")}</h1>
        <p className="text-elder text-ink-soft">
          {ui ? t("dr.leadTr", { lang: locale === "ru" ? ui.name : langOwnName(secondLang(all)!) }) : t("dr.lead")}
        </p>
      </header>

      <AdditionBanner story={story} token={token} place="draft" texts={rows} />

      {hint ? (
        <p data-testid="draft-hint" className={cardCls("paper", "none", "px-4 py-3 text-elder text-ink-soft", "border-jade/50")}>
          {t("dr.hint", { was: hint.was, where: hint.where, now: hint.now })}
        </p>
      ) : null}

      {editable ? (
        <DraftEditor
          storyId={story.id}
          token={token}
          chapterUrl={chapterUrl}
          initial={initial}
          lang={native?.lang ?? null}
          sources={[story.transcript ?? ""].filter(Boolean)}
          notice={native && native.lang !== storyLang(story, rows) ? null : retranslateNoticeIn(locale, shown)} // Ф2 (#1450): и на языке интерфейса
          linkQuote
          addition={addition ? { answer: addition.answer, byHand: sp.add === "1" } : null}
        />
      ) : (
        <section className={cardCls("deep", "lg", "flex flex-col gap-4")}>
          <p className="text-elder">{t("dr.wait")}</p>
          <Link href={chapterUrl} className={buttonCls("primary", "lg", `button w-full ${MAIN}`)}>
            {t("dr.open")}
          </Link>
        </section>
      )}
    </main>
    </>
  );
}

/** #772: подсказка «Как в главе «…»» из адреса — только короткие строки; без полей — нет подсказки. */
function draftHintOf(sp: { was?: string; now?: string; where?: string }): { was: string; now: string; where: string } | null {
  const clean = (v: string | undefined) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "");
  const was = clean(sp.was);
  const now = clean(sp.now);
  const where = clean(sp.where);
  if (!was || !now || !where || [was, now, where].some((v) => v.length > 80)) return null;
  return { was, now, where };
}
