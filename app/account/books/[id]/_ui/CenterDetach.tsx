import type { OrgBookRow } from "@/lib/types";

// Ц2: пустое место в кабинете книги семьи. «Отвязать книгу от центра» пишет Ц6 (docs/v3/CENTERS.md §4.4). Страницу кабинета в этой
// очереди один раз правит Ц5 и ставит блок по имени; имя, путь и пропсы не трогаем.
export interface CenterDetachProps {
  familyId: string;
  /** Строка книги у центра */
  row: OrgBookRow;
  /** Имя центра на языке страницы */
  centerName: string;
}

export async function CenterDetach({ familyId, row, centerName }: CenterDetachProps) {
  void [familyId, row, centerName];
  return null;
}
