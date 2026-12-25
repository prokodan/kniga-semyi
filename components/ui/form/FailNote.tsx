"use client";
// #2005: один вид отказа у всех форм (docs/qa/COVERAGE.md, образец — «завести книгу» на планшете центра): рамка, причина, что делать дальше.
import { useT } from "@/lib/i18n/client";
import type { FailKind } from "@/lib/net-error";

/** text — свои слова отказа («Выйти не получилось…»), иначе общие по виду отказа. */
export function FailNote({ kind = "fail", text, testId = "form-fail" }: { kind?: FailKind; text?: string; testId?: string }) {
  const { t } = useT();
  return (
    <p role="alert" data-testid={testId} className="w-full rounded-card border border-danger/40 bg-paper px-4 py-3 text-left text-base font-normal text-danger">
      {text ?? t(kind === "net" ? "act.err.net" : "act.err.save")}
    </p>
  );
}
