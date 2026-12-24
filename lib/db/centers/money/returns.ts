import "server-only";
// Ц7 (docs/v3/CENTERS.md §7.5, §8.2): что происходит с деньгами центра, когда книгу удаляют или центр уходит. Всё — внутри чужой
// транзакции: эти функции зовут создание и удаление книги (../sql.ts) и уход центра (Ц6), поэтому хранилища здесь не импортируем.
import { releaseBook, releaseGift, spendBook, sqlLedger } from "@/lib/centers/balance";
import { CENTER } from "@/lib/centers/settings";
import type { DbOrTx, Tx } from "../../sql/core";
import type { CenterActor } from "../types";

export const JOB: CenterActor = { kind: "job", ref: null };
export const now = () => new Date().toISOString();

/** Снять право книги от центра: книгу освободили или подарок отозвали. */
export async function revokeRight(tx: DbOrTx, familyId: string): Promise<void> {
  await tx
    .updateTable("entitlements")
    .set({ revoked_at: now(), revoke_reason: "center_release" })
    .where("family_id", "=", familyId)
    .where("sku", "=", CENTER.bookSku)
    .where("source", "=", "org")
    .where("revoked_at", "is", null)
    .execute();
}

export const firstChapter = async (tx: DbOrTx, familyId: string): Promise<string | null> =>
  (await tx.selectFrom("book_chapters").select((eb) => eb.fn.min("created_at").as("at")).where("family_id", "=", familyId).where("status", "=", "ready").executeTakeFirst())?.at ?? null;

/**
 * Уход центра (§7.5), внутри транзакции того, кто переводит центр в leaving: неиспользованные подарки отозваны и книги вернулись на баланс,
 * ссылка общины выключена, счета, которые ждали оплаты, отменены. Начатые книги не трогает.
 */
export async function closeMoney(tx: Tx, orgId: string, actor: CenterActor): Promise<{ gifts: number; invoices: number }> {
  const l = sqlLedger(tx);
  const gone = await tx
    .updateTable("org_links")
    .set({ status: "revoked", revoked_at: now() })
    .where("org_id", "=", orgId)
    .where("status", "in", ["created", "opened"])
    .where("revoked_at", "is", null)
    .returning(["id", "kind"])
    .execute();
  const gifts = gone.filter((g) => g.kind === "gift");
  for (const g of gifts) await releaseGift(l, orgId, g.id, actor);
  const invoices = await tx.updateTable("org_invoices").set({ status: "cancelled", cancelled_at: now() }).where("org_id", "=", orgId).where("status", "=", "issued").returning("id").execute();
  return { gifts: gifts.length, invoices: invoices.length };
}

/**
 * Семья удаляет книгу: до первой главы она возвращается на баланс, а подарок гаснет; глава уже была — книга потрачена. Читаем и
 * запираем до удаления (вместе с семьёй пропадут главы), пишем — после: удаление, которое не состоялось, денег не трогает.
 */
export async function returnDeleted(tx: DbOrTx, bookId: string): Promise<() => Promise<void>> {
  const link = await tx.selectFrom("org_links").select("id").where("org_book_id", "=", bookId).where("kind", "=", "gift").where("status", "=", "started").forUpdate().executeTakeFirst();
  const book = await tx.selectFrom("org_books").select(["org_id", "family_id", "charge_family_id"]).where("id", "=", bookId).where("paid", "=", "held").forUpdate().executeTakeFirst();
  const familyId = book?.family_id ?? book?.charge_family_id;
  const at = familyId ? await firstChapter(tx, familyId) : null;
  return async () => {
    if (!book) return;
    const l = sqlLedger(tx);
    if (at) await spendBook(l, book.org_id, bookId, link?.id ?? null, JOB);
    else if (link) await releaseGift(l, book.org_id, link.id, JOB, bookId);
    else await releaseBook(l, book.org_id, bookId, JOB);
    await tx.updateTable("org_books").set(at ? { paid: "spent", first_chapter_at: at } : { paid: "none" }).where("id", "=", bookId).execute();
    if (link) await tx.updateTable("org_links").set(at ? { status: "spent", spent_at: now() } : { status: "revoked", revoked_at: now() }).where("id", "=", link.id).execute();
  };
}
