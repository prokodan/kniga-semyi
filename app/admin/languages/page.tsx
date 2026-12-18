// /admin/languages — Л2e (#1306, флаг review_v2): готовность языка. Обзор → список (страница слоя) → карточка («Решения»).
// Матрица «6 языков × слои» (ТР4: + tr): в клетке — статус и цифра («готово ✓» / «на проверке 12» / «находок 3» / «Включить»), сверху —
// одна кнопка «Ждут вашего решения: N →». Клетка → страница слоя: ворота, карточки, история. Семьи не читаем.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Notice, Section } from "@/components/admin/ui";
import { flag } from "@/lib/flags";
import { isAdminConfigured, isLab } from "../ai/_lib/session";
import { overview } from "./_lib/data";
import { settlePrompts } from "./_lib/decisions";
import { kvReady } from "./_lib/kv";
import { rewardsReady } from "./_lib/rewards";
import { LANGS, LANG_RU, LAYERS, LAYER_RU, candidatesOf, type Cell } from "./_lib/model";
import { rewardsOf } from "./_lib/rewards";
import { langSignals } from "./_lib/sources";
import { DbHint } from "./_ui/DbHint";
import { NewTaskForm } from "./_ui/NewTaskForm";
import { Shell, one, type SearchParams } from "./_ui/Shell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Языки · админка · Книга семьи", robots: { index: false, follow: false } };

const CELL_CLS: Record<Cell["kind"], string> = {
  na: "text-muted",
  findings: "bg-warning/15 font-medium",
  pending: "bg-jade/10",
  enable: "bg-success/15 font-medium text-success",
  ready: "text-success font-medium",
  idle: "text-ink-soft",
  stage: "text-ink-soft",
};

export default async function LanguagesPage({ searchParams }: { searchParams: SearchParams }) {
  if (!isAdminConfigured() || !(await isLab())) redirect("/admin");
  const sp = await searchParams;
  if (!flag("review_v2"))
    return (
      <Shell title="Языки">
        <Notice tone="info">Экран включается флагом review_v2 (превью / staging).</Notice>
      </Shell>
    );
  const settled = await settlePrompts().catch(() => []);
  const o = await overview();
  const done = o.tasks.filter((t) => t.status === "done");
  const rewards = await rewardsOf([...new Set(done.map((t) => t.linkId))]).catch(() => new Map());
  const sessions = new Set(done.filter((t) => rewards.get(t.linkId)?.status !== "sent").map((t) => t.linkId)).size;
  const sig = await langSignals(LANGS);
  const candidates = sig.signals.flatMap(candidatesOf);
  const dbReady = kvReady() && rewardsReady();
  const waiting = o.waiting + sessions;

  return (
    <Shell title="Языки: готовность" sub="Все решения по языкам — здесь. Обзор → слой → карточка." msg={one(sp.msg)} tone={one(sp.tone)}>
      <Link
        href="/admin/languages/decisions"
        className={`flex min-h-14 items-center justify-between rounded-card px-5 text-lg font-medium ${waiting ? "bg-ink text-paper" : "border border-line bg-paper text-ink-soft"}`}
        data-testid="languages-waiting"
      >
        <span>Ждут вашего решения: {waiting}</span>
        <span aria-hidden>→</span>
      </Link>

      <DbHint ready={dbReady} />
      {o.errors.length ? <Notice tone="err">Не всё прочиталось: {o.errors.join("; ")}. Прошла ли миграция (workflow migrate)?</Notice> : null}
      {settled.filter((s) => s.result !== "wait").map((s) => (
        <Notice key={s.pr} tone={s.result === "merged" ? "ok" : "err"}>
          PR #{s.pr} {s.result === "merged" ? "слит — правка промпта в main." : `не слит, карточка вернулась: ${s.reason}`}
        </Notice>
      ))}

      <section className="overflow-x-auto rounded-card border border-line bg-paper" aria-label="Матрица языков">
        <table className="w-full min-w-[720px] border-collapse text-sm" data-testid="languages-matrix">
          <thead>
            <tr className="border-b border-line text-left">
              <th className="p-3 font-medium">Язык</th>
              {LAYERS.map((l) => (
                <th key={l} className="p-3 font-medium">
                  {LAYER_RU[l]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {LANGS.map((lang) => (
              <tr key={lang} className="border-b border-line last:border-0">
                <th className="p-3 text-left font-medium">
                  {LANG_RU[lang]} <span className="text-muted">{lang}</span>
                </th>
                {LAYERS.map((layer) => {
                  const c = o.cells[lang][layer];
                  return (
                    <td key={layer} className="p-1">
                      {c.kind === "na" ? (
                        <span className="flex min-h-12 items-center px-2 text-muted">—</span>
                      ) : (
                        <Link
                          href={`/admin/languages/${lang}/${layer}`}
                          className={`flex min-h-12 items-center rounded-button px-2 ${CELL_CLS[c.kind]}`}
                          data-cell={`${lang}-${layer}`}
                          data-kind={c.kind}
                        >
                          {c.label}
                        </Link>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Section title="Сигналы прода" hint="Только обезличенно: доли по id вопроса или фразы, без семей. Выше порога — кандидат в задание носителю.">
        {candidates.length ? (
          <ul className="flex flex-col gap-3">
            {candidates.map((c) => (
              <li key={`${c.lang}-${c.layer}-${c.task}`} className="flex flex-col gap-2 rounded-card border border-line bg-paper p-4">
                <p>
                  <b>
                    {LANG_RU[c.lang]} · {LAYER_RU[c.layer]}
                  </b>{" "}
                  — {c.why}
                </p>
                <NewTaskForm lang={c.lang} type={c.task} label="Создать задание носителю" testId={`candidate-${c.lang}-${c.task}`} />
              </li>
            ))}
          </ul>
        ) : sig.ready ? (
          <p className="text-sm text-ink-soft" data-testid="signals-none">
            Сигналов выше порога нет (за 30 дней: пропуски по вопросам, переспросы услышанного, озвучка браузером, правки имён — по языку
            семьи; доля считается от 20 событий).
          </p>
        ) : (
          <p className="text-sm text-ink-soft" data-testid="signals-off">
            Сигналы прода не считаются: на этом окружении нет базы для «Языков» (DATABASE_URL) — как подключить, написано выше.
          </p>
        )}
      </Section>
    </Shell>
  );
}
