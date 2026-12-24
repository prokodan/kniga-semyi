// Ц8: выдуманные отметки для расчёта статистики — общие для тестов.
import type { BookMark, GiftMark } from "@/lib/db/centers/care/types";

export const mark = (createdAt: string, over: Partial<BookMark> = {}): BookMark => ({ createdAt, readyAt: null, handedAt: null, gone: false, community: false, ...over });

export const BOOKS: BookMark[] = [
  mark("2026-11-05T06:00:00.000Z", { readyAt: "2027-01-20T06:00:00.000Z", handedAt: "2027-02-01T06:00:00.000Z" }),
  mark("2027-01-05T06:00:00.000Z", { gone: true }),
  mark("2027-02-05T06:00:00.000Z", { readyAt: "2027-03-01T06:00:00.000Z" }),
  mark("2027-03-05T06:00:00.000Z", { community: true }),
];
export const GIFTS: GiftMark[] = [
  { createdAt: "2027-01-10T06:00:00.000Z", startedAt: "2027-02-10T06:00:00.000Z" },
  { createdAt: "2027-02-10T06:00:00.000Z", startedAt: null },
];
