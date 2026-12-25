"use client";
// Л1e (#1273, флаг review_v2): «Создать задание» — три поля (язык, что проверить, размер) → ссылка /review/<токен>.
// Карточки подбираются сами: не проверенные → изменённые после проверки → контрольные. Ссылка показывается один раз.
import { useState } from "react";
import { btnCls, inputCls } from "@/components/admin/ui";
import { ActionForm, RepeatKey, SubmitButton, useAnswer } from "@/components/ui/form";
import { useLast } from "@/components/admin/useLast";
import { createTaskAction, type TaskState } from "./actions";

export interface LangOption {
  code: string;
  label: string;
  /** Сколько карточек есть по типам: phrases / ui / book */
  counts: Record<"phrases" | "ui" | "book", number>;
}

const TYPES = [
  {
    id: "phrases",
    label: "Фразы — текст и голос (вопросы банка, фразы движка)",
  },
  { id: "ui", label: "Интерфейс — строки сайта по экранам" },
  { id: "book", label: "Книга — главы целиком" },
] as const;

const SIZES = [
  { id: "S", label: "S — 10 карточек (≈ 5 мин)" },
  { id: "M", label: "M — 20 карточек (≈ 10 мин)" },
  { id: "L", label: "L — 40 карточек (≈ 20 мин)" },
] as const;

export function TaskForm({ langs }: { langs: LangOption[] }) {
  const [state, send] = useAnswer<TaskState>(createTaskAction, { kind: "idle" });
  const made = useLast(state.kind === "ok" ? state.url : null); // имя стираем только после удачи
  const [lang, setLang] = useState(langs.find((l) => l.code === "kk")?.code ?? langs[0]?.code ?? "ru");
  const [type, setType] = useState<"phrases" | "ui" | "book">("phrases");
  const [copied, setCopied] = useState(false);
  const counts = langs.find((l) => l.code === lang)?.counts;
  const empty = !counts || counts[type] === 0;

  return (
    <div className="flex flex-col gap-3" data-testid="review-task-form">
      <ActionForm {...send} keep className="flex flex-col gap-3">
        <RepeatKey key={`k${made}`} name="repeat" />
        <label className="flex flex-col gap-1 text-sm">
          Язык
          <select name="lang" className={inputCls} value={lang} onChange={(e) => setLang(e.target.value)}>
            {langs.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Что проверить
          <select name="type" className={inputCls} value={type} onChange={(e) => setType(e.target.value as typeof type)}>
            {TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label} — {counts?.[t.id] ? `в каталоге ${counts[t.id]}` : "пока нечего"}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Размер
          <select name="size" className={inputCls} defaultValue="M">
            {SIZES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Кому — имя носителя (в базе останутся только инициалы)
          <input key={made} name="reviewer" required maxLength={60} autoComplete="off" className={inputCls} placeholder="Айгерим К." />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Срок, дней
          <input name="days" type="number" inputMode="numeric" min={1} max={90} defaultValue={14} className={inputCls} />
        </label>
        <SubmitButton busy="create" className={btnCls} disabled={empty}>
          Создать задание
        </SubmitButton>
      </ActionForm>
      {state.kind === "err" ? (
        <p className="rounded-card bg-paper-deep p-3 text-sm text-danger" role="alert">
          {state.message}
        </p>
      ) : null}
      {state.kind === "ok" ? (
        <div className="flex flex-col gap-2 rounded-card border border-jade bg-paper p-3 text-sm" data-testid="review-new-task">
          <p>
            Задание {state.lang} · {state.type}: карточек {state.cards}
            {state.controls ? ` (из них контрольных ${state.controls})` : ""}. Ссылка покажется <b>один раз</b> — отправьте носителю лично (не в общие
            чаты, не в PR).
          </p>
          <a href={state.url} className="break-all text-seal underline" target="_blank" rel="noreferrer noopener">
            {state.url}
          </a>
          <button
            type="button"
            className={btnCls}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(state.url);
                setCopied(true);
              } catch {
                setCopied(false);
              }
            }}
          >
            {copied ? "Скопировано ✓" : "Скопировать ссылку"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
