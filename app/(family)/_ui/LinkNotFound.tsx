import Link from "next/link";
import { BookDeleting } from "@/app/account/_ui/BookDeleting";
import { buttonCls } from "@/components/ui/v3/Button";
import { FamilyScreen } from "@/components/ui/v3/FamilyScreen";
import { loginOn } from "@/components/site/gate";
import { linkHandedOver } from "@/lib/centers/handover";
import { familyDeletionByToken, familyLinkRevoked } from "@/lib/db/access";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import { SUPPORT_EMAIL } from "@/lib/mail/layout";

// Неверная или устаревшая ссылка семьи — тёплая страница вместо 500.
// А1б: ссылку перевыпустили (старая отозвана) — говорим «ссылка устарела» и как получить новую, без «создать книгу».
// S2d (флаг accounts_v1): у книги запланировано удаление — «Книга удаляется, отменить может владелец».
// Д5b (#1218, флаг design_v3): все три экрана — в каркасе семьи v3 (шапка, тёмный первый блок, светлая часть, кнопка медью);
// тексты, ссылки и data-link те же. Без флага разметка прежняя.
export async function LinkNotFound({ token }: { token?: string } = {}) {
  if (token && (await familyLinkRevoked(token))) return (await linkHandedOver(token)) ? <LinkHanded /> : <LinkRevoked />;
  const deleting = token ? await familyDeletionByToken(token).catch(() => null) : null;
  if (deleting) return <BookDeleting familyId={deleting.familyId} scheduledAt={deleting.scheduledAt} />;
  const { t } = await getT();
  if (await designV3())
    return (
      <FamilyScreen width="narrow" title={t("acc.link.title")} lead={t("acc.link.lead")}>
        <p className="text-ink-soft">{t("acc.link.create")}</p>
        <Link href="/start" className={buttonCls("primary", "lg", "light", "w-full")}>
          {t("acc.link.createBtn")}
        </Link>
      </FamilyScreen>
    );
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-5 px-6 py-12">
      <h1 className="font-serif text-3xl">{t("acc.link.title")}</h1>
      <p className="text-elder text-ink-soft">{t("acc.link.lead")}</p>
      <p className="text-ink-soft">{t("acc.link.create")}</p>
      <Link href="/start" className="button flex items-center justify-center rounded-button bg-seal px-6 py-4 text-lg font-semibold text-paper">
        {t("acc.link.createBtn")}
      </Link>
    </main>
  );
}

/** Ц6 (флаг centers_v1): книгу забрала семья, прежняя ссылка погасла — дальше вход почтой. */
async function LinkHanded() {
  const { t } = await getT();
  if (await designV3())
    return (
      <div data-link="handed">
        <FamilyScreen width="narrow" title={t("ch.old.title")} lead={t("ch.old.text")}>
          <Link href="/login" className={buttonCls("primary", "lg", "light", "w-full")}>
            {t("ch.take.login")}
          </Link>
        </FamilyScreen>
      </div>
    );
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-5 px-6 py-12" data-link="handed">
      <h1 className="font-serif text-3xl">{t("ch.old.title")}</h1>
      <p className="text-elder text-ink-soft">{t("ch.old.text")}</p>
      <Link href="/login" className="button flex items-center justify-center rounded-button bg-seal px-6 py-4 text-lg font-semibold text-paper">
        {t("ch.take.login")}
      </Link>
    </main>
  );
}

/** «Напишите нам» — с живым адресом: как на «Контактах» и в «Безопасности» кабинета. */
const mailLink = (
  <a href={`mailto:${SUPPORT_EMAIL}`} className="inline-flex min-h-12 w-fit items-center text-ink underline underline-offset-4">
    {SUPPORT_EMAIL}
  </a>
);

/**
 * Старая ссылка после «Перевыпустить ссылку»: книга цела, у семьи уже новая ссылка. #1906: выхода два — войти почтой (новая
 * ссылка лежит в кабинете; кнопка есть, когда включён вход) или написать нам. Чужому по старой ссылке экран ничего о книге не говорит.
 */
export async function LinkRevoked() {
  const { t } = await getT();
  if (await designV3())
    return (
      <div data-link="revoked">
        <FamilyScreen width="narrow" title={t("acc.link.old.title")} lead={t("acc.link.old.lead")}>
          <p className="rounded-card-v3 border border-line bg-linen p-5 text-walnut">
            {t("acc.link.old.text")}
          </p>
          {loginOn() ? (
            <Link href="/login" className={buttonCls("primary", "lg", "light", "w-full")}>
              {t("ch.take.login")}
            </Link>
          ) : null}
          {mailLink}
        </FamilyScreen>
      </div>
    );
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-5 px-6 py-12" data-link="revoked">
      <h1 className="font-serif text-3xl">{t("acc.link.old.title")}</h1>
      <p className="text-elder text-ink-soft">{t("acc.link.old.lead")}</p>
      <p className="text-ink-soft">{t("acc.link.old.text")}</p>
      {loginOn() ? (
        <Link href="/login" className="button flex items-center justify-center rounded-button bg-seal px-6 py-4 text-lg font-semibold text-paper">
          {t("ch.take.login")}
        </Link>
      ) : null}
      {mailLink}
    </main>
  );
}
