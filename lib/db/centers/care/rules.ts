// Ц8: правила, общие для обоих адаптеров. Чистый модуль.
import type { PrintStatus } from "@/lib/types";
import { progressOf, type StoryMark } from "../books/rules";

export interface DatedStory extends StoryMark {
  created_at: string;
}

/**
 * Когда книга стала готова — тот же признак, что у статуса «Готова» в списке книг: готовы все части жизни. Дата — рассказ, который закрыл
 * последнюю часть. Пересборка PDF и новые рассказы её не сдвигают, поэтому прошлый месяц в отчёте не меняется. null — ещё не готова.
 */
export function readyAt(stories: readonly DatedStory[], tellerId: string | null): string | null {
  const full = progressOf(stories, tellerId);
  if (full.ready < full.total) return null;
  const sorted = stories.filter((s) => s.status === "ready").sort((a, b) => a.created_at.localeCompare(b.created_at));
  const at = sorted.findIndex((_, i) => progressOf(sorted.slice(0, i + 1), tellerId).ready >= full.total);
  return sorted[at]?.created_at ?? null;
}

/** РД-04: книга по ссылке общины без показа — центр знает только, что её начали. */
export const onlyCounted = (b: { origin: string; show_staff: boolean; show_screen: boolean }): boolean => b.origin === "community" && !b.show_staff && !b.show_screen;

/** Куда заявка может перейти дальше (§8.6). Назад дороги нет: единица уже потрачена. */
export const PRINT_NEXT: Readonly<Record<PrintStatus, readonly PrintStatus[]>> = {
  new: ["printing", "cancelled"],
  printing: ["sent"],
  sent: ["handed"],
  handed: [],
  cancelled: [],
};

/**
 * П6: какие шаги заявке осталось пройти, чтобы догнать заказ печати (print_orders). [] — уже там или дальше: повтор и перепечатка единиц не
 * трогают. null — догнать нельзя: заявку отменили, а книгу собрались печатать, или наоборот.
 */
export function printPath(from: PrintStatus, to: PrintStatus): PrintStatus[] | null {
  if (from === to) return [];
  if (to === "cancelled" || from === "cancelled") return PRINT_NEXT[from].includes(to) ? [to] : null;
  const line: readonly PrintStatus[] = ["new", "printing", "sent", "handed"];
  return line.slice(line.indexOf(from) + 1, line.indexOf(to) + 1);
}

/** С какого времени центр ждёт ответа: первое сообщение после последнего ответа команды. Второе «ну что там?» срок не отодвигает. */
export function askedAt(messages: readonly { author: string; at: string }[], createdAt: string): string {
  const answered = messages.reduce((at, m) => (m.author === "team" && m.at > at ? m.at : at), "");
  return messages.filter((m) => m.author === "center" && m.at > answered).map((m) => m.at).sort()[0] ?? createdAt;
}
