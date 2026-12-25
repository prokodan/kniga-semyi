"use client";
// #2005: один вид отказа у всех форм (docs/qa/COVERAGE.md, образец — «завести книгу» на планшете центра): рамка, причина, что делать дальше.
import { useT } from "@/lib/i18n/client";
import type { FailKind } from "@/lib/net-error";

export function FailNote({ kind }: { kind: FailKind }) {
  const { t } = useT();
  return (
    <p role="alert" data-testid="form-fail" className="w-full rounded-card border border-danger/40 bg-paper px-4 py-3 text-left text-base font-normal text-danger">
      {t(kind === "net" ? "act.err.net" : "act.err.save")}
    </p>
  );
}
