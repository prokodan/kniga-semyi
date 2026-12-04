// #771 (U5): операции правки древа — общий контракт страницы семьи (server actions) и TreeView (components/book).
// Только типы и плоские данные, без server-only.
import type { PlaceRole } from "./edit";

export type TreeOp =
  | {
      op: "update";
      id: string;
      name?: string;
      nameKo?: string | null;
      birthYear?: string | null;
      deathYear?: string | null;
      gender?: "f" | "m" | null;
      birthPlace?: string | null;
    }
  | { op: "merge"; id: string; into: string }
  | { op: "place"; id: string; role: PlaceRole; other: string }
  | {
      op: "add";
      name: string;
      nameKo?: string | null;
      birthYear?: string | null;
      deathYear?: string | null;
      role: PlaceRole;
      other: string;
    };

export interface TreeOpResult {
  ok: boolean;
  message: string;
}
