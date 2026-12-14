import Link from "next/link";
import { BookDeleting } from "@/app/account/_ui/BookDeleting";
import { buttonCls } from "@/components/ui/v3/Button";
import { FamilyScreen } from "@/components/ui/v3/FamilyScreen";
import { familyDeletionByToken, familyLinkRevoked } from "@/lib/db/access";
import { designV3 } from "@/lib/flags/preview";

// Неверная или устаревшая ссылка семьи — тёплая страница вместо 500.
// А1б: ссылку перевыпустили (старая отозвана) — говорим «ссылка устарела» и как получить новую, без «создать книгу».
// S2d (флаг accounts_v1): у книги запланировано удаление — «Книга удаляется, отменить может владелец».
// Д5b (#1218, флаг design_v3): все три экрана — в каркасе семьи v3 (шапка, тёмный первый блок, светлая часть, кнопка медью);
// тексты, ссылки и data-link те же. Без флага разметка прежняя.
export async function LinkNotFound({ token }: { token?: string } = {}) {
  if (token && (await familyLinkRevoked(token))) return <LinkRevoked />;
  const deleting = token ? await familyDeletionByToken(token).catch(() => null) : null;
  if (deleting) return <BookDeleting familyId={deleting.familyId} scheduledAt={deleting.scheduledAt} />;
  if (await designV3())
    return (
      <FamilyScreen
        width="narrow"
        title="Ссылка не открылась"
        lead="Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце."
      >
        <p className="text-ink-soft">Если книги ещё нет — её можно создать за пару минут.</p>
        <Link href="/start" className={buttonCls("primary", "lg", "light", "w-full")}>
          Создать книгу семьи
        </Link>
      </FamilyScreen>
    );
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-5 px-6 py-12">
      <h1 className="font-serif text-3xl">Ссылка не открылась</h1>
      <p className="text-elder text-ink-soft">
        Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным
        кодом в конце.
      </p>
      <p className="text-ink-soft">Если книги ещё нет — её можно создать за пару минут.</p>
      <Link href="/start" className="button flex items-center justify-center rounded-button bg-seal px-6 py-4 text-lg font-semibold text-paper">
        Создать книгу семьи
      </Link>
    </main>
  );
}

/** Старая ссылка после «Перевыпустить ссылку»: книга цела, у семьи уже новая ссылка. */
export async function LinkRevoked() {
  if (await designV3())
    return (
      <div data-link="revoked">
        <FamilyScreen
          width="narrow"
          title="Эта ссылка устарела"
          lead="Ваша книга на месте — все рассказы и главы сохранены. Просто для неё выдали новую ссылку, а эта больше не открывается."
        >
          <p className="rounded-card-v3 border border-line bg-linen p-5 text-walnut">
            Новую ссылку прислали тому, кто заводил книгу. Если её не найти — напишите нам, и мы поможем открыть книгу снова.
          </p>
        </FamilyScreen>
      </div>
    );
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-5 px-6 py-12" data-link="revoked">
      <h1 className="font-serif text-3xl">Эта ссылка устарела</h1>
      <p className="text-elder text-ink-soft">
        Ваша книга на месте — все рассказы и главы сохранены. Просто для неё выдали новую ссылку, а эта больше не открывается.
      </p>
      <p className="text-ink-soft">
        Новую ссылку прислали тому, кто заводил книгу. Если её не найти — напишите нам, и мы поможем открыть книгу снова.
      </p>
    </main>
  );
}
