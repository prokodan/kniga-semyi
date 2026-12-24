import type { OrgRow } from "@/lib/types";
// Ц1: два вымышленных центра для запуска без базы (npm run dev, e2e) — чтобы входы, переключатель и изоляцию было на чём открыть.
// Только память процесса: в настоящую базу и в Production они не попадают (memoryCenterStore).
export const EXAMPLE_A = "cexamplea0001";
export const EXAMPLE_B = "cexampleb0001";

export const EXAMPLE_ORGS: (Partial<OrgRow> & Pick<OrgRow, "id" | "name">)[] = [
  { id: EXAMPLE_A, name: "Музей «Пример»", kind: "museum", city: "Алматы", billing: "free" },
  { id: EXAMPLE_B, name: "Община «Пример»", kind: "community", city: "Караганда", billing: "free" },
];
