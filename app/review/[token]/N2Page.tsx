// Л2e (#1306, флаг review_v2): страница носителя для заданий Н2 — серверная часть. Дизайн v3 на обёртке data-design="v3",
// интерфейс — на языке носителя. Какой путь сборки у версии «А» / «Б» (prompt_version cmp:…), в браузер не уходит.
import { DIALOG_SIM_TAG } from "@/lib/review/n2/dialog-sim";
import { readN2Answer } from "../_lib/n2/core";
import type { OpenN2 } from "../_lib/n2/store";
import { n2Strings } from "../_lib/n2/strings";
import { v2Strings } from "../_lib/v2/strings";
import { N2App, type N2Card } from "./N2App";

export function N2Page({ token, task }: { token: string; task: Exclude<OpenN2, { status: "none" }> }) {
  const lang = task.lang;
  const v2 = v2Strings(lang);
  const n2 = n2Strings(lang);
  const title = task.status === "active" ? n2.title[task.kind] : v2.title;
  return (
    <div data-design="v3" className="min-h-dvh bg-paper text-ink" lang={lang}>
      <header className="bg-walnut-deep px-4 pt-5 pb-6 text-on-dark">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs tracking-widest text-copper-light uppercase" lang="ru">
            memoroots · Книга семьи
          </p>
          <h1 className="font-display text-3xl font-semibold">{title}</h1>
        </div>
      </header>
      <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-5">
        {task.status === "active" ? (
          <N2App
            token={token}
            lang={lang}
            kind={task.kind}
            completed={Boolean(task.bundle.link.completed_at)}
            cards={task.bundle.items.map((i): N2Card => {
              const f = task.bundle.feedback.find((x) => x.item_id === i.id && x.paragraph === -1);
              return {
                id: i.id,
                group: i.title ?? "",
                // «Книга: сравнение»: А — source_text, Б — model_text; остальное — реплика / подсказка на языке носителя
                a: task.kind === "book_compare" ? i.source_text : i.model_text,
                b: task.kind === "book_compare" ? i.model_text : "",
                // Л5a (#1360): смоделированный диалог — ответ персонажа на эту реплику (носитель видит его перед следующей)
                ...(task.kind === "dialog" && i.prompt_version === DIALOG_SIM_TAG && i.source_text.trim() ? { said: i.source_text } : {}),
                answer: f ? readN2Answer(f.terms) : null,
              };
            })}
            n2={n2}
            v2={v2}
          />
        ) : (
          <section className="rounded-card border border-line bg-linen p-5" data-testid="review-closed">
            <p>{v2.expired}</p>
          </section>
        )}
      </main>
    </div>
  );
}
