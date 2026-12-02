// #452 (волна 5, чат E; флаг book_assembler): блок «Решения» на странице семьи — консоль семьи для решения вопросов.
// Только здесь, в PDF не идёт (решение Данила 02.12). В книге мы сами ничего не меняем: семья открывает рассказ и правит
// его — или отвечает «оставить как есть». Что в блоке — lib/decisions/items.ts; ответ — форма → decideAction.
import Link from "next/link";
import { decisionsCountText, type DecisionItem, type DecisionsView } from "@/lib/decisions/items";
import { decideAction } from "./actions";
import { RecipeCard } from "./RecipeCard";

const linkCls = "inline-flex min-h-12 items-center rounded-button bg-paper-deep px-4 py-3 text-ink underline-offset-4 hover:underline";
const buttonCls = "min-h-12 rounded-button border border-jade/60 bg-paper px-4 py-3 text-lg text-ink";

function Actions({ token, item }: { token: string; item: DecisionItem }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
      {item.links.map((l) => (
        <Link key={l.href} href={l.href} className={linkCls}>
          {l.label}
        </Link>
      ))}
      {item.actions.map((a) => (
        <form key={a.choice} action={decideAction}>
          <input type="hidden" name="token" value={token} />
          <input type="hidden" name="type" value={item.ref.type} />
          <input type="hidden" name="id" value={item.ref.id} />
          <input type="hidden" name="choice" value={a.choice} />
          <button type="submit" className={`${buttonCls} w-full sm:w-auto`}>
            {a.label}
          </button>
        </form>
      ))}
    </div>
  );
}

function Item({ token, item }: { token: string; item: DecisionItem }) {
  return (
    <li data-testid={`decision-${item.ref.type}`} className="flex flex-col gap-3 border-t border-line pt-4 first:border-t-0 first:pt-0">
      <div className="flex flex-col gap-1">
        <p className="font-semibold text-elder">
          {item.title}
          {item.done ? <span className="ml-2 text-sm font-normal text-jade">✓ {item.done}</span> : null}
        </p>
        <p className="text-ink-soft">{item.text}</p>
      </div>
      {item.recipe ? <RecipeCard recipe={item.recipe} /> : null}
      {item.preview ? (
        <details>
          <summary className="flex min-h-12 cursor-pointer items-center text-ink underline-offset-4 hover:underline">Прочитать главу</summary>
          <div className="mt-2 flex flex-col gap-3 rounded-card bg-paper-deep px-4 py-4 font-serif text-elder whitespace-pre-line">{item.preview}</div>
        </details>
      ) : null}
      <Actions token={token} item={item} />
    </li>
  );
}

export function Decisions({ token, view, message }: { token: string; view: DecisionsView; message?: { text: string; ok: boolean } | null }) {
  const empty = !view.open.length && !view.done.length && !view.recipes.length && !view.views.length;
  if (empty && !message) return null;
  return (
    <section id="decisions" data-testid="decisions" aria-labelledby="decisions-title" className="flex scroll-mt-4 flex-col gap-4 rounded-card border border-line bg-paper p-4">
      <header className="flex flex-col gap-1">
        <h2 id="decisions-title" className="flex items-center gap-3 font-serif text-2xl">
          Решения
          {view.count > 0 ? (
            <span data-testid="decisions-count" className="rounded-full bg-seal px-3 py-1 font-sans text-sm font-semibold text-paper">
              {view.count}
            </span>
          ) : null}
        </h2>
        <p className="text-ink-soft">
          {view.count > 0 ? `${decisionsCountText(view.count)}. ` : "Вопросов к вам сейчас нет. "}
          В книге мы сами ничего не меняем — решаете вы. В PDF этот блок не попадает.
        </p>
      </header>

      {message ? (
        <p role="status" className={`rounded-card bg-paper-deep px-4 py-3 ${message.ok ? "text-ink" : "text-danger"}`}>
          {message.text}
        </p>
      ) : null}

      {view.open.length > 0 && (
        <ul className="flex flex-col gap-4">
          {view.open.map((item) => (
            <Item key={`${item.ref.type}:${item.ref.id}`} token={token} item={item} />
          ))}
        </ul>
      )}

      {view.recipes.length > 0 && (
        <ul className="flex flex-col gap-4 border-t border-line pt-4">
          {view.recipes.map((item) => (
            <Item key={`${item.ref.type}:${item.ref.id}`} token={token} item={item} />
          ))}
        </ul>
      )}

      {view.views.length > 0 && (
        <details data-testid="decisions-views" className="border-t border-line pt-2">
          <summary className="flex min-h-12 cursor-pointer items-center font-semibold text-elder">Как показывать главы: главой или рассказами</summary>
          <p className="mb-3 text-ink-soft">Глава — рассказы раздела одним связным текстом. Если так нравится меньше, раздел можно показывать рассказами по отдельности — и на этой странице, и в новом PDF.</p>
          <ul className="flex flex-col gap-4">
            {view.views.map((item) => (
              <Item key={`${item.ref.type}:${item.ref.id}`} token={token} item={item} />
            ))}
          </ul>
        </details>
      )}

      {view.done.length > 0 && (
        <details data-testid="decisions-done" className="border-t border-line pt-2">
          <summary className="flex min-h-12 cursor-pointer items-center font-semibold text-elder">Решённые вопросы — {view.done.length}</summary>
          <ul className="flex flex-col gap-4">
            {view.done.map((item) => (
              <Item key={`${item.ref.type}:${item.ref.id}`} token={token} item={item} />
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
