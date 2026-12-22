// I1 (#1166): русский словарь интерфейса — источник ключей. Разделы — по экранам (ru/<раздел>.ts), en/<раздел>.ts — те же ключи.
import { common } from "./ru/common";
import { site } from "./ru/site";
import { start } from "./ru/start";
import { auth } from "./ru/auth";
import { record } from "./ru/record";
import { book } from "./ru/book";
import { plan } from "./ru/plan";
import { account } from "./ru/account";
import { v3 } from "./ru/v3";
import { homeV3 } from "./ru/home-v3";
import { langLive } from "./ru/lang-live";
import { bookStatus } from "./ru/book-status";
import { bookAny } from "./ru/book-any";
import { bookTexts } from "./ru/book-texts";
import { pay } from "./ru/pay";
import { listen } from "./ru/listen";
import { interview } from "./ru/interview";
import { chapter } from "./ru/chapter";
import { draft } from "./ru/draft";
import { decisions } from "./ru/decisions";
import { names } from "./ru/names";
import { tree } from "./ru/tree";
import { pdfpage } from "./ru/pdfpage";
import { tale } from "./ru/tale";
import { acc } from "./ru/acc";
import { kin } from "./ru/kin";
import { voices } from "./ru/voices";
import { edition } from "./ru/edition";
import { audiobookSale } from "./ru/audiobook-sale";
import { audiobookUi } from "./ru/audiobook-ui";
import { tails } from "./ru/tails";
import { accountNav } from "./ru/account-nav";
import { accountTails } from "./ru/account-tails";
import { booksNav } from "./ru/books-nav";

export const ru = { ...common, ...site, ...start, ...auth, ...record, ...book, ...plan, ...account, ...v3, ...homeV3, ...langLive, ...bookStatus, ...bookAny, ...bookTexts, ...pay, ...listen, ...tree, ...pdfpage, ...tale, ...acc, ...interview, ...chapter, ...draft, ...decisions, ...names, ...voices, ...kin, ...edition, ...audiobookSale, ...audiobookUi, ...tails, ...accountNav, ...accountTails, ...booksNav } as const;

export type Key = keyof typeof ru;
