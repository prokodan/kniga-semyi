import "server-only";
// Р2а (флаг books_nav, docs/v3/ROD.md §6, §15.3): данные «Мои книги» — книги аккаунта с рассказчиком, прогрессом и ролью,
// сколько книг аккаунт оплатил и от какой книги начинать новую. Экраны (кабинет, лист переключения, шапка) — чат Р2б:
//   accountBooks(me)     — страница «Мои книги»: всё сразу;
//   accountBookList(me)  — лист переключения и шапка «Книга: … ▾»: без прогресса и покупок (меньше запросов).
// Флаг выключен — обе отдают null, ничего не читая: страница показывает прежний вид.
//
// Какие книги видны — только строки family_members этого аккаунта; что с книгой можно — решает lib/authz (can), здесь ролей не
// сравниваем. Прогресс — тот же счёт, что на хабе книги: «Глава 3 из 5» по версии книги, иначе «Начато глав: 3 из 8».
// Сбой чтения одной книги не роняет список: книга остаётся с названием и ролью, без рассказчика и прогресса.
//
// Плательщик новой книги — как сегодня в кабинете: самая новая книга, где аккаунт — владелец (/start?from=<её личная ссылка>).
// И2 (#1705, #1687, #1684): скидка — на вторую оплаченную книгу АККАУНТА, от книги-плательщика она не зависит; цену и обещание
// считает lib/payments/second-book.ts (сторожа — second-book.test.ts, lib/account/books.test.ts, eval/parity/price-now.test.ts).
import { unstable_rethrow } from "next/navigation";
import { cache } from "react";
import { hubChapters } from "@/components/edition/edition-view";
import { FREE_CHAPTER } from "@/content/editions";
import { isKinAnswer } from "@/content/questions/kin";
import { isRecipeAnswer } from "@/content/questions/recipe";
import type { MyFamily } from "@/lib/auth/store";
import { can, type FamilyRole } from "@/lib/authz";
import { blockProgress, familyRefByToken, getFamilyByToken, getFamilyStore, memberLinkToken, type FamilyView, type StorySummary } from "@/lib/db/access";
import { photoUrls } from "@/lib/db/photos";
import { flag } from "@/lib/flags";
import { designV3For } from "@/lib/flags/preview";
import { distinctBooks, editionOfOwned, usesEditions, type OwnedBook } from "@/lib/payments/books";
import { newBookDiscount } from "@/lib/payments/second-book";
import { ownedBooks, paidBooksByRegion, paymentsV2 } from "@/lib/payments/server";
import { otherRegionBooks, type RemoteBook } from "@/lib/regions/peer-server";
import { entityPhotoPath } from "@/lib/tree";

export type AccountBookProgress =
  /** Версия книги куплена: «Глава 3 из 5» (number — глава, на которой остановились; done — рассказаны все главы) */
  | { kind: "chapters"; number: number; total: number; done: boolean }
  /** Режим версий, книга ещё не куплена: бесплатная глава «Корни» — начата или нет */
  | { kind: "free"; started: boolean }
  /** Книга без версии: «Начато глав: 3 из 8» */
  | { kind: "blocks"; started: number; total: number };

/** Книга в листе переключения: чья она и куда вести. */
export interface AccountBookBrief {
  familyId: string;
  /** Название книги */
  name: string;
  role: FamilyRole;
  /** Личная ссылка участника (/f/<token>); null — ссылки сейчас нет: ведём в /account/books/<familyId> */
  token: string | null;
  /** null — книгу не удалось прочитать (показываем название) */
  storyteller: { name: string; photoUrl: string | null } | null;
}

export interface AccountBook extends AccountBookBrief {
  progress: AccountBookProgress | null;
  /** Право оплаты (владелец): только ему показываем покупки и тариф */
  canPay: boolean;
  /** Оплачена ли книга; null — у аккаунта нет права оплаты этой книги */
  paid: boolean | null;
}

export interface NewBookStart {
  /** Куда ведёт «Начать новую книгу» */
  href: string;
  /** Книга-плательщик; null — своей книги ещё нет */
  payerFamilyId: string | null;
  /** true — новая книга точно выйдет со скидкой «вторая книга»; иначе скидку не обещаем */
  discount: boolean;
}

export interface AccountBooks {
  /** Новые сверху, как в кабинете сейчас */
  books: AccountBook[];
  /** Книги той же почты в других регионах (regions_v1): без рассказчика и прогресса — регион их не отдаёт */
  elsewhere: RemoteBook[];
  /** Сколько книг оплатил аккаунт: книги, где он владелец, во всех регионах */
  paidBooks: number;
  newBook: NewBookStart;
}

/** Кто смотрит: ответ requireAccount() / currentAccount(). */
export interface AccountViewer {
  accountId: string;
  service: { myFamilies(accountId: string): Promise<MyFamily[]>; emailHmacOf(accountId: string): Promise<string | null> };
}

export function booksNavOn(): boolean {
  return flag("books_nav");
}

// ── чистые правила ──

/** Рассказы, по которым считается прогресс, — как на хабе книги: ответы рецепта и вопросов родных главой не считаются. */
function coveredBlocks(stories: readonly StorySummary[], storytellerId: string) {
  return blockProgress(
    stories.filter((s) => s.status !== "skipped" && !isRecipeAnswer(s.question_id) && !isKinAnswer(s.question_id)),
    storytellerId,
  );
}

/** Прогресс книги; editions — включён ли у семьи режим версий (book_editions и payments_v2). */
export function accountBookProgress(stories: readonly StorySummary[], storytellerId: string, owned: readonly OwnedBook[], editions: boolean): AccountBookProgress {
  const { covered, done, total } = coveredBlocks(stories, storytellerId);
  if (!editions || !usesEditions(owned)) return { kind: "blocks", started: done, total };
  const edition = editionOfOwned(owned);
  if (!edition) return { kind: "free", started: covered.includes(FREE_CHAPTER) };
  const hub = hubChapters(edition, covered);
  return { kind: "chapters", number: hub.number, total: hub.total, done: hub.chapters.every((c) => c.state === "done") };
}

const allows = (accountId: string, b: MyFamily, action: "read" | "pay") =>
  can({ kind: "member", familyId: b.family_id, role: b.role, accountId, fresh: false }, { action, family: { id: b.family_id } }) === "ok";

/** Плательщик новой книги: самая новая из книг, за которые аккаунт вправе платить (books — новые сверху). */
export function newBookPayer<B extends Pick<AccountBook, "canPay">>(books: readonly B[]): B | null {
  return books.find((b) => b.canPay) ?? null;
}

// ── чтение ──

interface Loaded {
  row: MyFamily;
  view: FamilyView | null;
  brief: AccountBookBrief;
}

/** Путь к фото рассказчика — то же, что на хабе: сначала с древа (#414), иначе со /start. */
async function photoPath(view: FamilyView): Promise<string | null> {
  const st = view.storyteller;
  if (!st) return null;
  return (await entityPhotoPath(view.family.id, st.entity_id).catch(() => null)) ?? st.photo_url ?? null;
}

async function loadBooks(me: AccountViewer): Promise<Loaded[]> {
  const rows = (await me.service.myFamilies(me.accountId)).filter((b) => allows(me.accountId, b, "read"));
  const read = await Promise.all(
    rows.map(async (row) => {
      const [view, token] = await Promise.all([
        getFamilyStore().getFamilyById(row.family_id).catch((e: unknown) => {
          console.warn("[my-books] книга не прочиталась:", e instanceof Error ? e.message.slice(0, 80) : "ошибка");
          return null;
        }),
        memberLinkToken(row.family_id, me.accountId).catch(() => null),
      ]);
      return { row, view, token, photo: view ? await photoPath(view) : null };
    }),
  );
  const urls = await photoUrls(read.map((r) => r.photo)).catch((): Record<string, string> => ({}));
  return read.map(({ row, view, token, photo }) => ({
    row,
    view,
    brief: {
      familyId: row.family_id,
      name: row.name,
      role: row.role,
      token,
      storyteller: view?.storyteller ? { name: view.storyteller.name, photoUrl: (photo && urls[photo]) || null } : null,
    },
  }));
}

/** Книга, открытая по ссылке, — для полоски «Книга: … ▾» и вопроса перед записью. */
export type CurrentBook = Pick<AccountBookBrief, "familyId" | "name" | "storyteller">;

/**
 * Р2б: показывать ли этой книге новую навигацию — books_nav и design_v3 (окружение, `families.labs`, предпросмотр). Флаг
 * выключен всем — ответ сразу, без запроса к базе. Ссылка не подошла, сбой — null: страница как без флага.
 */
export const bookNavFamily = cache(async (token: string): Promise<{ id: string } | null> => {
  if (!booksNavOn()) return null;
  try {
    const ref = await familyRefByToken(token);
    if (!ref || !flag("books_nav", { familyId: ref.id, labs: ref.labs }) || !(await designV3For(ref))) return null;
    return { id: ref.id };
  } catch (e) {
    unstable_rethrow(e);
    return null;
  }
});

/** Чья книга открыта: рассказчик с фото. Одно чтение на запрос, даже если зовут полоска и вопрос. */
export const currentBook = cache(async (token: string): Promise<CurrentBook | null> => {
  try {
    const view = await getFamilyByToken(token);
    if (!view) return null;
    const st = view.storyteller;
    const photo = await photoPath(view);
    const url = photo ? (await photoUrls([photo]).catch((): Record<string, string> => ({})))[photo] : null;
    return { familyId: view.family.id, name: view.family.name, storyteller: st ? { name: st.name, photoUrl: url ?? null } : null };
  } catch (e) {
    unstable_rethrow(e);
    return null;
  }
});

/** Лист переключения книг. Флаг books_nav выключен — null. */
export async function accountBookList(me: AccountViewer): Promise<AccountBookBrief[] | null> {
  if (!booksNavOn()) return null;
  return (await loadBooks(me)).map((b) => b.brief);
}

/** Всё для страницы «Мои книги». Флаг books_nav выключен — null: страница остаётся прежней. */
export async function accountBooks(me: AccountViewer): Promise<AccountBooks | null> {
  if (!booksNavOn()) return null;
  const [loaded, elsewhere] = await Promise.all([
    loadBooks(me),
    me.service
      .emailHmacOf(me.accountId)
      .then((h) => (h ? otherRegionBooks(h) : []))
      .catch((): RemoteBook[] => []),
  ]);
  const owned = await Promise.all(loaded.map((b) => ownedBooks(b.row.family_id)));
  const books = loaded.map(({ row, view, brief }, i): AccountBook => {
    const canPay = allows(me.accountId, row, "pay");
    const st = view?.storyteller;
    const editions = Boolean(view) && paymentsV2() && flag("book_editions", { familyId: row.family_id, labs: view!.family.labs ?? null });
    return {
      ...brief,
      progress: view && st ? accountBookProgress(view.stories, st.id, owned[i]!, editions) : null,
      canPay,
      paid: canPay ? distinctBooks(owned[i]!) > 0 : null,
    };
  });
  const here = books.reduce((sum, b, i) => sum + (b.canPay ? distinctBooks(owned[i]!) : 0), 0);
  const known = new Set(books.map((b) => b.familyId));
  const mineElsewhere = elsewhere.filter((b) => b.status === "active" && !known.has(b.id) && allows(me.accountId, { family_id: b.id, name: b.name, role: b.role, created_at: "" }, "pay"));
  const [there, newBook] = await Promise.all([
    paidBooksByRegion(mineElsewhere.map((b) => ({ familyId: b.id, region: b.region }))).catch(() => 0),
    newBookStart(me, books),
  ]);
  return { books, elsewhere, paidBooks: here + there, newBook };
}

/** «Начать новую книгу»: ссылка с плательщиком, как у «Создать ещё книгу» сейчас, и правда ли будет скидка (считаем по аккаунту). */
export async function newBookStart(me: AccountViewer, books: readonly Pick<AccountBook, "familyId" | "token" | "canPay">[]): Promise<NewBookStart> {
  const payer = newBookPayer(books);
  if (!payer?.token) return { href: "/start", payerFamilyId: null, discount: await newBookDiscount(me, null) };
  return { href: `/start?from=${payer.token}`, payerFamilyId: payer.familyId, discount: await newBookDiscount(me, payer.familyId) };
}
