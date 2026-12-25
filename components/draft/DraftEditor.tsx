"use client";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { useT } from "@/lib/i18n/client";
import { additionWritten, diffDraft, draftHash, draftSchema, draftChanged, findSpan, quoteMatch, syncQuoteFromText, syncTextFromQuote, type DraftFields, type DraftSaveResult } from "./draft";
import { useLeaveGuard } from "./leave";

// Форма правки главы: заголовок, цитата, текст RU. Сохранение — по кнопке и с подтверждением,
// потом «обновляем перевод» и переход в главу (там видно и RU, и обновлённый KR).
// #411: пояснение «… перевод соберётся заново» — по языкам книги (`notice`, retranslateNotice); null — без строки (только RU).
// #412 (флаг family_review, `linkQuote`): цитата и то же предложение в тексте правятся вместе.

const field = "w-full rounded-card border border-line bg-paper px-4 py-3 text-lg text-ink placeholder:text-muted focus:border-ink focus:outline-none";
const label = "flex flex-col gap-1.5 text-ink-soft";

type Phase = "edit" | "confirm" | "saving" | "error" | "conflict";

export function DraftEditor({
  storyId,
  token,
  chapterUrl,
  initial,
  sources = [],
  notice,
  linkQuote = false,
  lang = null,
  addition = null,
}: {
  storyId: string;
  token: string;
  chapterUrl: string;
  initial: DraftFields;
  /** Что говорил рассказчик (расшифровка): слова оттуда — не «новое» */
  sources?: string[];
  /** #411: какие переводы соберутся заново; null — перевода нет; не задано — «Корейский перевод соберётся заново…» (как до #411) */
  notice?: string | null;
  /** #412: цитата ↔ предложение в тексте */
  linkQuote?: boolean;
  /** Л4e (#1322): история на языке рассказа — правится строка этого языка; нет — русский текст, как было */
  lang?: string | null;
  /** #1996: ждёт поздний ответ на уточнение; byHand — пришли по «Вписать руками» */
  addition?: { answer: string; byHand: boolean } | null;
}) {
  const router = useRouter();
  const { t } = useT();
  const noticeText = notice === undefined ? t("dr.koNotice") : notice;
  const [saved, setSaved] = useState<DraftFields>(initial);
  const [form, setForm] = useState<DraftFields>(initial);
  const [phase, setPhase] = useState<Phase>("edit");
  const [message, setMessage] = useState<string | null>(null);
  // #1964: рассказ уже поправили на другом устройстве — их текст рядом, семья выбирает
  const [theirs, setTheirs] = useState<DraftFields | null>(null);

  const trimmed = useMemo(() => ({ title: form.title.trim(), quote: form.quote.trim(), text_ru: form.text_ru.trim() }), [form]);
  const check = useMemo(() => draftSchema(t).safeParse(trimmed), [t, trimmed]);
  const problem = check.success ? null : check.error.issues[0]?.message ?? t("dr.check");
  const quote = quoteMatch(trimmed.quote, trimmed.text_ru);
  const quoteMissing = quote === "missing";
  const changed = draftChanged(saved, trimmed);
  const leave = useLeaveGuard(changed, t("dr.leave"));
  // Чем правка отличается от сохранённого: написание — нейтрально, новое — предупреждение.
  const diff = useMemo(() => {
    const text = diffDraft(saved.text_ru, trimmed.text_ru, sources);
    const q = diffDraft(saved.quote, trimmed.quote, [...sources, saved.text_ru, trimmed.text_ru]);
    const ti = diffDraft(saved.title, trimmed.title, [...sources, saved.text_ru, trimmed.text_ru]);
    return { spelling: [...text.spelling, ...q.spelling, ...ti.spelling], added: [...text.added, ...q.added] };
  }, [saved, trimmed, sources]);
  const notes =
    changed && (diff.spelling.length > 0 || diff.added.length > 0 || quote === "spelling") ? (
      <div className="flex flex-col gap-2" aria-live="polite">
        {(diff.spelling.length > 0 || quote === "spelling") && (
          <p role="status" className={cardCls("deep", "none", "px-4 py-3 text-sm text-ink-soft")}>
            {t("dr.spellFixed")}
            {diff.spelling.length > 0 ? `: ${diff.spelling.slice(0, 4).map((s) => `«${s.from}» → «${s.to}»`).join(", ")}` : ""}
          </p>
        )}
        {diff.added.length > 0 && (
          <p role="status" className={cardCls("deep", "none", "px-4 py-3 text-sm text-warning")}>
            {t("dr.added", { list: diff.added.slice(0, 3).map((a) => `«${a}»`).join(", ") })}
          </p>
        )}
      </div>
    ) : null;

  const linked = linkQuote && Boolean(form.quote.trim()) && findSpan(form.text_ru, form.quote) !== null;

  function update(key: keyof DraftFields, v: string) {
    setForm((f) => {
      if (linkQuote && key === "text_ru") return { ...f, text_ru: v, quote: syncQuoteFromText(f.text_ru, v, f.quote) };
      if (linkQuote && key === "quote") return { ...f, quote: v, text_ru: syncTextFromQuote(f.quote, v, f.text_ru) };
      return { ...f, [key]: v };
    });
    if (phase !== "saving") setPhase("edit");
  }
  function set<K extends keyof DraftFields>(key: K) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => update(key, e.target.value);
  }
  // #1243: заголовок, цитата и текст, исправленные до гидрации, — в состояние (кнопка «Сохранить» включается по «изменено»)
  const early = useEarlyFields((name, value) => {
    if (name === "title" || name === "quote" || name === "text_ru") update(name, value);
  });

  /** over — «Сохранить мой текст» поверх чужой правки, которую семья видит на экране */
  async function save(over: DraftFields | null = null) {
    setPhase("saving");
    setMessage(null);
    const from = over ?? saved;
    const body = {
      ...trimmed,
      ...(lang ? { lang } : {}),
      base: draftHash(from),
      ...(addition && (addition.byHand || additionWritten(addition.answer, from.text_ru, trimmed.text_ru)) ? { addition: true } : {}),
    };
    try {
      const res = await fetch(`/api/stories/${storyId}/edit`, {
        method: "PATCH",
        headers: { "content-type": "application/json", "x-family-token": token },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as DraftSaveResult & { error?: string; issues?: { message: string }[]; current?: DraftFields };
      if (res.status === 409 && data.current) {
        setTheirs(data.current);
        setMessage(data.message);
        setPhase("conflict");
        return;
      }
      if (!res.ok) {
        setMessage(data.issues?.[0]?.message ?? data.message ?? t("dr.saveFail"));
        setPhase("error");
        return;
      }
      setSaved(trimmed);
      leave();
      // Глава покажет новый текст; если перевод ещё в работе — её экран ожидания сам его доведёт.
      // #442 (флаг family_review): правка имени попала и в словарь — глава покажет это плашкой (?names=)
      router.push(data.namesNote ? `${chapterUrl}${chapterUrl.includes("?") ? "&" : "?"}names=${encodeURIComponent(data.namesNote)}` : chapterUrl);
      router.refresh();
    } catch {
      setMessage(t("dr.offline"));
      setPhase("error");
    }
  }

  const saving = phase === "saving";

  return (
    <form
      ref={early}
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (!problem && changed) setPhase("confirm");
      }}
    >
      <label className={label}>
        {t("dr.fTitle")}
        <input name="title" value={form.title} onChange={set("title")} disabled={saving} className={field} autoComplete="off" />
      </label>

      <label className={label}>
        {t("dr.fQuote")}
        <textarea
          name="quote"
          value={form.quote}
          onChange={set("quote")}
          disabled={saving}
          rows={3}
          className={`${field} font-serif`}
          aria-describedby={quoteMissing ? "quote-warning" : undefined}
        />
        {linked && <span className="text-sm text-muted">{t("dr.linked")}</span>}
        {quoteMissing && (
          <span id="quote-warning" role="status" className={cardCls("deep", "none", "px-4 py-3 text-sm text-warning")}>
            {t("dr.unlinked")}
          </span>
        )}
      </label>

      <label className={label}>
        {t("dr.fText")}
        <textarea
          name="text_ru"
          value={form.text_ru}
          onChange={set("text_ru")}
          disabled={saving}
          rows={14}
          className={`${field} min-h-[50vh] font-serif leading-relaxed`}
        />
      </label>

      {phase !== "confirm" && notes}

      {problem && <p className="text-danger">{problem}</p>}
      {phase === "error" && message && (
        <p role="alert" className="text-danger">
          {message}
        </p>
      )}

      {phase === "conflict" && theirs ? (
        <section role="alert" data-testid="draft-conflict" className={cardCls("deep", "none", "flex flex-col gap-3 p-5")}>
          <p className="text-elder">{message}</p>
          <p className="text-sm text-muted">{t("dr.else.now")}</p>
          <div className="flex max-h-80 flex-col gap-2 overflow-y-auto border-l-4 border-seal pl-4" data-testid="draft-theirs">
            <p className="font-serif text-xl">{theirs.title}</p>
            {theirs.quote && <p className="font-serif italic">{theirs.quote}</p>}
            <p className="font-serif leading-relaxed whitespace-pre-line">{theirs.text_ru}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => void save(theirs)} className={buttonCls("primary", "lg", MAIN)}>
              {t("dr.else.mine")}
            </button>
            <button
              type="button"
              onClick={() => {
                setSaved(theirs);
                setForm(theirs);
                setTheirs(null);
                setMessage(null);
                setPhase("edit");
              }}
              className={buttonCls("secondary", "lg")}
            >
              {t("dr.else.theirs")}
            </button>
          </div>
        </section>
      ) : phase === "confirm" ? (
        <section className={cardCls("deep", "none", "flex flex-col gap-3 p-5")} aria-live="polite">
          <p className="text-elder">{t("dr.confirm")}</p>
          {noticeText && <p className="text-ink-soft">{noticeText}</p>}
          {notes}
          {quoteMissing && <p className="text-warning">{t("dr.quoteMissing")}</p>}
          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => void save()} className={buttonCls("primary", "lg", MAIN)}>
              {t("dr.yes")}
            </button>
            <button type="button" onClick={() => setPhase("edit")} className={buttonCls("secondary", "lg")}>
              {t("dr.more")}
            </button>
          </div>
        </section>
      ) : saving ? (
        <section className={cardCls("deep", "none", "flex items-center gap-3 p-5")} aria-live="polite">
          <span aria-hidden className="size-4 shrink-0 motion-safe:animate-pulse rounded-full bg-seal" />
          <p className="text-elder">{t("dr.saved")}</p>
        </section>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            disabled={Boolean(problem) || !changed}
            className={buttonCls("primary", "lg", MAIN)}
          >
            {t("bookAny.edit.save")}
          </button>
          <Link href={chapterUrl} className={buttonCls("secondary", "lg", "button")}>
            {changed ? t("pay.cancel") : t("dr.toChapter")}
          </Link>
        </div>
      )}
    </form>
  );
}
