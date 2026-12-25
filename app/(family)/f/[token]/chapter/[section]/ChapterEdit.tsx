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
import { editParagraph, editParagraphForm, type ParagraphEditResult } from "./actions";

// Record<BookLang, …>: новый язык книги без подписи не пройдёт проверку типов (#1931)
const LANG_NATIVE: Record<BookLang, string> = { ru: "Русский", kk: "Қазақша", ko: "한국어", en: "English", uk: "Українська", tr: "Türkçe" };

export function ChapterEdit({ token, block, langs }: { token: string; block: string; langs: readonly SectionEditLang[] }) {
  const { t } = useT();
  const router = useRouter();
  const [lang, setLang] = useState(langs[0]?.lang ?? "ru");
  const [open, setOpen] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [result, setResult] = useState<ParagraphEditResult | null>(null);
  const [pending, start] = useTransition();
  const current = langs.find((l) => l.lang === lang) ?? langs[0];
  if (!current) return null;

  const save = (paragraph: number) =>
    start(async () => {
      const res = await editParagraph({ token, block, lang: current.lang, paragraph, text: draft });
      setResult(res);
      if (res.ok) {
        setOpen(null);
        router.refresh();
      }
    });

  return (
    // свёрнуто: правка нужна редко, а абзацы главы повторяют её текст — длинная глава не удваивается на экране
    <details id="chapter-edit" data-testid="chapter-edit" className="group flex flex-col gap-3 rounded-card border border-line bg-paper-deep p-4" open={result !== null || undefined}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 font-serif text-xl">
        <span id="chapter-edit-title">{t("bookAny.edit.title")}</span>
        <span aria-hidden className="text-seal transition-transform duration-200 group-open:rotate-90 motion-reduce:transition-none">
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
      {result ? (
        <p role="status" data-testid="chapter-edit-result" className={`text-sm ${result.ok ? "text-ink" : "text-seal"}`}>
          {result.ok ? t("bookAny.edit.saved") : t(`bookAny.edit.error.${result.reason}`)}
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
                  save(i);
                }}
                className="flex flex-col gap-2"
              >
                <input type="hidden" name="token" value={token} />
                <input type="hidden" name="block" value={block} />
                <input type="hidden" name="lang" value={current.lang} />
                <input type="hidden" name="paragraph" value={i} />
                <textarea
                  name="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={Math.min(12, Math.max(4, Math.ceil(draft.length / 60)))}
                  maxLength={4000}
                  className="w-full rounded-card border border-line bg-paper p-3 font-serif text-lg leading-relaxed text-ink"
                  data-testid="chapter-edit-text"
                />
                <p className="text-xs text-muted">{t("bookAny.edit.empty")}</p>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setOpen(null)} className="min-h-12 rounded-button border border-line px-3 text-base">
                    {t("bookAny.edit.cancel")}
                  </button>
                  <button type="submit" disabled={pending} className="min-h-12 rounded-button bg-ink px-3 text-base text-paper disabled:opacity-60" data-testid="chapter-edit-save">
                    {t("bookAny.edit.save")}
                  </button>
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
                      setDraft(p.text);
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
