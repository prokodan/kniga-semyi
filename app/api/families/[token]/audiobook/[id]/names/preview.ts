import "server-only";
// А3 (#1552): временная заглушка порта А2 «Прослушать имена» — та же сигнатура, что у lib/audiobook/names (А2).
// После слияния А2 этот файл удаляется, а ручка импортирует namesPreview из "@/lib/audiobook/names" (хвост — issue в PR А3).
export type NamesPreview =
  | { state: "ready"; url: string; names: string[] }
  | { state: "empty" }
  | { state: "busy"; retryInSec: number }
  | { state: "error"; code: string };

export async function namesPreview(...args: [familyId: string, audiobookId: string, o?: { region?: string | null }]): Promise<NamesPreview> {
  void args;
  return { state: "error", code: "soon" };
}
