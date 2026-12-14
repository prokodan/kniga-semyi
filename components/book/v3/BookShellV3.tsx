// Д3b (флаг design_v3): каркас экранов книги v3 — хаб /f/<токен>, глава /f/<токен>/chapter/<раздел>, рассказ /chapter/<id>,
// книга /book/<токен>. Облегчённая шапка семьи (SiteHeaderV3 variant="family": эмблема + «Книга семьи», без разделов сайта,
// «Войти» и «Начать») → светлая страница (бумага). Страница ставит каркас только при flag("design_v3"); без флага — прежняя
// разметка без обёртки. Переключателя языка интерфейса в этой шапке нет: язык читаемой книги переключается в самой главе,
// а интерфейс — в кабинете (/account); к тому же у книги без корейского на странице не должно быть ничего с lang="ko".
import type { ReactNode } from "react";
import { SiteHeaderV3 } from "@/components/ui/v3/SiteHeaderV3";
import { BOOK_V3 } from "./classes";

export function BookShellV3({ children }: { children: ReactNode }) {
  return (
    <div className={BOOK_V3.page} data-testid="book-v3" data-design="v3">
      <SiteHeaderV3 variant="family" tone="dark" locale={false} />
      {children}
    </div>
  );
}
