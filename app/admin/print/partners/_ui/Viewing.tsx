// П3 (#2163): пока в этом браузере открыт просмотр кабинета партнёра, /print показывает чужой кабинет — напоминаем и даём выйти.
import Link from "next/link";
import { btnGhostCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { leaveCabinetAction } from "../actions";

export function Viewing({ name }: { name: string | null }) {
  if (name === null) return null;
  return (
    <div className="flex flex-col gap-3 rounded-card border border-line bg-paper-deep p-4" data-testid="print-viewing">
      <p className="text-ink">Вы смотрите кабинет «{name}» глазами партнёра. Нажать там ничего нельзя.</p>
      <div className="flex flex-wrap gap-2">
        <Link href="/print" className={btnGhostCls}>
          Открыть кабинет
        </Link>
        <ActionForm action={leaveCabinetAction}>
          <SubmitButton className={btnGhostCls}>Выйти из просмотра</SubmitButton>
        </ActionForm>
      </div>
    </div>
  );
}
