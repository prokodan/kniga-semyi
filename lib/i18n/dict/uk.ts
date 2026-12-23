// Л1b (#1270): украинский — полный словарь по ключам ru (тёплый тон, на «ви»; бренд — «Книга родини»). Структура — как у en.
// Partial: параллельные чаты добавляют ключи только в ru и en — нет строки → по-русски, долг видно в npm run i18n:coverage.
// Перевод не вычитан носителем — слой ui в реестре beta (флаг i18n_v1); вычитка — #1203.
import type { Key } from "./ru";
import { common } from "./uk/common";
import { site } from "./uk/site";
import { start } from "./uk/start";
import { auth } from "./uk/auth";
import { record } from "./uk/record";
import { book } from "./uk/book";
import { plan } from "./uk/plan";
import { account } from "./uk/account";
import { v3 } from "./uk/v3";
import { homeV3 } from "./uk/home-v3";
import { langLive } from "./uk/lang-live";
import { bookStatus } from "./uk/book-status";
import { bookAny } from "./uk/book-any";
import { bookTexts } from "./uk/book-texts";
import { pay } from "./uk/pay";
import { listen } from "./uk/listen";
import { interview } from "./uk/interview";
import { chapter } from "./uk/chapter";
import { draft } from "./uk/draft";
import { decisions } from "./uk/decisions";
import { names } from "./uk/names";
import { tree } from "./uk/tree";
import { pdfpage } from "./uk/pdfpage";
import { tale } from "./uk/tale";
import { acc } from "./uk/acc";
import { kin } from "./uk/kin";
import { voices } from "./uk/voices";
import { edition } from "./uk/edition";
import { audiobookSale } from "./uk/audiobook-sale";
import { audiobookUi } from "./uk/audiobook-ui";
import { tails } from "./uk/tails";
import { accountNav } from "./uk/account-nav";
import { accountTails } from "./uk/account-tails";
import { booksNav } from "./uk/books-nav";
import { familyTree } from "./uk/family-tree";
import { rod } from "./uk/rod";
import { rodTree } from "./uk/rod-tree";

export const uk: Partial<Record<Key, string>> = { ...common, ...site, ...start, ...auth, ...record, ...book, ...plan, ...account, ...v3, ...homeV3, ...langLive, ...bookStatus, ...bookAny, ...bookTexts, ...pay, ...listen, ...tree, ...pdfpage, ...tale, ...acc, ...interview, ...chapter, ...draft, ...decisions, ...names, ...voices, ...kin, ...edition, ...audiobookSale, ...audiobookUi, ...tails, ...accountNav, ...accountTails, ...booksNav, ...familyTree, ...rod, ...rodTree };
