// П1 (#2064, флаг steps_forward): кнопки «вперёд» внизу рассказа и главы — «Следующий рассказ» и «Выбрать книгу».
// Одна главная на экране: есть куда читать дальше — главная она, «Выбрать книгу» — вторая. Без адресов ничего не рисует.
import Link from "next/link";
import { buttonCls } from "@/components/ui/Button";
import type { T } from "@/lib/i18n/translate";
import { BOOK_V3 } from "./v3/classes";

export function Forward({ next = null, choose = null, v3, t }: { next?: { kind: "story" | "section"; href: string } | null; choose?: string | null; v3: boolean; t: T }) {
  if (!next && !choose) return null;
  const primary = v3 ? BOOK_V3.primary : buttonCls("primary", "lg", "w-full");
  const secondary = v3 ? BOOK_V3.secondary : buttonCls("secondary", "md", "w-full");
  return (
    <div data-testid="forward" className="flex flex-col gap-3">
      {next ? (
        <Link href={next.href} data-testid="next-story" className={primary}>
          {t(next.kind === "story" ? "ch.nextStory" : "ch.next")}
        </Link>
      ) : null}
      {choose ? (
        <Link href={choose} data-testid="choose-book" className={next ? secondary : primary}>
          {t("record.chooseBook")}
        </Link>
      ) : null}
    </div>
  );
}
