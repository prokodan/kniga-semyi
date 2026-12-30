// «Задания носителям» (/admin/reviews, раздел «Языки»): всё, что уходит проверяющему ссылкой, на одной странице (3А). Сверху — задания по слоям
// языка (#1273, флаг review_v2), ниже — проверка перевода (_ui/Checks.tsx, флаг quality_loop), в конце — прежние ссылки #232, если они есть.
// Токен показываем один раз, в базе — хэш. Выгрузка отзывов — Actions → reviews-export → PR с eval/reviews/*.md и eval/golden/<пара>.jsonl.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Badge, Notice, Section } from "@/components/admin/ui";
import { Checks, Revoke } from "./_ui/Checks";
import { REVIEW_AXES } from "@/lib/types";
import { isLab, isAdminConfigured } from "../ai/_lib/session";
import { AXIS_RU } from "@/eval/reviews/format";
import { linkStats, linkStatus, type LinkStats } from "./_lib/core";
import type { LinkBundle } from "./_lib/repo";
import { setOptions } from "./_lib/sets";
import { reviewStore } from "./_lib/store";
import { revokeLinkAction } from "./actions";
import { CreateLinkForm } from "./CreateLinkForm";
import { TaskForm, type LangOption } from "./TaskForm";
import { flag } from "@/lib/flags";
import { LANGUAGES } from "@/lib/i18n/languages";
import { REVIEW_TASK_LANGS, REVIEW_TASK_TYPES } from "@/lib/types";
import { readAnswer } from "@/app/review/_lib/v2/core";
import { catalogFor, taskRows, type TaskRow } from "@/app/review/_lib/v2/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Задания носителям · админка · Книга семьи", robots: { index: false, follow: false } };

const date = (iso: string) =>
  new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Almaty", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

const STATUS = {
  active: { label: "активна", tone: "ok" },
  expired: { label: "истекла", tone: "off" },
  revoked: { label: "отозвана", tone: "over" },
} as const;

export default async function AdminReviewsPage({ searchParams }: { searchParams: Promise<{ old?: string | string[]; msg?: string | string[]; tone?: string | string[] }> }) {
  const sp = await searchParams;
  const old = sp.old === "1"; // запасной вход к форме v1 (e2e и разбор старых ссылок): ?old=1
  if (!isAdminConfigured() || !(await isLab())) redirect("/admin");

  let rows: { b: LinkBundle; s: LinkStats }[] | null = null;
  let memory = false;
  try {
    const r = reviewStore();
    memory = r.memory;
    const links = await r.store.links();
    rows = await Promise.all(
      links.map(async (l) => {
        const b = await r.store.bundle(l);
        return { b, s: linkStats(b.items, b.feedback) };
      }),
    );
  } catch (e) {
    console.error("[admin/reviews]", e instanceof Error ? e.message : e);
  }
  const v2 = flag("review_v2");
  let tasks: TaskRow[] | null = null;
  let langs: LangOption[] = [];
  if (v2) {
    tasks = await taskRows().catch((e) => {
      console.error("[admin/reviews] задания v2:", e instanceof Error ? e.message : e);
      return null;
    });
    langs = await Promise.all(
      REVIEW_TASK_LANGS.map(async (code) => {
        const counts = { phrases: 0, ui: 0, book: 0 };
        for (const t of REVIEW_TASK_TYPES) counts[t] = (await catalogFor(code, t).catch(() => [])).length;
        return { code, label: `${LANGUAGES[code].native} (${code})`, counts };
      }),
    );
  }
  // прежний список — без заданий v2 и ссылок «Проверки перевода» (у них свои разделы)
  if (rows) rows = rows.filter(({ b }) => !b.link.items_set.startsWith("v2:") && !b.link.items_set.startsWith("n2:") && !(b.link as { kind?: unknown }).kind);

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6 sm:px-6">
      <header className="border-b border-line pb-3">
        <h1 className="font-serif text-2xl">Задания носителям</h1>
        <p className="text-sm text-ink-soft">
          Личная ссылка: носитель с телефона правит перевод, ставит оценки и пишет комментарии. Тексты только вымышленные, глав живых семей здесь нет.
        </p>
      </header>
      {sp.msg ? <Notice tone={sp.tone === "err" ? "err" : "ok"}>{String(sp.msg)}</Notice> : null}

      {memory ? <Notice tone="info">База не настроена: ссылки живут в памяти сервера.</Notice> : null}
      {!rows ? <Notice tone="err">Не удалось прочитать ссылки. Обновите страницу.</Notice> : null}

      {v2 ? (
        <>
          <Section title="Создать задание" hint="Что проверяет носитель: фразы с голосом, слова на экранах или перевод книги. Карточки подбираются сами.">
            <TaskForm langs={langs} />
          </Section>
          <Section title="Задания" hint="Ответы разбираются сами и попадают на страницу «Решить». Надёжность считаем по контрольным карточкам.">
            {!tasks ? <Notice tone="err">Не удалось прочитать задания. Обновите страницу.</Notice> : null}
            {tasks && tasks.length === 0 ? <p className="text-ink-soft">Заданий пока нет.</p> : null}
            <ul className="flex flex-col gap-2">
              {(tasks ?? []).map((t) => {
                const st = STATUS[linkStatus(t.bundle.link)];
                const answers = t.bundle.feedback.filter((f) => f.paragraph === -1);
                const count = (v: string) => answers.filter((f) => readAnswer(f.terms)?.v === v).length;
                const skipped = answers.filter((f) => f.skipped).length;
                return (
                  <li key={t.bundle.link.id} className="flex flex-col gap-1 rounded-card border border-line bg-paper p-4 text-sm" data-review-task={t.bundle.link.id}>
                    <div className="flex flex-wrap items-center gap-2">
                      <b className="text-base">{LANGUAGES[t.lang].native}</b>
                      <span>{t.type === "phrases" ? "фразы" : t.type === "ui" ? "интерфейс" : "книга"}</span>
                      <span className="text-ink-soft">{t.bundle.link.items_set}</span>
                      <Badge tone={st.tone}>{st.label}</Badge>
                      {t.bundle.link.completed_at ? <Badge tone="ok">готово</Badge> : null}
                    </div>
                    <p>
                      Ответов <b>{answers.length}</b> из {t.bundle.items.length} · 👍 {count("ok")} · ✏️ {count("fix")} · ❓ {count("unclear")}
                      {skipped ? ` · пропущено ${skipped}` : ""}
                    </p>
                    <p className={t.reliability.low ? "text-danger" : "text-ink-soft"}>
                      Надёжность {t.reliability.weight.toFixed(2)} · контрольных верно {t.reliability.hits} из {t.reliability.controls}
                      {t.reliability.low ? ", низкая: замечания будут с пометкой" : ""}
                    </p>
                    <p className="text-xs text-muted">
                      создано {date(t.bundle.link.created_at)} · до {date(t.bundle.link.expires_at)} · id {t.bundle.link.id.slice(0, 8)}
                    </p>
                    {st === STATUS.active ? <Revoke id={t.bundle.link.id} action={revokeLinkAction} /> : null}
                  </li>
                );
              })}
            </ul>
          </Section>
        </>
      ) : null}

      {flag("quality_loop") ? <Checks /> : null}

      {/* при review_v2 ссылки создаются заданиями (форма выше); форма v1 — только с ?old=1 */}
      {v2 && !old ? null : (
        <Section title="Новая ссылка">
          <CreateLinkForm sets={setOptions()} />
        </Section>
      )}

      {rows?.length || !v2 || old ? (
      <Section title={v2 ? "Прежние ссылки" : "Ссылки"} hint="Ссылку целиком мы не храним: потеряли — создайте новую и отзовите старую.">
        {rows && rows.length === 0 ? <p className="text-ink-soft">Ссылок пока нет.</p> : null}
        <ul className="flex flex-col gap-2">
          {(rows ?? []).map(({ b, s }) => {
            const st = STATUS[linkStatus(b.link)];
            const avg = REVIEW_AXES.filter((a) => s.avg[a] !== undefined).map((a) => `${AXIS_RU[a]} ${s.avg[a]!.toFixed(1)}`);
            return (
              <li key={b.link.id} className="flex flex-col gap-2 rounded-card border border-line bg-paper p-4 text-sm" data-review-link={b.link.id}>
                <div className="flex flex-wrap items-center gap-2">
                  <b className="text-base">{b.link.reviewer_label}</b>
                  <span>{b.link.pair}</span>
                  <span className="text-ink-soft">{b.link.mode === "texts" ? "тексты" : "вопросы"} · {b.link.items_set}</span>
                  <Badge tone={st.tone}>{st.label}</Badge>
                </div>
                <p data-testid="review-link-progress">
                  Проверено <b>{s.reviewed}</b> из {s.items}
                  {s.skipped ? ` · пропущено ${s.skipped}` : ""} · правок абзацев {s.edits} · комментариев {s.comments}
                </p>
                <p className="text-ink-soft">{avg.length ? `Средние: ${avg.join(" · ")}` : "Оценок пока нет"}</p>
                <p className="text-xs text-muted">
                  создана {date(b.link.created_at)} · до {date(b.link.expires_at)}
                  {s.lastAt ? ` · последний отзыв ${date(s.lastAt)}` : ""} · id {b.link.id.slice(0, 8)}
                </p>
                {st.label === "активна" ? (
                  <Revoke id={b.link.id} action={revokeLinkAction} />
                ) : null}
              </li>
            );
          })}
        </ul>
      </Section>
      ) : null}
    </main>
  );
}
