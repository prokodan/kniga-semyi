// I1 (#1166): русский словарь интерфейса — источник ключей. Разделы — по экранам (ru/<раздел>.ts), en/<раздел>.ts — те же ключи.
import { common } from "./ru/common";
import { site } from "./ru/site";
import { start } from "./ru/start";
import { auth } from "./ru/auth";
import { record } from "./ru/record";
import { book } from "./ru/book";
import { plan } from "./ru/plan";
import { account } from "./ru/account";

export const ru = { ...common, ...site, ...start, ...auth, ...record, ...book, ...plan, ...account } as const;

export type Key = keyof typeof ru;
