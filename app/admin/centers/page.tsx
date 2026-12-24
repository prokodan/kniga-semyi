// Ц2 (флаг centers_v1, docs/v3/CENTERS.md §12.5): все центры — название, состояние, сколько людей и планшетов. Книг и имён здесь нет.
import type { Metadata } from "next";
import Link from "next/link";
import { Notice } from "@/components/admin/ui";
import { StatusChip } from "@/components/center/StatusChip";
import { STATUS } from "@/lib/centers/status";
import { deskStore, type OrgListRow } from "@/lib/db/centers/desk";
import { makeT } from "@/lib/i18n/translate";
import { one, type Search } from "../_ui/SuperShell";
import { centersPage } from "./_lib/gate";
import { CentersShell } from "./_ui/CentersShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Центры · Книга семьи", robots: { index: false, follow: false } };

const ORDER = ["review", "active", "leaving", "declined", "closed"];

export default async function CentersPage({ searchParams }: { searchParams: Search }) {
  await centersPage();
  const sp = await searchParams;
  const store = deskStore();
  let rows: OrgListRow[] | null = null;
  try {
    rows = store ? await store.allOrgs() : null;
  } catch (e) {
    console.error("[centers] список:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  const t = makeT("ru");
  const list = [...(rows ?? [])].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || a.name.localeCompare(b.name, "ru"));
  return (
    <CentersShell title="Центры" tab="list" ok={one(sp.ok)} err={one(sp.err)}>
      {!rows ? (
        <Notice tone="err">Не удалось прочитать центры.</Notice>
      ) : list.length === 0 ? (
        <Notice tone="info">Центров пока нет. Первый появится из заявки.</Notice>
      ) : (
        <ul className="flex flex-col gap-3" data-testid="admin-centers">
          {list.map((o) => (
            <li key={o.id} data-org={o.id}>
              <Link href={`/admin/centers/${o.id}`} className="flex min-h-16 flex-col gap-1 rounded-card border border-line bg-paper p-4">
                <span className="text-lg font-semibold text-ink">{o.name}</span>
                <StatusChip status={STATUS.org[o.status]} t={t} />
                <span className="text-ink-soft">
                  Руководителей: {o.counts.managers} · сотрудников: {o.counts.staff} · планшетов: {o.counts.tablets}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </CentersShell>
  );
}
