// #577 (флаг consent_v2): ссылка «Политика конфиденциальности» в подвале страниц семьи и /start.
// Открывается в новой вкладке: введённое на странице не теряется.
export function PolicyFooter({ from }: { from: string }) {
  return (
    <footer className="mt-4 border-t border-line pt-4 text-center text-sm text-muted">
      <a href={legalHref("privacy", from)} target="_blank" rel="noopener" className="inline-flex min-h-12 items-center underline underline-offset-4">
        Политика конфиденциальности
      </a>
    </footer>
  );
}

/** /legal/<doc>?from=<откуда> — «Назад» вернёт туда, если вкладку нельзя закрыть. */
export function legalHref(doc: "privacy" | "consent", from?: string): string {
  return from ? `/legal/${doc}?from=${encodeURIComponent(from)}` : `/legal/${doc}`;
}
