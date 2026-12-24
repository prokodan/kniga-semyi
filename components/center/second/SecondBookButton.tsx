// Ц9 (флаг centers_v1, docs/v3/CENTERS.md §10.2): в карточке книги — с какими книгами она связана и вход «Записать ещё одного из этой семьи».
// Книга у семьи или сотрудникам её читать не разрешили — кнопки нет: древо такой книги центр не открывает.
import Link from "next/link";
import type { BookSlotProps } from "@/components/center/slots";
import { CV3 } from "@/components/center/v3";
import { handoverStore } from "@/lib/db/centers/handover";
import { getT } from "@/lib/i18n/server";

export async function SecondBookButton({ entry, book, hasOwner }: BookSlotProps) {
  const familyId = book.family_id;
  if (!familyId || book.custody !== "center" || hasOwner) return null;
  const open = book.show_staff && entry.org.status === "active" && entry.actor.role !== "org_support";
  const linked = (await handoverStore()?.linked(entry.org.id, familyId)) ?? [];
  if (!open && !linked.length) return null;
  const { t } = await getT();
  return (
    <section className={CV3.card} aria-labelledby="book-second" data-testid="second-panel">
      <h2 id="book-second" className={CV3.h2}>
        {t("cx.s.card")}
      </h2>
      {linked.map((x) => (
        <Link key={x.orgBookId} href={`/center/books/${x.familyId}`} className="inline-flex min-h-12 items-center self-start text-body-v3 text-walnut underline underline-offset-4" data-testid="second-linked">
          {t("cx.s.linked", { n: x.number })}
        </Link>
      ))}
      {open ? (
        <>
          <p className="text-body-v3 text-ink-soft">{t("cx.s.card.text")}</p>
          <Link href={`/center/books/${familyId}/second`} className={`${CV3.ghost} self-start`} data-testid="second-open">
            {t("cx.s.card.go")}
          </Link>
        </>
      ) : null}
    </section>
  );
}
