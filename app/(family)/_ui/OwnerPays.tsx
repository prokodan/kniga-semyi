import Link from "next/link";
import { buttonCls } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { getT } from "@/lib/i18n/server";

// Т10 (#1098, флаг accounts_v1; решение Данила 11.12): экраны оплаты и покупок не показывают кнопок тем, кто оплатить не может
// (рассказчик по ссылке семьи, читатель, соавтор) — вместо них тёплый текст. Без цен «купить». Условие — payGate(token, familyId)
// из lib/authz/server (кнопки остаются, если флага нет, у книги нет владельца или пришёл владелец).

const LOGIN = (token: string, next: string) => `/login?next=${encodeURIComponent(next)}`;

/** Абзац-замена кнопок внутри страницы (допы, карточки). */
export async function OwnerPaysNote({ token, masked, next }: { token: string; masked: string | null; next?: string }) {
  const { t } = await getT();
  return (
    <div className={cardCls("deep", "md", "flex flex-col gap-3")} data-testid="owner-pays">
      <p className="text-ink">
        {t("owner.pays", { masked: masked ? ` — ${masked}` : "" })}
      </p>
      <Link href={LOGIN(token, next ?? `/checkout/${token}`)} className={buttonCls("secondary", "md", "w-full")} data-testid="owner-pays-login">
        {t("owner.login")}
      </Link>
    </div>
  );
}

/** Вся страница вместо экрана покупки: «Тариф и покупки», выбор книги, «добавить язык». */
export async function OwnerPaysPage({ token, name, masked, next }: { token: string; name: string; masked: string | null; next?: string }) {
  const { t } = await getT();
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <nav className="flex min-h-12 items-center border-b border-line">
        <Link href={`/f/${token}`} className="min-h-12 py-3 text-ink-soft">
          {t("nav.backToBook")}
        </Link>
      </nav>
      <p className="text-sm tracking-widest text-muted uppercase">{t("brand")} · 우리 이야기</p>
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl leading-tight">{t("owner.title")}</h1>
        <p className="text-ink-soft">{name}</p>
      </div>
      <OwnerPaysNote token={token} masked={masked} {...(next ? { next } : {})} />
      <Link href={`/f/${token}`} className="text-center text-ink-soft underline underline-offset-4">
        {t("owner.back")}
      </Link>
    </main>
  );
}
