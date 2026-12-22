"use client";
// Р2б (флаг books_nav, docs/v3/ROD.md §6 «Не в ту книгу»): перед записью, если в этой вкладке открывали другую книгу, —
// «Сейчас записываем: Анна Петровна. Верно?». Пока не ответили, экрана записи нет вовсе: ни голоса вопроса, ни сессии, ни
// микрофона. «Да» — о книге больше не спросим до закрытия вкладки; «Выбрать другую книгу» — тот же лист, что в полоске.
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { confirmBook, onBookSession, recordVerdictNow } from "@/lib/account/book-session";
import { REC_V3 } from "@/components/recorder/record-v3";
import { useT } from "@/lib/i18n/client";
import { BookPhoto } from "./BookPhoto";
import { BookSheet, useBookSheet, type BookSwitchProps } from "./BookSwitch";

export function RecordGate({ children, ...book }: BookSwitchProps & { children: ReactNode }) {
  const { t } = useT();
  const { familyId, name, photoUrl } = book;
  const sheet = useBookSheet();
  // на сервере сеанса вкладки не видно — до первой отрисовки в браузере стоит тёмный экран записи без содержимого
  const verdict = useSyncExternalStore(
    onBookSession,
    () => recordVerdictNow(familyId),
    () => "wait" as const,
  );
  useEffect(() => {
    if (verdict === "pass") confirmBook(familyId); // записывают в эту книгу — вернулись к ней, не переспрашиваем
  }, [verdict, familyId]);

  if (verdict === "pass") return children;
  if (verdict === "wait") return <div aria-hidden className={REC_V3.page} data-design="v3" />;
  return (
    <div className={REC_V3.page} data-testid="record-ask" data-design="v3">
      <main className={`${REC_V3.main} justify-center`}>
        <BookPhoto name={name} url={photoUrl} className="size-28 text-5xl" />
        <h1 className={REC_V3.h1}>{t("bn.ask.title", { name })}</h1>
        <p className={REC_V3.text}>{t("bn.ask.text")}</p>
        <button type="button" className={REC_V3.primary} onClick={() => confirmBook(familyId)} data-testid="record-ask-yes">
          {t("bn.ask.yes")}
        </button>
        <button type="button" className={REC_V3.secondary} onClick={sheet.show} data-testid="record-ask-other">
          {t("bn.ask.other")}
        </button>
      </main>
      {sheet.mounted && <BookSheet {...book} open={sheet.open} onClose={sheet.close} />}
    </div>
  );
}
