// А6-2 (решение Данила 11.12 по #1114 п. 4): глобальный индекс «плательщик → книги» (payer_index, глобальная часть = стек eu).
// Книги одного плательщика («вторая книга −20 %», family_payers) могут жить в разных регионах: связь, которую нельзя держать
// внешним ключом одной базы, пишет переезд — строка на книгу: id семьи, HMAC группы, регион. Ключ группы —
// HMAC-SHA256(TOKEN_PEPPER, "payer:" + id семьи-плательщика): какая из книг платила, по индексу не видно; перец общий для
// регионов (как у token_index). Чистый модуль без server-only — тесты на PGlite.
import { createHmac } from "node:crypto";
import type { DbOrTx } from "../sql/core";

const HMAC_RE = /^[0-9a-f]{64}$/;
const REGION_RE = /^[a-z][a-z0-9]{1,15}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export interface PayerRow {
  familyId: string;
  payerHmac: string;
  region: string;
}

/** HMAC группы плательщика (TOKEN_PEPPER). */
export function payerHmac(pepper: string, payerFamilyId: string): string {
  return createHmac("sha256", pepper).update(`payer:${payerFamilyId.toLowerCase()}`).digest("hex");
}

export class SqlPayerIndex {
  constructor(private db: DbOrTx) {}

  /** Записать строки (семья → группа, регион); строка семьи есть — обновить (переезд меняет регион). */
  async put(rows: readonly PayerRow[]): Promise<void> {
    const list = rows.filter((r) => UUID_RE.test(r.familyId) && HMAC_RE.test(r.payerHmac) && REGION_RE.test(r.region));
    if (list.length !== rows.length) throw new Error("payer_index: неверная строка");
    if (!list.length) return;
    const now = new Date();
    try {
      await this.db
        .insertInto("payer_index")
        .values(list.map((r) => ({ family_id: r.familyId, payer_hmac: r.payerHmac, region: r.region })))
        .onConflict((oc) => oc.column("family_id").doUpdateSet((eb) => ({ payer_hmac: eb.ref("excluded.payer_hmac"), region: eb.ref("excluded.region"), updated_at: now })))
        .execute();
    } catch (e) {
      throw new Error(`payer_index: ${(e as { code?: string }).code ?? "ошибка базы"}`);
    }
  }

  /** Другие книги группы этой семьи (id и регион); семьи нет в индексе — пусто. */
  async group(familyId: string): Promise<{ familyId: string; region: string }[]> {
    if (!UUID_RE.test(familyId)) return [];
    const rows = await this.db
      .selectFrom("payer_index as me")
      .innerJoin("payer_index as p", "p.payer_hmac", "me.payer_hmac")
      .select(["p.family_id", "p.region"])
      .where("me.family_id", "=", familyId)
      .where("p.family_id", "<>", familyId)
      .orderBy("p.family_id")
      .limit(200)
      .execute();
    return rows.map((r) => ({ familyId: r.family_id, region: r.region }));
  }
}
