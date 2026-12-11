// /admin/tales — «Сказка 2.0»: план сказки и результат проверки кода (#614, флаг tales_v2). Только команда: вход — наш
// ADMIN_PIN. Семье план не показываем. Сказка пишется в два вызова: план (шаг ИИ tale_plan: герои-звери, одна цель, три
// препятствия, десять шагов с историями-опорами) → проверка кодом (lib/tale/plan.ts) → текст строго по плану (tale_v2).
// Здесь видно: цель, препятствия, шаги с опорами и чертой рассказчика, нарушения каждой попытки плана. Пометка 🔴 — план
// не прошёл проверку и после повтора: сказка написана по лучшему из двух (покупку не блокируем) — её стоит прочитать.
// А1е (принцип приватности №1): семья — псевдонимом; название, план (герои, шаги, опоры — из жизни семьи) и тексты
// нарушений — только у демо и семей, раскрытых «Показать данные семьи» в /admin/families. Числа и статусы — у всех.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge, Card, fmtTime, Notice, Section } from "@/components/admin/ui";
import { BLOCKS } from "@/content/questions/blocks";
import { adminLookup } from "@/lib/db/admin";
import { flag } from "@/lib/flags";
import { canSeeFamily, familyTitle, HIDDEN_TEXT } from "@/lib/privacy/label";
import { adminTalePlans, type AdminTalePlan } from "@/lib/tale";
import { adminPrivacyFor, LOG_FAILED_NOTE } from "../_lib/reads";
import { isLab, isAdminConfigured } from "../ai/_lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Сказки · админка · Книга семьи", robots: { index: false, follow: false } };

const NEXT_RU = {
  plan: "придумывается сюжет",
  plan_retry: "сюжет переделывается по замечаниям проверки",
  text: "пишется текст по плану",
  text_retry: "текст правится по замечаниям проверки",
} as const;
const CODE_RU: Record<string, string> = {
  shape: "форма плана",
  anchor: "история-опора",
  reuse: "одна история на много шагов",
  life_order: "порядок жизни",
  life_number: "число из жизни",
  date: "дата",
  real: "настоящее имя или место",
  hard: "трудная тема названа",
  people: "герой — человек",
};
const blockRu = (b: string | null) => BLOCKS.find((x) => x.id === b)?.ru ?? "—";
const tau = (n: number | null) => (n === null ? "—" : n.toFixed(2));

export default async function TalesPage() {
  if (!isAdminConfigured() || !(await isLab())) redirect("/admin");
  let tales: AdminTalePlan[] = [];
  let error: string | null = null;
  const names = new Map<string, string>();
  const privacy = await adminPrivacyFor("tales");
  const openIds = new Set<string>();
  try {
    tales = await adminTalePlans();
    const db = adminLookup();
    const ids = [...new Set(tales.map((t) => t.familyId))];
    if (db && ids.length)
      for (const f of await db.familyRefs(ids).catch(() => [])) {
        names.set(f.id, familyTitle(f, privacy.revealed, privacy.salt));
        if (canSeeFamily(f, privacy.revealed)) openIds.add(f.id);
      }
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }
  const withPlan = tales.filter((t) => t.plan);
  const passed = withPlan.filter((t) => t.plan!.passed).length;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 text-ink">
      <h1 className="text-xl font-semibold">Сказки 2.0: план и проверка</h1>
      <p className="text-sm text-muted">
        Сказка пишется в два вызова: план → проверка кодом → текст строго по плану (флаг <code className="font-mono">tales_v2</code>:{" "}
        {flag("tales_v2") ? "включён в этом окружении" : "здесь выключен — только семьям из «Семьи»"}). Код проверяет: опоры шагов не идут
        по порядку жизни (разделы и годы), нет чисел из жизни, настоящих мест и дат, каждая опора — существующая история семьи. Не
        прошёл — один повтор с замечанием; снова не прошёл — сказка пишется по лучшему из двух планов с пометкой 🔴. Текст код проверяет
        так же (числа, даты, настоящие имена и места, трудные темы) — тоже с одним повтором. Семья план не видит.
      </p>
      <Link href="/admin" className="flex min-h-12 items-center rounded-button border border-line bg-paper px-4 text-sm">
        ← Пульт
      </Link>
      {privacy.logFailed ? <Notice tone="err">{LOG_FAILED_NOTE}</Notice> : null}
      {error ? <Notice tone="err">Не удалось прочитать сказки: {error}</Notice> : null}
      {!error && tales.length === 0 ? <Notice tone="info">«Сказок 2.0» пока нет.</Notice> : null}
      {withPlan.length ? (
        <p className="text-sm">
          Планов прошло проверку кода: <b>{passed}</b> из {withPlan.length} (цель — не меньше 90 %).
        </p>
      ) : null}

      <Section title="Последние сказки" hint="Новые сверху. У сказок, написанных до #614, плана нет.">
        {tales.map((t) => {
          const seen = openIds.has(t.familyId);
          return (
          <Card key={`${t.familyId}-${t.updatedAt}`}>
            <div className="flex flex-wrap items-center gap-2">
              <b>{seen ? (t.title ?? "Сказка пишется") : t.title ? "Сказка" : "Сказка пишется"}</b>
              <span className="text-sm text-muted">
                {names.get(t.familyId) ?? familyTitle({ id: t.familyId }, privacy.revealed, privacy.salt)} · {fmtTime(t.updatedAt)}
              </span>
              {t.next ? <Badge tone="near">{NEXT_RU[t.next]}</Badge> : null}
              {t.status === "failed" ? <Badge tone="over">не получилась</Badge> : null}
              {t.plan ? (
                t.plan.passed ? (
                  <Badge tone="ok">{t.plan.retried ? "план прошёл проверку после повтора" : "план прошёл проверку с первой попытки"}</Badge>
                ) : (
                  <Badge tone="over">🔴 план не прошёл проверку — сказка по лучшему из {t.plan.attempts.length}</Badge>
                )
              ) : (
                <Badge tone="off">плана нет</Badge>
              )}
            </div>
            {t.text ? (
              <div className="mt-2 text-sm">
                <b>Проверка текста кодом:</b>{" "}
                {t.text.violations.length === 0
                  ? t.text.retried
                    ? `нарушений нет — после повтора (в первом тексте было ${t.text.first})`
                    : "нарушений нет"
                  : `🔴 нарушений ${t.text.violations.length}${t.text.retried ? " — и после повтора" : ""}: сказку стоит прочитать`}
                {t.text.violations.length && !seen ? <span className="text-muted"> ({t.text.violations.map((v) => CODE_RU[v.code] ?? v.code).join(", ")}; подробности — {HIDDEN_TEXT})</span> : null}
                {t.text.violations.length && seen ? (
                  <ul className="list-disc pl-5 text-muted">
                    {t.text.violations.map((v, k) => (
                      <li key={k}>
                        {CODE_RU[v.code] ?? v.code}: {v.message}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
            {t.plan && seen ? <Plan tale={t} /> : null}
            {t.plan && !seen ? (
              <p className="mt-2 text-sm text-muted">
                План: шагов {t.plan.plan.steps.length}, препятствий {t.plan.plan.obstacles.length}, попыток {t.plan.attempts.length}; цель, герои и опоры — {HIDDEN_TEXT}
              </p>
            ) : null}
          </Card>
          );
        })}
      </Section>
    </main>
  );
}

function Plan({ tale }: { tale: AdminTalePlan }) {
  const sp = tale.plan!;
  const plan = sp.plan;
  const story = new Map(sp.stories.map((s) => [s.id, s]));
  return (
    <div className="mt-2 flex flex-col gap-2 text-sm">
      <p>
        <b>Цель героя:</b> {plan.goal || "—"}
      </p>
      <p>
        <b>Мир:</b> {plan.world || "—"} · <b>Мораль:</b> {plan.moral || "—"}
      </p>
      <p>
        <b>Герои:</b>{" "}
        {plan.heroes.map((h) => `${h.name}${h.kind ? ` (${h.kind})` : ""}${h.standsFor ? ` — ${h.standsFor}` : ""}`).join("; ") || "—"}
      </p>
      <div>
        <b>Препятствия:</b>
        <ol className="list-decimal pl-5">
          {plan.obstacles.map((o, i) => (
            <li key={i}>{o}</li>
          ))}
        </ol>
      </div>
      <div>
        <b>Шаги и истории-опоры:</b>
        <ol className="list-decimal pl-5">
          {plan.steps.map((s, i) => {
            const a = sp.check.anchors[i] ? story.get(sp.check.anchors[i]!) : null;
            return (
              <li key={i}>
                {s.what}
                {s.obstacle ? <span className="text-muted"> · препятствие {s.obstacle}</span> : null}
                <br />
                <span className="text-muted">
                  опора: {a ? `${a.id} «${a.title}» (${blockRu(a.block)})` : s.story ? `«${s.story}» — такой истории нет` : "нет"}
                  {s.trait ? ` · черта: ${s.trait}` : ""}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      <div>
        <b>Проверка кода:</b> порядок жизни τ по разделам {tau(sp.check.tau.sections)}, по годам {tau(sp.check.tau.years)} (от 0,6 — «по
        порядку жизни»); текст — по попытке {sp.chosen} из {sp.attempts.length}.
        <ul className="list-disc pl-5">
          {sp.attempts.map((a, i) => (
            <li key={i}>
              попытка {i + 1}: {a.violations.length === 0 ? "нарушений нет" : `нарушений ${a.violations.length}`}
              {a.violations.length ? (
                <ul className="list-disc pl-5 text-muted">
                  {a.violations.map((v, k) => (
                    <li key={k}>
                      {CODE_RU[v.code] ?? v.code}: {v.message}
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
