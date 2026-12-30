// «Сравнить сборки» (была «Песочница», Л2e #1306 → Л4d #1342; 3А — вид ?view=compare страницы «Книга на языке рассказа»).
// Персонаж eval или демо-семья (is_demo) + раздел → НАСТОЯЩАЯ сборка двумя путями (Л2b-1: на языке рассказа и через русский) с метриками →
// «Отправить носителям на сравнение». Живые семьи — никогда (тесты two-ways.test.ts, n2.test.ts).
// Режим ИИ: на экране — заглушка (бесплатно, на лету, не сохраняется) или сохранённая сборка; моделью — только по кнопке с ценой.
import "server-only";
import Link from "next/link";
import { Notice, Section, btnCls, btnGhostCls, inputCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { PATH_RU, chapterMetrics, lostNumbers, type AssemblePath } from "@/app/review/_lib/n2/core";
import { langsStore } from "@/lib/db/langs";
import { usdLabel } from "@/lib/review/n2/meter";
import { storedTwoWays } from "@/lib/review/n2/seeds";
import { TWO_WAY_LANGS, TwoWaysError, demoSubjects, personaSubjects, runTwoWays, type SandboxSubject, type TwoWaysRun } from "@/lib/review/n2/two-ways";
import { LIFE_BLOCKS, type LifeBlock, type ReviewTaskLang } from "@/lib/types";
import { chapterTitle } from "@/lib/book/assemble/source";
import { buildTwoWaysAction } from "../actions";
import { kvReady } from "../_lib/kv";
import { LANG_RU } from "../_lib/model";
import { DbHint } from "./DbHint";
import { NewTaskForm } from "./NewTaskForm";
import { Shell, one } from "./Shell";

const date = (iso: string) =>
  new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Almaty", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

/** Адрес вида у языка. */
export const compareHref = (lang: string) => `/admin/languages/${lang}/story_book?view=compare`;
export const canCompare = (lang: ReviewTaskLang) => TWO_WAY_LANGS.includes(lang);

export async function Compare({ lang, sp }: { lang: ReviewTaskLang; sp: Record<string, string | string[] | undefined> }) {
  const store = langsStore();
  const subjects: SandboxSubject[] = [...personaSubjects(), ...(await demoSubjects(store))].filter((s) => s.langs.includes(lang));
  const subject = subjects.find((s) => s.key === one(sp.subject)) ?? subjects[0] ?? null;
  const rawBlock = one(sp.block);
  const block: LifeBlock | null = subject ? (subject.blocks.find((b) => b === rawBlock) ?? subject.blocks[0] ?? null) : null;

  let run: TwoWaysRun | null = null;
  let preview: TwoWaysRun | null = null;
  let error: string | null = null;
  if (subject && block) {
    run = await storedTwoWays(subject.key, lang, block);
    // заглушка на лету: и превью, когда сохранённой сборки нет, и оценка цены прогона моделью (те же вызовы)
    try {
      preview = await runTwoWays({ subject: subject.key, lang, block }, { store, real: false });
    } catch (e) {
      error = e instanceof TwoWaysError ? e.message : "Сборка заглушкой не удалась — смотрите логи функции.";
      if (!(e instanceof TwoWaysError)) console.error("[languages] песочница:", e instanceof Error ? e.message.slice(0, 160) : e);
    }
  }
  const shown = run ?? preview;
  const m = shown ? { story: chapterMetrics(shown.chapters.story), via_ru: chapterMetrics(shown.chapters.via_ru) } : null;
  const lost = m ? lostNumbers(m.story, m.via_ru) : null;
  const price = preview ? usdLabel(preview.usd) : null;
  const back = `${compareHref(lang)}${subject ? `&subject=${encodeURIComponent(subject.key)}` : ""}${block ? `&block=${block}` : ""}`;

  return (
    <Shell title={`Сравнить сборки · ${LANG_RU[lang]}`} sub="Одна глава двумя путями рядом, с метриками. Только вымышленные персонажи и демо-семьи." msg={one(sp.msg)} tone={one(sp.tone)}>
      <Notice tone="info">
        Живые семьи здесь не появляются никогда. Сборка настоящая: на языке рассказа из слов рассказчика и через русский с одним переводом.
        На экране — заглушка ИИ (бесплатно), пока не нажата «Собрать моделью».
      </Notice>
      <DbHint ready={kvReady() && store !== null} what="сборки моделью не сохраняются (каждый раз — только заглушка) и демо-семьи не видны" />
      <nav className="flex flex-wrap gap-2 text-sm" aria-label="Язык сборки">
        {TWO_WAY_LANGS.map((l) => (
          <Link
            key={l}
            href={compareHref(l)}
            aria-current={l === lang ? "page" : undefined}
            className={`flex min-h-12 items-center rounded-button border px-4 ${l === lang ? "border-seal font-medium" : "border-line bg-paper"}`}
          >
            {LANG_RU[l]}
          </Link>
        ))}
      </nav>
      <form className="flex flex-col gap-2 sm:flex-row" method="get">
        <input type="hidden" name="view" value="compare" />
        <select name="subject" defaultValue={subject?.key} className={inputCls} aria-label="Персонаж или демо-семья">
          {subjects.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
        <select name="block" defaultValue={block ?? undefined} className={inputCls} aria-label="Раздел">
          {(subject?.blocks ?? LIFE_BLOCKS).map((b) => (
            <option key={b} value={b}>
              {chapterTitle(b)}
            </option>
          ))}
        </select>
        <button type="submit" className={btnGhostCls} data-testid="sandbox-show">
          Показать
        </button>
      </form>

      {!subject ? <Notice tone="info">Для этого языка нет ни персонажей, ни демо-семей.</Notice> : null}
      {error ? <Notice tone="err">{error}</Notice> : null}

      {shown && m && block && subject ? (
        <>
          <p className="text-sm text-ink-soft" data-testid="sandbox-mode">
            {run
              ? `Сборка ${run.mode === "real" ? "моделью" : "заглушкой ИИ"} от ${date(run.at)} · вызовов ${run.calls} · ${usdLabel(run.usd)}`
              : "Заглушка ИИ на лету (не сохранена) — тексты из fixtures, только чтобы увидеть путь."}{" "}
            · этап языка для семей: {shown.stage}
          </p>
          <div className="grid gap-4 md:grid-cols-2" data-testid="sandbox-chapters">
            {(["story", "via_ru"] as AssemblePath[]).map((p) => (
              <article key={p} className="flex flex-col gap-2 rounded-card border border-line bg-paper p-4 shadow-card" data-path={p}>
                <h2 className="text-xs tracking-widest text-muted uppercase">Сборка {PATH_RU[p]}</h2>
                <p className="font-serif text-lg">{shown.title}</p>
                <p className="leading-relaxed whitespace-pre-line" lang={lang}>
                  {shown.chapters[p]}
                </p>
                <p className="text-xs text-ink-soft">
                  «Голос» {Math.round(shown.voice[p] * 100)} % · проверки {shown.ok[p] ? "✓" : "✗"} · потеряны годы: {shown.lostYears[p].join(", ") || "нет"} · слов {m[p].words} ·
                  предложений {m[p].sentences}
                </p>
              </article>
            ))}
          </div>
          <p className="text-sm">
            Ближе к словам рассказчика: <b>{shown.closer === "tie" ? "одинаково" : PATH_RU[shown.closer]}</b>
          </p>
          {lost && (lost.inA.length || lost.inB.length) ? (
            <Notice tone="err">
              Числа разошлись: на языке рассказа нет {lost.inA.join(", ") || "—"}; через русский нет {lost.inB.join(", ") || "—"}.
            </Notice>
          ) : (
            <Notice tone="ok">Числа и годы совпадают в обеих версиях.</Notice>
          )}
          <ActionForm action={buildTwoWaysAction} className="flex flex-wrap items-center gap-2">
            <input type="hidden" name="lang" value={lang} />
            <input type="hidden" name="subject" value={subject.key} />
            <input type="hidden" name="block" value={block} />
            <input type="hidden" name="back" value={back} />
            <SubmitButton className={btnCls} data-testid="sandbox-build-real">
              Собрать моделью · {price ?? "цена неизвестна"}
            </SubmitButton>
            <span className="text-xs text-ink-soft">
              ≈ {preview?.calls ?? "?"} вызова, оценка по длине текста и цене первой модели маршрута (без бесплатной квоты). Результат сохранится и уйдёт носителям.
            </span>
          </ActionForm>
          <Section
            title="Отправить носителям на сравнение"
            hint={`Носитель увидит две версии вслепую (порядок А / Б разный) и выберет, какая звучит как живой человек. ${run?.mode === "real" ? "Уйдёт сборка моделью." : "Сейчас уйдёт сборка заглушкой — сначала «Собрать моделью»."}`}
          >
            <NewTaskForm lang={lang} type="book_compare" persona={subject.key} block={block} label="Отправить носителям на сравнение" testId="sandbox-send" />
          </Section>
        </>
      ) : null}
    </Shell>
  );
}
