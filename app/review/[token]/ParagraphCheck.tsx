"use client";
// #465 (контур качества B): абзац /review — «Верно» / «Есть ошибка» → тап по слову или фразе → «как правильно» +
// причина одной кнопкой (смысл, неестественно, обращение, имя, реалия). Свободный комментарий — по желанию.
// «Непонятен оригинал» — отметка про текст банка, а не про перевод. «Переписать абзац целиком» — прежняя правка (#353).
// Отметки — в review_feedback.terms["$"] (lib/quality/marks.ts), edited_text = перевод с правками (считает сервер).
import { Disclosure } from "@/components/ui/Disclosure";
import { useState } from "react";
import type { BookLang } from "@/lib/types";
import { wordDiff } from "@/app/admin/quality/checks/_lib/core";
import { EDIT_REASONS, MARKS_KEY, applyEdits, phraseOf, readMarks, tapTokens, type EditReason, type Marks, type WordEdit } from "@/lib/quality/marks";
import type { CheckDictionary, L } from "../_lib/checks-strings";
import type { CheckClientFeedback } from "./CheckApp";

const btn = "flex min-h-12 items-center justify-center rounded-button px-4 text-base";
const ghost = `${btn} border border-line bg-paper active:bg-paper-deep`;
const primary = `${btn} bg-seal text-paper active:bg-seal-dark [&_[lang=ru]]:text-paper disabled:opacity-50`;
const norm = (s: string) => s.replace(/\s+/g, " ").trim();

export function Diff({ before, after }: { before: string; after: string }) {
  return (
    <span className="whitespace-pre-wrap" data-testid="para-diff">
      {wordDiff(before, after).map((d, i) =>
        d.op === "same" ? (
          <span key={i}>{d.text}</span>
        ) : d.op === "del" ? (
          <del key={i} className="text-danger line-through decoration-2">
            {d.text}
          </del>
        ) : (
          <ins key={i} className="rounded-sm bg-jade/20 text-ink no-underline">
            {d.text}
          </ins>
        ),
      )}
    </span>
  );
}

function Bi({ l, className = "" }: { l: L; className?: string }) {
  return (
    <span className={className}>
      <span>{l.native}</span>
      {l.ru ? (
        <span lang="ru" className="block text-[0.85em] text-muted">
          {l.ru}
        </span>
      ) : null}
    </span>
  );
}

export function reasonLabel(dict: CheckDictionary, r: EditReason): L {
  return dict.strings[`reason_${r}`];
}

export function ParagraphCheck({
  index,
  source,
  target,
  lang,
  feedback,
  dict,
  onSave,
}: {
  index: number;
  source: string;
  target: string;
  lang: BookLang;
  feedback: CheckClientFeedback | undefined;
  dict: CheckDictionary;
  onSave: (next: CheckClientFeedback) => Promise<boolean>;
}) {
  const s = dict.strings;
  const marks = readMarks(feedback?.terms, index);
  const edits = marks.edits ?? [];
  const edited = feedback?.edited_text && norm(feedback.edited_text) !== norm(target) ? feedback.edited_text : edits.length ? applyEdits(target, edits) : null;
  const [open, setOpen] = useState(marks.verdict === "error" && !edits.length);
  const [sel, setSel] = useState<{ first: number; last: number } | null>(null);
  const [fix, setFix] = useState("");
  const [reason, setReason] = useState<EditReason | null>(null);
  const [rewriting, setRewriting] = useState<string | null>(null);
  const tokens = tapTokens(target);
  const error = marks.verdict === "error" || open;

  const base = (): CheckClientFeedback => ({
    paragraph: index,
    edited_text: feedback?.edited_text ?? null,
    ratings: {},
    comment: feedback?.comment ?? null,
    skipped: false,
    terms: {},
  });
  const save = (m: Marks, patch: Partial<CheckClientFeedback> = {}) => {
    const next = { ...base(), ...patch };
    const clean: Marks = { ...m };
    if (!clean.edits?.length) delete clean.edits;
    next.terms = { [MARKS_KEY]: clean } as unknown as CheckClientFeedback["terms"];
    if (clean.edits?.length) next.edited_text = applyEdits(target, clean.edits);
    return onSave(next);
  };

  const pick = (k: number) => {
    if (!sel) {
      setSel({ first: k, last: k });
      setFix(tokens[k]!.text);
      setReason(null);
      return;
    }
    const next = { first: sel.first, last: k };
    setSel(next);
    const p = phraseOf(target, tokens, next.first, next.last);
    setFix(p.from);
  };
  const phrase = sel ? phraseOf(target, tokens, sel.first, sel.last) : null;
  const lo = sel ? Math.min(sel.first, sel.last) : -1;
  const hi = sel ? Math.max(sel.first, sel.last) : -1;

  const addEdit = async () => {
    if (!phrase || !reason || norm(fix) === norm(phrase.from)) return;
    const e: WordEdit = { from: phrase.from, to: fix.trim(), reason, at: phrase.at };
    const ok = await save({ ...marks, verdict: "error", edits: [...edits.filter((x) => x.at !== e.at), e] }, { edited_text: null });
    if (ok) {
      setSel(null);
      setFix("");
      setReason(null);
    }
  };

  return (
    <li className="flex flex-col gap-2 rounded-card border border-line bg-paper p-3" data-paragraph={index} data-verdict={marks.verdict ?? ""}>
      <div lang="ru" className="text-ink-soft">
        <p className="mb-1 text-xs text-muted">{s.source.native}</p>
        <p className="whitespace-pre-wrap">{source}</p>
        <button
          type="button"
          className={`${btn} mt-1 w-full border text-sm ${marks.orig ? "border-gold bg-gold/20 text-ink" : "border-line bg-paper text-ink-soft"}`}
          aria-pressed={Boolean(marks.orig)}
          data-testid={`para-orig-${index}`}
          onClick={() => void save({ ...marks, orig: !marks.orig || undefined })}
        >
          ❓ {s.origUnclear.native}
        </button>
        {marks.orig ? <p className="mt-1 text-sm text-ink">{s.origMarked.native}</p> : null}
      </div>

      <div lang={lang} className="border-t border-line pt-2">
        <p className="mb-1 flex items-center gap-2 text-xs text-muted">
          {s.target.native}
          {edited ? <span className="rounded-button bg-jade px-2 py-0.5 text-paper">{s.edited.native}</span> : null}
        </p>
        {rewriting !== null ? (
          <div className="flex flex-col gap-2">
            <textarea
              className="min-h-36 w-full rounded-card border border-ink bg-paper p-3 text-lg"
              value={rewriting}
              onChange={(e) => setRewriting(e.target.value)}
              aria-label={s.rewrite.native}
              data-testid="para-text"
              autoFocus
            />
            {norm(rewriting) !== norm(target) ? (
              <p className="rounded-card bg-paper-deep p-2 text-base">
                <span className="mb-1 block text-xs text-muted">{s.yourEdit.native}</span>
                <Diff before={target} after={rewriting} />
              </p>
            ) : null}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className={primary}
                data-testid="para-save"
                onClick={async () => {
                  const text = rewriting.trim();
                  const changed = text && norm(text) !== norm(target);
                  const ok = await save({ ...marks, verdict: changed ? "error" : marks.verdict, edits: [] }, { edited_text: changed ? text : null });
                  if (ok) setRewriting(null);
                }}
              >
                {s.save.native}
              </button>
              <button type="button" className={ghost} onClick={() => setRewriting(null)}>
                {s.cancel.native}
              </button>
            </div>
          </div>
        ) : error ? (
          <p className="text-lg leading-loose" data-testid={`para-words-${index}`}>
            {tokens.map((t, k) =>
              t.word ? (
                <span
                  key={k}
                  role="button"
                  tabIndex={0}
                  data-word={k}
                  className={`cursor-pointer rounded-sm ${k >= lo && k <= hi ? "bg-gold/40 underline decoration-2" : "active:bg-paper-deep"} ${edits.some((e) => t.at >= e.at && t.at < e.at + e.from.length) ? "text-danger line-through" : ""}`}
                  onClick={() => pick(k)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") pick(k);
                  }}
                >
                  {t.text}
                </span>
              ) : (
                <span key={k}>{t.text}</span>
              ),
            )}
          </p>
        ) : (
          <p className="text-lg">{edited ? <Diff before={target} after={edited} /> : <span className="whitespace-pre-wrap">{target}</span>}</p>
        )}
      </div>

      {rewriting === null ? (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={marks.verdict === "ok"}
            disabled={edits.length > 0}
            data-testid={`para-ok-${index}`}
            className={`${btn} border ${marks.verdict === "ok" ? "border-success bg-success text-paper" : "border-line bg-paper"} disabled:opacity-50`}
            onClick={() => {
              setOpen(false);
              setSel(null);
              void save({ ...marks, verdict: marks.verdict === "ok" ? undefined : "ok", edits: [] }, { edited_text: null });
            }}
          >
            ✓ {s.okPara.native}
          </button>
          <button
            type="button"
            aria-pressed={error}
            data-testid={`para-error-${index}`}
            className={`${btn} border ${error ? "border-danger bg-danger text-paper" : "border-line bg-paper"}`}
            onClick={() => {
              if (error && !edits.length) {
                setOpen(false);
                setSel(null);
                if (marks.verdict === "error") void save({ ...marks, verdict: undefined });
                return;
              }
              setOpen(true);
              if (marks.verdict !== "error") void save({ ...marks, verdict: "error" });
            }}
          >
            ✗ {s.hasError.native}
          </button>
        </div>
      ) : null}

      {error && rewriting === null ? (
        <div className="flex flex-col gap-2 rounded-card bg-paper-deep p-3" data-testid={`para-fixer-${index}`}>
          {edited ? (
            <p className="rounded-card bg-paper p-2 text-base" lang={lang}>
              <span className="mb-1 block text-xs text-muted">{s.yourEdit.native}</span>
              <Diff before={target} after={edited} />
            </p>
          ) : null}
          {!sel ? <Bi l={s.tapWord} className="text-sm text-ink-soft" /> : null}
          {phrase ? (
            <>
              <p className="text-sm">
                {s.was.native}: <b lang={lang}>«{phrase.from}»</b>
              </p>
              <label className="flex flex-col gap-1 text-sm">
                <Bi l={s.howRight} />
                <input
                  lang={lang}
                  className="min-h-12 w-full rounded-card border border-line bg-paper px-3 text-lg"
                  value={fix}
                  maxLength={160}
                  onChange={(e) => setFix(e.target.value)}
                  data-testid="fix-text"
                  autoFocus
                />
              </label>
              <p className="text-sm">{s.reasonTitle.native}</p>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label={s.reasonTitle.native}>
                {EDIT_REASONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={reason === r}
                    data-testid={`reason-${r}`}
                    className={`${btn} border text-sm ${reason === r ? "border-ink bg-ink text-paper" : "border-line bg-paper"}`}
                    onClick={() => setReason(r)}
                  >
                    {reasonLabel(dict, r).native}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" className={primary} disabled={!reason || norm(fix) === norm(phrase.from)} onClick={() => void addEdit()} data-testid="fix-add">
                  {reason ? s.addFix.native : s.pickReason.native}
                </button>
                <button type="button" className={ghost} onClick={() => setSel(null)}>
                  {s.cancel.native}
                </button>
              </div>
            </>
          ) : null}
          {edits.length ? (
            <ul className="flex flex-col gap-2" data-testid="fix-list">
              {edits.map((e) => (
                <li key={`${e.at}-${e.from}`} className="flex items-center justify-between gap-2 rounded-card bg-paper p-2 text-base">
                  <span lang={lang}>
                    <del className="text-danger">{e.from}</del> → <b>{e.to || "—"}</b>{" "}
                    <span className="text-sm text-muted">· {reasonLabel(dict, e.reason).native}</span>
                  </span>
                  <button
                    type="button"
                    className={`${ghost} shrink-0 text-sm`}
                    onClick={() => void save({ ...marks, edits: edits.filter((x) => x !== e) }, { edited_text: null })}
                  >
                    {s.removeFix.native}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <Disclosure className="text-sm" open={Boolean(feedback?.comment)} summary={s.ownComment.native} summaryClassName="cursor-pointer">
            <textarea
              className="min-h-16 w-full rounded-card border border-line bg-paper p-3 text-base"
              defaultValue={feedback?.comment ?? ""}
              aria-label={s.ownComment.native}
              data-testid={`para-comment-${index}`}
              onBlur={(e) => {
                const c = e.target.value.trim() || null;
                if (c !== (feedback?.comment ?? null)) void save(marks, { comment: c, edited_text: edits.length ? null : (feedback?.edited_text ?? null) });
              }}
            />
          </Disclosure>
          <button
            type="button"
            className={`${ghost} text-sm text-ink-soft`}
            data-testid={`para-rewrite-${index}`}
            onClick={() => setRewriting(edited ?? target)}
          >
            ✎ {s.rewrite.native}
          </button>
        </div>
      ) : null}
    </li>
  );
}
