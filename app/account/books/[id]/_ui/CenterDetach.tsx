// Ц6 (флаг centers_v1, docs/v3/CENTERS.md §7.5): «Отвязать книгу от центра». Сначала — что увидит центр и что останется семье, потом отдельное
// «Да»: вернуть связь нельзя. Не владелец кнопки не видит, а действие всё равно проверит право.
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import type { OrgBookRow } from "@/lib/types";
import { detachAction } from "../center-detach-actions";

export interface CenterDetachProps {
  familyId: string;
  /** Строка книги у центра; null — старая книга АКНЦ, номер появится вместе со строкой */
  row: OrgBookRow | null;
  /** Имя центра на языке страницы */
  centerName: string;
}

const LEGACY = {
  zone: "flex scroll-mt-4 flex-col gap-3 rounded-card border border-danger/40 bg-paper p-5",
  title: "font-serif text-2xl text-danger",
  soft: "text-ink-soft",
  danger: "min-h-12 w-full rounded-button border border-danger bg-paper px-6 py-3 font-semibold text-danger",
};
const V3: typeof LEGACY = { zone: ENTRY_V3.dangerZone, title: ENTRY_V3.dangerTitle, soft: ENTRY_V3.soft, danger: ENTRY_V3.danger };

export async function CenterDetach({ familyId, row, centerName }: CenterDetachProps) {
  if (row && row.custody !== "family") return null;
  const { t } = await getT();
  const c = (await designV3()) ? V3 : LEGACY;
  const paid = row && row.origin !== "community" && row.paid !== "none"; // по ссылке общины платила семья — слова «оплачена» у центра не будет
  return (
    <section id="center-detach" className={c.zone} aria-labelledby="center-detach-h" data-testid="center-detach">
      <h2 id="center-detach-h" className={c.title}>
        {t("ch.detach.title")}
      </h2>
      <p className={c.soft}>{row ? t(paid ? "ch.detach.text" : "ch.detach.text.free", { center: centerName, n: row.number }) : t("ch.detach.text.old", { center: centerName })}</p>
      <details>
        <summary className="flex min-h-12 cursor-pointer items-center px-2 text-danger underline underline-offset-4">{t("ch.detach.go")}</summary>
        <ActionForm action={detachAction} className="pt-2">
          <input type="hidden" name="family" value={familyId} />
          <SubmitButton busy="wait" className={c.danger} data-testid="center-detach-yes">
            {t("ch.detach.yes")}
          </SubmitButton>
        </ActionForm>
      </details>
    </section>
  );
}
