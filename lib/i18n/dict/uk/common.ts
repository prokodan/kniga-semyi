// Л1b (#1270): украинский — общие строки. Тон — тёплый, на «ви». Бренд — «Книга родини».
import type { common as RU } from "../ru/common";

export const common: Partial<Record<keyof typeof RU, string>> = {
  brand: "Книга родини",
  "meta.title": "Книга родини",
  "meta.description": "Голос старших — у книзі для онуків. Інтерв’ю, розділи з розповідей, книга в PDF.",
  "locale.label": "Мова інтерфейсу",
  "locale.hint": "Змінюються лише написи на екранах. Мова розповіді та мови книги — у налаштуваннях книги.",
};
