// Ц7: опасное действие — сначала что будет, потом кнопка (docs/v3/CENTERS.md §12.1). Без JavaScript работает как обычная форма.
import type { ReactNode } from "react";

export function Confirm({ open, text, yes, id, action, testId, children }: { open: string; text: ReactNode; yes: string; id?: string; action: (fd: FormData) => Promise<void>; testId?: string; children?: ReactNode }) {
  return (
    <details data-testid={testId}>
      <summary className="flex min-h-12 cursor-pointer items-center self-start text-danger underline underline-offset-4">{open}</summary>
      <form action={action} className="flex max-w-md flex-col gap-3 pt-2">
        {id && <input type="hidden" name="id" value={id} />}
        {children}
        <p className="text-walnut">{text}</p>
        <button type="submit" className="min-h-12 self-start rounded-button border border-danger px-5 font-semibold text-danger">
          {yes}
        </button>
      </form>
    </details>
  );
}
