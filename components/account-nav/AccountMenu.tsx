"use client";
// А-шапка (#1663, флаг account_nav): кружок аккаунта с меню и «Сохранить книгу» в тёмной шапке книги v3.
// Меню — <details>, как меню сайта в SiteHeaderV3: открывается без JS, Escape и выбор пункта закрывают. Кнопки ≥ 48 px.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type KeyboardEvent, type MouseEvent } from "react";
import { buttonCls } from "@/components/ui/v3/Button";
import { openCenterAction } from "@/app/center/actions";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import type { CenterChoice } from "@/lib/centers/members";
import { useT } from "@/lib/i18n/client";

const PANEL =
  "absolute top-full right-0 z-30 mt-2 flex w-72 max-w-[calc(100vw-2rem)] flex-col rounded-card-v3 border border-line bg-paper p-2 text-body-v3 text-walnut shadow-card";
const ITEM = "flex min-h-12 w-full items-center rounded-2xl px-4 text-left hover:bg-linen focus-visible:bg-linen";
const SUMMARY = "cursor-pointer list-none [&::-webkit-details-marker]:hidden";

function closeOnEscape(e: KeyboardEvent<HTMLDetailsElement>) {
  if (e.key !== "Escape" || !e.currentTarget.open) return;
  e.currentTarget.open = false;
  e.currentTarget.querySelector("summary")?.focus();
}

function closeOnNavigate(e: MouseEvent<HTMLDivElement>) {
  if ((e.target as Element).closest("a")) e.currentTarget.closest("details")?.removeAttribute("open");
}

/** Ц2 (centers_v1): «Центр: …» — переход в кабинет своего центра. Форма, а не ссылка: выбор центра меняет cookie. */
export function CenterLinks({ centers, current = null, className }: { centers: readonly CenterChoice[]; current?: string | null; className: string }) {
  const { t } = useT();
  return centers.map((c) => (
    <ActionForm key={c.id} action={openCenterAction}>
      <input type="hidden" name="org" value={c.id} />
      <SubmitButton busy="open" aria-current={c.id === current ? "true" : undefined} className={className} data-testid="account-nav-center">
        <span className="min-w-0 break-words">{t("ce.where", { name: c.name })}</span>
      </SubmitButton>
    </ActionForm>
  ));
}

interface MenuProps {
  initial: string;
  photo?: string | null;
  /** Ц2: центры, где человек сотрудник (lib/centers/members.ts); нет — меню как раньше */
  centers?: readonly CenterChoice[];
  /** Открытый сейчас центр */
  current?: string | null;
}

/** Вошёл: кружок с инициалом (фото — если есть) → «Мои книги», «Центр: …», «Покупки», «Настройки», «Выйти». */
export function AccountMenu({ initial, photo = null, centers = [], current = null }: MenuProps) {
  const { t } = useT();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <details className="relative shrink-0" data-testid="account-nav" data-state="menu" onKeyDown={closeOnEscape}>
      <summary
        data-testid="account-nav-avatar"
        aria-label={t("an.menu.aria")}
        className={`${SUMMARY} flex size-12 items-center justify-center rounded-full border-v3 border-copper-light bg-walnut-soft font-display text-2xl font-bold text-paper`}
      >
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- фото аккаунта (когда появится) — маленькое, своё
          <img src={photo} alt="" className="size-full rounded-full object-cover" />
        ) : (
          <span aria-hidden>{initial}</span>
        )}
      </summary>
      <div className={PANEL} onClick={closeOnNavigate} data-testid="account-nav-menu">
        <div className="flex flex-col">
          <Link href="/account" className={ITEM} data-testid="account-nav-books">
            {t("an.menu.books")}
          </Link>
          <CenterLinks centers={centers} current={current} className={`${ITEM} aria-[current]:font-semibold aria-[current]:text-copper`} />
          <Link href="/account/orders" className={ITEM} data-testid="account-nav-orders">
            {t("an.menu.orders")}
          </Link>
          <Link href="/account/settings" className={ITEM} data-testid="account-nav-settings">
            {t("an.menu.settings")}
          </Link>
        </div>
        <div className="mt-1 border-t border-line pt-1">
          <button
            type="button"
            disabled={busy}
            data-testid="account-nav-logout"
            className={`${ITEM} text-ink-soft disabled:opacity-60`}
            onClick={async () => {
              setBusy(true);
              await fetch("/api/auth/logout", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }).catch(() => undefined);
              // книга по ссылке остаётся открытой — после выхода остаёмся на ней, шапка покажет «Сохранить» / «Войти»
              router.refresh();
              setBusy(false);
            }}
          >
            {busy ? t("an.menu.loggingOut") : t("an.menu.logout")}
          </button>
        </div>
      </div>
    </details>
  );
}

/** Пришёл по ссылке, у книги нет владельца: «Сохранить книгу» → пояснение → почта и код (claim). */
export function SaveBook({ href }: { href: string }) {
  const { t } = useT();
  return (
    <details className="relative shrink-0" data-testid="account-nav" data-state="save" data-save onKeyDown={closeOnEscape}>
      <summary data-testid="account-nav-save" className={`${SUMMARY} ${buttonCls("secondary", "md", "dark", "px-4 whitespace-nowrap")}`}>
        {t("an.save")}
      </summary>
      <div className={`${PANEL} gap-3 p-4`} onClick={closeOnNavigate}>
        <p data-testid="account-nav-save-why">{t("an.save.why")}</p>
        <Link href={href} className={buttonCls("primary", "md", "light", "w-full")} data-testid="account-nav-save-cta">
          {t("an.save.cta")}
        </Link>
      </div>
    </details>
  );
}

/** У книги уже есть владелец, а этот браузер не вошёл — «Войти» (с возвратом в книгу). */
export function LoginLink({ href }: { href: string }) {
  const { t } = useT();
  return (
    <Link href={href} data-testid="account-nav" data-state="login" className="flex min-h-12 shrink-0 items-center px-2 text-on-dark underline-offset-4 hover:underline">
      {t("an.login")}
    </Link>
  );
}
