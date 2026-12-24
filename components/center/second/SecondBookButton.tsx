import type { BookSlotProps } from "@/components/center/slots";

// Ц2: пустое место в карточке книги. «Начать вторую книгу» — пишет Ц9 (docs/v3/CENTERS.md §9). Карточка (Ц5) ставит блок по имени и больше не меняется,
// поэтому имя, путь и пропсы не трогаем: пустой блок ничего не рисует.
export async function SecondBookButton({ entry, book }: BookSlotProps) {
  void entry;
  void book;
  return null;
}
