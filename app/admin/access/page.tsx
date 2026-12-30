// /admin/access — А5-1 (флаг staff_v1): «Открыть данные семьи» (break-glass, ADR 0003 §5). Запрос с причиной → подтверждение другим
// суперадмином (суперадмин один — сам через 10 мин, тревога в бот сразу) → 60 мин → закрытие вручную или по сроку. Каждый шаг —
// строка access_log, которую семья видит в кабинете. Только суперадмин; запрос и подтверждение — кодом на почту.
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Notice, Section, btnCls, btnGhostCls, inputCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { pseudoSalt } from "@/lib/privacy/pseudo";
import { anonLabel } from "@/lib/privacy/label";
import { REASON_CODES, REASON_RU, type ReasonCode } from "@/lib/privacy/config";
import { clock, GRANT_MINUTES, selfApproveAt, SOLO_DELAY_MINUTES } from "@/lib/staff/breakglass";
import { breakGlass, currentStaff, staffLabels } from "@/lib/staff/server";
import { staffStore } from "@/lib/db/staff";
import { grantState, type GrantRow } from "@/lib/staff/types";
import { superPage } from "../_lib/super";
import { SuperShell, one, type Search } from "../_ui/SuperShell";
import { approveGrantAction, closeGrantAction, requestGrantAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Открыть данные семьи · админка · Книга семьи", robots: { index: false, follow: false } };

const CLOSE_RU: Record<string, string> = { manual: "закрыт вручную", expired: "закрыт по сроку", rejected: "отклонён", cancelled: "отменён автором" };

export default async function AccessPage({ searchParams }: { searchParams: Search }) {
  await superPage({ action: "open_grant" });
  const sp = await searchParams;
  const store = staffStore();
  const bg = breakGlass(store);
  const me = await currentStaff();
  const salt = pseudoSalt();
  const now = new Date();
  let grants: GrantRow[] = [];
  let labels = new Map<string, string>();
  let superadmins = 0;
  let loadErr: string | null = null;
  try {
    if (store && bg) {
      await bg.sweepExpired();
      grants = await store.listGrants(60);
      superadmins = await store.activeSuperadmins();
      labels = await staffLabels(await store.listStaff());
    }
  } catch (e) {
    loadErr = e instanceof Error ? e.message.slice(0, 120) : "ошибка базы";
  }
  const pending = grants.filter((g) => grantState(g, now) === "pending");
  const open = grants.filter((g) => grantState(g, now) === "open");
  const closed = grants.filter((g) => grantState(g, now) === "closed").slice(0, 20);
  const who = (id: string | null) => (id ? (labels.get(id) ?? `сотрудник ${id.slice(0, 8)}`) : "—");
  const reason = (c: string) => REASON_RU[c as ReasonCode] ?? c;

  return (
    <SuperShell title="Открыть данные семьи" ok={one(sp.ok)} err={one(sp.err)}>
      <Notice tone="info">
        Содержимое семьи (имя, ссылки, тексты) — открываются на час: запрос с причиной → подтверждение другим суперадмином → {GRANT_MINUTES} мин.
        Если суперадмин один — он подтверждает сам не раньше чем через {SOLO_DELAY_MINUTES} мин, тревога в бот уходит сразу. Каждый шаг виден
        семье в «Журнале доступа».
      </Notice>
      {!store ? <Notice tone="err">Хранилище суперадминки не настроено (нужен DATABASE_URL).</Notice> : null}
      {loadErr ? <Notice tone="err">Не удалось прочитать запросы: {loadErr}</Notice> : null}
      {!me ? <Notice tone="err">Вы вошли по запасному PIN. Доступ к данным семьи запрашивает и подтверждает только сотрудник, вошедший кодом на почту.</Notice> : null}
      {me && !me.fresh ? (
        <Notice tone="info">
          Для запроса и подтверждения нужен свежий код (≤ 10 мин):{" "}
          <Link className="underline" href="/login?next=/admin/access">
            войти кодом ещё раз
          </Link>
          .
        </Notice>
      ) : null}

      <Section title="Запросить доступ" hint={`Суперадминов: ${superadmins}. ${superadmins <= 1 ? "Вы один — подтвердите сами через 10 минут." : "Подтверждает другой суперадмин."}`}>
        <ActionForm action={requestGrantAction} className="flex flex-col gap-2">
          <label className="flex flex-col gap-1">
            Полный id семьи (из карточки в «Семьи»)
            <input name="family" required defaultValue={one(sp.family) ?? ""} className={`${inputCls} font-mono`} pattern="[0-9a-fA-F-]{36}" />
          </label>
          <label className="flex flex-col gap-1">
            Причина
            <select name="reason" required defaultValue="" className={inputCls}>
              <option value="" disabled>
                Выберите причину…
              </option>
              {REASON_CODES.map((c) => (
                <option key={c} value={c}>
                  {REASON_RU[c]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            Номер обращения или issue (необязательно; без имён и контактов)
            <input name="ticket" maxLength={40} placeholder="#123" className={inputCls} />
          </label>
          <SubmitButton busy="send" className={btnCls} disabled={!me}>
            Запросить доступ
          </SubmitButton>
        </ActionForm>
      </Section>

      <Section title={`Ждут подтверждения: ${pending.length}`}>
        <ul className="flex flex-col gap-3" data-grants="pending">
          {pending.map((g) => {
            const mine = me?.row.id === g.requested_by;
            const at = selfApproveAt(g);
            return (
              <li key={g.id} id={`grant-${g.id}`} className="flex flex-col gap-2 border-b border-line pb-3 last:border-b-0" data-grant={g.id}>
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-mono">{anonLabel(g.family_id, salt)}</span>
                  <Badge tone="near">ждёт</Badge>
                  <span className="text-sm text-ink-soft">
                    {reason(g.reason_code)}
                    {g.ticket ? ` · ${g.ticket}` : ""} · запросил {who(g.requested_by)} в {clock(g.requested_at)}
                  </span>
                </p>
                {mine ? <p className="text-sm text-muted">Ваш запрос: {superadmins > 1 ? "подтверждает другой суперадмин." : `подтвердить сами можно с ${clock(at)}.`}</p> : null}
                <div className="flex flex-wrap gap-2">
                  <ActionForm action={approveGrantAction}>
                    <input type="hidden" name="grant" value={g.id} />
                    <SubmitButton className={btnCls} disabled={!me}>
                      Подтвердить
                    </SubmitButton>
                  </ActionForm>
                  <ActionForm action={closeGrantAction}>
                    <input type="hidden" name="grant" value={g.id} />
                    <SubmitButton className={btnGhostCls} disabled={!me}>
                      {mine ? "Отменить запрос" : "Отклонить"}
                    </SubmitButton>
                  </ActionForm>
                </div>
              </li>
            );
          })}
          {pending.length === 0 ? <li className="text-sm text-muted">Нет.</li> : null}
        </ul>
      </Section>

      <Section title={`Открыто сейчас: ${open.length}`}>
        <ul className="flex flex-col gap-3" data-grants="open">
          {open.map((g) => (
            <li key={g.id} id={`grant-${g.id}`} className="flex flex-col gap-2 border-b border-line pb-3 last:border-b-0" data-grant={g.id}>
              <p className="flex flex-wrap items-center gap-2">
                <span className="font-mono">{anonLabel(g.family_id, salt)}</span>
                <Badge tone="over">открыт до {clock(g.expires_at!)}</Badge>
                <span className="text-sm text-ink-soft">
                  {reason(g.reason_code)} · у {who(g.requested_by)} · подтвердил {g.self_approved ? "сам (суперадмин один)" : who(g.approved_by)}
                </span>
              </p>
              <div className="flex flex-wrap gap-2">
                {me?.row.id === g.requested_by ? (
                  <Link className={btnGhostCls} href={`/admin/families?family=${g.family_id.slice(0, 8)}#family-${g.family_id}`}>
                    Открыть в «Семьи» →
                  </Link>
                ) : null}
                <ActionForm action={closeGrantAction}>
                  <input type="hidden" name="grant" value={g.id} />
                  <SubmitButton className={btnGhostCls} disabled={!me}>
                    Закрыть сейчас
                  </SubmitButton>
                </ActionForm>
              </div>
            </li>
          ))}
          {open.length === 0 ? <li className="text-sm text-muted">Нет.</li> : null}
        </ul>
      </Section>

      <Section title="Недавно закрытые" hint="Последние 20.">
        <ul className="flex flex-col gap-1 text-sm">
          {closed.map((g) => (
            <li key={g.id} className="flex flex-wrap gap-2">
              <span className="font-mono">{anonLabel(g.family_id, salt)}</span>
              <span className="text-ink-soft">
                {reason(g.reason_code)} · {who(g.requested_by)} · {g.close_reason ? (CLOSE_RU[g.close_reason] ?? g.close_reason) : "срок вышел"}
              </span>
            </li>
          ))}
          {closed.length === 0 ? <li className="text-muted">Нет.</li> : null}
        </ul>
      </Section>
    </SuperShell>
  );
}
