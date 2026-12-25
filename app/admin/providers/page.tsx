// /admin/providers — А5-1 (флаг staff_v1): «Оплата и почта» — оплата (реестр lib/payments) и почта (console / smtp / HTTP API).
// Решение Данила (ADR 3A, 10.12): адаптеры инфраструктуры — через env. ИИ — только на /admin/ai (3А: два места меняли одно и то же).
// Секреты — только в окружении: на экране «задано / не задано» по именам переменных, значений нет.
import type { Metadata } from "next";
import { Badge, Notice, Section, btnCls, btnGhostCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { env } from "@/lib/env";
import { platformStore } from "@/lib/db/staff";
import { mailDriverChoice, mailDriverChoices, mailSetupFrom } from "@/lib/mail";
import { adapterSecretsSet, adapterStatus, effectivePayProvider, PAYMENT_ADAPTERS, PAY_PROVIDER_SETTING } from "@/lib/payments/registry";
import { payProviderAvailable } from "@/lib/payments/server";
import { superPage } from "../_lib/super";
import { SuperShell, one, type Search } from "../_ui/SuperShell";
import { mailDriverAction, payProviderAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Оплата и почта · админка · Книга семьи", robots: { index: false, follow: false } };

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

const MAIL_RU: Record<string, string> = {
  console: "Письма не отправляются (на тестовом сайте код виден на экране)",
  smtp: "Письма отправляются",
};

const set = (v: unknown) => (v ? <Badge tone="ok">задано</Badge> : <Badge tone="off">не задано</Badge>);

export default async function ProvidersPage({ searchParams }: { searchParams: Search }) {
  await superPage({ action: "platform_manage" });
  const sp = await searchParams;
  const store = platformStore();
  const payChoice = await store?.getSetting(PAY_PROVIDER_SETTING).catch(() => null);
  const payNow = effectivePayProvider(payChoice, process.env.PAY_PROVIDER, payProviderAvailable);
  const isProduction = env.vercelEnv() === "production";
  const mailChoice = await mailDriverChoice({ fresh: true });
  const mail = mailSetupFrom(process.env, mailChoice);

  return (
    <SuperShell title="Оплата и почта" ok={one(sp.ok)} err={one(sp.err)}>
      <Notice tone="info">Здесь выбирается, через кого идут оплата и письма. Ключи и пароли задаются в настройках сайта, здесь видно только «задано» или «не задано».</Notice>
      {!store ? <Notice tone="err">База не настроена: выбор оплаты и почты не сохранится.</Notice> : null}

      <Section id="pay" title="Оплата" hint={`Сейчас новые заказы: ${payNow}${payChoice ? " (выбрано здесь)" : " (по настройкам сайта)"}.`}>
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

      <Section id="mail" title="Почта" hint={`Сейчас: ${mail.driver === "console" ? "письма не отправляются" : "письма отправляются"}${mailChoice ? " (выбрано здесь)" : " (по настройкам сайта)"}.`}>
        {mail.missing.length ? <Notice tone="err">Не хватает в окружении: {mail.missing.join(", ")} — письма никому не приходят.</Notice> : null}
        <p className="flex flex-wrap gap-2 text-sm">
          SMTP_URL {set(process.env.SMTP_URL)} MAIL_FROM {set(process.env.MAIL_FROM)} MAIL_REPLY_TO {set(process.env.MAIL_REPLY_TO)}
        </p>
        <ActionForm action={mailDriverAction} className="flex flex-col gap-2">
          {mailDriverChoices().map((d) => (
            <label key={d} className="flex min-h-12 items-center gap-2" data-mail={d}>
              <input type="radio" name="driver" value={d} defaultChecked={d === (mailChoice ?? mail.requested)} className="size-5" />
              <span>
                {MAIL_RU[d] ?? `Письма отправляются через ${d}`}
              </span>
            </label>
          ))}
          <Sure
            label="Сохранить почту"
            yes="Да, сменить почту"
            question="Все письма, и коды входа тоже, пойдут выбранным способом. Если выбрать «Письма не отправляются», никому ничего не придёт: войти кодом не сможет ни семья, ни сотрудник, только запасной PIN."
          />
        </ActionForm>
      </Section>
    </SuperShell>
  );
}
