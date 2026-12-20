import { getT } from "@/lib/i18n/server";
import { BLOCKS } from "@/content/questions/blocks";
import type { LifeBlock } from "@/lib/types";

// Прогресс по блокам карты жизни: «3 из 8» + восемь отметок.
export async function BlockProgress({ covered, compact = false }: { covered: readonly LifeBlock[]; compact?: boolean }) {
  const set = new Set(covered);
  const { t, locale } = await getT(); // Ф2 (#1450): названия разделов — на языке интерфейса
  return (
    <div className="flex flex-col gap-2">
      <p className={compact ? "text-sm text-muted" : "text-ink-soft"}>
        {t("book.chaptersStarted")} <b className="text-ink">{t("book.chaptersOf", { n: set.size, total: BLOCKS.length })}</b>
      </p>
      <ol className="flex gap-1.5" aria-label={t("book.blocks.aria")}>
        {BLOCKS.map((b) => (
          <li
            key={b.id}
            title={b[locale] ?? b.ru}
            className={`h-2 flex-1 rounded-full ${set.has(b.id) ? "bg-jade" : "bg-line"}`}
            aria-label={`${b[locale] ?? b.ru}: ${set.has(b.id) ? t("book.block.has") : t("book.block.none")}`}
          />
        ))}
      </ol>
      {!compact && (
        <ul className="mt-1 grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
          {BLOCKS.map((b) => (
            <li key={b.id} className={set.has(b.id) ? "text-ink" : "text-muted"}>
              {set.has(b.id) ? "✓ " : "○ "}
              {b[locale] ?? b.ru}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
