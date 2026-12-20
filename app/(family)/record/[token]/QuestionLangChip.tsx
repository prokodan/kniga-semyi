"use client";
// Л1d (флаг lang_live): чип «Вопросы: <язык> ▾» на экране записи → лист «На каком языке спрашивать?» с ▶ образцами.
// Выбор сохраняется server action'ом сразу (права — «record»); со следующего вопроса меняются язык вопроса, клипы голоса и
// подсказка языка для распознавания, записанное остаётся как есть. Страница перерисовывается на сервере (router.refresh):
// запись и вопрос на экране не сбрасываются. У языка без голоса — пометка «вопросы будут текстом» (Л4c: en / uk — с голосом).
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { LangChoiceList, type LangChoiceOption } from "@/components/lang/LangChoiceList";
import { LangSheet } from "@/components/lang/LangSheet";
import { useT } from "@/lib/i18n/client";
import { phrase } from "@/lib/i18n/phrases";
import { setQuestionLangAction } from "./lang-actions";
import { askLangOf, chipNote } from "./question-lang";

export interface QuestionLangChipProps {
  token: string;
  storytellerId: string;
  /** id варианта языка рассказа сейчас (question-lang.ts → spokenIdOf) */
  spoken: string;
  /** варианты листа — те же, что на /start (реестр языков и spoken_kk), подписи по-русски */
  choices: readonly { id: string; label: string }[];
  /** ▶ образцы голоса по языку вопросов (готовые клипы библиотеки); нет — «вопросы будут текстом» */
  voice: Partial<Record<string, string>>; // З1 (#5): и ko — языки с голосом из реестра
  /**
   * Л4c (#1352): языки вопросов, у которых голос есть и без готового образца (клипы библиотеки и живой синтез — en / uk):
   * у них без ▶ нет и пометки «вопросы будут текстом». Не задано — как раньше.
   */
  voiced?: readonly string[];
  /** тёмный экран записи v3 */
  v3?: boolean;
}

export function QuestionLangChip({ token, storytellerId, spoken, choices, voice, voiced = [], v3 = false }: QuestionLangChipProps) {
  const { locale, t } = useT();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(spoken);
  const [error, setError] = useState(false);
  const [pending, start] = useTransition();

  const nameOf = (id: string) => t(`lang.live.name.${askLangOf(id)}` as "lang.live.name.ru");
  const options: LangChoiceOption[] = choices.map((c) => {
    const lang = askLangOf(c.id);
    // Л4c → З1 (#5): образец из библиотеки, если клип готов; язык с голосом (реестр) без образца — без пометки «текстом»
    const { sample, textOnly } = chipNote(lang, voice, voiced);
    return { id: c.id, label: phrase(locale, c.label), ...(sample ? { sample } : textOnly ? { noSample: t("lang.live.textOnly") } : {}) };
  });

  const pick = (id: string) => {
    if (id === value || pending) return;
    const prev = value;
    setValue(id); // сразу на экране; не сохранилось — вернём
    setError(false);
    start(async () => {
      const r = await setQuestionLangAction(token, storytellerId, id).catch(() => ({ ok: false as const }));
      if (r.ok) router.refresh();
      else {
        setValue(prev);
        setError(true);
      }
    });
  };

  const chip = v3
    ? // З1 (#3): чип — в строке «← К книге», справа, компактнее по ширине (касание 56 px — правило v3 для пожилых, ≥ 48; текст 18 px;
      // длинная подпись — с многоточием)
      "inline-flex min-h-14 min-w-0 max-w-[62%] shrink items-center gap-1 rounded-full border border-on-dark/40 px-3 text-lg font-semibold text-on-dark"
    : "inline-flex min-h-12 items-center gap-1 rounded-button border border-line bg-paper px-4 text-base font-semibold text-ink";
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={chip}
        aria-label={t("lang.live.chipAria", { lang: nameOf(value) })}
        aria-haspopup="dialog"
        data-testid="record-lang-chip"
        data-lang={askLangOf(value)}
      >
        <span data-testid="record-lang-chip-value" className={v3 ? "min-w-0 truncate" : undefined}>
          {t("lang.live.chip", { lang: nameOf(value) })}
        </span>
        <span aria-hidden>▾</span>
      </button>
      <LangSheet
        open={open}
        onClose={() => setOpen(false)}
        title={t("lang.live.sheet.title")}
        lead={t("lang.live.sheet.lead")}
        doneLabel={t("start.v3.sheet.done")}
        closeLabel={t("start.v3.sheet.close")}
        testId="sheet-question-lang"
      >
        <LangChoiceList
          name="question-lang"
          label={t("lang.live.sheet.title")}
          options={options}
          value={value}
          onPick={pick}
          disabled={pending}
          playLabel={t("start.v3.play")}
          stopLabel={t("start.v3.stop")}
          testId="sheet-question-lang-list"
        />
        <p className="text-body-v3 text-ink-soft" role="status" aria-live="polite" data-testid="sheet-question-lang-status">
          {pending ? t("lang.live.saving") : error ? t("lang.live.error") : ""}
        </p>
      </LangSheet>
    </>
  );
}
