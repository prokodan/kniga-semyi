// #894 (флаг record_loop): книга записана — вместо первого «пустого» вопроса семья выбирает сама: дополнить рассказ
// (любая глава) или ответить на пропущенное — всё по главе или один вопрос (мисклик, передумали). Выбор уходит в
// /record/<токен>?block=… / ?q=… — движок начинает новую сессию с него (lib/interview/engine.ts, StartTarget).
// Серверный компонент, без базы: модель петли записи считает страница (lib/book/view/load.ts → recordLoopView).
import Link from "next/link";
import { getT } from "@/lib/i18n/server";
import { makeT } from "@/lib/i18n/translate";
import type { Locale } from "@/lib/i18n/locales";
import { BLOCKS } from "@/content/questions/blocks";
import { AppHeader } from "@/components/ui/AppHeader";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { Chevron } from "@/components/ui/Disclosure";
import { groupListCls, groupRowCls } from "@/components/ui/GroupList";
import { REC_V3 } from "@/components/recorder/record-v3";
import type { ReactNode } from "react";
import { RecordShellV3 } from "@/components/recorder/RecordShellV3";
import { skippedLabel } from "@/lib/book/view/build";
import type { RecordLoopView } from "@/lib/book/view/types";
import { RecipeInvite } from "./RecipeInvite";
import { PhotoStoryInvite } from "./PhotoStoryInvite";

const row = `press ${groupRowCls("md")} active:bg-paper-deep`;

export async function RecordChooser({
  token,
  name,
  loop,
  v3 = false,
  recipe = false,
  recipeLang,
  photoStory = false,
  nav = null,
  locale: storyLoc,
}: {
  token: string;
  name: string;
  loop: RecordLoopView;
  v3?: boolean;
  /** Д8b (флаг family_recipe_v2): приглашение записать рецепт семьи */
  recipe?: boolean;
  /** Л5a (#1362): язык вопросов рассказчика (ko / en / uk) — приглашение на нём */
  recipeLang?: "ko" | "en" | "uk" | "tr";
  /** Ф2 (флаг photo_story_v1, вид v3): приглашение рассказать по снимку */
  photoStory?: boolean;
  /** А-шапка (#1663, флаг account_nav): правый край шапки — книга записана, это не экран интервью */
  nav?: ReactNode;
  /** З1 (флаг interview_lang_full): «Ответить на пропущенное» — экран рассказчика, на языке рассказа. Не задан — язык интерфейса. */
  locale?: Locale;
}) {
  const t = encodeURIComponent(token);
  const { t: tr, locale } = storyLoc ? { t: makeT(storyLoc), locale: storyLoc } : await getT();
  const skipped = skippedLabel(locale); // Л6b (#1363): подпись «пропущено» — на языке интерфейса
  const skippedBy = BLOCKS.map((b) => ({ ...b, questions: loop.skippedQuestions.filter((q) => q.block === b.id) })).filter((b) => b.questions.length > 0);
  // #1222 (флаг design_v3): тот же экран в виде v3 — те же ссылки, порядок и data-testid. Без флага — разметка ниже.
  if (v3) {
    const chevron = (
      <span className={REC_V3.chevron}>
        <Chevron />
      </span>
    );
    return (
      <RecordShellV3 data-testid="record-chooser" nav={nav}>
        <Link href={`/f/${t}`} className={REC_V3.back}>
          {tr("nav.backToBook")}
        </Link>
        <header className="flex flex-col gap-3">
          <h1 className={REC_V3.h1}>{loop.complete ? tr("record.chooser.done") : tr("record.chooser.skipped")}</h1>
          <p className={REC_V3.text}>
            {loop.complete ? tr("record.chooser.doneText", { name }) : tr("record.chooser.skippedText", { left: loop.leftText })}
          </p>
        </header>
        {recipe && <RecipeInvite token={token} v3 {...(recipeLang ? { lang: recipeLang } : {})} />}
        {photoStory && <PhotoStoryInvite token={token} />}

        {skippedBy.length > 0 && (
          <section aria-labelledby="skipped-title" className="flex flex-col gap-3">
            <h2 id="skipped-title" className={REC_V3.blockTitle}>
              {tr("record.chooser.answerSkipped")}
            </h2>
            {skippedBy.map((b) => (
              <ul key={b.id} className={REC_V3.list} data-testid={`skipped-${b.id}`}>
                <li>
                  <Link href={`/record/${t}?block=${b.id}&skipped=1`} className={REC_V3.row} data-testid={`skipped-block-${b.id}`}>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-semibold">{b[locale] ?? b.ru}</span>
                      <span className="text-on-dark-muted">
                        {b.questions.length > 1 ? tr("record.chooser.answerAll", { n: b.questions.length }) : tr("record.chooser.answerOne")}
                      </span>
                    </span>
                    {chevron}
                  </Link>
                </li>
                {b.questions.length > 1 &&
                  b.questions.map((q) => (
                    <li key={q.id}>
                      <Link href={`/record/${t}?q=${encodeURIComponent(q.id)}`} className={REC_V3.row} data-testid={`skipped-q-${q.id}`}>
                        <span className="min-w-0 flex-1">{q.text ?? q.ru}</span>
                        {chevron}
                      </Link>
                    </li>
                  ))}
              </ul>
            ))}
          </section>
        )}

        {loop.complete && (
          <section aria-labelledby="more-title" className="flex flex-col gap-3">
            <h2 id="more-title" className={REC_V3.blockTitle}>
              {tr("record.chooser.add")}
            </h2>
            <ul className={REC_V3.list} data-testid="add-chapters">
              {BLOCKS.map((b) => (
                <li key={b.id}>
                  <Link href={`/record/${t}?block=${b.id}`} className={REC_V3.row} data-testid={`add-${b.id}`}>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span>{b[locale] ?? b.ru}</span>
                      {loop.skippedBlocks.includes(b.id) ? <span className="text-on-dark-muted italic">{skipped}</span> : null}
                    </span>
                    {chevron}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {!loop.complete && (
          <Link href={`/record/${t}?resume=1`} className={REC_V3.primary}>
            {tr("record.continue")}
          </Link>
        )}
        <Link href={`/f/${t}`} className={REC_V3.secondary}>
          {tr("nav.toBook")}
        </Link>
      </RecordShellV3>
    );
  }
  return (
    <main data-testid="record-chooser" className="mx-auto flex min-h-dvh max-w-xl flex-col gap-6 px-5 py-6">
      <AppHeader back={{ href: `/f/${t}`, label: tr("nav.backToBook") }} />
      <header className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl leading-tight font-semibold">{loop.complete ? tr("record.chooser.done") : tr("record.chooser.skipped")}</h1>
        <p className="text-ink-soft">
          {loop.complete
            ? tr("record.chooser.doneText", { name })
            : tr("record.chooser.skippedText", { left: loop.leftText })}
        </p>
      </header>
      {recipe && <RecipeInvite token={token} {...(recipeLang ? { lang: recipeLang } : {})} />}

      {skippedBy.length > 0 && (
        <section aria-labelledby="skipped-title" className="flex flex-col gap-3">
          <h2 id="skipped-title" className="text-xs font-medium tracking-widest text-muted uppercase">
            {tr("record.chooser.answerSkipped")}
          </h2>
          {skippedBy.map((b) => (
            <div key={b.id} className="flex flex-col gap-2">
              <ul className={groupListCls} data-testid={`skipped-${b.id}`}>
                <li>
                  <Link href={`/record/${t}?block=${b.id}&skipped=1`} className={row} data-testid={`skipped-block-${b.id}`}>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-semibold text-ink">{b[locale] ?? b.ru}</span>
                      <span className="text-sm text-ink-soft">{b.questions.length > 1 ? tr("record.chooser.answerAll", { n: b.questions.length }) : tr("record.chooser.answerOne")}</span>
                    </span>
                    <Chevron />
                  </Link>
                </li>
                {b.questions.length > 1 &&
                  b.questions.map((q) => (
                    <li key={q.id}>
                      <Link href={`/record/${t}?q=${encodeURIComponent(q.id)}`} className={row} data-testid={`skipped-q-${q.id}`}>
                        <span className="min-w-0 flex-1 text-ink">{q.text ?? q.ru}</span>
                        <Chevron />
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {loop.complete && (
        <section aria-labelledby="more-title" className="flex flex-col gap-3">
          <h2 id="more-title" className="text-xs font-medium tracking-widest text-muted uppercase">
            {tr("record.chooser.add")}
          </h2>
          <ul className={groupListCls} data-testid="add-chapters">
            {BLOCKS.map((b) => (
              <li key={b.id}>
                <Link href={`/record/${t}?block=${b.id}`} className={row} data-testid={`add-${b.id}`}>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-ink">{b[locale] ?? b.ru}</span>
                    {loop.skippedBlocks.includes(b.id) ? <span className="font-serif text-sm text-ink-soft italic">{skipped}</span> : null}
                  </span>
                  <Chevron />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!loop.complete && (
        <Link href={`/record/${t}?resume=1`} className={`button ${buttonCls("primary", "lg", `w-full ${MAIN}`)}`}>
          {tr("record.continue")}
        </Link>
      )}
      <Link href={`/f/${t}`} className={buttonCls("secondary", "md", "w-full")}>
        {tr("nav.toBook")}
      </Link>
    </main>
  );
}
