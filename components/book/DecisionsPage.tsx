// U1 (#770, флаг book_nav): страница «Решения» — отдельно от хаба, два раздела:
//   «Факты» — расхождения анкеты и рассказов, глав между собой, древо: было → стало; «Как в рассказе» (анкета берёт
//             значение из рассказа), «Как в анкете» (оставить как есть), «Исправить» (открыть рассказ или древо);
//   «Как показывать главы» — по каждому разделу краткое превью обоих вариантов (главой / рассказами) и переключатель.
// Плавное раскрытие — <details> (без JS), ответ — обычная форма (работает и без JS) → «Готово — книга пересоберётся».
// В PDF ничего отсюда не попадает. Действие (server action) и скрытые поля даёт страница аудитории; без canDecide —
// только чтение, кнопок нет.
import Link from "next/link";
import type { ReactNode } from "react";
import type { ChapterPiece } from "@/lib/book/chapters";
import type { BookCapabilities } from "@/lib/book/view/capabilities";
import type { BookView } from "@/lib/book/view/types";
import { decisionsCountText, type DecisionItem } from "@/lib/decisions/items";
import { wordsCountText, type WordCheck } from "@/lib/decisions/words";
import { BackLink } from "@/components/ui/AppHeader";
import { buttonCls } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { RecipeCard } from "./RecipeCard";

type Action = (fd: FormData) => void | Promise<void>;

// #818: плавное раскрытие и в Safari — класс Disclosure (grid-rows 0fr → 1fr, общий CSS), тело — в .disclosure-body
const details = "disclosure group rounded-card border border-line bg-paper";
const summary = "flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden";
// D2: кнопки решений — базовые (primary / secondary); выбранный вариант — чернилами, как было
const btn = "min-h-12 w-full rounded-button px-4 py-3 text-base";
const primary = buttonCls("primary", "md", "w-full");
const secondary = buttonCls("secondary", "md", "w-full");
const fix = buttonCls("secondary", "md", "w-full", "border-jade/60");

// чат C (флаг asr_review): поле «свой вариант» — как поля правки рассказа (DraftEditor)
const field = "min-h-12 w-full rounded-card border border-line bg-paper px-4 py-3 text-lg text-ink placeholder:text-muted focus:border-ink focus:outline-none";

const EXCERPT = 280;
const cut = (s: string) => (s.length > EXCERPT ? `${s.slice(0, EXCERPT).replace(/\s+\S*$/, "")}…` : s);
const paras = (pieces: readonly ChapterPiece[]) => pieces.flatMap((p) => (p.kind === "para" ? [p.text] : p.kind === "ladder" ? [p.lines.join(", ")] : []));

function Choice({ action, hidden, item, choice, label, cls }: { action: Action; hidden: Record<string, string>; item: DecisionItem; choice: string; label: string; cls: string }) {
  return (
    <form action={action}>
      {Object.entries(hidden).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <input type="hidden" name="type" value={item.ref.type} />
      <input type="hidden" name="id" value={item.ref.id} />
      <input type="hidden" name="choice" value={choice} />
      <button type="submit" className={cls}>
        {label}
      </button>
    </form>
  );
}

function Change({ item }: { item: DecisionItem }) {
  const c = item.change;
  if (!c) return null;
  return (
    <div data-testid="decision-change" className={cardCls("deep", "md", "flex flex-col gap-2")}>
      <p className="text-sm tracking-widest text-seal uppercase">{c.what}</p>
      <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-elder">
        <span className="flex flex-col">
          <span data-testid="change-was" className="font-semibold text-ink">
            {c.was}
          </span>
          <span className="text-sm text-muted">{c.wasWhere}</span>
        </span>
        <span aria-label="стало" className="text-seal">
          →
        </span>
        <span className="flex flex-col">
          <span data-testid="change-now" className="font-semibold text-ink">
            {c.now}
          </span>
          <span className="text-sm text-muted">{c.nowWhere}</span>
        </span>
      </p>
    </div>
  );
}

/** Предложение рассказа с выделенным словом. */
function Marked({ w }: { w: WordCheck }) {
  if (!w.mark) return <>{w.sentence}</>;
  return (
    <>
      {w.sentence.slice(0, w.mark.start)}
      <mark data-testid="word-heard" className="rounded bg-paper-deep px-1 font-semibold text-ink underline decoration-seal decoration-2 underline-offset-4">
        {w.sentence.slice(w.mark.start, w.mark.end)}
      </mark>
      {w.sentence.slice(w.mark.end)}
    </>
  );
}

/**
 * Чат C (флаг asr_review): «Проверьте слово» — сомнительное место расшифровки. Варианты: как, вероятно, сказано; как
 * услышали; свой. Ответ — обычная форма (работает и без JS): слово в тексте рассказа, в словаре семьи, карточка уходит.
 */
function WordCard({ w, action, hidden, canDecide }: { w: WordCheck; action: Action; hidden: Record<string, string>; canDecide: boolean }) {
  const fields = (pick: string) => (
    <>
      {Object.entries(hidden).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <input type="hidden" name="type" value="asr" />
      <input type="hidden" name="id" value={w.key} />
      <input type="hidden" name="choice" value="word" />
      <input type="hidden" name="story" value={w.storyId} />
      <input type="hidden" name="pick" value={pick} />
    </>
  );
  return (
    <li data-testid="word-check" data-key={w.key} className={cardCls("paper", "md", "flex flex-col gap-3")}>
      <p className="text-sm tracking-widest text-seal uppercase">{w.storyTitle ? `Рассказ «${w.storyTitle}»` : "Рассказ"}</p>
      <p data-testid="word-sentence" className="font-serif text-lg text-ink">
        <Marked w={w} />
      </p>
      {w.reason ? <p className="text-sm text-muted">{w.reason}</p> : null}
      {canDecide ? (
        <div className="flex flex-col gap-2">
          {w.suggestion ? (
            <form action={action}>
              {fields("suggestion")}
              <button type="submit" data-testid="word-suggestion" className={primary}>
                {w.suggestion}
              </button>
            </form>
          ) : null}
          <form action={action}>
            {fields("heard")}
            <button type="submit" data-testid="word-keep" className={w.suggestion ? secondary : primary}>
              как услышали: {w.heard}
            </button>
          </form>
          <form action={action} className="flex flex-col gap-2">
            {fields("own")}
            <label className="flex flex-col gap-1">
              <span className="text-sm text-ink-soft">Свой вариант</span>
              <input name="word" required maxLength={60} autoComplete="off" placeholder="Как должно быть в книге" data-testid="word-own" className={field} />
            </label>
            <button type="submit" data-testid="word-own-save" className={secondary}>
              Так верно
            </button>
          </form>
        </div>
      ) : null}
    </li>
  );
}

function Fact({ item, caps, action, hidden, treeHref }: { item: DecisionItem; caps: BookCapabilities; action: Action; hidden: Record<string, string>; treeHref: string | null }) {
  const keep = item.actions[0];
  const isProfile = item.ref.type === "profile";
  // «Исправить»: анкетный вопрос о родителях — на древе; остальное — в рассказе
  const fixLinks = isProfile && (item.onTree || !item.fromStory) && treeHref ? [{ href: treeHref, label: "Исправить на древе" }] : item.links.map((l) => ({ href: l.href, label: `Исправить: ${l.label}` }));
  return (
    <li>
      <details data-testid={`fact-${item.ref.type}`} className={details}>
        <summary className={summary}>
          <span className="flex min-w-0 flex-col">
            <span className="font-semibold text-ink">{item.title}</span>
            {item.change ? (
              <span className="text-sm text-ink-soft">
                {item.change.what}: {item.change.was} → {item.change.now}
              </span>
            ) : null}
            {item.done ? <span className="text-sm text-jade">✓ {item.done}</span> : null}
          </span>
          <span aria-hidden className="shrink-0 text-seal transition-transform group-open:rotate-90">
            ›
          </span>
        </summary>
        <div className="disclosure-body">
        <div className="flex flex-col gap-3 px-4 pb-4">
          <Change item={item} />
          <p className="text-ink-soft">{item.text}</p>
          {caps.canDecide ? (
            <div className="flex flex-col gap-2">
              {item.done ? (
                keep ? <Choice action={action} hidden={hidden} item={item} choice={keep.choice} label={keep.label} cls={secondary} /> : null
              ) : (
                <>
                  {isProfile && item.fromStory ? <Choice action={action} hidden={hidden} item={item} choice="story" label="Как в рассказе" cls={primary} /> : null}
                  {/* #772: расхождение между главами — правка другого рассказа с подсказкой значения */}
                  {caps.canEdit
                    ? (item.asIn ?? []).map((l) => (
                        <Link key={l.href} href={l.href} data-testid="decision-as-in" className={`${primary} flex items-center justify-center`}>
                          {l.label}
                        </Link>
                      ))
                    : null}
                  {keep ? <Choice action={action} hidden={hidden} item={item} choice={keep.choice} label={isProfile ? "Как в анкете" : keep.label} cls={secondary} /> : null}
                </>
              )}
            </div>
          ) : null}
          {caps.canEdit && !item.done
            ? fixLinks.map((l) => (
                <Link key={l.href} href={l.href} className={fix}>
                  {l.label}
                </Link>
              ))
            : null}
        </div>
        </div>
      </details>
    </li>
  );
}

function ViewChoice({ item, view, caps, action, hidden }: { item: DecisionItem; view: BookView; caps: BookCapabilities; action: Action; hidden: Record<string, string> }) {
  const section = view.sections.find((s) => s.block === item.block);
  const chapterParas = section?.chapter ? paras(section.chapter.texts[0]?.pieces ?? []) : [];
  const chapterPreview = cut((chapterParas.length ? chapterParas.slice(0, 2).join(" ") : (item.chapterText ?? item.preview ?? "")).replace(/\s+/g, " ").trim());
  const titles = section ? [...section.stories, ...section.later].map((s) => s.title) : [];
  const asChapter = item.shownAsChapter ?? false;
  const switchTo = item.actions[0];
  const option = (on: boolean, label: string) =>
    on ? (
      <span aria-current="true" className={`${btn} flex items-center justify-center bg-ink text-paper`}>
        {label} ✓
      </span>
    ) : caps.canDecide && switchTo ? (
      <Choice action={action} hidden={hidden} item={item} choice={switchTo.choice} label={label} cls={secondary} />
    ) : (
      <span className={`${btn} flex items-center justify-center border border-line text-muted`}>{label}</span>
    );
  return (
    <li>
      <details data-testid="view-choice" data-block={item.block} className={details}>
        <summary className={summary}>
          <span className="flex min-w-0 flex-col">
            <span className="font-semibold text-ink">{item.title}</span>
            <span className="text-sm text-ink-soft">{asChapter ? "сейчас — главой" : "сейчас — рассказами"}</span>
          </span>
          <span aria-hidden className="shrink-0 text-seal transition-transform group-open:rotate-90">
            ›
          </span>
        </summary>
        <div className="disclosure-body">
        <div className="flex flex-col gap-3 px-4 pb-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className={`flex flex-col gap-2 rounded-card px-4 py-3 ${asChapter ? "border border-jade/50 bg-paper-deep" : "bg-paper-deep"}`}>
              <p className="text-sm tracking-widest text-seal uppercase">Главой</p>
              <p data-testid="preview-chapter" className="font-serif text-ink-soft">
                {chapterPreview || "Текст главы появится после сборки."}
              </p>
            </div>
            <div className={`flex flex-col gap-2 rounded-card px-4 py-3 ${!asChapter ? "border border-jade/50 bg-paper-deep" : "bg-paper-deep"}`}>
              <p className="text-sm tracking-widest text-seal uppercase">Рассказами</p>
              {titles.length ? (
                <ul data-testid="preview-stories" className="flex list-disc flex-col gap-1 pl-5 text-ink-soft">
                  {titles.slice(0, 5).map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                  {titles.length > 5 ? <li>и ещё {titles.length - 5}</li> : null}
                </ul>
              ) : (
                <p className="text-ink-soft">Каждый рассказ — отдельно, как записан.</p>
              )}
            </div>
          </div>
          <p className="text-sm text-muted">{item.text}</p>
          <div role="group" aria-label="Как показывать главу" className="grid grid-cols-2 gap-2">
            {option(asChapter, "Главой")}
            {option(!asChapter, "Рассказами")}
          </div>
        </div>
        </div>
      </details>
    </li>
  );
}

export function DecisionsPage({
  view,
  caps,
  action,
  hidden,
  message,
  top,
}: {
  view: BookView;
  caps: BookCapabilities;
  action: Action;
  /** Скрытые поля формы (у семьи — токен) */
  hidden: Record<string, string>;
  message?: { text: string; ok: boolean } | null;
  top?: ReactNode;
}) {
  const d = view.decisions;
  const hub = view.hrefs.hub;
  const open = d?.open ?? [];
  const done = d?.done ?? [];
  return (
    <main data-testid="decisions-page" className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-6">
      {hub ? (
        <nav className="flex min-h-14 items-center border-b border-line">
          <BackLink href={`${hub}#tile-decisions`}>← Оглавление</BackLink>
        </nav>
      ) : null}
      {top}
      <header className="flex flex-col gap-2">
        <h1 className="flex items-center gap-3 font-serif text-3xl">
          Решения
          {d && d.count > 0 ? (
            <span data-testid="decisions-count" className="rounded-full bg-seal px-3 py-1 font-sans text-sm font-semibold text-paper">
              {d.count}
            </span>
          ) : null}
        </h1>
        <p className="text-ink-soft">
          {d && d.count > 0 ? `${decisionsCountText(d.count)}. ` : "Вопросов к вам сейчас нет. "}В книге мы сами ничего не меняем — решаете вы. В PDF эта страница не попадает.
        </p>
      </header>

      {message ? (
        <p role="status" data-testid="decisions-message" className={`rounded-card px-4 py-3 ${message.ok ? "border border-jade/40 bg-paper-deep text-ink" : "bg-paper-deep text-danger"}`}>
          {message.text}
        </p>
      ) : null}

      {d?.words.length ? (
        <section aria-labelledby="words-title" data-testid="word-checks" className="flex flex-col gap-3">
          <h2 id="words-title" className="font-serif text-2xl">
            Проверьте слово
          </h2>
          <p className="text-ink-soft">
            {`${wordsCountText(d.words.length)} мы расслышали неуверенно. Выберите, как верно, — поправим в рассказе и запомним для следующих записей.`}
          </p>
          <ul className="flex flex-col gap-3">
            {d.words.map((w) => (
              <WordCard key={w.key} w={w} action={action} hidden={hidden} canDecide={caps.canDecide} />
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="facts-title" className="flex flex-col gap-3">
        <h2 id="facts-title" className="font-serif text-2xl">
          Факты
        </h2>
        {open.length ? (
          <ul data-testid="facts" className="flex flex-col gap-3">
            {open.map((item) => (
              <Fact key={`${item.ref.type}:${item.ref.id}`} item={item} caps={caps} action={action} hidden={hidden} treeHref={view.hrefs.tree} />
            ))}
          </ul>
        ) : (
          <p className={cardCls("deep", "md", "text-ink-soft")}>Анкета, рассказы и древо друг с другом не спорят.</p>
        )}
        {done.length ? (
          <details className={details}>
            <summary className={summary}>
              <span className="font-semibold text-ink">Решённые — {done.length}</span>
              <span aria-hidden className="text-seal transition-transform group-open:rotate-90">
                ›
              </span>
            </summary>
            <div className="disclosure-body">
            <ul className="flex flex-col gap-3 px-4 pb-4">
              {done.map((item) => (
                <Fact key={`${item.ref.type}:${item.ref.id}`} item={item} caps={caps} action={action} hidden={hidden} treeHref={view.hrefs.tree} />
              ))}
            </ul>
            </div>
          </details>
        ) : null}
      </section>

      <section aria-labelledby="views-title" className="flex flex-col gap-3">
        <h2 id="views-title" className="font-serif text-2xl">
          Как показывать главы
        </h2>
        <p className="text-ink-soft">Глава — рассказы раздела одним связным текстом. Если так нравится меньше, раздел можно показывать рассказами по отдельности — и здесь, и в новом PDF.</p>
        {d?.views.length ? (
          <ul data-testid="views" className="flex flex-col gap-3">
            {d.views.map((item) => (
              <ViewChoice key={item.ref.id} item={item} view={view} caps={caps} action={action} hidden={hidden} />
            ))}
          </ul>
        ) : (
          <p className={cardCls("deep", "md", "text-ink-soft")}>Выбирать пока не из чего: собранных глав ещё нет.</p>
        )}
        {d?.recipes.length ? (
          <ul className="flex flex-col gap-3">
            {d.recipes.map((item) => (
              <li key={item.ref.id} data-testid="decision-recipe" className="flex flex-col gap-3 rounded-card border border-line bg-paper p-4">
                <p className="font-semibold text-ink">
                  {item.title}
                  {item.done ? <span className="ml-2 text-sm font-normal text-jade">✓ {item.done}</span> : null}
                </p>
                {item.recipe ? <RecipeCard recipe={item.recipe} /> : null}
                <p className="text-ink-soft">{item.text}</p>
                {caps.canDecide && item.actions[0] ? <Choice action={action} hidden={hidden} item={item} choice={item.actions[0].choice} label={item.actions[0].label} cls={secondary} /> : null}
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </main>
  );
}
