// I1 (#1166): русский словарь интерфейса — источник ключей. Разделы — по экранам (ru/<раздел>.ts), en/<раздел>.ts — те же ключи.
import { common } from "./ru/common";
import { site } from "./ru/site";
import { start } from "./ru/start";

export const ru = { ...common, ...site, ...start } as const;

export type Key = keyof typeof ru;
