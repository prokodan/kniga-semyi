// /review/<токен> — страница носителя языка (#232, docs/v2/LANGUAGES.md §3). Без входа: личная ссылка из /admin/reviews.
// Только вымышленные тексты (eval-персонажи, демо, вопросы банка). Подписи — на языке пары и по-русски.
// Флаг не нужен: семьи страницу не видят, ссылку выдаёт команда.
// #353: ссылки 2.0 (review_links.kind = text | terms, вкладка /admin/quality/checks) — экран CheckApp за флагом
// quality_loop; старые ссылки #232 (kind = null) и всё при выключенном флаге — как раньше.
// Л1e (#1273): задания v2 (review_links.kind = phrases | ui | book) — экран V2App в дизайне v3 за флагом review_v2;
// выключен — такая ссылка «не найдена», остальные ссылки — как раньше.
// Л2e (#1306): задания Н2 (review_links.kind = book_compare | asr | dialog) — экран N2App, тот же флаг review_v2.
import type { Metadata } from "next";
import { alignParagraphs, pairLangs } from "@/app/admin/reviews/_lib/core";
import { openReview } from "@/app/admin/reviews/_lib/store";
import { CRITERIA, isUiLang } from "@/app/admin/quality/checks/_lib/core";
import { openCheck } from "@/app/admin/quality/checks/_lib/store";
import { flag } from "@/lib/flags";
import type { BookLang, ReviewAxis, ReviewPair } from "@/lib/types";
import { openTask } from "../_lib/v2/store";
import { V2Page } from "./V2Page";
import { openN2Task } from "../_lib/n2/store";
import { N2Page } from "./N2Page";
import { checkDictionary, closedText } from "../_lib/checks-strings";
import { dictionary, t } from "../_lib/strings";
import { CheckApp, type CheckClientFeedback, type CheckClientItem } from "./CheckApp";
import { ReviewApp, type ClientFeedback, type ClientItem } from "./ReviewApp";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Проверка перевода · Книга семьи",
  robots: { index: false, follow: false },
  referrer: "same-origin",
};

function Shell({ lang, children }: { lang: BookLang; children: React.ReactNode }) {
  const title = t(lang, "title");
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-4 bg-paper px-4 py-6 text-ink sm:px-6" lang={lang}>
      <header>
        <p className="text-xs tracking-widest text-muted uppercase" lang="ru">
          Книга семьи
        </p>
        <h1 className="font-serif text-2xl">
          {title.native}
          {title.ru ? (
            <span lang="ru" className="block text-base text-muted">
              {title.ru}
            </span>
          ) : null}
        </h1>
      </header>
      {children}
    </main>
  );
}

function Message({ lang, k }: { lang: BookLang; k: "invalid" | "expired" }) {
  // язык неизвестен (ссылки нет) — показываем все три
  const langs: BookLang[] = lang === "ru" ? ["ko", "kk"] : [lang];
  return (
    <Shell lang={langs[0]!}>
      <section className="flex flex-col gap-2 rounded-card bg-paper-deep p-5 shadow-card" data-testid="review-closed">
        {langs.map((l) => (
          <p key={l} lang={l}>
            {t(l, k).native}
          </p>
        ))}
        <p lang="ru" className="text-ink-soft">
          {t("ko", k).ru}
        </p>
      </section>
    </Shell>
  );
}

async function CheckPage({ token }: { token: string }) {
  const opened = await openCheck(token);
  if (opened.status === "legacy") return null;
  if (opened.status === "missing") {
    return (
      <Shell lang="ko">
        <section className="flex flex-col gap-2 rounded-card bg-paper-deep p-5 shadow-card" data-testid="review-closed">
          {closedText("invalid", null).map((l, i) => (
            <p key={i}>{l.native}</p>
          ))}
        </section>
      </Shell>
    );
  }
  // openCheck не отдаёт задания v2 (status missing) — здесь только пары ru-ko / ru-kk и интерфейс ru / ko / kk
  const { to } = pairLangs(opened.link.pair as ReviewPair);
  const ui = isUiLang(opened.link.ui_lang) ? opened.link.ui_lang : to === "kk" ? "kk" : "ko";
  if (opened.status !== "active") {
    return (
      <Shell lang={ui}>
        <section className="flex flex-col gap-2 rounded-card bg-paper-deep p-5 shadow-card" data-testid="review-closed">
          {closedText("expired", ui).map((l, i) => (
            <p key={i} lang={i === 0 ? ui : "ru"}>
              {l.native}
            </p>
          ))}
        </section>
      </Shell>
    );
  }
  const { link, items, feedback } = opened.bundle;
  const kind = link.kind === "terms" ? "terms" : "text";
  const criteria = (link.criteria?.length ? link.criteria : CRITERIA).filter((c): c is ReviewAxis => (CRITERIA as readonly string[]).includes(c));
  const clientItems: CheckClientItem[] = items.map((i) => ({
    id: i.id,
    title: i.title,
    paragraphs: alignParagraphs(i.source_text, i.model_text),
    focusTerms: Array.isArray(i.focus_terms) ? i.focus_terms.slice(0, 8) : [],
  }));
  const initial: Record<string, CheckClientFeedback> = {};
  for (const f of feedback) {
    initial[`${f.item_id}:${f.paragraph}`] = {
      paragraph: f.paragraph,
      edited_text: f.edited_text,
      ratings: f.ratings ?? {},
      comment: f.comment,
      skipped: f.skipped,
      terms: f.terms ?? {},
    };
  }
  const dict = checkDictionary(ui, to);
  return (
    <Shell lang={ui}>
      <CheckApp
        token={token}
        kind={kind}
        uiLang={ui}
        target={to}
        items={clientItems}
        criteria={criteria}
        initial={initial}
        completed={Boolean(link.completed_at)}
        dict={dict}
      />
    </Shell>
  );
}

export default async function ReviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (flag("review_v2")) {
    const task = await openTask(token).catch(() => ({ status: "none" }) as const);
    if (task.status !== "none") return <V2Page token={token} task={task} />;
    // Л2e (#1306): задания Н2 — «Книга: сравнение», «Нас понимают?», «Живой диалог»
    const n2 = await openN2Task(token).catch(() => ({ status: "none" }) as const);
    if (n2.status !== "none") return <N2Page token={token} task={n2} />;
  }
  if (flag("quality_loop")) {
    const v2 = await CheckPage({ token });
    if (v2) return v2;
  }
  const opened = await openReview(token);
  if (opened.status === "missing") return <Message lang="ru" k="invalid" />;
  const { to } = pairLangs(opened.link.pair);
  if (opened.status !== "active" || !opened.bundle) return <Message lang={to} k="expired" />;

  const { items, feedback } = opened.bundle;
  const clientItems: ClientItem[] = items.map((i) => ({
    id: i.id,
    title: i.title,
    kind: i.kind === "question" ? "question" : "chapter",
    paragraphs: alignParagraphs(i.source_text, i.model_text),
  }));
  const initial: Record<string, ClientFeedback> = {};
  for (const f of feedback) {
    initial[`${f.item_id}:${f.paragraph}`] = {
      paragraph: f.paragraph,
      edited_text: f.edited_text,
      ratings: f.ratings ?? {},
      comment: f.comment,
      skipped: f.skipped,
    };
  }
  const dict = dictionary(to);
  const intro = opened.link.mode === "questions" ? dict.introQuestions : dict.intro;

  return (
    <Shell lang={to}>
      <section className="flex flex-col gap-2 rounded-card bg-paper-deep p-4 text-ink-soft">
        <p>{intro.native}</p>
        {intro.ru ? <p lang="ru" className="text-sm text-muted">{intro.ru}</p> : null}
        <p className="text-sm">
          {dict.fiction.native}
          {dict.fiction.ru ? <span lang="ru" className="text-muted"> · {dict.fiction.ru}</span> : null}
        </p>
      </section>
      <ReviewApp token={token} lang={to} items={clientItems} initial={initial} dict={dict} />
    </Shell>
  );
}
