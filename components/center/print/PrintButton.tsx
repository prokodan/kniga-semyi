import type { BookSlotProps } from "@/components/center/slots";

// Ц2: пустое место в карточке книги. «Напечатать» — пишет Ц8 (docs/v3/CENTERS.md §12.2). Карточка (Ц5) ставит блок по имени и больше не меняется,
// поэтому имя, путь и пропсы не трогаем: пустой блок ничего не рисует.
export async function PrintButton({ entry, book }: BookSlotProps) {
  void entry;
  void book;
  return null;
}
