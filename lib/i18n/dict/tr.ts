// ТР1 (решение Данила 19.12): турецкий — шестой язык интерфейса (тёплый тон, на «Siz»; бренд — «Aile Kitabı»). Структура — как у uk.
// Partial: нет строки → по-русски, долг видно в npm run i18n:coverage. PR 1 ТР1 — каркас (только названия языков);
// полный словарь — PR 2 ТР1. Перевод не вычитан носителем — слой ui в реестре beta (флаг lang_tr).
import type { Key } from "./ru";
import { common } from "./tr/common";
import { pay } from "./tr/pay";
import { pdfpage } from "./tr/pdfpage";

export const tr: Partial<Record<Key, string>> = { ...common, ...pay, ...pdfpage };
