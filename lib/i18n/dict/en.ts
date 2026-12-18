// I1 (#1166): английский — полный для публичной части и пути семьи (тёплый тон, вежливое «you»). Ключи те же, что в ru.
import type { Key } from "./ru";
import { common } from "./en/common";
import { site } from "./en/site";
import { start } from "./en/start";
import { auth } from "./en/auth";
import { record } from "./en/record";
import { book } from "./en/book";
import { plan } from "./en/plan";
import { account } from "./en/account";
import { v3 } from "./en/v3";
import { homeV3 } from "./en/home-v3";
import { langLive } from "./en/lang-live";
import { bookStatus } from "./en/book-status";
import { bookAny } from "./en/book-any";
import { bookTexts } from "./en/book-texts";
import { pay } from "./en/pay";
import { listen } from "./en/listen";
import { interview } from "./en/interview";
import { chapter } from "./en/chapter";
import { draft } from "./en/draft";
import { decisions } from "./en/decisions";
import { names } from "./en/names";
import { tree } from "./en/tree";
import { pdfpage } from "./en/pdfpage";
import { tale } from "./en/tale";
import { acc } from "./en/acc";

export const en: Record<Key, string> = { ...common, ...site, ...start, ...auth, ...record, ...book, ...plan, ...account, ...v3, ...homeV3, ...langLive, ...bookStatus, ...bookAny, ...bookTexts, ...pay, ...listen, ...tree, ...pdfpage, ...tale, ...acc, ...interview, ...chapter, ...draft, ...decisions, ...names };
