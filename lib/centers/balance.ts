import "server-only";
// Баланс центра (Ц7, docs/v3/CENTERS.md §8.2). ОСТАТОК МЕНЯЕТ ТОЛЬКО ЭТОТ ФАЙЛ. Каждое движение — условное изменение org_balance и строка
// org_balance_log в одной транзакции: два одновременных списания не потеряются, в минус не уйдёт никто, а повтор с тем же ключом (idem)
// ничего не меняет. Журнал только пополняется, его сумма равна остатку — это раз в сутки сверяет centers.balance_check.
//
// Порядок замков у всех, кто трогает деньги центра: orgs → org_links → org_books → org_balance.
import type { BalanceKind, BalanceUnit, BookPaid, OrgBilling } from "@/lib/types";
import type { CenterActor } from "@/lib/db/centers/types";
import type { DbOrTx } from "@/lib/db/sql/core";
import { CENTER } from "./settings";

export interface Move {
  orgId: string;
  unit: BalanceUnit;
  kind: BalanceKind;
  available: number;
  held: number;
  /** Ключ повтора: одно событие — одно движение (таблица ключей — §8.2) */
  idem: string;
  bookId?: string | null;
  linkId?: string | null;
  invoiceId?: string | null;
  actor: string;
  reason?: string | null;
}

export interface Moved {
  /** Движение с таким ключом уже было: ничего не изменили */
  repeated: boolean;
}

/** Журнал и остаток. Два исполнителя: база (sqlLedger) и память (lib/db/centers/money/ledger.ts). */
export interface Ledger {
  /** null — не хватает остатка. */
  move(m: Move): Promise<Moved | null>;
  /** Сколько раз книгу (или подарок) откладывали и возвращали. */
  turns(orgId: string, ref: { bookId: string } | { linkId: string }): Promise<{ holds: number; releases: number }>;
}

/** Кто сделал — для журнала: «manager:<id>», «job». Без имён. */
export const actorText = (a: CenterActor): string => (a.ref ? `${a.kind}:${a.ref}` : a.kind).slice(0, 80);

/** Строка остатка после движения: пополнили выше порога — предупредить снова, когда книг опять станет мало. */
export const rearm = (m: Pick<Move, "kind" | "available">, availableAfter: number): boolean =>
  (m.kind === "purchase" || m.kind === "grant" || m.kind === "correct") && m.available > 0 && availableAfter > CENTER.lowBalance;

export function sqlLedger(tx: DbOrTx): Ledger {
  if (!tx.isTransaction) throw new Error("баланс центра: только внутри транзакции");
  return {
    async move(m) {
      if (m.available > 0 || m.held > 0) await tx.insertInto("org_balance").values({ org_id: m.orgId, unit: m.unit }).onConflict((oc) => oc.doNothing()).execute();
      // замок строки: движения одной единицы идут по одному, поэтому проверка ключа и остатка не врёт
      const row = await tx.selectFrom("org_balance").select("available").where("org_id", "=", m.orgId).where("unit", "=", m.unit).forUpdate().executeTakeFirst();
      if (await tx.selectFrom("org_balance_log").select("id").where("idem", "=", m.idem).executeTakeFirst()) return { repeated: true };
      if (!row) return null;
      const after = await tx
        .updateTable("org_balance")
        .set((eb) => ({
          available: eb("available", "+", m.available),
          held: eb("held", "+", m.held),
          ...(rearm(m, row.available + m.available) ? { warned_at: null } : {}),
        }))
        .where("org_id", "=", m.orgId)
        .where("unit", "=", m.unit)
        .where("available", ">=", -m.available)
        .where("held", ">=", -m.held)
        .returning(["available", "held"])
        .executeTakeFirst();
      if (!after) return null;
      await tx
        .insertInto("org_balance_log")
        .values({
          org_id: m.orgId,
          unit: m.unit,
          kind: m.kind,
          d_available: m.available,
          d_held: m.held,
          after_available: after.available,
          after_held: after.held,
          idem: m.idem,
          org_book_id: m.bookId ?? null,
          link_id: m.linkId ?? null,
          invoice_id: m.invoiceId ?? null,
          actor: m.actor,
          reason: m.reason ?? null,
        })
        .execute();
      return { repeated: false };
    },
    async turns(orgId, ref) {
      const rows = await tx
        .selectFrom("org_balance_log")
        .select((eb) => ["kind", eb.fn.countAll<number>().as("n")])
        .where("org_id", "=", orgId)
        .where("unit", "=", "book")
        .where("kind", "in", ["hold", "release"])
        .where("bookId" in ref ? "org_book_id" : "link_id", "=", "bookId" in ref ? ref.bookId : ref.linkId)
        .groupBy("kind")
        .execute();
      const n = (kind: string) => Number(rows.find((r) => r.kind === kind)?.n ?? 0);
      return { holds: n("hold"), releases: n("release") };
    },
  };
}

/** hold и release одной книги нумеруются: первую — «hold:<id>», дальше «hold:<id>:2» (РД-10). Номер читаем под замком строки книги. */
const numbered = (what: string, id: string, n: number) => (n > 1 ? `${what}:${id}:${n}` : `${what}:${id}`);

/** Отложить одну книгу. null — нечего откладывать: вызывающий откатывает всё. Иначе — что записать в org_books.paid. */
export async function holdBook(l: Ledger, org: { id: string; billing: OrgBilling }, bookId: string, actor: CenterActor): Promise<BookPaid | null> {
  if (org.billing === "free") return "none"; // АКНЦ (РД-11): баланса нет
  const { holds } = await l.turns(org.id, { bookId });
  const done = await l.move({ orgId: org.id, unit: "book", kind: "hold", available: -1, held: 1, idem: numbered("hold", bookId, holds + 1), bookId, actor: actorText(actor) });
  return done ? "held" : null;
}

/** Книга для подарка откладывается, когда создают ссылку. false — баланс пуст. Без баланса — ничего не пишем. */
export async function holdGift(l: Ledger, org: { id: string; billing: OrgBilling }, linkId: string, actor: CenterActor): Promise<boolean> {
  if (org.billing === "free") return true;
  return Boolean(await l.move({ orgId: org.id, unit: "book", kind: "hold", available: -1, held: 1, idem: `hold:${linkId}`, linkId, actor: actorText(actor) }));
}

/** Лежит ли за подарком отложенная книга. */
export async function giftHeld(l: Ledger, orgId: string, linkId: string): Promise<boolean> {
  const t = await l.turns(orgId, { linkId });
  return t.holds > t.releases;
}

/** Подарок отозван: книга возвращается на баланс. Не откладывали — ничего не делаем. */
export async function releaseGift(l: Ledger, orgId: string, linkId: string, actor: CenterActor, bookId: string | null = null): Promise<void> {
  if (!(await giftHeld(l, orgId, linkId))) return;
  must(await l.move({ orgId, unit: "book", kind: "release", available: 1, held: -1, idem: `release:${linkId}`, linkId, bookId, actor: actorText(actor) }));
}

/** Отложенная книга возвращается на баланс: «Освободить книгу» или семья удалила книгу до первой главы. */
export async function releaseBook(l: Ledger, orgId: string, bookId: string, actor: CenterActor): Promise<void> {
  const { holds, releases } = await l.turns(orgId, { bookId });
  if (holds <= releases) return;
  must(await l.move({ orgId, unit: "book", kind: "release", available: 1, held: -1, idem: numbered("release", bookId, releases + 1), bookId, actor: actorText(actor) }));
}

/** Первая глава готова: отложенная книга списана. */
export async function spendBook(l: Ledger, orgId: string, bookId: string, linkId: string | null, actor: CenterActor): Promise<void> {
  must(await l.move({ orgId, unit: "book", kind: "spend", available: 0, held: -1, idem: `spend:${bookId}`, bookId, linkId, actor: actorText(actor) }));
}

/** Что куплено — на баланс. Ключ — счёт и единица: второе «Оплачено» ничего не добавит. */
export async function addPurchased(l: Ledger, orgId: string, invoiceId: string, units: Partial<Record<BalanceUnit, number>>, actor: CenterActor): Promise<void> {
  for (const [unit, n] of Object.entries(units) as [BalanceUnit, number][]) {
    if (n > 0) must(await l.move({ orgId, unit, kind: "purchase", available: n, held: 0, idem: `invoice:${invoiceId}:${unit}`, invoiceId, actor: actorText(actor) }));
  }
}

/** Команда поправила баланс: подарила (grant) или исправила (correct) — всегда с причиной. false — в минус нельзя. */
export async function adjust(l: Ledger, orgId: string, i: { id: string; kind: "grant" | "correct"; unit: BalanceUnit; n: number; reason: string }, actor: CenterActor): Promise<boolean> {
  return Boolean(await l.move({ orgId, unit: i.unit, kind: i.kind, available: i.n, held: 0, idem: `${i.kind}:${i.id}`, actor: actorText(actor), reason: i.reason }));
}

/**
 * Ц9: истратить одну купленную единицу на книгу — аудиокнига, сказка, язык. Списывается сразу, без «отложено». false — единиц нет:
 * покажите «Купить» и ссылку на «Баланс». Ключ — вид, книга и язык: второе нажатие вторую единицу не тратит.
 */
export async function takeUnit(l: Ledger, orgId: string, i: { unit: Exclude<BalanceUnit, "book" | "print">; bookId: string; lang?: string | null }, actor: CenterActor): Promise<boolean> {
  const idem = `use:${i.unit}:${i.bookId}${i.lang ? `:${i.lang}` : ""}`;
  return Boolean(await l.move({ orgId, unit: i.unit, kind: "spend", available: -1, held: 0, idem, bookId: i.bookId, actor: actorText(actor) }));
}

/**
 * Ц8: печать. hold — заявка создана (false — печатных книг на балансе нет), spend — «в печати», release — заявку отменили.
 * n — число экземпляров; ключ — id заявки.
 */
export async function movePrint(l: Ledger, orgId: string, step: "hold" | "spend" | "release", i: { printId: string; bookId: string; n: number }, actor: CenterActor): Promise<boolean> {
  const d = { hold: [-i.n, i.n], spend: [0, -i.n], release: [i.n, -i.n] } as const;
  return Boolean(await l.move({ orgId, unit: "print", kind: step, available: d[step][0], held: d[step][1], idem: `${step}:print:${i.printId}`, bookId: i.bookId, actor: actorText(actor) }));
}

/** Движение, которое обязано пройти: не прошло — журнал и остаток разошлись, откатываем всё. */
function must(done: Moved | null): void {
  if (!done) throw new Error("баланс центра: движение не прошло");
}
