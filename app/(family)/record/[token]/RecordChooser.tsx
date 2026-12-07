// #894 (флаг record_loop): книга записана — вместо первого «пустого» вопроса семья выбирает сама: дополнить рассказ
// (любая глава) или ответить на пропущенное — всё по главе или один вопрос (мисклик, передумали). Выбор уходит в
// /record/<токен>?block=… / ?q=… — движок начинает новую сессию с него (lib/interview/engine.ts, StartTarget).
// Серверный компонент, без базы: модель петли записи считает страница (lib/book/view/load.ts → recordLoopView).
import Link from "next/link";
import { BLOCKS } from "@/content/questions/blocks";
import { AppHeader } from "@/components/ui/AppHeader";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { Chevron } from "@/components/ui/Disclosure";
import { groupListCls, groupRowCls } from "@/components/ui/GroupList";
import { SKIPPED_LABEL } from "@/lib/book/view/build";
import type { RecordLoopView } from "@/lib/book/view/types";

const row = `press ${groupRowCls("md")} active:bg-paper-deep`;

export function RecordChooser({ token, name, loop }: { token: string; name: string; loop: RecordLoopView }) {
  const t = encodeURIComponent(token);
  const skippedBy = BLOCKS.map((b) => ({ ...b, questions: loop.skippedQuestions.filter((q) => q.block === b.id) })).filter((b) => b.questions.length > 0);
  return (
    <main data-testid="record-chooser" className="mx-auto flex min-h-dvh max-w-xl flex-col gap-6 px-5 py-6">
      <AppHeader back={{ href: `/f/${t}`, label: "← К книге" }} />
      <header className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl leading-tight font-semibold">{loop.complete ? "Книга записана" : "Пропущенные вопросы"}</h1>
        <p className="text-ink-soft">
          {loop.complete
            ? `Спасибо, ${name}! Все главы записаны. Если захочется — можно дополнить любой рассказ или ответить на то, что пропустили.`
            : `Здесь вопросы, которые вы пропустили. Ответить можно на любой — или на всё в главе сразу. Запись продолжится с того места, где вы остановились: ${loop.leftText}.`}
        </p>
      </header>

      {skippedBy.length > 0 && (
        <section aria-labelledby="skipped-title" className="flex flex-col gap-3">
          <h2 id="skipped-title" className="text-xs font-medium tracking-widest text-muted uppercase">
            Ответить на пропущенное
          </h2>
          {skippedBy.map((b) => (
            <div key={b.id} className="flex flex-col gap-2">
              <ul className={groupListCls} data-testid={`skipped-${b.id}`}>
                <li>
                  <Link href={`/record/${t}?block=${b.id}&skipped=1`} className={row} data-testid={`skipped-block-${b.id}`}>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-semibold text-ink">{b.ru}</span>
                      <span className="text-sm text-ink-soft">{b.questions.length > 1 ? `Ответить на всё в главе — вопросов: ${b.questions.length}` : "Ответить на вопрос главы"}</span>
                    </span>
                    <Chevron />
                  </Link>
                </li>
                {b.questions.length > 1 &&
                  b.questions.map((q) => (
                    <li key={q.id}>
                      <Link href={`/record/${t}?q=${encodeURIComponent(q.id)}`} className={row} data-testid={`skipped-q-${q.id}`}>
                        <span className="min-w-0 flex-1 text-ink">{q.ru}</span>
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
            Дополнить рассказ — выберите главу
          </h2>
          <ul className={groupListCls} data-testid="add-chapters">
            {BLOCKS.map((b) => (
              <li key={b.id}>
                <Link href={`/record/${t}?block=${b.id}`} className={row} data-testid={`add-${b.id}`}>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-ink">{b.ru}</span>
                    {loop.skippedBlocks.includes(b.id) ? <span className="font-serif text-sm text-ink-soft italic">{SKIPPED_LABEL}</span> : null}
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
          Продолжить запись
        </Link>
      )}
      <Link href={`/f/${t}`} className={buttonCls("secondary", "md", "w-full")}>
        К книге
      </Link>
    </main>
  );
}
