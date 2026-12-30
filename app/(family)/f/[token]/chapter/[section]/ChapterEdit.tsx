"use client";
// Л2c (#1336, #1322; флаг book_any_lang): правка семьёй абзаца главы на любом языке книги. Абзацы — на языке выбранной
// вкладки (основной первым), «Поправить» открывает поле прямо на месте абзаца. Сохранение — ручная правка (server action
// editParagraph → saveManualEdit): пересборка её не перетирает; рядом — флажок «ваша правка сохранена — проверьте».
// Без JavaScript работает та же форма (editParagraphForm). Кнопки ≥ 48 px, только токены.
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/client";
import type { SectionEditLang } from "@/lib/book/view/types";
import type { BookLang } from "@/lib/types";
import { useLeaveGuard } from "@/components/draft/leave";
import { cardCls } from "@/components/ui/Card";
import { SubmitButton } from "@/components/ui/form";
import { editParagraph, editParagraphForm, type ParagraphEditResult } from "./actions";
import { PARAGRAPH_MAX, sameText } from "./paragraph";

// Record<BookLang, …>: новый язык книги без подписи не пройдёт проверку типов (#1931)
const LANG_NATIVE: Record<BookLang, string> = { ru: "Русский", kk: "Қазақша", ko: "한국어", en: "English", uk: "Українська", tr: "Türkçe" };

export function ChapterEdit({ token, block, langs }: { token: string; block: string; langs: readonly SectionEditLang[] }) {
  const { t } = useT();
  const router = useRouter();
  const [lang, setLang] = useState(langs[0]?.lang ?? "ru");
  const [open, setOpen] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  // #1964: текст абзаца, с которого начали править, — сервер сверит, не поправили ли его на другом устройстве
  const [base, setBase] = useState("");
  // offline (#1972): ответа сервера нет — поле остаётся открытым, текст на месте
  const [result, setResult] = useState<ParagraphEditResult | { ok: false; reason: "offline" } | null>(null);
  // раскрыт ли список: держим сами — раньше он сворачивался вместе с открытым полем, когда уходило сообщение
  const [shown, setShown] = useState(false);
  const [pending, start] = useTransition();
  const current = langs.find((l) => l.lang === lang) ?? langs[0];
  const dirty = open !== null && !sameText(draft, base);
  useLeaveGuard(dirty, t("dr.leave"));
  if (!current) return null;

  const tooLong = draft.trim().length > PARAGRAPH_MAX;
  /** Закрыть поле или открыть другое: несохранённое не выбрасываем молча */
  const mayClose = () => !dirty || window.confirm(t("dr.leave"));
  const save = (paragraph: number, from = base) =>
    start(async () => {
      setResult(null);
      const res = await editParagraph({ token, block, lang: current.lang, paragraph, text: draft, base: from }).catch(() => ({ ok: false as const, reason: "offline" as const }));
      setResult(res);
      if (res.ok) {
        setOpen(null);
        router.refresh();
      }
    });

  return (
    // свёрнуто: правка нужна редко, а абзацы главы повторяют её текст — длинная глава не удваивается на экране
    <details id="chapter-edit" data-testid="chapter-edit" className="group flex flex-col gap-3 rounded-card border border-line bg-paper-deep p-4" open={shown} onToggle={(e) => setShown(e.currentTarget.open)}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 font-serif text-xl">
        <span id="chapter-edit-title">{t("bookAny.edit.title")}</span>
        <span aria-hidden className="text-seal transition-transform duration-[240ms] group-open:rotate-90 motion-reduce:transition-none">
          ›
        </span>
      </summary>
      <div className="mt-3 flex flex-col gap-3">
      <p className="text-sm text-ink-soft">{t("bookAny.edit.lead")}</p>
      {langs.length > 1 ? (
        <div role="tablist" aria-label={t("bookAny.edit.title")} className="grid grid-cols-2 gap-1 rounded-button border border-line bg-paper p-1">
          {langs.map((l) => (
            <button
              key={l.lang}
              type="button"
              role="tab"
              aria-selected={lang === l.lang}
              lang={l.lang}
              onClick={() => {
                if (l.lang === lang || !mayClose()) return;
                setResult(null);
                setLang(l.lang);
                setOpen(null);
              }}
              className={`min-h-12 rounded-button px-2 text-base ${lang === l.lang ? "bg-ink text-paper" : "text-ink-soft"}`}
            >
              {LANG_NATIVE[l.lang] ?? l.lang}
            </button>
          ))}
        </div>
      ) : null}
      {result && !(!result.ok && result.reason === "elsewhere") ? (
        <p role="status" data-testid="chapter-edit-result" className={`text-sm ${result.ok ? "text-ink" : "text-seal"}`}>
          {result.ok ? t("bookAny.edit.saved") : result.reason === "offline" ? t("dr.offline") : t(`bookAny.edit.error.${result.reason}`)}
        </p>
      ) : null}
      <ol className="flex flex-col gap-3" lang={current.lang}>
        {current.paras.map((p, i) => (
          <li key={`${current.lang}-${i}`} className="flex flex-col gap-2 border-t border-line pt-3" data-testid={`chapter-para-${current.lang}-${i}`}>
            {open === i ? (
              <form
                action={editParagraphForm}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!tooLong) save(i);
                }}
                className="flex flex-col gap-2"
              >
                <input type="hidden" name="token" value={token} />
                <input type="hidden" name="block" value={block} />
                <input type="hidden" name="lang" value={current.lang} />
                <input type="hidden" name="paragraph" value={i} />
                <input type="hidden" name="base" value={base} />
                <textarea
                  name="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={Math.min(12, Math.max(4, Math.ceil(draft.length / 60)))}
                  aria-describedby={tooLong ? "chapter-edit-long" : undefined}
                  className="w-full rounded-card border border-line bg-paper p-3 font-serif text-lg leading-relaxed text-ink"
                  data-testid="chapter-edit-text"
                />
                <p className="text-xs text-muted">{t("bookAny.edit.empty")}</p>
                {tooLong ? (
                  <p id="chapter-edit-long" role="alert" className="text-sm text-danger" data-testid="chapter-edit-long">
                    {t("bookAny.edit.tooLong", { max: PARAGRAPH_MAX, n: draft.trim().length })}
                  </p>
                ) : null}
                {result && !result.ok && result.reason === "elsewhere" ? (
                  <div role="alert" data-testid="chapter-edit-elsewhere" className={cardCls("paper", "none", "flex flex-col gap-3 p-4")}>
                    <p>{t("dr.srv.elsewhere")}</p>
                    <p className="text-sm text-muted">{t("dr.else.now")}</p>
                    <p className="max-h-60 overflow-y-auto border-l-4 border-seal pl-3 font-serif whitespace-pre-line">{result.current}</p>
                    <button type="button" disabled={pending || tooLong} onClick={() => save(i, result.current)} className="min-h-12 rounded-button bg-ink px-3 text-base text-paper disabled:opacity-60">
                      {t("dr.else.mine")}
                    </button>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => {
                        setOpen(null);
                        setResult(null);
                        router.refresh();
                      }}
                      className="min-h-12 rounded-button border border-line px-3 text-base"
                    >
                      {t("dr.else.theirs")}
                    </button>
                  </div>
                ) : null}
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => mayClose() && setOpen(null)} className="min-h-12 rounded-button border border-line px-3 text-base">
                    {t("bookAny.edit.cancel")}
                  </button>
                  <SubmitButton busy="save" pending={pending} disabled={tooLong} className="min-h-12 rounded-button bg-ink px-3 text-base text-paper disabled:opacity-60" data-testid="chapter-edit-save">
                    {t("bookAny.edit.save")}
                  </SubmitButton>
                </div>
              </form>
            ) : (
              <>
                <p className={`font-serif text-lg leading-relaxed whitespace-pre-line ${current.lang === "ko" ? "break-keep" : ""}`}>{p.text}</p>
                <div className="flex items-center justify-between gap-2">
                  {p.manual ? (
                    <span className={`text-xs ${p.check ? "font-semibold text-seal" : "text-muted"}`} data-testid={p.check ? "para-check" : "para-manual"}>
                      {p.check ? t("bookAny.edit.saved") : t("bookAny.edit.mine")}
                    </span>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (!mayClose()) return;
                      setDraft(p.text);
                      setBase(p.text);
                      setResult(null);
                      setOpen(i);
                    }}
                    className="min-h-12 rounded-button px-3 text-base text-seal underline-offset-4 hover:underline"
                    data-testid={`chapter-para-edit-${i}`}
                  >
                    {t("bookAny.edit.button")}
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ol>
      </div>
    </details>
  );
}
