// Ц3 (флаг centers_v1, docs/v3/CENTERS.md §12.5): заявки центров — кто просит открыть центр. «Подтвердить» и «Отклонить» говорят, что
// будет, до нажатия. Почта — маской; имя и телефон контакта открываются отдельно, и каждый просмотр пишется в журнал команды.
import type { Metadata } from "next";
import { btnCls, btnGhostCls, inputCls, Notice } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { authService } from "@/lib/auth/server";
import { openContact } from "@/lib/centers/apply";
import { logTeamAction } from "@/lib/centers/events";
import { isOrgId } from "@/lib/centers/ids";
import { requireCenterStore } from "@/lib/db/centers";
import { requireDeskStore } from "@/lib/db/centers/desk";
import { regionOptions } from "@/lib/family-region";
import { makeT } from "@/lib/i18n/translate";
import { isClosedCountry } from "@/lib/regions/country-gate";
import type { OrgRow } from "@/lib/types";
import { one, SuperShell, type Search } from "../../_ui/SuperShell";
import { centersAction, centersPage } from "../_lib/gate";
import { confirmAction, declineAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Заявки центров · центры · Книга семьи", robots: { index: false, follow: false } };

const PAGE = "/admin/centers/requests";
const country = (id: string) => regionOptions(true).find((o) => o.id === id)?.label ?? id;

async function pending(): Promise<OrgRow[] | null> {
  try {
    const ids = (await requireDeskStore().allOrgs()).filter((o) => o.status === "review").map((o) => o.id);
    const rows = await Promise.all(ids.map((id) => requireCenterStore().org(id)));
    return rows.filter((o): o is OrgRow => o !== null).sort((a, b) => (a.submitted_at ?? "").localeCompare(b.submitted_at ?? ""));
  } catch (e) {
    console.error("[centers] заявки:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  }
}

export default async function CenterRequestsPage({ searchParams }: { searchParams: Search }) {
  await centersPage("orgs_view");
  const sp = await searchParams;
  const rows = await pending();
  const t = makeT("ru");
  const auth = authService();
  const mails = new Map(await Promise.all((rows ?? []).map(async (o) => [o.id, auth.ok && o.created_by ? await auth.service.maskedEmail(o.created_by).catch(() => null) : null] as const)));
  // контакт открыт только по просьбе, у кого есть право решать, и после записи в журнал: не записалось — не показываем
  const asked = one(sp.contact);
  const shown = asked && isOrgId(asked) ? (rows?.find((o) => o.id === asked) ?? null) : null;
  let contact: ReturnType<typeof openContact> = null;
  if (shown) {
    const { staff } = await centersAction(PAGE, "orgs_manage");
    contact = await logTeamAction(staff, shown.id, "contact_viewed").then(
      () => openContact(shown),
      () => null,
    );
  }
  return (
    <SuperShell title="Заявки центров" ok={one(sp.ok)} err={one(sp.err)}>
      {!rows ? (
        <Notice tone="err">Не удалось прочитать заявки.</Notice>
      ) : rows.length === 0 ? (
        <Notice tone="info">Новых заявок нет. Они появятся, когда кто-то нажмёт «Подключить центр» на странице /centers.</Notice>
      ) : (
        <ul className="flex flex-col gap-4" data-testid="admin-center-requests">
          {rows.map((o) => {
            const closed = isClosedCountry(o.country);
            const facts: [string, string][] = [
              ["Страна", country(o.country)],
              ["Город", o.city ?? "не указан"],
              ["Вид", t(`cs.kind.${o.kind}`)],
              ["Почта", mails.get(o.id) ?? "не прочиталась"],
              ["Подана", o.submitted_at ? new Date(o.submitted_at).toLocaleDateString("ru", { day: "numeric", month: "long", timeZone: "Asia/Almaty" }) : "дата неизвестна"],
            ];
            return (
              <li key={o.id} data-org={o.id} className="flex flex-col gap-4 rounded-card border border-line bg-paper p-4">
                <h2 className="text-xl font-semibold break-words text-ink">{o.name}</h2>
                <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
                  {facts.map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-sm text-muted">{k}</dt>
                      <dd className="break-words text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>
                {shown?.id === o.id ? (
                  <p data-testid="admin-center-contact" className="rounded-card border border-line p-3 text-ink">
                    {contact ? `${contact.name}, ${contact.phone}` : "Контакт не открылся. Попробуйте ещё раз."}
                  </p>
                ) : (
                  <a href={`${PAGE}?contact=${o.id}`} className="flex min-h-12 items-center self-start underline underline-offset-4">
                    Показать имя и телефон (просмотр попадёт в журнал)
                  </a>
                )}
                {closed && <Notice tone="info">Центры в России пока не подтверждаем: сначала разместим данные в стране.</Notice>}
                <ActionForm action={confirmAction} className="flex flex-col gap-2">
                  <input type="hidden" name="id" value={o.id} />
                  <SubmitButton disabled={closed} className={`${btnCls} disabled:opacity-50`}>
                    Подтвердить
                  </SubmitButton>
                  {!closed && <p className="text-ink-soft">Центр сможет записывать людей. Руководитель получит письмо. Это бесплатно.</p>}
                </ActionForm>
                <details>
                  <summary className="flex min-h-12 cursor-pointer items-center underline underline-offset-4">Отклонить</summary>
                  <ActionForm action={declineAction} className="flex flex-col gap-3 pt-2">
                    <input type="hidden" name="id" value={o.id} />
                    <label className="flex flex-col gap-1">
                      Причина. Её увидит руководитель центра
                      <textarea name="reason" required maxLength={300} rows={3} className={inputCls} />
                    </label>
                    <p className="text-ink-soft">Кабинет останется только с этой причиной. Человек получит письмо и сможет подать новую заявку.</p>
                    <SubmitButton busy="send" className={btnGhostCls}>
                      Да, отклонить
                    </SubmitButton>
                  </ActionForm>
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </SuperShell>
  );
}
