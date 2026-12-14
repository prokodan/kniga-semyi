// #577 (флаг consent_v2): ссылка «Политика конфиденциальности» в подвале страниц семьи и /start.
// Открывается в новой вкладке: введённое на странице не теряется.
export function PolicyFooter({ from, label = "Политика конфиденциальности" }: { from: string; /** I1: подпись на языке интерфейса */ label?: string }) {
  return (
    <footer className="mt-4 border-t border-line pt-4 text-center text-sm text-muted">
      <a href={legalHref("privacy", from)} target="_blank" rel="noopener" className="inline-flex min-h-12 items-center underline underline-offset-4 in-data-[design=v3]:text-body-v3 in-data-[design=v3]:text-ink-soft">
        {label}
      </a>
    </footer>
  );
}

/** #768: память галочки согласия в sessionStorage (ConsentCheck) — ключ `<префикс><from>`. */
export const LEGAL_RETURN_PREFIX = "kniga:legal-return:";

/** /legal/<doc>?from=<откуда> — «Назад» вернёт туда, если вкладку нельзя закрыть. */
export function legalHref(doc: "privacy" | "consent", from?: string): string {
  return from ? `/legal/${doc}?from=${encodeURIComponent(from)}` : `/legal/${doc}`;
}

/**
 * Ссылка в строке текста, но нажимается пальцем: высота ≥ 48 px. Без отрицательных отступов — иначе зоны нажатия
 * соседних строк накрывают друг друга (ссылка на второй строке перехватывает нажатие на первой).
 */
export const inlineTap = "inline-block min-h-12";
