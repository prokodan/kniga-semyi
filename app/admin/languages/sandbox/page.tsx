// /admin/languages/sandbox — Л2e (#1306, флаг review_v2): «Песочница сборки». Вымышленный персонаж (или демо is_demo — после
// Л2b-1) + язык → две главы рядом (на языке рассказа и через русский) с метриками → «Отправить носителям на сравнение».
// Живые семьи — никогда (тест в n2.test.ts). До персонажей eval Л2b-2 на языках главы — демо-заглушка (#1313).
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Notice, Section, btnGhostCls, inputCls } from "@/components/admin/ui";
import { PATH_RU, chapterMetrics, lostNumbers, type AssemblePath } from "@/app/review/_lib/n2/core";
import { COMPARE_LANGS, FICTION_PERSONAS, assembleTwoWays } from "@/app/review/_lib/n2/fixtures";
import { flag } from "@/lib/flags";
import { isAdminConfigured, isLab } from "../../ai/_lib/session";
import { LANG_RU, isLang } from "../_lib/model";
import { NewTaskForm } from "../_ui/NewTaskForm";
import { Shell, one, type SearchParams } from "../_ui/Shell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Песочница сборки · языки · админка · Книга семьи", robots: { index: false, follow: false } };

export default async function SandboxPage({ searchParams }: { searchParams: SearchParams }) {
  if (!isAdminConfigured() || !(await isLab())) redirect("/admin");
  const sp = await searchParams;
  if (!flag("review_v2"))
    return (
      <Shell title="Песочница сборки">
        <Notice tone="info">Экран включается флагом review_v2 (превью / staging).</Notice>
      </Shell>
    );
  const persona = FICTION_PERSONAS.some((p) => p.id === one(sp.persona)) ? one(sp.persona) : FICTION_PERSONAS[0]!.id;
  const rawLang = one(sp.lang);
  const lang = isLang(rawLang) && COMPARE_LANGS.includes(rawLang) ? rawLang : "ko";
  const two = assembleTwoWays(persona, lang);
  const m = two ? { story: chapterMetrics(two.chapters.story), via_ru: chapterMetrics(two.chapters.via_ru) } : null;
  const lost = m ? lostNumbers(m.story, m.via_ru) : null;

  return (
    <Shell title="Песочница сборки" sub="Одна глава двумя путями — рядом, с метриками. Только вымышленные персонажи и демо." msg={one(sp.msg)} tone={one(sp.tone)}>
      <Notice tone="info">Живые семьи здесь не появляются никогда. Главы ниже — демо-заглушка: сборка двумя путями (Л2b-1) ждёт персонажей eval на языках из Л2b-2 (#1313).</Notice>
      <form className="flex flex-col gap-2 sm:flex-row" method="get">
        <select name="persona" defaultValue={persona} className={inputCls} aria-label="Персонаж">
          {FICTION_PERSONAS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
          <option value="" disabled>
            Демо-семья (is_demo) — после Л2b-2
          </option>
        </select>
        <select name="lang" defaultValue={lang} className={inputCls} aria-label="Язык">
          {COMPARE_LANGS.map((l) => (
            <option key={l} value={l}>
              {LANG_RU[l]} ({l})
            </option>
          ))}
        </select>
        <button type="submit" className={btnGhostCls} data-testid="sandbox-show">
          Показать
        </button>
      </form>

      {two && m ? (
        <>
          <div className="grid gap-4 md:grid-cols-2" data-testid="sandbox-chapters">
            {(["story", "via_ru"] as AssemblePath[]).map((p) => (
              <article key={p} className="flex flex-col gap-2 rounded-card border border-line bg-paper p-4 shadow-card" data-path={p}>
                <h2 className="text-xs tracking-widest text-muted uppercase">Сборка {PATH_RU[p]}</h2>
                <p className="font-serif text-lg">{two.title}</p>
                <p className="leading-relaxed whitespace-pre-line" lang={lang}>
                  {two.chapters[p]}
                </p>
                <p className="text-xs text-ink-soft">
                  слов {m[p].words} · предложений {m[p].sentences} · в среднем {m[p].avgSentence} слов · числа: {m[p].numbers.join(", ") || "—"}
                </p>
              </article>
            ))}
          </div>
          {lost && (lost.inA.length || lost.inB.length) ? (
            <Notice tone="err">
              Числа разошлись: на языке рассказа нет {lost.inA.join(", ") || "—"}; через русский нет {lost.inB.join(", ") || "—"}.
            </Notice>
          ) : (
            <Notice tone="ok">Числа и годы совпадают в обеих версиях.</Notice>
          )}
          <Section title="Отправить носителям на сравнение" hint="Носитель увидит две версии вслепую (порядок А / Б разный) и выберет, какая звучит как живой человек.">
            <NewTaskForm lang={lang} type="book_compare" persona={persona} label="Отправить носителям на сравнение" testId="sandbox-send" />
          </Section>
        </>
      ) : (
        <Notice tone="info">Для этого языка сравнивать нечего.</Notice>
      )}
    </Shell>
  );
}
