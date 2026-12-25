// Ц3 (флаг centers_v1, docs/v3/CENTERS.md §12.5): «Первые шаги» — пять шагов от логотипа до первой книги. Главная кнопка одна: у шага, на
// котором остановились. Пока центр на проверке, открыты первые два; остальные объясняют, когда откроются.
import type { Metadata } from "next";
import Link from "next/link";
import { CenterShell } from "@/components/center/Shell";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { can } from "@/lib/authz/can";
import { centerPage } from "@/lib/centers/gate";
import { bookLeft } from "@/lib/centers/second";
import { currentStep, setupSteps } from "@/lib/centers/setup";
import { requireCenterStore } from "@/lib/db/centers";
import { requireDeskStore } from "@/lib/db/centers/desk";
import { getT } from "@/lib/i18n/server";
import { skipStepAction } from "./actions";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("ce.nav.setup"), robots: { index: false, follow: false } };
}

const SMALL = "text-body-v3 text-ink-soft";

export default async function CenterSetupPage({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  const { actor, org } = await centerPage("org_view");
  const { t } = await getT();
  const { r } = await searchParams;
  const center = requireCenterStore();
  const desk = requireDeskStore();
  const [brand, books, members, invites, counts, left] = await Promise.all([center.brand(org.id), center.books(org.id), desk.members(org.id), desk.invites(org.id), desk.counts(org.id), bookLeft(org)]);
  const steps = setupSteps({
    setupStep: org.setup_step,
    logo: Boolean(brand?.logo_path),
    langs: brand?.langs.length ?? 0,
    members: members.filter((m) => !m.removed_at).length,
    invites: invites.length,
    tablets: counts.tablets,
    books: books.length,
    left,
  });
  const now = currentStep(steps);
  const ready = steps.filter((s) => s.done).length;

  return (
    <CenterShell title={t("ce.nav.setup")} tab="home" demoToggle={false}>
      <p className="text-lg text-ink-soft">{t("cs.setup.lead")}</p>
      {r === "err" && (
        <p role="alert" className={CV3.error}>
          {t("cs.brand.r.err")}
        </p>
      )}
      <p className="font-semibold text-walnut" data-testid="setup-count">
        {t("cs.setup.count", { n: ready, total: steps.length })}
      </p>
      {!now && (
        <section className={CV3.card} role="status" data-testid="setup-all">
          <h2 className={CV3.h2}>{t("cs.setup.all.title")}</h2>
          <p className="text-lg text-ink-soft">{t("cs.setup.all.text")}</p>
          <Link href="/center" className={`${CV3.btn} self-start`}>
            {t("cs.setup.all.home")}
          </Link>
        </section>
      )}
      <ol className="flex flex-col gap-3" data-testid="setup-steps">
        {steps.map((s, i) => {
          const verdict = can(actor, { action: s.need, org });
          const open = verdict === "ok" || verdict === "need_reauth";
          const here = s === now;
          const state = s.done ? "done" : s.skipped ? "skipped" : "todo";
          return (
            <li key={s.id} className={`${CV3.card} ${here ? "border-copper" : ""}`} data-step={s.id} data-state={state} aria-current={here ? "step" : undefined}>
              <div className="flex items-start gap-4">
                <span aria-hidden="true" className={`flex size-10 shrink-0 items-center justify-center rounded-full text-lg font-bold ${s.done ? "bg-jade text-paper" : "bg-linen text-walnut"}`}>
                  {s.done ? "✓" : i + 1}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <h2 className={CV3.h2}>{t(`cs.setup.s.${s.id}`)}</h2>
                  <p className={`text-body-v3 font-semibold ${s.done ? "text-jade" : "text-ink-soft"}`}>{t(`cs.setup.${state}`)}</p>
                </div>
              </div>
              {(here || (!s.done && !s.skipped)) && <p className="text-lg text-walnut">{t(s.empty ? "cm.b.none" : `cs.setup.s.${s.id}.text`)}</p>}
              {open ? (
                here ? (
                  <>
                    <div className="flex flex-wrap items-center gap-3">
                      <Link href={s.href} className={CV3.btn} data-testid="setup-open">
                        {t(s.empty ? "ce.nav.balance" : "cs.setup.open")}
                      </Link>
                      {s.skip && can(actor, { action: "org_brand", org }) === "ok" && (
                        <ActionForm action={skipStepAction}>
                          <input type="hidden" name="step" value={s.skip} />
                          <SubmitButton busy="wait" className={CV3.ghost}>
                            {t("cs.setup.skip")}
                          </SubmitButton>
                        </ActionForm>
                      )}
                    </div>
                    <p className={SMALL}>{t(s.empty ? "cm.b.lead" : "cs.setup.free")}</p>
                  </>
                ) : (
                  (s.done || s.skipped) && (
                    <Link href={s.href} className="inline-flex min-h-12 items-center self-start text-walnut underline underline-offset-4">
                      {t("cs.setup.edit")}
                    </Link>
                  )
                )
              ) : (
                !s.done && <p className={SMALL}>{t(org.status === "review" || org.status === "draft" ? "ce.nav.locked" : verdict === "org_not_active" ? "ce.nav.shut" : "cs.setup.ask")}</p>
              )}
            </li>
          );
        })}
      </ol>
    </CenterShell>
  );
}
