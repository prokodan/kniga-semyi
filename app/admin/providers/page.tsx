// /admin/providers — А5-1 (флаг staff_v1): «Провайдеры» — ИИ (ai_routes), оплата (реестр lib/payments), почта (console / smtp /
// HTTP API). Решение Данила (ADR 3A, 10.12): адаптеры инфраструктуры — через env; провайдеры ИИ / оплаты / почты — здесь.
// Секреты — только в окружении: на экране «задано / не задано» по именам переменных, значений нет.
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Notice, Section, btnCls, btnGhostCls, inputCls } from "@/components/admin/ui";
import { Confirm } from "@/components/admin/Confirm";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { AI_PROVIDERS } from "@/lib/ai/types";
import { env } from "@/lib/env";
import { platformStore } from "@/lib/db/staff";
import { HTTP_PROVIDERS, mailDriverChoice, mailDriverChoices, mailSetupFrom } from "@/lib/mail";
import { adapterSecretsSet, adapterStatus, effectivePayProvider, PAYMENT_ADAPTERS, PAY_PROVIDER_SETTING } from "@/lib/payments/registry";
import { payProviderAvailable } from "@/lib/payments/server";
import { getAdminSource } from "../ai/_lib/data";
import type { RouteView } from "../ai/_lib/routes";
import { superPage } from "../_lib/super";
import { SuperShell, one, type Search } from "../_ui/SuperShell";
import { aiRouteAction, mailDriverAction, payProviderAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Провайдеры · суперадминка · Книга семьи", robots: { index: false, follow: false } };

/** Вопрос внутри формы с выбором: сначала последствие и отметка, потом отправка. */
function Sure(p: { label: string; question: string; yes: string }) {
  return (
    <details className="disclosure">
      <summary className={`press ${btnGhostCls}`}>{p.label}</summary>
      <div className="disclosure-body mt-2 flex flex-col items-start gap-3 rounded-card bg-paper-deep p-3">
        <p>{p.question}</p>
        {/* отметка, а не скрытое поле: Enter на переключателе выше отправил бы форму мимо закрытого вопроса */}
        <label className="flex min-h-12 items-center gap-2">
          <input type="checkbox" name="confirm" value="yes" required className="size-6 shrink-0" />
          Последствия понимаю
        </label>
        <SubmitButton busy="save" className={btnCls}>
          {p.yes}
        </SubmitButton>
      </div>
    </details>
  );
}

const set = (v: unknown) => (v ? <Badge tone="ok">задано</Badge> : <Badge tone="off">не задано</Badge>);

export default async function ProvidersPage({ searchParams }: { searchParams: Search }) {
  await superPage({ action: "platform_manage" });
  const sp = await searchParams;
  const store = platformStore();
  let routes: RouteView[] = [];
  let aiErr: string | null = null;
  try {
    routes = await getAdminSource().listRoutes();
  } catch (e) {
    aiErr = e instanceof Error ? e.message.slice(0, 120) : "ошибка базы";
  }
  const payChoice = await store?.getSetting(PAY_PROVIDER_SETTING).catch(() => null);
  const payNow = effectivePayProvider(payChoice, process.env.PAY_PROVIDER, payProviderAvailable);
  const isProduction = env.vercelEnv() === "production";
  const mailChoice = await mailDriverChoice({ fresh: true });
  const mail = mailSetupFrom(process.env, mailChoice);
  const keys: Record<string, boolean> = {
    mock: true,
    gemini: Boolean(env.geminiApiKey()),
    openai: Boolean(env.openaiApiKey()),
    vertex: Boolean(process.env.GOOGLE_VERTEX_PROJECT?.trim() && process.env.GOOGLE_VERTEX_CREDENTIALS?.trim()),
  };

  return (
    <SuperShell title="Провайдеры" ok={one(sp.ok)} err={one(sp.err)}>
      <Notice tone="info">Здесь выбирается, кем работать. Ключи и пароли провайдеров — только в окружении (Vercel Env / контейнер); на экране — «задано / не задано».</Notice>
      {!store ? <Notice tone="err">Хранилище суперадминки не настроено (нужен DATABASE_URL) — выбор оплаты и почты не сохранить.</Notice> : null}

      <Section id="ai" title="ИИ: маршруты шагов" hint="Порядок моделей и квоты — в «Лаборатории» → ИИ. Изменения применяются сразу (роутер читает ai_routes на каждом вызове).">
        <p className="flex flex-wrap gap-2 text-sm">
          Ключи:{" "}
          {AI_PROVIDERS.filter((p) => p !== "mock").map((p) => (
            <span key={p} className="flex items-center gap-1">
              {p} {set(keys[p])}
            </span>
          ))}
        </p>
        {aiErr ? <Notice tone="err">Маршруты не прочитать: {aiErr}</Notice> : null}
        <ul className="flex flex-col gap-3">
          {routes.map((r) => (
            <li key={r.step} id={`ai-${r.step}`} className="flex flex-col gap-2 border-b border-line pb-3 last:border-b-0" data-ai-step={r.step}>
              <p className="flex flex-wrap items-center gap-2">
                <b>{r.step}</b>
                <Badge tone={r.enabled ? "ok" : "off"}>{r.enabled ? "включён" : "выключен"}</Badge>
                <span className="text-sm text-ink-soft">{r.providers.map((e) => `${e.provider}:${e.model}`).join(" → ") || "моделей нет"}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {r.enabled ? (
                  <Confirm
                    action={aiRouteAction}
                    fields={{ step: r.step, op: "toggle", enabled: "false" }}
                    label="Выключить шаг"
                    question={<p>Выключить шаг {r.step}? У всех семей он перестанет работать, пока его не включат снова.</p>}
                    yes="Да, выключить"
                    busy="save"
                  />
                ) : (
                  <ActionForm action={aiRouteAction}>
                    <input type="hidden" name="step" value={r.step} />
                    <input type="hidden" name="op" value="toggle" />
                    <input type="hidden" name="enabled" value="true" />
                    <SubmitButton busy="save" className={btnGhostCls}>
                      Включить шаг
                    </SubmitButton>
                  </ActionForm>
                )}
                <ActionForm action={aiRouteAction} className="flex flex-wrap gap-2">
                  <input type="hidden" name="step" value={r.step} />
                  <input type="hidden" name="op" value="pin" />
                  <select name="pinned" defaultValue={r.pinned_provider ?? ""} className={inputCls}>
                    <option value="">по порядку маршрута</option>
                    {[...new Set(r.providers.map((e) => e.provider))].map((p) => (
                      <option key={p} value={p}>
                        только {p}
                      </option>
                    ))}
                  </select>
                  <SubmitButton busy="save" className={btnGhostCls}>
                    Сохранить
                  </SubmitButton>
                </ActionForm>
              </div>
            </li>
          ))}
        </ul>
        <Link href="/admin/ai" className="text-sm underline">
          Порядок моделей, квоты, бюджеты →
        </Link>
      </Section>

      <Section id="pay" title="Оплата" hint={`Сейчас новые заказы: ${payNow}${payChoice ? " (выбрано здесь)" : " (по PAY_PROVIDER или по умолчанию)"}.`}>
        <ActionForm action={payProviderAction} className="flex flex-col gap-2">
          {PAYMENT_ADAPTERS.map((a) => {
            const st = adapterStatus(a, process.env, isProduction);
            return (
            <label key={a.id} className="flex min-h-12 items-start gap-2" data-pay={a.id} data-pay-status={st.label}>
              <input type="radio" name="provider" value={a.id} defaultChecked={a.id === payNow} disabled={!st.selectable} className="mt-1 size-5" />
              <span className="flex flex-col">
                <span className="flex flex-wrap items-center gap-2">
                  {a.title} <Badge tone={st.selectable ? "ok" : "off"}>{st.label}</Badge> {a.registered ? set(adapterSecretsSet(a, process.env)) : null}
                </span>
                <span className="text-sm text-muted">
                  {a.note} Переменные: {[...(a.secrets.all ?? []), ...(a.secrets.any ?? [])].join(", ")}.
                </span>
              </span>
            </label>
            );
          })}
          <Sure
            label="Сохранить оплату"
            yes="Да, сменить оплату"
            question="Новые заказы всех семей пойдут через выбранный способ. Уже начатые оплаты закончатся через прежний."
          />
        </ActionForm>
      </Section>

      <Section id="mail" title="Почта" hint={`Сейчас письма идут: ${mail.driver}${mailChoice ? ` (выбрано здесь: ${mailChoice})` : " (по MAIL_DRIVER)"}.`}>
        {mail.missing.length ? <Notice tone="err">Не хватает в окружении: {mail.missing.join(", ")} — письма идут через console.</Notice> : null}
        <p className="flex flex-wrap gap-2 text-sm">
          SMTP_URL {set(process.env.SMTP_URL)} MAIL_FROM {set(process.env.MAIL_FROM)} MAIL_REPLY_TO {set(process.env.MAIL_REPLY_TO)}
        </p>
        <ActionForm action={mailDriverAction} className="flex flex-col gap-2">
          {mailDriverChoices().map((d) => (
            <label key={d} className="flex min-h-12 items-center gap-2" data-mail={d}>
              <input type="radio" name="driver" value={d} defaultChecked={d === (mailChoice ?? mail.requested)} className="size-5" />
              <span>
                {d === "console" ? "console — в лог (на staging — код на экране)" : d === "smtp" ? "smtp — настоящая отправка (docs/MAIL.md)" : `${d} — провайдер по HTTP API`}
              </span>
            </label>
          ))}
          {Object.keys(HTTP_PROVIDERS).length === 0 ? <p className="text-sm text-muted">Провайдеров по HTTP API пока нет — подключаются одним файлом lib/mail/providers.</p> : null}
          <Sure
            label="Сохранить почту"
            yes="Да, сменить почту"
            question="Все письма, и коды входа тоже, пойдут выбранным способом. С console письма никому не приходят: войти кодом не сможет ни семья, ни сотрудник, только запасной PIN."
          />
        </ActionForm>
      </Section>
    </SuperShell>
  );
}
