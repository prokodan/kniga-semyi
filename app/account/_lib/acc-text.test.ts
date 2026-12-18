// Л11c (#1467): русские подписи кабинета в словаре acc.* — те же слова, что в таблицах lib/* (их читают админка и письма):
// словарь не должен разойтись с ними молча.
import { describe, expect, it } from "vitest";
import { NARRATOR_LABEL, ROLE_LABEL } from "@/lib/auth/roles";
import { ru } from "@/lib/i18n/dict/ru";
import { makeT } from "@/lib/i18n/translate";
import { EXPORT_FAILED_TEXT } from "@/lib/jobs/cabinet/export-view";
import { IN_PRINT_DELETE_RU, IN_PRINT_REFUND_RU, PRINT_STATUS_RU } from "@/lib/payments/print";
import { REASON_RU } from "@/lib/privacy/config";
import { READ_PAGE_RU } from "@/lib/privacy/reads";
import { REFUND_REASON_RU } from "@/app/admin/families/_lib/refund";
import { printStatusText, reasonText } from "./labels";

const t = makeT("ru");

describe("словарь кабинета и таблицы lib/* совпадают (ru)", () => {
  it("роли и рассказчик", () => {
    for (const r of ["owner", "editor", "viewer"] as const) expect(t(`account.role.${r}`)).toBe(ROLE_LABEL[r]);
    expect(ru["acc.role.narrator"]).toBe(NARRATOR_LABEL);
  });
  it("статусы печати и тексты «в типографии»", () => {
    for (const s of ["draft", "paid", "sent_to_print", "shipped"] as const) expect(printStatusText(t, s)).toBe(PRINT_STATUS_RU[s]);
    expect(ru["acc.print.inPrintDelete"]).toBe(IN_PRINT_DELETE_RU);
    expect(ru["acc.print.inPrintRefund"]).toBe(IN_PRINT_REFUND_RU);
  });
  it("причины раскрытия и возврата, разделы журнала", () => {
    for (const [code, text] of Object.entries(REASON_RU)) expect(reasonText(t, code), code).toBe(text);
    for (const [code, text] of Object.entries(REFUND_REASON_RU)) expect(reasonText(t, code), code).toBe(text);
    for (const [page, text] of Object.entries(READ_PAGE_RU)) expect(t(`acc.readPage.${page as keyof typeof READ_PAGE_RU}`), page).toBe(text);
  });
  it("тексты «архив не собрался»", () => {
    for (const [reason, text] of Object.entries(EXPORT_FAILED_TEXT)) expect(t(`acc.export.failed.${reason as keyof typeof EXPORT_FAILED_TEXT}`), reason).toBe(text);
  });
});
