// S2d (флаг accounts_v1): книга по ссылке, у которой запланировано удаление, — тёплый экран вместо книги. Отменить может только
// владелец в кабинете (вход по почте). Дата — когда удалим; ни имени, ни названия книги на экране нет.
// Д5b (#1218, флаг design_v3): каркас семьи v3 (шапка, тёмный первый блок, светлая часть, кнопка медью); тексты, ссылка и
// data-link те же. Без флага разметка прежняя.
import Link from "next/link";
import { buttonCls } from "@/components/ui/v3/Button";
import { FamilyScreen } from "@/components/ui/v3/FamilyScreen";
import { deleteOnFor } from "@/lib/jobs/cabinet/service";
import { dayRu } from "../_lib/labels";
import { designV3 } from "@/lib/flags/preview";

export async function BookDeleting({ familyId, scheduledAt }: { familyId: string; scheduledAt: string }) {
  const login = `/login?next=${encodeURIComponent(`/account/books/${familyId}`)}`;
  if (await designV3())
    return (
      <div data-link="deleting">
        <FamilyScreen
          width="narrow"
          title="Книга удаляется"
          lead={`Владелец книги попросил её удалить. Мы удалим её ${dayRu(deleteOnFor(scheduledAt))}, а пока она не открывается по ссылке.`}
        >
          <p className="rounded-card-v3 border border-line bg-linen p-5 text-walnut">
            Если это ошибка — отменить удаление может владелец книги: пусть войдёт в кабинет со своей почтой и нажмёт «Отменить удаление».
          </p>
          <Link href={login} className={buttonCls("primary", "lg", "light", "w-full")}>
            Я владелец — войти и отменить
          </Link>
        </FamilyScreen>
      </div>
    );
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-5 px-6 py-12" data-link="deleting">
      <h1 className="font-serif text-3xl">Книга удаляется</h1>
      <p className="text-elder text-ink-soft">
        Владелец книги попросил её удалить. Мы удалим её {dayRu(deleteOnFor(scheduledAt))}, а пока она не открывается по ссылке.
      </p>
      <p className="text-ink-soft">
        Если это ошибка — отменить удаление может владелец книги: пусть войдёт в кабинет со своей почтой и нажмёт «Отменить удаление».
      </p>
      <Link
        href={login}
        className="flex min-h-12 items-center justify-center rounded-button bg-seal px-6 py-4 text-lg font-semibold text-paper"
      >
        Я владелец — войти и отменить
      </Link>
    </main>
  );
}
