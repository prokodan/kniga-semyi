// Ц6: «Отозвать» с последствием до нажатия — в карточке книги и на странице передачи.
import { revokeAction } from "@/app/center/books/[id]/handover/actions";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import type { T } from "@/lib/i18n/translate";

export function RevokeForm({ familyId, handoverId, t }: { familyId: string; handoverId: string; t: T }) {
  return (
    <details data-testid="hand-revoke">
      <summary className="flex min-h-12 cursor-pointer items-center px-2 text-danger underline underline-offset-4">{t("ch.hand.revoke")}</summary>
      <ActionForm action={revokeAction} className="flex flex-col gap-3 pt-2">
        <input type="hidden" name="book" value={familyId} />
        <input type="hidden" name="handover" value={handoverId} />
        <p className="text-body-v3 text-ink-soft">{t("ch.hand.revoke.text")}</p>
        <SubmitButton busy="wait" className="min-h-12 self-start rounded-button border border-danger px-5 font-semibold text-danger">
          {t("ch.hand.revoke.yes")}
        </SubmitButton>
      </ActionForm>
    </details>
  );
}
