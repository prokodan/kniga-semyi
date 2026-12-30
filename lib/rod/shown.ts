import "server-only";
// Ф3 (docs/v3/ROD.md §10.9): закрытый показ Рода — ЕДИНСТВЕННОЕ место, где решается, кому виден Род и чьи книги в нём участвуют. Экраны,
// действия, ссылки, скидки, письма и задания спрашивают отсюда; сторож — lib/show/doors.test.ts.
//
//   • rodBuilt()      — включён ли Род на этом сайте (FLAGS_ON), без ответа юриста. Права не даёт: только «есть ли таблицы и задания»;
//   • rodForMe()      — видит ли Род тот, кто пришёл;
//   • rodOpenNow()    — кому он открыт сейчас: обе семьи должны быть «открыты», иначе друг друга они не видят и связаться не могут.
// Всем Род открывают два условия сразу: переключатель на /admin/show И письменный ответ юриста (ROD_LEGAL_OK, его проверяет flag()).
// Пока хоть одного нет — только аккаунты из списка.
import { cache } from "react";
import { currentAccount } from "@/lib/auth/server";
import { flag, flagBeforeLegal } from "@/lib/flags";
import { showNow } from "@/lib/show/server";
import { inList } from "@/lib/show/state";

/** Кому открыт Род: всем или аккаунтам из списка. */
export interface RodOpen {
  all: boolean;
  to(accountId: string | null | undefined): boolean;
}
export const ROD_OPEN: RodOpen = { all: true, to: () => true };

export const rodBuilt = (): boolean => flagBeforeLegal("rod_v1");
/** Скидка и зачёт Рода: флаг сайта, тоже без ответа юриста — кому они положены, решает rodOpenNow(). */
export const rodDiscountBuilt = (): boolean => rodBuilt() && flagBeforeLegal("rod_discount") && flag("payments_v2");

export async function rodOpenNow(): Promise<RodOpen> {
  if (!rodBuilt()) return { all: false, to: () => false };
  const r = await showNow();
  if (r.rod && flag("rod_v1")) return ROD_OPEN;
  return { all: false, to: (id) => inList(r, id) };
}

export async function rodShownTo(accountId: string | null | undefined): Promise<boolean> {
  return (await rodOpenNow()).to(accountId);
}

export const rodForMe = cache(async (): Promise<boolean> => {
  if (!rodBuilt()) return false;
  const open = await rodOpenNow();
  if (open.all) return true;
  const r = await showNow();
  return r.accounts.length > 0 && open.to((await currentAccount())?.accountId); // пустой список: аккаунт не читаем
});
