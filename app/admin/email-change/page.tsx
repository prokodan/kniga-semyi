// /admin/email-change — Ф9 (#2042, флаг support_email_change): «Сменить почту человеку», когда прежний ящик ему больше не открывается.
// Сотрудник видит маску почты и число книг, больше ничего. Код вводит сам человек по ссылке из письма на новый адрес; подтверждает другой
// сотрудник; почта меняется сама через 24 часа, если на прежнем адресе не нажали «Это не я». Каждый шаг — строка access_log.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge, fmtTime, Notice, Section } from "@/components/admin/ui";
import { CODE_MAX_ATTEMPTS } from "@/lib/auth/core";
import { staffStore } from "@/lib/db/staff";
import { BASIS_RU, EMAIL_CHANGE_ROLES, isBasis, isOpen, isSettled, type ChangeRow } from "@/lib/staff/email-change";
import { emailChange, supportEmailOn } from "@/lib/staff/email-change-server";
import { currentStaff, staffLabels } from "@/lib/staff/server";
import { superPage } from "../_lib/super";
import { SuperShell, one, type Search } from "../_ui/SuperShell";
import { FindForm, StartForm, StepForm } from "./Forms";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Сменить почту человеку · админка · Книга семьи", robots: { index: false, follow: false } };

const CLOSE_RU: Record<string, string> = {
  owner: "остановлена хозяином аккаунта: «Это не я»",
  staff: "остановлена сотрудником",
  expired: "срок вышел",
  // занят ли адрес другим человеком, сотруднику не говорим
  taken: "эта почта не подходит, нужен другой адрес",
  changed: "за это время изменились почта аккаунта или права сотрудников",
  mail_failed: "письмо не ушло",
};

export default async function EmailChangePage({ searchParams }: { searchParams: Search }) {
  if (!supportEmailOn()) redirect("/admin");
  await superPage({ action: "service_manage" });
  const sp = await searchParams;
  const ec = emailChange();
  const me = await currentStaff();
  const account = one(sp.account) ?? "";
  const now = new Date().getTime();
  let rows: ChangeRow[] = [];
  let labels = new Map<string, string>();
  let helpers = 0;
  let card: { masked: string; books: number } | null = null;
  let loadErr: string | null = null;
  try {
    const store = staffStore();
    if (ec && store && me) {
      const staff = await store.listStaff();
      labels = await staffLabels(staff);
      helpers = staff.filter((s) => s.active && s.id !== me.row.id && (EMAIL_CHANGE_ROLES as readonly string[]).includes(s.role) && isSettled(s, now)).length;
      rows = await ec.list(60);
      card = account ? await ec.card(account) : null;
    }
  } catch (e) {
    loadErr = e instanceof Error ? e.message.slice(0, 120) : "ошибка базы";
  }
  const open = rows.filter((r) => isOpen(r, now));
  const closed = rows.filter((r) => !isOpen(r, now)).slice(0, 20);
  const who = (id: string | null) => (id ? (labels.get(id) ?? `сотрудник ${id.slice(0, 8)}`) : "—");
  const basis = (r: ChangeRow) => (isBasis(r.basis) ? BASIS_RU[r.basis].toLowerCase() : r.basis);
  const stale = !me?.fresh;

  return (
    <SuperShell title="Сменить почту человеку" ok={one(sp.ok)} err={one(sp.err)}>
      <Notice tone="info">
        Только если прежний ящик человеку больше не открывается. Код приходит на новую почту, и вводит его сам человек: не просите назвать его. На прежний
        адрес сразу уходит письмо с кнопкой «Это не я». Подтверждает другой сотрудник, почта меняется сама через 24 часа.
      </Notice>
      {!ec ? <Notice tone="err">Смена почты не настроена: нужны DATABASE_URL, AUTH_PEPPER и ACCOUNT_KEY.</Notice> : null}
      {loadErr ? <Notice tone="err">Не удалось прочитать заявки: {loadErr}</Notice> : null}
      {!me ? <Notice tone="err">Вы вошли по запасному PIN. Менять почту может только сотрудник, вошедший кодом на почту.</Notice> : null}
      {me && !isSettled(me.row, now) ? <Notice tone="err">Начать заявку пока нельзя: вас добавили или сменили вам роль меньше суток назад.</Notice> : null}
      {me && helpers === 0 ? <Notice tone="err">Подтвердить заявку некому: нужен ещё один сотрудник с ролью «поддержка» или «суперадмин», добавленный не меньше суток назад.</Notice> : null}
      {me && stale ? (
        <Notice tone="info">
          Чтобы найти, начать или подтвердить, нужен свежий код (≤ 10 мин):{" "}
          <Link className="underline" href="/login?next=/admin/email-change">
            войти кодом ещё раз
          </Link>
          .
        </Notice>
      ) : null}

      <Section title="Найти аккаунт" hint="Поиск записывается в журнал.">
        <FindForm disabled={stale} />
        {account && me ? (
          card ? (
            <div className="flex flex-col gap-3 border-t border-line pt-3" data-testid="email-change-card">
              <p>
                Сейчас почта <span className="font-mono">{card.masked}</span>, книг: {card.books}.
              </p>
              <StartForm account={account} basis={Object.entries(BASIS_RU)} disabled={stale} />
            </div>
          ) : (
            <p className="text-sm text-muted">Такого аккаунта нет.</p>
          )
        ) : null}
      </Section>

      <Section title={`Идут сейчас: ${open.length}`}>
        <ul className="flex flex-col gap-3" data-testid="email-change-open">
          {open.map((r) => {
            const mine = me?.row.id === r.requested_by;
            const state = r.approved_at ? `сменится после ${fmtTime(r.not_before)}` : r.code_ok_at ? "код введён, ждёт другого сотрудника" : r.attempts >= CODE_MAX_ATTEMPTS ? "пять неверных кодов, нужно новое письмо" : "ждёт код от человека";
            return (
              <li key={r.id} className="flex flex-col gap-2 border-b border-line pb-3 last:border-b-0" data-change={r.id}>
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-mono">аккаунт {r.account_id.slice(0, 8)}</span>
                  <Badge tone={r.approved_at ? "ok" : "near"}>{state}</Badge>
                </p>
                <p className="text-sm text-ink-soft">
                  Новая почта {ec?.maskNew(r)} · {basis(r)}
                  {r.ticket ? ` · ${r.ticket}` : ""} · начал {who(r.requested_by)} {fmtTime(r.requested_at)}
                  {r.approved_by ? ` · подтвердил ${who(r.approved_by)}` : ""}
                </p>
                {r.old_notice === "rejected" ? <p className="text-sm text-muted">Прежний адрес письма не принимает: предупредить там некого, проверьте человека внимательнее.</p> : null}
                {mine && r.code_ok_at && !r.approved_at ? <p className="text-sm text-muted">Вашу заявку подтверждает другой сотрудник.</p> : null}
                <div className="flex flex-wrap items-start gap-2">
                  {r.code_ok_at && !r.approved_at && !mine ? (
                    <StepForm id={r.id} step="approve" disabled={stale}>
                      Подтвердить
                    </StepForm>
                  ) : null}
                  {!r.code_ok_at ? (
                    <StepForm id={r.id} step="resend" disabled={stale}>
                      Новое письмо с кодом
                    </StepForm>
                  ) : null}
                  <StepForm id={r.id} step="stop" disabled={!me}>
                    Остановить
                  </StepForm>
                </div>
              </li>
            );
          })}
          {open.length === 0 ? <li className="text-sm text-muted">Нет.</li> : null}
        </ul>
      </Section>

      <Section title="Недавно закрытые" hint="Последние 20.">
        <ul className="flex flex-col gap-1 text-sm" data-testid="email-change-closed">
          {closed.map((r) => (
            <li key={r.id} className="flex flex-wrap gap-2">
              <span className="font-mono">аккаунт {r.account_id.slice(0, 8)}</span>
              <span className="text-ink-soft">
                {fmtTime(r.requested_at)} · {who(r.requested_by)} · {r.applied_at ? "почта сменилась" : (CLOSE_RU[r.close_reason ?? "expired"] ?? "закрыта")}
              </span>
            </li>
          ))}
          {closed.length === 0 ? <li className="text-muted">Нет.</li> : null}
        </ul>
      </Section>
    </SuperShell>
  );
}
