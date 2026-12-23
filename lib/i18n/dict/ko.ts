// Л1b (#1270): корейский — полный словарь по ключам ru (해요체; бренд — «가족의 책», рядом слоган 우리 이야기). Структура — как у en.
// Partial: параллельные чаты добавляют ключи только в ru и en — нет строки → по-русски, долг видно в npm run i18n:coverage.
// Перевод не вычитан носителем — слой ui в реестре beta (флаг i18n_v1); норма терминов — content/packs/koryo/glossary.ts; вычитка — #1176.
import type { Key } from "./ru";
import { common } from "./ko/common";
import { site } from "./ko/site";
import { start } from "./ko/start";
import { auth } from "./ko/auth";
import { record } from "./ko/record";
import { book } from "./ko/book";
import { plan } from "./ko/plan";
import { account } from "./ko/account";
import { v3 } from "./ko/v3";
import { homeV3 } from "./ko/home-v3";
import { langLive } from "./ko/lang-live";
import { bookStatus } from "./ko/book-status";
import { bookAny } from "./ko/book-any";
import { bookTexts } from "./ko/book-texts";
import { pay } from "./ko/pay";
import { listen } from "./ko/listen";
import { interview } from "./ko/interview";
import { chapter } from "./ko/chapter";
import { draft } from "./ko/draft";
import { decisions } from "./ko/decisions";
import { names } from "./ko/names";
import { tree } from "./ko/tree";
import { pdfpage } from "./ko/pdfpage";
import { tale } from "./ko/tale";
import { acc } from "./ko/acc";
import { kin } from "./ko/kin";
import { voices } from "./ko/voices";
import { edition } from "./ko/edition";
import { audiobookSale } from "./ko/audiobook-sale";
import { audiobookUi } from "./ko/audiobook-ui";
import { tails } from "./ko/tails";
import { accountNav } from "./ko/account-nav";
import { accountTails } from "./ko/account-tails";
import { booksNav } from "./ko/books-nav";
import { familyTree } from "./ko/family-tree";
import { rod } from "./ko/rod";
import { rodTree } from "./ko/rod-tree";

export const ko: Partial<Record<Key, string>> = { ...common, ...site, ...start, ...auth, ...record, ...book, ...plan, ...account, ...v3, ...homeV3, ...langLive, ...bookStatus, ...bookAny, ...bookTexts, ...pay, ...listen, ...tree, ...pdfpage, ...tale, ...acc, ...interview, ...chapter, ...draft, ...decisions, ...names, ...voices, ...kin, ...edition, ...audiobookSale, ...audiobookUi, ...tails, ...accountNav, ...accountTails, ...booksNav, ...familyTree, ...rod, ...rodTree };
