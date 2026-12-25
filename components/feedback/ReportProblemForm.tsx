"use client";

// Л3 (#1185, флаг accounts_v1): кнопка «Сообщить о проблеме» и короткая форма — что случилось (вид + пара слов). Уходит в
// POST /api/feedback: книга — по ссылке семьи (x-family-token) или, в кабинете книги, по участию аккаунта (familyId).
// Скриншот не нужен; устройство и браузер сервер определит сам (коротко, без полного User-Agent).
import { useRef, useState } from "react";
import { buttonCls } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { useT } from "@/lib/i18n/client";
import { errorText } from "@/lib/net-error";
import type { FeedbackKind, FeedbackPage } from "@/lib/community/store";

const FAIL = "Не получилось отправить — попробуйте ещё раз через минуту";
const KINDS: { id: FeedbackKind; label: string }[] = [
  { id: "record", label: "Не записывается или не слышно" },
  { id: "open", label: "Не открывается или зависает" },
  { id: "pay", label: "Оплата или тариф" },
  { id: "other", label: "Другое" },
];

// Д3d (#1218): вид v3 — только под data-design="v3" (флаг design_v3). Действия, поля и data-testid те же.
const V3 = {
  card: "in-data-[design=v3]:rounded-card-v3",
  primary: "in-data-[design=v3]:bg-copper in-data-[design=v3]:text-on-copper in-data-[design=v3]:active:bg-copper in-data-[design=v3]:active:brightness-95",
  secondary:
    "in-data-[design=v3]:border-v3 in-data-[design=v3]:border-walnut in-data-[design=v3]:bg-transparent in-data-[design=v3]:font-semibold in-data-[design=v3]:text-walnut in-data-[design=v3]:active:bg-linen",
} as const;

export function ReportProblemForm({ page, token, familyId }: { page: FeedbackPage; token?: string; familyId?: string }) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<FeedbackKind | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sending = useRef(false);

  async function send() {
    if (sending.current) return;
    if (!kind) return setError("Выберите, пожалуйста, что случилось");
    if (kind === "other" && !message.trim()) return setError("Напишите, пожалуйста, пару слов — что случилось");
    sending.current = true;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "content-type": "application/json", ...(token ? { "x-family-token": token } : {}) },
        body: JSON.stringify({ page, kind, message: message.trim(), ...(familyId ? { familyId } : {}) }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) throw new Error(data.message ?? FAIL);
      setDone(true);
    } catch (e) {
      setError(errorText(e, t("act.err.net"), FAIL));
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  if (done) {
    return (
      <p role="status" className={cardCls("deep", "md", `text-ink-soft ${V3.card}`, "border-jade/50")} data-testid="feedback-done">
        Спасибо, что написали! Мы получили сообщение и посмотрим в ближайшее время.
      </p>
    );
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={buttonCls("secondary", "md", `w-full ${V3.secondary}`)} data-testid="feedback-open">
        Сообщить о проблеме
      </button>
    );
  }

  return (
    <section className={cardCls("paper", "md", `flex flex-col gap-4 ${V3.card}`)} aria-labelledby="feedback-title" data-testid="feedback-form">
      <h2 id="feedback-title" className="font-serif text-xl in-data-[design=v3]:font-display in-data-[design=v3]:text-2xl in-data-[design=v3]:font-bold">
        Что случилось?
      </h2>
      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">Вид проблемы</legend>
        {KINDS.map((k) => (
          <label key={k.id} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-button border border-line bg-paper px-4">
            <input type="radio" name="feedback-kind" value={k.id} checked={kind === k.id} onChange={() => setKind(k.id)} className="size-5 accent-seal in-data-[design=v3]:accent-copper" />
            <span>{k.label}</span>
          </label>
        ))}
      </fieldset>
      <label className="flex flex-col gap-2">
        <span className="font-semibold">
          Пара слов <span className="text-sm font-normal text-muted">(если хотите)</span>
        </span>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={1000}
          rows={3}
          className="rounded-card border border-line bg-paper px-4 py-3 text-base in-data-[design=v3]:rounded-2xl in-data-[design=v3]:focus:border-copper"
          placeholder="Например: нажимаю «Записать», а ничего не происходит"
          data-testid="feedback-message"
        />
        <span className="text-sm text-muted">Тексты ваших рассказов нам не нужны — только что пошло не так.</span>
      </label>
      {error ? (
        <p role="alert" className="text-danger">
          {error}
        </p>
      ) : null}
      <div className="flex flex-col gap-2">
        <button type="button" onClick={send} disabled={busy} className={buttonCls("primary", "md", `w-full ${V3.primary}`)} data-testid="feedback-send">
          {busy ? "Отправляем…" : "Отправить"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className={buttonCls("quiet", "md", "w-full")}>
          Отмена
        </button>
      </div>
    </section>
  );
}
