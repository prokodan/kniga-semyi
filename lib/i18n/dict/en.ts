// I1 (#1166): английский — полный для публичной части и пути семьи (тёплый тон, вежливое «you»). Ключи те же, что в ru.
import type { Key } from "./ru";
import { common } from "./en/common";
import { site } from "./en/site";
import { start } from "./en/start";

export const en: Record<Key, string> = { ...common, ...site, ...start };
