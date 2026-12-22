// Р5е (docs/v3/ROD.md §8.6, §9.3): Род книги при переезде. Род остаётся в прежнем регионе и ждёт: до переключения указателя строки книги
// откладываются (сбой до него возвращает их как были), после — Роду говорят о паузе. Книга вернулась — строки встают на место; показ
// открывает отдельный шаг (MoveDeps.rodBack), а если он не удался — задача rod.notify. Нет у книги Рода — шаги ничего не меняют.
import { randomUUID } from "node:crypto";
import { markAway, parkedKin, parkRod, restoreRod, setOwnerThere } from "@/lib/db/rod/away";
import { SqlRodStore } from "@/lib/db/rod/sql";
import type { Db } from "@/lib/db/sql";
import { RodPlan } from "@/lib/rod/state";

/** Правила Рода по снимку этой книги. Линии предка здесь не считаются: ни пауза, ни смена владельца их не требуют. */
const decide = (db: Db, family: string, fn: (p: RodPlan) => void) =>
  new SqlRodStore(db).change(async (r) => {
    const plan = new RodPlan({ world: await r.world({ families: [family] }), now: new Date(), newId: randomUUID });
    fn(plan);
    return { ops: plan.done() };
  });

/** До указателя: с этой секунды Род книгу не показывает и она не видит Рода. */
export const rodPark = (src: Db, family: string): Promise<number> => parkRod(src, family);

/** Указатель уже там. Повтор после сбоя доделывает: второго уведомления не будет. merged — аккаунты, объединённые по почте. */
export async function rodLeft(o: { src: Db; dst: Db; srcId: string; family: string; merged: Readonly<Record<string, string>> }): Promise<void> {
  const rods = await parkRod(o.src, o.family); // и то, что успело появиться до указателя
  if (rods) {
    await markAway(o.dst, o.family, o.srcId, rods, await parkedKin(o.src, o.family));
    await setOwnerThere(o.src, o.family, o.merged);
  }
  await decide(o.src, o.family, (p) => p.paused(o.family));
}

/** Книга снова основная в этом регионе — или переезд отменён, и она отсюда не уезжала. */
export async function rodHere(db: Db, region: string, family: string, merged: Readonly<Record<string, string>> = {}): Promise<void> {
  const r = await restoreRod(db, family, { region, merged });
  if (r.ownerChanged) await decide(db, family, (p) => p.ownerChanged(family));
}
