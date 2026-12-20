// ТР1 (решение Данила 19.12, #1528): турецкий — шестой язык интерфейса, полный словарь по ключам ru (тёплый тон, на «Siz»;
// бренд — «Aile Kitabı»). Структура — как у uk. Partial: нет строки → по-русски, долг видно в npm run i18n:coverage.
// Перевод не вычитан носителем — слой ui в реестре beta (флаг lang_tr).
import type { Key } from "./ru";
import { common } from "./tr/common";
import { site } from "./tr/site";
import { start } from "./tr/start";
import { auth } from "./tr/auth";
import { record } from "./tr/record";
import { book } from "./tr/book";
import { plan } from "./tr/plan";
import { account } from "./tr/account";
import { v3 } from "./tr/v3";
import { homeV3 } from "./tr/home-v3";
import { langLive } from "./tr/lang-live";
import { bookStatus } from "./tr/book-status";
import { bookAny } from "./tr/book-any";
import { bookTexts } from "./tr/book-texts";
import { pay } from "./tr/pay";
import { listen } from "./tr/listen";
import { interview } from "./tr/interview";
import { chapter } from "./tr/chapter";
import { draft } from "./tr/draft";
import { decisions } from "./tr/decisions";
import { names } from "./tr/names";
import { tree } from "./tr/tree";
import { pdfpage } from "./tr/pdfpage";
import { tale } from "./tr/tale";
import { acc } from "./tr/acc";
import { kin } from "./tr/kin";
import { voices } from "./tr/voices";
import { edition } from "./tr/edition";
import { audiobookSale } from "./tr/audiobook-sale";
import { audiobookUi } from "./tr/audiobook-ui";
import { tails } from "./tr/tails";
import { accountNav } from "./tr/account-nav";
import { accountTails } from "./tr/account-tails";

export const tr: Partial<Record<Key, string>> = { ...common, ...site, ...start, ...auth, ...record, ...book, ...plan, ...account, ...v3, ...homeV3, ...langLive, ...bookStatus, ...bookAny, ...bookTexts, ...pay, ...listen, ...tree, ...pdfpage, ...tale, ...acc, ...interview, ...chapter, ...draft, ...decisions, ...names, ...voices, ...kin, ...edition, ...audiobookSale, ...audiobookUi, ...tails, ...accountNav, ...accountTails };
