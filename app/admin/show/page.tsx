// /admin/show — Ф3: «Закрытый показ»: кому уже видны центры и Род, пока они не открыты всем. Список и переключатели меняет суперадмин
// со свежим кодом (actions.ts), действие — в журнале. Сами флаги (FLAGS_ON) здесь не включаются: без них не видит никто.
import type { Metadata } from "next";
import { Badge, Notice, Section, btnCls, btnGhostCls, inputCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { authService } from "@/lib/auth/server";
import { currentEnvFlags, type FlagName } from "@/lib/flags";
import { readShow } from "@/lib/show/server";
import { CLOSED, SHOW_SWITCHES, type ShowRecord } from "@/lib/show/state";
import { superPage } from "../_lib/super";
import { SuperShell, one, type Search } from "../_ui/SuperShell";
import { addShowAccountAction, removeShowAccountAction, setShowSwitchAction } from "./actions";
import { SWITCH_HINT, SWITCH_RU } from "./words";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Закрытый показ · админка · Книга семьи", robots: { index: false, follow: false } };

const SHOWN_FLAGS = { centers_v1: "Центры", rod_v1: "Род", rod_discount: "Скидка Рода" } as const satisfies Partial<Record<FlagName, string>>;

export default async function ShowPage({ searchParams }: { searchParams: Search }) {
  await superPage({ action: "platform_manage" });
  const sp = await searchParams;
  let record: ShowRecord = CLOSED;
  let loadErr = false;
  try {
    record = (await readShow()).record;
  } catch {
    loadErr = true;
  }
  const a = authService();
  const people = await Promise.all(
    record.accounts.map(async (e) => ({ ...e, mail: a.ok ? await a.service.maskedEmail(e.id).catch(() => null) : null })),
  );
  const flags = currentEnvFlags();
  const legal = flags.legalOk;

  return (
    <SuperShell title="Закрытый показ" ok={one(sp.ok)} err={one(sp.err)}>
      {loadErr ? <Notice tone="err">Список не прочитался: база не ответила. Пока так, центры и Род закрыты всем.</Notice> : null}
      <Notice tone="info">Менять список и переключатели может только суперадмин, вошедший кодом не больше 10 минут назад. Каждое действие попадает в журнал.</Notice>

      <Section title="Флаги на этом сайте" hint="Включаются в настройках хостинга, не здесь. Флаг выключен — функции нет ни у кого, даже из списка.">
        <ul className="flex flex-col gap-1">
          {(Object.keys(SHOWN_FLAGS) as (keyof typeof SHOWN_FLAGS)[]).map((f) => (
            <li key={f} className="flex flex-wrap items-center gap-2">
              <span>{SHOWN_FLAGS[f]}</span>
              <Badge tone={flags.all || flags.names.has(f) ? "ok" : "off"}>{flags.all || flags.names.has(f) ? "включён" : "выключен"}</Badge>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Добавить аккаунт" hint="Человек должен хотя бы раз войти на сайт. Для Рода нужны обе семьи: добавьте владельцев обеих книг.">
        <ActionForm action={addShowAccountAction} className="flex flex-col gap-2">
          <label className="flex flex-col gap-1">
            Почта аккаунта
            <input name="email" type="email" required autoComplete="off" className={inputCls} />
          </label>
          <SubmitButton busy="add" className={btnCls}>
            Добавить
          </SubmitButton>
        </ActionForm>
      </Section>

      <Section title={`В списке: ${people.length}`} hint="Видят центры и Род, пока они не открыты всем. Убрали — доступ закрывается сразу, и на планшете тоже.">
        <ul className="flex flex-col gap-3" data-show-list>
          {people.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-2 border-b border-line pb-3 last:border-b-0" data-show-account={p.id}>
              <span>{p.mail ?? "аккаунт удалён"}</span>
              <span className="text-sm text-muted">с {p.at.slice(0, 10)}</span>
              <ActionForm action={removeShowAccountAction}>
                <input type="hidden" name="id" value={p.id} />
                <SubmitButton busy="delete" className={btnGhostCls}>
                  Убрать
                </SubmitButton>
              </ActionForm>
            </li>
          ))}
          {people.length === 0 ? <li className="text-sm text-muted">Пусто: пока не открыто всем, центры и Род не видит никто.</li> : null}
        </ul>
      </Section>

      <Section title="Открыть всем">
        <ul className="flex flex-col gap-4">
          {SHOW_SWITCHES.map((key) => {
            const on = record[key];
            return (
              <li key={key} className="flex flex-col gap-2 border-b border-line pb-3 last:border-b-0" data-show-switch={key}>
                <p className="flex flex-wrap items-center gap-2">
                  <span>{SWITCH_RU[key]}</span>
                  <Badge tone={on ? "ok" : "off"}>{on ? "да" : "нет"}</Badge>
                  {key === "rod" ? <span className="text-sm text-muted">ROD_LEGAL_OK {legal ? "стоит" : "не стоит"}</span> : null}
                </p>
                <p className="text-sm text-muted">{SWITCH_HINT[key]}</p>
                <ActionForm action={setShowSwitchAction} className="flex flex-col items-start gap-2">
                  <input type="hidden" name="key" value={key} />
                  <input type="hidden" name="on" value={on ? "false" : "true"} />
                  {on ? null : (
                    <label className="flex items-center gap-2">
                      <input type="checkbox" name="confirm" value="yes" required />
                      Да, включить
                    </label>
                  )}
                  <SubmitButton busy="save" className={btnGhostCls}>
                    {on ? "Выключить" : "Включить"}
                  </SubmitButton>
                </ActionForm>
              </li>
            );
          })}
        </ul>
      </Section>
    </SuperShell>
  );
}
