"use client";
// #553 (флаг book_assembler): строка под вопросом на языке семьи — перевод того, что прозвучало.
// Вопрос по костяку звучит формулировкой модели; сразу под ним — перевод вопроса банка со знаком «≈» (как до #553), а
// после показа экран просит у сервера перевод самой формулировки (POST /api/sessions/:id/line — шаг translate, ответ
// кэшируется) и заменяет строку, когда он готов. Не готов, не прошёл проверку, нет сети — остаётся «≈».
// Общий код экрана записи семьи и киоска АКНЦ.
import { useT } from "@/lib/i18n/client";
import { useEffect, useState } from "react";
import { usePostJson } from "@/components/recorder";

export type LineLang = "ko" | "kk";

export interface LineQuestion {
  id: string;
  ko: string;
  /** #485: корейская строка — перевод вопроса банка по смыслу */
  koGist?: boolean;
  /** #553: вопрос звучит формулировкой — можно попросить её перевод */
  formulated?: boolean;
  /** #553: вопрос банка по-казахски */
  kk?: string;
}

type Lines = Partial<Record<LineLang, string>>;
interface LineResponse {
  questionId: string | null;
  text: string | null;
  lines: Lines;
}

const same = (a: string, b: string) => a.replace(/\s+/g, " ").trim() === b.replace(/\s+/g, " ").trim();

/**
 * Перевод формулировки вопроса, который сейчас на экране. `prompt` — текст вопроса на экране; `langs` — языки, которые
 * экран показывает. Запрос уходит один раз на вопрос и только если вопрос — формулировка (`question.formulated`).
 * Возвращает строки для ЭТОГО вопроса или null (ещё нет / не нужно).
 */
export function useQuestionLine(o: { token: string; sessionId: () => string | null; question: LineQuestion | null; prompt: string | null; active: boolean; langs: readonly LineLang[] }): Lines | null {
  const { token, sessionId, question, prompt, active } = o;
  const postJson = usePostJson(); // Л11c (#1459): ошибка здесь гасится, но язык — из провайдера
  const langs = o.langs.join(",");
  const key = active && question?.formulated && prompt && langs ? `${question.id}|${prompt}|${langs}` : null;
  const [line, setLine] = useState<{ key: string; lines: Lines } | null>(null);
  useEffect(() => {
    const id = sessionId();
    if (!key || !id || !prompt) return;
    let stale = false;
    postJson<LineResponse>(`/api/sessions/${id}/line`, token, { langs: langs.split(",") })
      .then((res) => {
        // вопрос на экране уже другой или сервер перевёл не этот текст — не показываем
        if (stale || !res.text || !same(res.text, prompt) || Object.keys(res.lines ?? {}).length === 0) return;
        setLine({ key, lines: res.lines });
      })
      .catch(() => {
        /* нет сети или ИИ — остаётся перевод вопроса банка со знаком «≈» */
      });
    return () => {
      stale = true;
    };
    // sessionId — функция чтения ref: меняется вместе с вопросом, в зависимости не входит
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, token]);
  return line && line.key === key ? line.lines : null;
}

/** Что показать на одном языке: готовый перевод формулировки, иначе вопрос банка (со знаком «≈», если звучит формулировка). */
export function lineText(question: LineQuestion, lang: LineLang, line: Lines | null): { text: string; gist: boolean } | null {
  const exact = line?.[lang]?.trim();
  if (exact) return { text: exact, gist: false };
  const bank = (lang === "ko" ? question.ko : question.kk)?.trim();
  if (!bank) return null;
  return { text: bank, gist: lang === "ko" ? Boolean(question.koGist) : Boolean(question.formulated) };
}

/** Строки под вопросом: корейская (книга с корейским) и казахская (рассказчик говорит по-казахски). */
export function QuestionLines(props: { question: LineQuestion; line: Lines | null; langs: readonly LineLang[]; className?: string }) {
  const { t: tr } = useT();
  return (
    <>
      {props.langs.map((lang) => {
        const t = lineText(props.question, lang, props.line);
        if (!t) return null;
        return (
          <p key={lang} className={props.className ?? "text-ink-soft"} lang={lang} data-question-line={lang} data-gist={t.gist ? "1" : undefined}>
            {t.gist && <span title={tr("record.gist")}>≈ </span>}
            {t.text}
          </p>
        );
      })}
    </>
  );
}
