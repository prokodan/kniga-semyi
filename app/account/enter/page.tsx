// Ц2 (флаг centers_v1, docs/v3/CENTERS.md §6): куда попадает человек сразу после входа. Центр один, а своих книг нет — он пришёл работать:
// открываем кабинет центра. Всем остальным — «Мои книги». Сюда ведёт только форма входа, из меню — никто: «Мои книги» остаются книгами.
import { redirect } from "next/navigation";
import { requireAccount } from "@/lib/auth/server";
import { centerChoices } from "@/lib/centers/members";
import { centersForMe } from "@/lib/centers/shown";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function EnterPage() {
  if (!(await centersForMe())) redirect("/account");
  const me = await requireAccount("/account");
  const centers = await centerChoices();
  // список книг не прочитался — не гадаем, показываем кабинет семьи
  const books = centers.length === 1 ? await me.service.myFamilies(me.accountId).catch(() => null) : null;
  redirect(books?.length === 0 ? "/center" : "/account");
}
