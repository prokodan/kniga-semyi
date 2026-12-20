"use client";
import { BLOCKS } from "@/content/questions/blocks";
import { useT } from "@/lib/i18n/client";
import type { T } from "@/lib/i18n/translate";
import type { LifeBlock } from "@/lib/types";
import { blockState, progressLine, questionSteps, type InterviewProgressView } from "./progress-line";
import { chapterTitleOf } from "@/components/edition/edition-view";

const ORDER = BLOCKS.map((b) => b.id);

/** Состояние раздела словами — для подписи полосы (экранный диктор). */
const stateWord = (t: T, st: "done" | "current" | "future") => t(st === "current" ? "iv.st.current" : st === "done" ? "iv.st.done" : "iv.st.future");

// #101: полоса разделов интервью — текущий раздел жёлтым акцентом (gold), пройденные ✓, будущие приглушённо;
// под ней строка «Вопрос 2 из 5 в разделе „Детство“ · уточнение 1 из 3». large — крупно для киоска.
// showLine=false — только полоса (экран ожидания следующего вопроса: раздел остаётся жёлтым, #164).
export function InterviewProgress({
  current,
  progress,
  kind,
  large = false,
  showLine = true,
  v3 = false,
}: {
  current: { block: LifeBlock; title: string } | null;
  progress?: InterviewProgressView | null;
  kind: "question" | "followup";
  large?: boolean;
  showLine?: boolean;
  /** Д3a (флаг design_v3): тёмный экран записи — полоса вопросов темы; без флага — прежняя разметка ниже */
  v3?: boolean;
}) {
  const { t, locale } = useT();
  const done = progress?.doneBlocks ?? [];
  const line = current && showLine ? progressLine(progress, kind, current.title, t) : null;
  // В1d (флаг book_editions): у книги с версией — «Глава 2 из 5 · Детство и юность» отдельной строкой над прежней
  const ch = current && showLine ? progress?.chapter : undefined;
  const chapterLine = ch ? t("ed.record.chapter", { n: ch.number, total: ch.total, title: chapterTitleOf(ch.id, locale) ?? current?.title ?? "" }) : null;
  if (v3) return <InterviewProgressV3 current={current} progress={progress} done={done} line={line} chapterLine={chapterLine} />;
  return (
    <div className="flex flex-col gap-2">
      <ol className="flex gap-1" aria-label={t("book.sections.aria")}>
        {BLOCKS.map((b) => {
          const st = blockState(b.id, ORDER, current?.block ?? null, done);
          const cls =
            st === "current"
              ? "bg-gold text-paper font-semibold ring-2 ring-gold/40"
              : st === "done"
                ? "bg-jade text-paper"
                : "bg-line text-muted";
          return (
            <li
              key={b.id}
              title={b[locale] ?? b.ru}
              aria-current={st === "current" ? "step" : undefined}
              aria-label={`${b[locale] ?? b.ru}: ${stateWord(t, st)}`}
              className={`flex flex-1 items-center justify-center rounded-full ${large ? "h-9 text-lg" : "h-6 text-sm"} ${cls}`}
            >
              {st === "done" ? "✓" : st === "current" ? ORDER.indexOf(b.id) + 1 : ""}
            </li>
          );
        })}
      </ol>
      {chapterLine && (
        <p className={large ? "text-elder font-semibold text-ink" : "text-base font-semibold text-ink"} data-testid="record-chapter">
          {chapterLine}
        </p>
      )}
      {line && (
        <p className={large ? "text-elder text-ink" : "text-base text-ink"} aria-live="polite">
          {line}
        </p>
      )}
    </div>
  );
}

// Д3a (флаг design_v3): прогресс на тёмном экране записи v3 (макет docs/design/v3/source/Product.html, левый телефон).
// Во время вопроса — полоса вопросов текущей темы (пройденные — copper-light, текущий — светлее фона, впереди — line-dark)
// и прежняя строка «Вопрос 2 из 5 в разделе „Детство“ · уточнение 1 из 3» (18 px). Нет данных о теме и на экране «Спасибо» —
// прежняя полоса разделов «Разделы книги» (те же aria-label и ✓), крупнее и в цветах v3.
function InterviewProgressV3({
  current,
  progress,
  done,
  line,
  chapterLine,
}: {
  current: { block: LifeBlock; title: string } | null;
  progress?: InterviewProgressView | null;
  done: readonly LifeBlock[];
  line: string | null;
  chapterLine: string | null;
}) {
  const { t, locale } = useT(); // Ф2 (i18n): названия разделов — на языке интерфейса
  const steps = current ? questionSteps(progress) : null;
  return (
    <div className="flex flex-col gap-3" data-testid="record-progress-v3">
      {steps ? (
        <div aria-hidden className="flex gap-1.5" data-testid="record-question-steps">
          {steps.map((st, i) => (
            <span
              key={i}
              data-step={st}
              className={`h-1.5 flex-1 rounded-full ${st === "done" ? "bg-copper-light" : st === "current" ? "bg-on-dark-muted" : "bg-line-dark"}`}
            />
          ))}
        </div>
      ) : (
        <ol className="flex gap-1.5" aria-label={t("book.sections.aria")}>
          {BLOCKS.map((b) => {
            const st = blockState(b.id, ORDER, current?.block ?? null, done);
            const cls =
              st === "current"
                ? "bg-copper text-on-copper font-semibold"
                : st === "done"
                  ? "bg-walnut-soft text-copper-light"
                  : "border border-line-dark text-on-dark-muted";
            return (
              <li
                key={b.id}
                title={b[locale] ?? b.ru}
                aria-current={st === "current" ? "step" : undefined}
                aria-label={`${b[locale] ?? b.ru}: ${stateWord(t, st)}`}
                className={`flex h-8 flex-1 items-center justify-center rounded-full text-lg ${cls}`}
              >
                {st === "done" ? "✓" : st === "current" ? ORDER.indexOf(b.id) + 1 : ""}
              </li>
            );
          })}
        </ol>
      )}
      {chapterLine && (
        <p className="text-lg font-semibold text-copper-light" data-testid="record-chapter">
          {chapterLine}
        </p>
      )}
      {line && (
        <p className="text-lg text-on-dark" aria-live="polite">
          {line}
        </p>
      )}
    </div>
  );
}
