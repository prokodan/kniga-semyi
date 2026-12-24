import "server-only";
// Ц6 (docs/v3/CENTERS.md §7.5): «Отвязать книгу от центра». Только владелец, отдельное подтверждение, вернуть нельзя. У центра остаётся
// строка «Книга № 12, оплачена» без имени; книга, рассказы и оплаченное — у семьи. Право проверяет вызывающий (requireMemberAction).
import { requireHandoverStore } from "@/lib/db/centers/handover";

export async function detachBook(familyId: string, accountId: string): Promise<boolean> {
  return (await requireHandoverStore().detach(familyId, accountId)) !== null;
}
