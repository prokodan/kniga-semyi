// Л1b (#1270): казахский — полный словарь по ключам ru (тёплый тон, на «Сіз»; бренд — «Отбасы кітабы»). Структура — как у en.
// Partial: параллельные чаты добавляют ключи только в ru и en — нет строки → по-русски, долг видно в npm run i18n:coverage.
// Перевод не вычитан носителем — слой ui в реестре beta (флаг i18n_v1); вычитка — #1176.
import type { Key } from "./ru";
import { common } from "./kk/common";
import { site } from "./kk/site";
import { start } from "./kk/start";
import { auth } from "./kk/auth";
import { record } from "./kk/record";
import { book } from "./kk/book";
import { plan } from "./kk/plan";
import { account } from "./kk/account";
import { v3 } from "./kk/v3";
import { homeV3 } from "./kk/home-v3";
import { langLive } from "./kk/lang-live";
import { bookStatus } from "./kk/book-status";
import { bookAny } from "./kk/book-any";
import { bookTexts } from "./kk/book-texts";
import { pay } from "./kk/pay";
import { listen } from "./kk/listen";
import { interview } from "./kk/interview";
import { chapter } from "./kk/chapter";
import { draft } from "./kk/draft";
import { decisions } from "./kk/decisions";
import { names } from "./kk/names";
import { tree } from "./kk/tree";
import { pdfpage } from "./kk/pdfpage";
import { tale } from "./kk/tale";
import { acc } from "./kk/acc";
import { kin } from "./kk/kin";
import { voices } from "./kk/voices";
import { edition } from "./kk/edition";
import { audiobookSale } from "./kk/audiobook-sale";
import { audiobookUi } from "./kk/audiobook-ui";
import { tails } from "./kk/tails";
import { accountNav } from "./kk/account-nav";
import { accountTails } from "./kk/account-tails";
import { booksNav } from "./kk/books-nav";
import { familyTree } from "./kk/family-tree";
import { rod } from "./kk/rod";
import { rodTree } from "./kk/rod-tree";

export const kk: Partial<Record<Key, string>> = { ...common, ...site, ...start, ...auth, ...record, ...book, ...plan, ...account, ...v3, ...homeV3, ...langLive, ...bookStatus, ...bookAny, ...bookTexts, ...pay, ...listen, ...tree, ...pdfpage, ...tale, ...acc, ...interview, ...chapter, ...draft, ...decisions, ...names, ...voices, ...kin, ...edition, ...audiobookSale, ...audiobookUi, ...tails, ...accountNav, ...accountTails, ...booksNav, ...familyTree, ...rod, ...rodTree };
