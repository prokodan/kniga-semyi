import "server-only";
// Р5г (флаг rod_v1, docs/v3/ROD.md §6): «Как связаны книги» → «Добавить книгу в Род»: одна своя книга уже в Роде, другая ни в одном.
import type { MyFamily } from "@/lib/auth/store";
import { rodService } from "@/lib/rod/service";
import { rodForMe } from "@/lib/rod/shown";
import { ownBooks, type RodMe } from "./rod-books";

/** Какую книгу предложить добавить и куда вести; null — флаг выключен, предлагать нечего или Род не прочитался. */
export async function bookToRod(me: RodMe, shown: readonly Pick<MyFamily, "family_id">[]): Promise<{ add: string; href: string } | null> {
  const s = (await rodForMe()) ? rodService() : null;
  if (!s) return null;
  try {
    const books = await ownBooks(me);
    const rods = await Promise.all(books.map(async (b) => ({ id: b.family_id, rods: await s.forBook(b.family_id) })));
    const [inside, outside] = [rods.find((b) => b.rods.length), rods.find((b) => !b.rods.length && shown.some((x) => x.family_id === b.id))];
    if (!inside || !outside) return null;
    // Родов несколько — в какой, владелец выберет сам
    return { add: outside.id, href: inside.rods.length > 1 ? "/account/rod" : `/account/rod/add?book=${inside.id}&rod=${inside.rods[0]!.rodId}&add=${outside.id}` };
  } catch (e) {
    console.warn(`[rod] книги для Рода не прочитались — ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`);
    return null;
  }
}
