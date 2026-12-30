// Классы киоска: крупно, кнопки ≥ 64 px (min-h-16), только токены из app/globals.css. Телефон — уже поля (#200).
// D2 «Переплёт»: те же базовые кнопки, что у семьи (components/ui/Button), в размере kiosk.
import { answerIn } from "@/lib/net-error";
import { buttonCls, MAIN } from "@/components/ui/Button";

export const kPrimary = buttonCls("primary", "kiosk", `gap-3 ${MAIN}`);
/** Второе действие с акцентом (было чернилами) — контур чернилами */
export const kDark = buttonCls("secondary", "kiosk", "gap-3 font-semibold", "border-ink");
export const kGhost = buttonCls("secondary", "kiosk", "gap-3 text-ink-soft");
/** Тихое действие (Пропустить, Вернуться позже) — текстом */
export const kQuiet = buttonCls("quiet", "kiosk", "gap-3");
export const kField =
  "min-h-16 w-full rounded-card border border-line bg-paper px-4 text-elder text-ink placeholder:text-muted focus:border-ink focus:outline-none";
export const kLabel = "flex flex-col gap-2 text-ink-soft";
/**
 * Обёртка вокруг общего Recorder (I1): его кнопки на киоске тоже ≥ 64 px и крупным шрифтом.
 * #886: без «!» — правило `button { min-height: 48px }` теперь в @layer base, а селектор обёртки специфичнее собственного
 * min-h-12 / min-h-14 кнопки: «Готово» / «Пауза» / «Записать заново» ≥ 64 px (#876).
 */
export const kRecorderWrap = "[&_button]:min-h-16 [&_button]:text-elder";

export async function kioskPost<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: answerIn() });
  const data = (await res.json().catch(() => ({}))) as T & { message?: string };
  if (!res.ok) throw new Error(data.message ?? "Не получилось. Попробуйте ещё раз.");
  return data;
}
