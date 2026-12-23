import type { BookSlotProps } from "@/components/center/slots";

// Ц2: пустое место в карточке книги. «Передать семье»: ссылка, карточка с кодом, просьба — пишет Ц6 (docs/v3/CENTERS.md §7). Карточка (Ц5) ставит блок по имени и больше не меняется,
// поэтому имя, путь и пропсы не трогаем: пустой блок ничего не рисует.
export async function HandoverPanel({ entry, book }: BookSlotProps) {
  void entry;
  void book;
  return null;
}
