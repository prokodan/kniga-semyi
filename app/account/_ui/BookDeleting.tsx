// S2d (флаг accounts_v1): книга по ссылке, у которой запланировано удаление, — тёплый экран вместо книги. Отменить может только
// владелец в кабинете (вход по почте). Дата — когда удалим; ни имени, ни названия книги на экране нет.
// Д5b (#1218, флаг design_v3): каркас семьи v3 (шапка, тёмный первый блок, светлая часть, кнопка медью); тексты, ссылка и
// data-link те же. Без флага разметка прежняя.
import Link from "next/link";
import { buttonCls } from "@/components/ui/v3/Button";
import { FamilyScreen } from "@/components/ui/v3/FamilyScreen";
import { deleteOnFor } from "@/lib/jobs/cabinet/service";
import { dayText } from "../_lib/labels";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";

export async function BookDeleting({ familyId, scheduledAt }: { familyId: string; scheduledAt: string }) {
  const { t, locale } = await getT();
  const date = dayText(deleteOnFor(scheduledAt), locale);
  const login = `/login?next=${encodeURIComponent(`/account/books/${familyId}`)}`;
  if (await designV3())
    return (
      <div data-link="deleting">
        <FamilyScreen
          width="narrow"
          title={t("acc.del.title")}
          lead={t("acc.del.lead", { date })}
        >
          <p className="rounded-card-v3 border border-line bg-linen p-5 text-walnut">
            {t("acc.del.note")}
          </p>
          <Link href={login} className={buttonCls("primary", "lg", "light", "w-full")}>
            {t("acc.del.login")}
          </Link>
        </FamilyScreen>
      </div>
    );
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-5 px-6 py-12" data-link="deleting">
      <h1 className="font-serif text-3xl">{t("acc.del.title")}</h1>
      <p className="text-elder text-ink-soft">
        {t("acc.del.lead", { date })}
      </p>
      <p className="text-ink-soft">
        {t("acc.del.note")}
      </p>
      <Link
        href={login}
        className="flex min-h-12 items-center justify-center rounded-button bg-seal px-6 py-4 text-lg font-semibold text-paper"
      >
        {t("acc.del.login")}
      </Link>
    </main>
  );
}
