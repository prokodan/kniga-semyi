// Р6а (docs/v3/ROD.md §11): скидка и зачёт Рода целиком — от «Да, это наши» до денег. Одни и те же случаи на памяти и на Kysely (PGlite,
// все миграции). Цена позиции — lib/payments/pricing.test.ts, сборка с флагами и счётом книг аккаунта — server.test.ts.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { parkRod } from "@/lib/db/rod/away";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import type { TestBook } from "@/lib/rod/testing/bed";
import { DIFF, FULL, LESS, memoryWorld, sqlWorld, type RodWorldT } from "./testing";
import { rodView } from "./view";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

const DAY = 86_400_000;
const TALE = "extra.tale2"; // 6 900

describe.each([
  ["память", () => memoryWorld()],
  ["Kysely (PGlite)", () => sqlWorld(db)],
])("деньги Рода: %s", (_name, make) => {
  let w: RodWorldT;
  let a: TestBook;
  beforeEach(async () => {
    w = make();
    a = await w.host();
  });
  /** n семей получили скидку по приглашению host */
  const crowd = async (host: TestBook, n: number, o: Parameters<RodWorldT["join"]>[2] = {}) => {
    for (let i = 0; i < n; i++) {
      const g = await w.book();
      await w.join(host, g, o);
      expect((await w.buy(g)).amount_kzt).toBe(LESS);
    }
  };

  describe("скидка: кому положена", () => {
    it("приглашённой семье после «Да, это наши» — 11 920 ₸ вместо 14 900; обещание = цена = списано; второй раз — нет", async () => {
      const b = await w.book();
      expect(await w.price(b)).toBe(FULL);
      await w.join(a, b);
      expect(await w.off(b)).toBe("on");
      expect(await w.price(b)).toBe(LESS);
      expect(await w.price(b, "book.digital.short")).toBe(10_320);
      expect(await w.price(b, "book.digital.full")).toBe(13_520);
      const o = await w.buy(b);
      expect(o).toMatchObject({ status: "paid", amount_kzt: LESS, discount_kzt: DIFF, discount_rule: "rod" });
      expect(o.items[0]).toMatchObject({ rule: "rod" });
      expect(await w.off(b)).toBe("not_first");
      expect(await w.price(b, "book.print.standard")).toBe(39_900 - LESS); // печать после цифры — обычный зачёт уплаченного
      expect(await w.credit(b)).toBeNull(); // скидку получили — зачёта нет
    });

    it("запрос ждёт — «ждём подтверждения», цена полная; пригласившая книга не оплачена, её вернули — не обещаем", async () => {
      const b = await w.book();
      await w.rod.acceptWarning(a);
      await w.rod.acceptWarning(b);
      const { token } = await w.rod.invite(a, { anchor: a.people[0]! });
      expect(await w.off(b)).toBe("no_rod");
      await w.rod.request(b, token);
      expect((await w.rodMoney.offer(b.familyId)).discount).toEqual({ state: "waiting", pct: 20 });
      expect(await w.price(b)).toBe(FULL);
      await w.refund((await w.payments.ordersOf(a.familyId))[0]!);
      expect(await w.off(b)).toBe("sponsor");
      await w.rod.confirm(a, b.familyId);
      expect(await w.price(b)).toBe(FULL);
      await w.buy(a); // пригласивший оплатил — скидка появилась
      expect(await w.price(b)).toBe(LESS);
    });

    it("пригласившему, своей другой книге и книге без владельца-гостя — нет", async () => {
      const b = await w.book();
      await w.join(a, b);
      expect(await w.off(a)).toBe("no_rod");
      const [rod] = await w.rod.forBook(a.familyId);
      const a2 = await w.book(a);
      await w.rod.acceptWarning(a2);
      await w.rod.addBook(a, rod!.rodId, a2.familyId, null);
      expect(await w.off(a2)).toBe("not_first");
      expect(await w.price(a2)).toBe(FULL); // «вторую книгу» считает другое правило, payerBooks сюда не передан
    });

    it("не первая книга аккаунта — нет; первую вернули — снова первая", async () => {
      const b = await w.book();
      const b2 = await w.book(b);
      const first = await w.buy(b2);
      await w.join(a, b);
      expect(await w.off(b)).toBe("not_first");
      await w.refund(first);
      expect(await w.price(b)).toBe(LESS);
    });

    it("не складывается со «второй книгой», кодом общины и промокодом: одна лучшая", async () => {
      const b = await w.book();
      await w.join(a, b);
      const rules = async (o: object) => (await w.p.preview({ familyId: b.familyId, items: [{ sku: "book.digital.standard" }], ...o })).lines.map((l) => [l.rule, l.totalKzt]);
      expect(await rules({ payerBooks: 1 })).toEqual([["second_book", LESS]]);
      expect(await rules({ community: { ref: "akcc", pct: 15 } })).toEqual([["rod", LESS]]);
      const promo = (value: number) => ({ promo: { codeId: "12345678-0000-4000-8000-000000000000", campaignId: "c", kind: "pct" as const, value, skus: [], allowFreePrint: false } });
      expect((await rules(promo(50)))[0]![1]).toBe(7_450);
      expect(await rules(promo(10))).toEqual([["rod", LESS]]);
    });
  });

  describe("не больше 5 семей на Род за 365 дней", () => {
    it("шестая — полная цена; через год место снова есть; вернули книгу — место не освободилось, сама семья скидку сохранила", async () => {
      await crowd(a, 4);
      const e = await w.book();
      await w.join(a, e);
      const fifth = await w.buy(e);
      const f = await w.book();
      await w.join(a, f);
      expect(await w.off(f)).toBe("limit");
      expect(await w.price(f)).toBe(FULL);
      await w.refund(fifth);
      expect(await w.price(f)).toBe(FULL);
      expect(await w.price(e)).toBe(LESS);
      w.clock.days(366);
      expect(await w.price(f)).toBe(LESS);
    });

    it("ждала подтверждения и заплатила, а пятое место за это время заняли, — зачёта нет: место до «Да, это наши» не держим", async () => {
      await crowd(a, 4);
      const [late, quick] = [await w.book(), await w.book()];
      await w.rod.acceptWarning(late);
      await w.rod.request(late, (await w.rod.invite(a, { anchor: a.people[0]! })).token);
      expect(await w.off(late)).toBe("waiting");
      await w.buy(late);
      await w.join(a, quick);
      expect((await w.buy(quick)).amount_kzt).toBe(LESS);
      await w.rod.confirm(a, late.familyId);
      expect(await w.credit(late)).toBeNull();
    });

    it("#1765: «Отдельный Род» и вторая книга того же владельца счёт заново не начинают", async () => {
      await crowd(a, 2);
      await crowd(a, 3, { separate: true, secondOk: true });
      const f = await w.book();
      await w.join(a, f, { separate: true, secondOk: true });
      expect(await w.off(f)).toBe("limit");
      const a2 = await w.host(a);
      const g = await w.book();
      await w.join(a2, g);
      expect(await w.off(g)).toBe("limit");
      // у чужой семьи со своим Родом счёт свой
      const other = await w.host();
      const h = await w.book();
      await w.join(other, h);
      expect(await w.price(h)).toBe(LESS);
    });

    it("в Роде приглашает уже другая семья — счёт общий на Род", async () => {
      await crowd(a, 4);
      const b = await w.book();
      await w.join(a, b);
      await w.buy(b);
      const c = await w.book();
      await w.join(b, c);
      expect(await w.off(c)).toBe("limit");
    });

    it("раскол: счётчик у обеих частей, и одна семья в нём считается один раз", async () => {
      const m = await w.book();
      const b = await w.book();
      const rod = await w.join(a, m);
      await w.buy(m);
      await w.join(m, b);
      await w.buy(b);
      const b1 = await w.book();
      await w.join(b, b1);
      await w.buy(b1); // три скидки: m, b, b1
      const a1 = await w.book();
      await w.join(a, a1);
      await w.buy(a1); // четыре
      await w.rod.leave(m, rod);
      const other = (await w.rod.forBook(b.familyId))[0]!.rodId;
      expect(other).not.toBe(rod);
      for (const host of [a, b]) {
        const x = await w.book();
        await w.join(host, x);
        expect(await w.price(x), "пятая").toBe(LESS);
        await w.buy(x);
        const y = await w.book();
        await w.join(host, y);
        expect(await w.off(y), "шестая").toBe("limit");
      }
    });

    it("два Рода: первый полон — скидку даёт второй", async () => {
      await crowd(a, 5);
      const b = await w.book();
      await w.join(a, b);
      expect(await w.off(b)).toBe("limit");
      const other = await w.host();
      await w.join(other, b, { secondOk: true, separate: true });
      expect(await w.price(b)).toBe(LESS);
      await w.buy(b);
      const c = await w.book();
      await w.join(other, c);
      expect(await w.price(c)).toBe(LESS); // у второго занято одно место, а не шесть
    });

    it("брошенная оплата держит место полчаса; заплатили позже — заказ в силе", async () => {
      await crowd(a, 4);
      const [e, f] = [await w.book(), await w.book()];
      await w.join(a, e);
      await w.join(a, f);
      const slow = await w.order(e);
      expect(await w.price(f)).toBe(FULL);
      expect(await w.price(e), "свой открытый заказ скидку не отнимает").toBe(LESS);
      w.clock.at += 31 * 60_000;
      expect(await w.price(f)).toBe(LESS);
      await w.buy(f);
      expect((await w.pay(slow)).status).toBe("paid"); // банк списал — книгу отдаём; лишняя скидка одна, как у промокода
    });
  });

  describe("несколько оплат сразу", () => {
    it("последнее место: две семьи оформляют в один миг — скидка у одной, второй отказ «обновите страницу» и полная цена", async () => {
      await crowd(a, 4);
      const two = [await w.book(), await w.book()];
      for (const g of two) await w.join(a, g);
      const got = await Promise.allSettled(two.map((g) => w.order(g)));
      const won = got.filter((r) => r.status === "fulfilled" && r.value.amount_kzt === LESS).length;
      const lost = got.filter((r) => r.status === "rejected" || (r.status === "fulfilled" && r.value.amount_kzt === FULL)).length;
      expect([won, lost]).toEqual([1, 1]);
      expect((await Promise.all(two.map((g) => w.price(g)))).sort()).toEqual([LESS, FULL]);
    });

    it("две книги одного аккаунта в двух вкладках: скидка одна — в отличие от «второй книги» (#1762)", async () => {
      const b = await w.book();
      const b2 = await w.book(b);
      await w.join(a, b);
      const [rod] = await w.rod.forBook(b.familyId);
      await w.rod.acceptWarning(b2);
      await w.rod.addBook(b, rod!.rodId, b2.familyId, null);
      const got = await Promise.allSettled([w.order(b), w.order(b2)]);
      const open = got.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
      expect(open.filter((o) => o.amount_kzt === LESS)).toHaveLength(1);
    });

    it("зачёт в двух вкладках: сказка и язык — достаётся одному заказу; брошен — через полчаса другому", async () => {
      const { b } = await w.credited(a);
      w.clock.days(14);
      const got = await Promise.allSettled([w.order(b, TALE), w.order(b, "extra.audiobook")]);
      const open = got.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
      expect(open.filter((o) => o.discount_kzt === DIFF)).toHaveLength(1);
      const [mine] = open.filter((o) => o.discount_kzt === DIFF);
      const rest = mine!.items[0]!.sku === TALE ? "extra.audiobook" : TALE;
      expect(await w.price(b, rest)).toBe(6_900);
      expect((await w.credit(b))!.state).toBe("active");
      w.clock.at += 31 * 60_000;
      const next = await w.order(b, rest);
      expect(next.discount_kzt).toBe(DIFF);
      expect((await w.payments.getOrder(mine!.id))!.status).toBe("cancelled");
      await w.pay(next);
      // первый платёж банк всё-таки провёл: покупка в силе, зачёт остался за тем заказом, где потрачен
      expect((await w.pay(mine!)).status).toBe("paid");
      expect(await w.rodMoney.creditFor((await w.payments.ordersOf(b.familyId)).find((o) => o.items[0]!.sku.startsWith("book."))!.id)).toMatchObject({ state: "used", usedOrder: { id: next.id } });
    });

    it("«Да, это наши» и оплата в один миг: или скидка, или зачёт, не оба", async () => {
      const b = await w.book();
      await w.rod.acceptWarning(a);
      await w.rod.acceptWarning(b);
      await w.rod.request(b, (await w.rod.invite(a, { anchor: a.people[0]! })).token);
      const o = await w.order(b);
      await Promise.all([w.rod.confirm(a, b.familyId), w.pay(o)]);
      const c = await w.credit(b);
      expect([o.discount_kzt, c?.kzt]).toEqual([0, DIFF]);
      expect(await w.off(b)).toBe("not_first");
    });

    it("сумма на экране другая — заказ не создаётся", async () => {
      const b = await w.book();
      await expect(w.order(b, undefined, { expectKzt: LESS })).rejects.toMatchObject({ code: "not_sellable" });
      expect(await w.payments.ordersOf(b.familyId)).toEqual([]);
      expect((await w.order(b, undefined, { expectKzt: FULL })).amount_kzt).toBe(FULL);
    });
  });

  describe("зачёт: заплатили раньше подтверждения", () => {
    it("оплатил → подтвердили → 14 дней → потратил: −2 980 ₸ на сказку, один раз; место в счётчике занято", async () => {
      const { b, order } = await w.credited(a);
      const c = (await w.credit(b))!;
      expect(c).toMatchObject({ kzt: DIFF, state: "pending", until: null, frozen: false, busy: false });
      expect(Date.parse(c.from!)).toBe(Date.parse(order.paid_at!) + 14 * DAY);
      expect(await w.price(b, TALE)).toBe(6_900);
      w.clock.days(14);
      const now = (await w.credit(b))!;
      expect(now.state).toBe("active");
      expect(Date.parse(now.until!) - Date.parse(now.from!)).toBe(90 * DAY);
      const tale = await w.buy(b, TALE);
      expect(tale).toMatchObject({ status: "paid", amount_kzt: 6_900 - DIFF, discount_rule: "rod_credit" });
      expect((await w.credit(b))!.state).toBe("used");
      expect(await w.price(b, "extra.audiobook")).toBe(6_900);
      await crowd(a, 4);
      const f = await w.book();
      await w.join(a, f);
      expect(await w.off(f)).toBe("limit"); // зачёт — тоже одна из пяти
    });

    it("книгу собрали — зачёт действует с этого дня; пересборка срок не продлевает", async () => {
      const { b } = await w.credited(a);
      w.clock.days(3);
      await w.built(b);
      const c = (await w.credit(b))!;
      expect(c.state).toBe("active");
      w.clock.days(60);
      await w.built(b);
      expect((await w.credit(b))!.until).toBe(c.until);
      w.clock.days(31);
      expect((await w.credit(b))!.state).toBe("expired");
      expect(await w.price(b, TALE)).toBe(6_900);
    });

    it("подтвердили на 15-й день, до оплаты или вовсе без оплаченной книги у пригласившего — зачёта нет", async () => {
      const b = await w.book();
      await w.buy(b);
      w.clock.days(14.1);
      await w.join(a, b);
      expect(await w.credit(b)).toBeNull();
      const c = await w.book();
      const poor = await w.book();
      await w.buy(c);
      await w.join(poor, c);
      expect(await w.credit(c)).toBeNull();
      await w.buy(poor); // пригласивший заплатил в те же 14 дней — разницу вернём
      expect((await w.credit(c))!.kzt).toBe(DIFF);
    });

    it("на книгу уже была скидка: вернём только разницу до 20 %; больше 20 % — ничего", async () => {
      const cases: [Parameters<typeof w.buy>[2], number | undefined][] = [
        [{ community: { ref: "akcc", pct: 15 } }, DIFF - 2_235],
        [{ payerBooks: 1 }, undefined],
      ];
      for (const [cart, kzt] of cases) {
        const b = await w.book();
        await w.buy(b, undefined, cart);
        await w.join(a, b);
        expect((await w.credit(b))?.kzt).toBe(kzt);
      }
    });

    it("на цифровую книгу, повышение тарифа и вместе с промокодом не тратится; на печать — поверх зачёта уплаченного", async () => {
      const { b } = await w.credited(a);
      w.clock.days(14);
      expect(await w.price(b, "book.digital.full")).toBe(2_000);
      expect(await w.price(b, "book.print.standard")).toBe(39_900 - FULL - DIFF);
      const q = await w.p.preview({ familyId: b.familyId, items: [{ sku: TALE }, { sku: "extra.lang", meta: { lang: "kk" } }], community: { ref: "akcc", pct: 15 } });
      expect(q.lines.map((l) => [l.rule, l.discountKzt])).toEqual([["rod_credit", DIFF], ["community:akcc", 735]]);
    });

    it("дешевле зачёта — 0 ₸, без банка; остаток не хранится", async () => {
      const { b } = await w.credited(a);
      w.clock.days(14);
      await w.buy(b, "extra.audiobook", { community: { ref: "x", pct: 90 } }); // основная — по лучшей скидке, зачёт цел
      expect((await w.credit(b))!.state).toBe("active");
      const o = await w.order(b, "extra.audiobook.lang");
      expect(o).toMatchObject({ amount_kzt: 0, provider: "promo", mode: "promo" });
      await w.pay(o);
      expect((await w.credit(b))!.state).toBe("used");
    });
  });

  describe("возвраты: петля «оплатил, зачёт, потратил, вернул» закрыта", () => {
    it("вернули книгу до траты, целиком или часть, — зачёт сгорел, и второго аккаунту не будет", async () => {
      for (const part of [undefined, 1_000]) {
        const { b, order } = await w.credited(a);
        w.clock.days(14);
        expect((await w.credit(b))!.state).toBe("active");
        await w.refund(order, part);
        expect((await w.credit(b))!.state).toBe("burned");
        expect(await w.price(b, TALE)).toBe(6_900);
        if (part) continue;
        // книгу вернул — может купить её снова уже со скидкой: деньги те же, что у всех приглашённых
        expect(await w.price(b)).toBe(LESS);
        await w.buy(b);
        expect((await w.credit(b))!.state).toBe("burned");
      }
    });

    it("возврат книги мимо нас (хук не сработал) — зачёт всё равно не потратить", async () => {
      const { b, order } = await w.credited(a);
      w.clock.days(14);
      await w.credit(b);
      await w.plain.refund(order.id, "family_request");
      expect(await w.price(b, TALE)).toBe(6_900);
    });

    it("заказ с зачётом открыт, а книгу вернули — заказ закрыт, зачёт сгорел", async () => {
      const { b, order } = await w.credited(a);
      w.clock.days(14);
      const tale = await w.order(b, TALE);
      await w.refund(order);
      expect((await w.payments.getOrder(tale.id))!.status).toBe("cancelled");
      expect((await w.credit(b))!.state).toBe("burned");
    });

    it("семья попросила вернуть деньги — зачётом не заплатить, пока оператор не решил", async () => {
      const { b, order } = await w.credited(a);
      w.clock.days(14);
      const row = (await w.payments.openRefund({ order_id: order.id, amount_kzt: FULL, reason_code: "family_request", requested_by: "family" })).refund;
      expect(row.status).toBe("requested");
      expect(await w.credit(b)).toMatchObject({ state: "active", frozen: true });
      expect(await w.price(b, TALE)).toBe(6_900);
    });

    it("потратил, потом оператор вернул книгу — зачёт остаётся «потрачен», оператор видит сколько и на что", async () => {
      const { b, order } = await w.credited(a);
      w.clock.days(14);
      const tale = await w.buy(b, TALE);
      expect(await w.rodMoney.creditFor(order.id)).toMatchObject({ kzt: DIFF, state: "used", spentKzt: DIFF, usedOrder: { id: tale.id } });
      await w.refund(order);
      expect(await w.rodMoney.creditFor(order.id)).toMatchObject({ state: "used", spentKzt: DIFF });
      expect(await w.off(b)).toBe("had"); // и скидку на новую книгу поверх потраченного зачёта не даём
      await w.refund(tale); // вернули и покупку: зачёта больше нет — книга-то возвращена
      expect((await w.credit(b))!.state).toBe("burned");
    });

    it("вернули покупку целиком — зачёт снова действует, срок прежний; деньгами вернули только уплаченное", async () => {
      const { b } = await w.credited(a);
      w.clock.days(14);
      const until = (await w.credit(b))!.until;
      const tale = await w.buy(b, TALE);
      w.clock.days(5);
      const back = await w.refund(tale);
      expect(back.refunded_kzt).toBe(6_900 - DIFF);
      expect(await w.credit(b)).toMatchObject({ state: "active", until });
      const again = await w.buy(b, "extra.audiobook");
      await w.refund(again, 1_000); // часть — зачёт потрачен
      expect((await w.credit(b))!.state).toBe("used");
    });
  });

  describe("вышли, исключили, передали", () => {
    it("вышла из Рода или исключили: применённая скидка и зачёт остаются, новой скидки нет", async () => {
      for (const how of ["leave", "exclude"] as const) {
        const { b } = await w.credited(a);
        const rod = (await w.rod.forBook(b.familyId))[0]!.rodId;
        await (how === "leave" ? w.rod.leave(b, rod) : w.rod.exclude(a, rod, b.familyId));
        w.clock.days(14);
        expect((await w.buy(b, TALE)).discount_kzt, how).toBe(DIFF);
      }
      const c = await w.book();
      const rod = await w.join(a, c);
      expect(await w.price(c)).toBe(LESS);
      await w.rod.exclude(a, rod, c.familyId);
      expect(await w.price(c)).toBe(FULL);
      expect((await w.order(c)).amount_kzt).toBe(FULL);
    });

    it("исключили, пока заказ со скидкой ждал, — повторно открыть его по старой цене нельзя", async () => {
      const c = await w.book();
      const rod = await w.join(a, c);
      const o = await w.order(c);
      await w.rod.exclude(a, rod, c.familyId);
      const again = await w.order(c);
      expect([again.amount_kzt, (await w.payments.getOrder(o.id))!.status]).toEqual([FULL, "cancelled"]);
    });

    it("книгу передали: зачёт остаётся у того, кто платил, и годится его другой книге; новому владельцу — нет", async () => {
      const { b } = await w.credited(a);
      const b2 = await w.book(b);
      const x = await w.book();
      await w.bed.give(b, x.accountId);
      w.clock.days(14);
      expect(await w.price(b, TALE)).toBe(6_900);
      expect(await w.price(b2, TALE)).toBe(6_900 - DIFF);
    });
  });
});

it("PGlite: family_payers пуст — Род с «второй книгой» не связан (§11.1)", async () => {
  const w = sqlWorld(db);
  const a = await w.host();
  await w.credited(a);
  expect(await db.selectFrom("family_payers").selectAll().execute()).toEqual([]);
});

// Р5е + Р6б: книга пригласившего уехала в другой регион, её прежнюю копию стёрли — поручителя у приглашённой семьи здесь нет.
describe("пригласившая книга в другом регионе (PGlite)", () => {
  it("экран молчит и обещаний не даёт, заказ берёт ту же полную цену; открытый раньше экран — отказ, а не доплата; свой зачёт остаётся", async () => {
    const w = sqlWorld(db);
    const a = await w.host();
    const [b, waits] = [await w.book(), await w.book()];
    await w.join(a, b);
    const { b: c } = await w.credited(a);
    await w.built(c);
    await w.rod.acceptWarning(waits);
    await w.rod.request(waits, (await w.rod.invite(a, { anchor: a.people[0]! })).token);
    const see = async (x: TestBook) => rodView(await w.rodMoney.offer(x.familyId));
    expect([(await see(b)).rod, (await see(waits)).waiting]).toEqual([{ pct: 20 }, 20]);

    // как family.move: строки Рода отложены, потом прежняя копия стёрта
    await parkRod(db, a.familyId);
    for (const t of ["entitlements", "orders"] as const) await db.deleteFrom(t).where("family_id", "=", a.familyId).execute();
    await db.deleteFrom("families").where("id", "=", a.familyId).execute();

    const silent = { rod: null, credit: null, waiting: null, note: null, heldBy: null };
    expect([await see(b), await see(waits)]).toEqual([silent, silent]);
    expect(await w.price(b)).toBe(FULL);
    await expect(w.order(b, undefined, { expectKzt: LESS })).rejects.toThrow();
    expect((await w.order(b, undefined, { expectKzt: FULL })).amount_kzt).toBe(FULL);
    expect((await see(c)).note).toMatchObject({ kind: "active", kzt: DIFF });
  });
});
