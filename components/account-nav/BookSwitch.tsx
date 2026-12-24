"use client";
// Р2б (флаг books_nav): полоска «Книга: Анна Петровна ▾» и лист «Мои книги». Список читаем, только когда лист открыли
// (myBooksAction): сама полоска ни входа, ни чужих книг не касается. Пока на экране живая запись (components/recorder/
// live-take.ts), лист в другую книгу не ведёт — сначала рассказ уходит в ту, где его начали.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { myBooksAction, type MyBooks } from "@/app/account/actions";
import { LangSheet } from "@/components/lang/LangSheet";
import { hasLiveTake, onLiveTake } from "@/components/recorder/live-take";
import { buttonCls } from "@/components/ui/v3/Button";
import { cardCls } from "@/components/ui/v3/Card";
import { markBookSeen } from "@/lib/account/book-session";
import { navHrefs } from "@/lib/account/nav";
import { useT } from "@/lib/i18n/client";
import { CenterLinks } from "./AccountMenu";
import { BookPhoto } from "./BookPhoto";

export interface BookSwitchProps {
  familyId: string;
  /** ссылка, по которой открыта книга, — сюда вернёт «Войти» */
  token: string;
  /** имя рассказчика; нет рассказчика — название книги */
  name: string;
  photoUrl: string | null;
}

/** Лист появляется в разметке только с первым нажатием (экраны без него не тяжелеют) и сразу выезжает снизу. */
export function useBookSheet() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const show = useCallback(() => {
    setMounted(true);
    requestAnimationFrame(() => setOpen(true));
  }, []);
  return { mounted, open, show, close };
}

export function BookSwitch(props: BookSwitchProps) {
  const { t } = useT();
  const sheet = useBookSheet();
  const { familyId, name, photoUrl } = props;
  useEffect(() => markBookSeen(familyId), [familyId]);
  return (
    <div className="bg-walnut-deep text-paper print:hidden" data-testid="book-bar" data-family={familyId} data-design="v3">
      <button
        type="button"
        onClick={sheet.show}
        aria-haspopup="dialog"
        aria-label={t("bn.bar.aria", { name })}
        className="press mx-auto flex min-h-14 w-full max-w-5xl items-center gap-3 border-b border-line-dark px-5 text-left text-lg font-semibold text-paper active:bg-walnut-soft sm:px-8"
        data-testid="book-bar-open"
      >
        <BookPhoto name={name} url={photoUrl} className="size-9 text-xl" />
        <span className="min-w-0 truncate" data-testid="book-bar-name">
          {t("bn.bar", { name })}
        </span>
        <span aria-hidden className="shrink-0">
          ▾
        </span>
      </button>
      {sheet.mounted && <BookSheet {...props} open={sheet.open} onClose={sheet.close} />}
    </div>
  );
}

/** Лист: мои книги, текущая отмечена; «Перейти» и «Все книги». */
export function BookSheet({ familyId, token, name, open, onClose }: BookSwitchProps & { open: boolean; onClose: () => void }) {
  const { t } = useT();
  const live = useSyncExternalStore(onLiveTake, hasLiveTake, () => false);
  const [mine, setMine] = useState<MyBooks | null>(null);
  const asked = useRef(false);

  const load = useCallback(async () => {
    setMine(null);
    setMine(await myBooksAction().catch(() => ({ state: "error" as const })));
  }, []);
  // один запрос на открытие; закрыли и открыли снова — список свежий
  useEffect(() => {
    if (!open || live) return void (asked.current = false);
    if (asked.current) return;
    asked.current = true;
    void load();
  }, [open, live, load]);

  const signedIn = mine?.state === "ok";
  return (
    <LangSheet
      open={open}
      onClose={onClose}
      title={live ? t("bn.busy.title") : t("an.menu.books")}
      {...(!live && signedIn && mine.books.length > 1 ? { lead: t("bn.lead") } : {})}
      doneLabel={t("start.v3.sheet.close")}
      closeLabel={t("start.v3.sheet.close")}
      testId="book-sheet"
      footer={
        live || !signedIn ? undefined : (
          <Link href="/account" prefetch={false} onClick={onClose} className={buttonCls("secondary", "lg", "light", "w-full")} data-testid="book-sheet-all">
            {t("bn.all")}
          </Link>
        )
      }
    >
      {live ? (
        <p className="text-lg text-walnut" data-testid="book-sheet-busy">
          {t("bn.busy.text", { name, again: t("rec.again") })}
        </p>
      ) : (
        <BookList mine={mine} familyId={familyId} token={token} onClose={onClose} onRetry={() => void load()} />
      )}
    </LangSheet>
  );
}

function BookList({ mine, familyId, token, onClose, onRetry }: { mine: MyBooks | null; familyId: string; token: string; onClose: () => void; onRetry: () => void }) {
  const { t } = useT();
  if (!mine)
    return (
      <p role="status" className="text-body-v3 text-ink-soft">
        {t("bn.loading")}
      </p>
    );
  if (mine.state === "off") return <p className="text-body-v3 text-walnut">{t("bn.link")}</p>;
  if (mine.state === "login")
    return (
      <div className="flex flex-col gap-3" data-testid="book-sheet-login">
        <p className="text-body-v3 text-walnut">{t("bn.login")}</p>
        <Link href={navHrefs(token).login} prefetch={false} onClick={onClose} className={buttonCls("secondary", "lg", "light", "w-full")}>
          {t("an.login")}
        </Link>
      </div>
    );
  if (mine.state === "error")
    return (
      <div className="flex flex-col gap-3" role="alert">
        <p className="text-body-v3 text-danger">{t("bn.err")}</p>
        <button type="button" onClick={onRetry} className={buttonCls("secondary", "lg", "light", "w-full")}>
          {t("bn.retry")}
        </button>
      </div>
    );
  const others = mine.books.filter((b) => b.familyId !== familyId);
  return (
    <>
      <ul className="flex flex-col gap-3" data-testid="book-sheet-list">
        {mine.books.map((b) => {
          const current = b.familyId === familyId;
          const who = b.storyteller?.name ?? b.name;
          return (
            <li key={b.familyId} data-testid="book-sheet-item" data-current={current ? "true" : "false"} aria-current={current ? "true" : undefined}
              className={cardCls("light", "sm", `flex flex-wrap items-center gap-3 ${current ? "border-copper bg-linen" : ""}`)}>
              <BookPhoto name={who} url={b.storyteller?.photoUrl ?? null} />
              <span className="flex min-w-40 flex-1 flex-col">
                <span className="text-lg font-semibold break-words text-walnut">{who}</span>
                {b.storyteller && <span className="text-body-v3 break-words text-ink-soft">{b.name}</span>}
              </span>
              {current ? (
                <span className="text-body-v3 font-semibold text-copper">{t("bn.current")}</span>
              ) : (
                <Link
                  href={b.token ? `/f/${b.token}` : `/account/books/${b.familyId}`}
                  prefetch={false}
                  onClick={onClose}
                  aria-label={`${t("bn.go")}: ${who}`}
                  className={buttonCls("primary", "md", "light")}
                  data-testid="book-sheet-go"
                >
                  {t("bn.go")}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      {others.length === 0 && <p className="text-body-v3 text-ink-soft">{t("bn.single")}</p>}
      {/* Ц2 (centers_v1): из книги — сразу в кабинет своего центра */}
      {mine.centers.length > 0 && (
        <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4" data-testid="book-sheet-centers">
          <CenterLinks centers={mine.centers} className={buttonCls("secondary", "lg", "light", "w-full")} />
        </div>
      )}
    </>
  );
}
