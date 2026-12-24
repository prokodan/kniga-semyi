// Ц9 (флаг centers_v1, docs/v3/CENTERS.md §9): дополнения в карточке книги центра. Здесь только список и состояние; что это, кто платит и кнопка —
// на странице допа. Книга у семьи — блока нет: дополнения теперь за ней. Род, соавторов и приглашений родни у центра нет вовсе.
import Link from "next/link";
import { EXTRA_KINDS } from "@/app/center/books/[id]/extras/[kind]/notes";
import type { BookSlotProps } from "@/components/center/slots";
import { CV3 } from "@/components/center/v3";
import { loadExtras } from "@/lib/centers/extras";
import { getT } from "@/lib/i18n/server";

export async function ExtrasPanel({ book, hasOwner }: BookSlotProps) {
  if (!book.family_id || book.custody !== "center" || hasOwner) return null;
  // сбой допов не роняет карточку книги
  const x = await loadExtras(book.family_id, book.show_staff).catch((e: unknown) => {
    console.error("[centers] допы в карточке:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  });
  const kinds = x && !x.view.family.is_demo ? EXTRA_KINDS.filter((k) => x.states[k] !== "off") : [];
  if (!x || !kinds.length) return null;
  const { t } = await getT();
  return (
    <section className={CV3.card} aria-labelledby="book-extras" data-testid="extras-panel">
      <h2 id="book-extras" className={CV3.h2}>
        {t("cx.e.card")}
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {kinds.map((k) => (
          <li key={k}>
            <Link href={`/center/books/${book.family_id}/extras/${k}`} className={`${CV3.tile} h-full min-h-12 hover:border-copper`} data-testid={`extra-link-${k}`} data-state={x.states[k]}>
              <span className="text-lg font-semibold text-walnut">{t(`cx.e.t.${k}`)}</span>
              <span className="text-body-v3 text-ink-soft">{t(k === "little" && (x.states[k] === "early" || x.states[k] === "open") ? `cx.e.s.little.${x.states[k]}` : `cx.e.s.${x.states[k] as Exclude<(typeof x.states)[typeof k], "off">}`)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
