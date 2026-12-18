// U1 (#770, флаг book_nav): исходные рассказы раздела и перенесённые куски — общий список для страницы раздела (семья),
// центра и киоска. Ссылки — из модели (у киоска их нет: строка без перехода). Серверный компонент, без запросов к базе.
import Link from "next/link";
import { cardCls } from "@/components/ui/Card";
import { groupListCls, groupRowCls } from "@/components/ui/GroupList";
import type { FragmentView, StoryRef } from "@/lib/book/view/types";
import { RU_T } from "@/lib/i18n/ru-t";
import type { T } from "@/lib/i18n/translate";

const STATE_KEY = { ready: "ch.read", failed: "ch.needHelp", pending: "ch.pending" } as const;
const STATE_CLS = { ready: "text-jade", failed: "text-danger", pending: "text-muted" } as const;
// D2: рассказы — сгруппированным списком (одна карточка, строки через линию)
const row = groupRowCls("md", "justify-between px-4");

export function StoriesList({ stories, label, t = RU_T }: { stories: readonly StoryRef[]; label?: string; t?: T }) {
  if (!stories.length) return null;
  return (
    <div className="flex flex-col gap-2">
      {label ? <p className="text-sm text-muted">{label}</p> : null}
      <ul data-testid="stories-list" className={groupListCls}>
        {stories.map((s) => (
          <li key={s.id}>
            {s.href ? (
              <Link href={s.href} className={`press ${row} active:bg-paper-deep`}>
                <span>{s.title}</span>
                <span className={`shrink-0 text-sm ${STATE_CLS[s.state]}`}>{t(STATE_KEY[s.state])}</span>
              </Link>
            ) : (
              <div className={row}>
                <span>{s.title}</span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Куски из рассказов других глав — ТЕКСТОМ, с пометкой «Из рассказа «…» (глава «…»)» и ссылкой на весь рассказ. */
export function FragmentsList({ fragments, label, t = RU_T }: { fragments: readonly FragmentView[]; label?: string; t?: T }) {
  if (!fragments.length) return null;
  return (
    <div className="flex flex-col gap-2">
      {label ? <p className="text-sm text-muted">{label}</p> : null}
      <ul className="flex flex-col gap-3">
        {fragments.map((f) => (
          <li key={f.storyId} data-testid="fragment" className={`flex flex-col gap-3 ${cardCls()}`}>
            {f.text
              ? f.text.split(/\n{2,}/).map((para, i) => (
                  <p key={i} className="font-serif text-elder whitespace-pre-line text-ink-soft">
                    {para}
                  </p>
                ))
              : null}
            {f.href ? (
              <Link href={f.href} className="flex min-h-12 items-center justify-between gap-3 text-ink-soft">
                <span data-testid="fragment-caption">{f.caption}</span>
                <span className="shrink-0 text-sm text-jade">{t("ch.readAll")}</span>
              </Link>
            ) : (
              <p data-testid="fragment-caption" className="text-ink-soft">
                {f.caption}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
