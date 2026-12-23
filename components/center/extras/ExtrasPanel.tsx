import type { BookSlotProps } from "@/components/center/slots";

// Ц2: пустое место в карточке книги. Допы из баланса центра — пишет Ц9 (docs/v3/CENTERS.md §10). Карточка (Ц5) ставит блок по имени и больше не меняется,
// поэтому имя, путь и пропсы не трогаем: пустой блок ничего не рисует.
export async function ExtrasPanel({ entry, book }: BookSlotProps) {
  void entry;
  void book;
  return null;
}
