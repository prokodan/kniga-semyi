"use client";
// Ц4 (§4.4, §12.3 «Показ»): случайные книги листаются сами, хоть весь день. Касание экрана показ не прерывает; выйти — маленькая кнопка внизу,
// дальше код волонтёра. Движение — прежнее (components/kiosk/show2), здесь только то, что можно показывать сейчас.
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef } from "react";
import { ShowV2 } from "@/components/kiosk/show2/ShowV2";
import type { ShowBook } from "@/components/kiosk/show2/types";
import { useT } from "@/lib/i18n/client";
import { ExitLink, NoBooks } from "./BooksChrome";
import { useAlive } from "./useAlive";

/** Раз в столько перечитываем книги целиком: за день появляются новые главы и новые согласия. */
const FRESH_MS = 30 * 60_000;

export function CenterShow({ books, tempo }: { books: ShowBook[]; tempo: number }) {
  const { t } = useT();
  const router = useRouter();
  const { ids, offline, allowed } = useAlive(useMemo(() => books.map((b) => b.id), [books]));
  const shown = useMemo(() => books.filter((b) => ids.has(b.id)), [books, ids]);
  const fresh = useRef(0);
  const guard = useCallback(
    async (id: string) => {
      const now = Date.now();
      if (!fresh.current) fresh.current = now;
      if (now - fresh.current > FRESH_MS) {
        fresh.current = now;
        router.refresh();
      }
      return allowed(id);
    },
    [allowed, router],
  );
  if (offline || !shown.length) return <NoBooks text={offline ? null : t("ki.show.empty")} />;
  // состав книг сменился — показ начинается с полки заново: убранной книги нет ни на ней, ни на развороте
  return <ShowV2 key={shown.map((b) => b.id).join()} books={shown} tempo={tempo} exitHref="/kiosk/code" v3 center={{ guard, exit: <ExitLink /> }} />;
}
