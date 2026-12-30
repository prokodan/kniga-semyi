// П5: можно ли брать деньги за этот файл (промпт §1.9). Чистая функция: её зовут экран семьи и расчёт цены, правило одно.
import type { PrintFileView } from "./index";

export type PayStop = "missing" | "building" | "failed" | "stale" | "unconfirmed" | "few_pages" | "many_pages";

export interface PayCheck {
  /** null — оплату можно открывать */
  stop: PayStop | null;
  /** Фото, о которых семью надо предупредить: на печати они выйдут нечёткими. Оплату не держат. */
  smallPhotos: number;
}

/** limits — границы страниц тарифа; без партнёра границ нет. */
export function payCheck(file: PrintFileView | null, limits: { min: number; max: number } | null): PayCheck {
  const stop = (): PayStop | null => {
    if (!file) return "missing";
    if (file.status === "failed") return "failed";
    if (file.status !== "ready" || !file.pages) return "building";
    if (file.stale) return "stale";
    if (limits && file.pages.total < limits.min) return "few_pages";
    if (limits && file.pages.total > limits.max) return "many_pages";
    return file.confirmedAt ? null : "unconfirmed";
  };
  return { stop: stop(), smallPhotos: file?.photosSmall ?? 0 };
}
