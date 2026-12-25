// /admin/staff — А5-1 (флаг staff_v1): «Сотрудники и роли». Почта хранится HMAC + шифртекстом (на экране — маска), роль —
// superadmin / support / lab / center. Вход сотрудника — обычный код на почту (/login?next=/admin), нужен accounts_v1.
import type { Metadata } from "next";
import { Badge, Notice, Section, btnCls, btnGhostCls, inputCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { staffStore } from "@/lib/db/staff";
import { currentStaff, pinFallbackOn, staffHasSuperadmin, staffLabels, staffLoginOn } from "@/lib/staff/server";
import { STAFF_ROLES, STAFF_ROLE_RU, type StaffRow } from "@/lib/staff/types";
import { superPage } from "../_lib/super";
import { SuperShell, one, type Search } from "../_ui/SuperShell";
import { addStaffAction, setStaffActiveAction, setStaffRoleAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Сотрудники · админка · Книга семьи", robots: { index: false, follow: false } };

const ROLE_HINT: Record<(typeof STAFF_ROLES)[number], string> = {
  superadmin: "всё; содержимое семьи — только по запросу с причиной, на час",
  support: "семьи обезличенно, заявки, возвраты, печать, новая ссылка семье",
  lab: "главы, языки, ИИ, голос — без семей и денег",
  center: "кабинет центра АКНЦ (не админка)",
};

function RoleSelect({ name, value }: { name: string; value?: string }) {
  return (
    <select name={name} required defaultValue={value ?? ""} className={inputCls}>
      <option value="" disabled>
        Роль…
      </option>
      {/* «центр» в админку не пускает — предлагаем её, только если она уже стоит */}
      {STAFF_ROLES.filter((r) => r !== "center" || value === "center").map((r) => (
        <option key={r} value={r}>
          {STAFF_ROLE_RU[r]}
        </option>
      ))}
    </select>
  );
}

export default async function StaffPage({ searchParams }: { searchParams: Search }) {
  await superPage({ action: "staff_manage" });
  const sp = await searchParams;
  const store = staffStore();
  let rows: StaffRow[] = [];
  let labels = new Map<string, string>();
  let loadErr: string | null = null;
  try {
    rows = store ? await store.listStaff() : [];
    labels = await staffLabels(rows);
  } catch (e) {
    loadErr = e instanceof Error ? e.message.slice(0, 120) : "ошибка базы";
  }
  const me = await currentStaff();
  const bootstrap = !(await staffHasSuperadmin());

  return (
    <SuperShell title="Сотрудники" ok={one(sp.ok)} err={one(sp.err)}>
      {!store ? <Notice tone="err">Хранилище суперадминки не настроено (нужен DATABASE_URL).</Notice> : null}
      {loadErr ? <Notice tone="err">Не удалось прочитать сотрудников: {loadErr}</Notice> : null}
      {!staffLoginOn() ? <Notice tone="err">Вход кодом на почту на этом сайте не настроен (accounts_v1, AUTH_PEPPER, ACCOUNT_KEY): сотрудники не смогут войти.</Notice> : null}
      <Notice tone="info">
        {bootstrap
          ? "Суперадминов ещё нет: добавьте себя по запасному PIN. После этого правка сотрудников и данные семей — только кодом на почту."
          : `Менять сотрудников может только суперадмин, вошедший кодом на почту не больше 10 минут назад. Запасной PIN ${pinFallbackOn() ? "работает для входа, но данные семей не открывает" : "выключен"}.`}
      </Notice>

      <Section title="Добавить сотрудника" hint="Почту храним зашифрованной, на экране видны только первые буквы.">
        <ActionForm action={addStaffAction} className="flex flex-col gap-2">
          <label className="flex flex-col gap-1">
            Почта
            <input name="email" type="email" required autoComplete="off" className={inputCls} />
          </label>
          <label className="flex flex-col gap-1">
            Роль
            <RoleSelect name="role" />
          </label>
          <SubmitButton busy="add" className={btnCls}>
            Сохранить
          </SubmitButton>
        </ActionForm>
      </Section>

      <Section title={`Сотрудники: ${rows.length}`} hint={STAFF_ROLES.map((r) => `${STAFF_ROLE_RU[r]} — ${ROLE_HINT[r]}`).join(" · ")}>
        <ul className="flex flex-col gap-3" data-staff-list>
          {rows.map((r) => (
            <li key={r.id} className="flex flex-col gap-2 border-b border-line pb-3 last:border-b-0" data-staff={r.role}>
              <p className="flex flex-wrap items-center gap-2">
                <span>{labels.get(r.id)}</span>
                <Badge tone={r.active ? "ok" : "off"}>{r.active ? STAFF_ROLE_RU[r.role] : "выключен"}</Badge>
                {me?.row.id === r.id ? <span className="text-sm text-muted">это вы</span> : null}
              </p>
              <div className="flex flex-wrap gap-2">
                <ActionForm action={setStaffRoleAction} className="flex flex-wrap gap-2">
                  <input type="hidden" name="id" value={r.id} />
                  <RoleSelect name="role" value={r.role} />
                  <SubmitButton busy="save" className={btnGhostCls}>
                    Сменить роль
                  </SubmitButton>
                </ActionForm>
                <ActionForm action={setStaffActiveAction}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="active" value={r.active ? "false" : "true"} />
                  <SubmitButton busy="save" className={btnGhostCls}>
                    {r.active ? "Выключить" : "Включить"}
                  </SubmitButton>
                </ActionForm>
              </div>
            </li>
          ))}
          {rows.length === 0 ? <li className="text-sm text-muted">Пока никого.</li> : null}
        </ul>
      </Section>
    </SuperShell>
  );
}
