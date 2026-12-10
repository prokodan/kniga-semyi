// S3d (#1016 п. 3): какое право семьи нужно действию ручки /api/extras/tale. Покупка «Сказки» — деньги → pay, остальное
// (написать, перевести, нарисовать) — правка книги → edit. У гостевой ссылки есть оба (Р7), а у участников с ролями из
// кабинета — нет: читатель не покупает и не пишет, редактор — и то, и другое (lib/authz).
import type { FamilyAction } from "@/lib/authz/types";

export function taleNeed(action: unknown): Extract<FamilyAction, "pay" | "edit"> {
  return action === "buy" ? "pay" : "edit";
}
