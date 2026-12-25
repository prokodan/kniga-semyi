// Ф9 (#2042): каркас страниц из писем о смене почты через поддержку — вид входа (v3 при design_v3, иначе прежний). Входа здесь нет: у
// человека прежний ящик не открывается, поэтому доступ даёт одноразовая ссылка из письма (32 случайных байта).
import type { ReactNode } from "react";
import { EntryShellV3 } from "@/app/_ui/EntryShellV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";

const LEGACY = {
  note: "rounded-card border border-line bg-paper-deep p-4 text-ink",
  error: "rounded-card border border-danger/40 bg-paper p-4 text-danger",
  text: "text-ink",
  label: "flex flex-col gap-2 text-ink",
  field: "min-h-12 w-full rounded-button border border-line bg-paper px-4 py-3 text-lg tracking-widest text-ink",
  primary: "min-h-12 w-full rounded-button bg-seal px-6 py-4 text-center font-semibold text-paper active:bg-seal-dark",
  link: "flex min-h-12 items-center self-start text-ink-soft underline underline-offset-4",
};
export type ShellCls = typeof LEGACY;
const V3: ShellCls = {
  note: ENTRY_V3.note,
  error: ENTRY_V3.error,
  text: ENTRY_V3.text,
  label: ENTRY_V3.label,
  field: `${ENTRY_V3.field} tracking-widest`,
  primary: ENTRY_V3.primary,
  link: `self-start ${ENTRY_V3.link}`,
};

export async function Shell({ title, testId, children }: { title: string; testId: string; children: (c: ShellCls) => ReactNode }) {
  const { t } = await getT();
  if (await designV3()) {
    return (
      <EntryShellV3 eyebrow={t("brand")} title={title} testId={testId}>
        {children(V3)}
      </EntryShellV3>
    );
  }
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-10" data-testid={testId}>
      <header className="flex flex-col gap-2">
        <p className="text-sm tracking-widest text-muted uppercase">{t("brand")}</p>
        <h1 className="font-serif text-3xl leading-tight">{title}</h1>
      </header>
      {children(LEGACY)}
    </main>
  );
}
