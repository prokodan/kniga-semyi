"use client";
// Ц4 (§4.4, §12.3 «Чтение»): полка, «Коснитесь книги», читают сколько угодно. 15 минут без касаний — книга возвращается на полку, за минуту
// до этого — «Вы ещё читаете?». Книгу убрали из показа — она закрывается и пропадает с полки.
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArchiveBooks } from "@/components/kiosk/archive2/ArchiveBooks";
import type { ShowBook } from "@/components/kiosk/show2/types";
import { KV3 } from "@/components/kiosk/v3";
import { READ_ASK_MS, readStep } from "@/lib/centers/kiosk/read";
import { useT } from "@/lib/i18n/client";
import { ExitLink, NoBooks } from "./BooksChrome";
import { CenterMark, LangSwitch, MadeWith } from "./parts";
import { useAlive } from "./useAlive";

const TOUCH = ["pointerdown", "keydown", "wheel", "touchmove"] as const;

export function CenterRead({ books: fresh, tempo, idleMs }: { books: ShowBook[]; tempo: number; idleMs: number }) {
  const { t } = useT();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  // пока книгу читают, полка под ней не меняется: новые книги встанут на место, когда читатель вернётся к полке
  const [books, setBooks] = useState(fresh);
  if (!open && books !== fresh) setBooks(fresh);
  const { ids, offline, allowed } = useAlive(useMemo(() => books.map((b) => b.id), [books]));
  const gone = useMemo(() => new Set(books.filter((b) => !ids.has(b.id)).map((b) => b.id)), [books, ids]);
  const [asking, setAsking] = useState(false);
  const [closing, setClosing] = useState(0);
  const last = useRef(0);

  const onOpen = useCallback(
    (is: boolean) => {
      setOpen(is);
      if (!is) {
        setAsking(false);
        router.refresh(); // читатель закрыл книгу: на полке — новые главы и новые книги
      }
    },
    [router],
  );

  useEffect(() => {
    if (!open) return;
    last.current = Date.now();
    const touch = () => {
      last.current = Date.now();
      setAsking(false);
    };
    for (const e of TOUCH) window.addEventListener(e, touch, { capture: true, passive: true });
    const id = window.setInterval(
      () => {
        const step = readStep(Date.now() - last.current, idleMs);
        setAsking(step === "ask");
        if (step === "shelf") {
          setClosing((n) => n + 1);
          window.scrollTo({ top: 0 });
        }
      },
      Math.min(1000, Math.max(200, Math.min(READ_ASK_MS, idleMs / 4))),
    );
    return () => {
      window.clearInterval(id);
      for (const e of TOUCH) window.removeEventListener(e, touch, { capture: true });
    };
  }, [open, idleMs]);

  if (offline) return <NoBooks text={null} />;
  if (gone.size === books.length) return <NoBooks text={t("ki.show.empty")} />;
  return (
    <main className={`${KV3.mainWide} min-h-dvh`} data-testid="kiosk-read">
      <header className={`${KV3.header} justify-between`}>
        <CenterMark />
        <LangSwitch />
        <div className={KV3.titleBox}>
          <h1 className={KV3.h1}>{t("ki.read.title")}</h1>
          <p className={KV3.lead}>{t("ki.read.lead")}</p>
        </div>
      </header>
      <ArchiveBooks books={books} tempo={tempo} v3 maxWidth={1280} center={{ gone, closing, allowed, onOpen }} />
      <footer className="mt-auto flex flex-wrap items-center justify-between gap-4">
        <ExitLink className="" />
        <MadeWith />
      </footer>
      {open && asking && (
        <div role="alertdialog" aria-label={t("ki.read.still")} data-testid="kiosk-still" className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-8 bg-walnut-deep/90 p-8 text-center">
          <p className={KV3.h1Sm}>{t("ki.read.still")}</p>
          <p className={KV3.lead}>{t("ki.read.still.text")}</p>
          <button type="button" className={KV3.primary} onClick={() => setAsking(false)}>
            {t("ki.read.still.yes")}
          </button>
        </div>
      )}
    </main>
  );
}
