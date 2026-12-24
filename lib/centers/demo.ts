// Ц3 (docs/v3/CENTERS.md §12.5): пример кабинета, пока центр на проверке. Люди и книги вымышлены, живут только здесь и в словаре:
// ни в базу, ни в счётчики, ни на планшет пример не попадает. Чистый модуль.
import type { Key } from "@/lib/i18n/dict/ru";
import type { BookStatusKey, PaidStatusKey, ShowStatusKey } from "./status";

export interface DemoBook {
  name: Key;
  no: number;
  status: BookStatusKey;
  show: ShowStatusKey;
  paid: PaidStatusKey;
}

export const DEMO = {
  numbers: { recorded: 12, ready: 7, handed: 5, balance: 18 },
  books: [
    { name: "cs.demo.p1", no: 12, status: "recording", show: "none", paid: "held" },
    { name: "cs.demo.p2", no: 11, status: "ready", show: "staff", paid: "spent" },
    { name: "cs.demo.p3", no: 10, status: "to_family", show: "asked", paid: "spent" },
    { name: "cs.demo.p4", no: 9, status: "family", show: "screen", paid: "spent" },
  ],
  elders: [
    { name: "cs.demo.p3", time: "11:00", status: "recorded" },
    { name: "cs.demo.p1", time: "14:30", status: "waiting" },
  ],
} as const satisfies {
  numbers: Record<"recorded" | "ready" | "handed" | "balance", number>;
  books: readonly DemoBook[];
  elders: readonly { name: Key; time: string; status: "waiting" | "recorded" }[];
};
