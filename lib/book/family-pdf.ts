import "server-only";
// Р4б (флаги family_names и family_tree, docs/v3/ROD.md §3.2, §4, §5): галочка «Добавить древо семьи» — та же книга, но с древом
// из всех книг владельца, снимок на дату сборки.
//
// Это ОТДЕЛЬНЫЙ файл, а не новый вид обычного PDF. Обычный PDF открывает любой, у кого есть ссылка семьи: положи мы туда
// древо семьи — соавтор или рассказчик прочитал бы имена из книг, куда его не звали. Поэтому:
//   • собрать и открыть может только владелец этой книги, и проверяем мы здесь, а не на экране;
//   • обычный PDF, строка books, хэш состава и фоновое задание не меняются ни на байт;
//   • готовый файл сам не меняется никогда: новый появится, только если владелец соберёт его снова.
// Рядом с файлом лежит карточка: дата, страницы и книги, вошедшие в древо. Имён в ней и в логах нет.
import type { MyFamily } from "@/lib/auth/store";
import { familyTreeBooks } from "@/lib/account/family-tree";
import { BUCKETS } from "@/lib/db";
import { getBytes } from "@/lib/db/storage/types";
import { objectStoreOrNull } from "@/lib/db/storage/server";
import { flag } from "@/lib/flags";
import { treeForBook } from "@/lib/tree/book";
import { familyLayer, type LayerViewer } from "@/lib/tree/family-layer";
import { BookBusyError, bookHead, composeInput, isBuilding, latestBook, loadSource, spelled } from "./build";
import { renderBook } from "./pdf/render";

/** Имя файла при скачивании */
export const FAMILY_PDF_NAME = "kniga-semyi-drevo.pdf";

export interface FamilyPdfFile {
  /** Когда собран: на эту дату и древо */
  at: string;
  pages: number;
}
interface Card extends FamilyPdfFile {
  /** Книги, чьи люди напечатаны в древе */
  books: string[];
}

export type FamilyPdfResult =
  /** left — названия книг владельца, которых в древе нет: не связаны с этой или не прочитались */
  | ({ kind: "ready"; left: string[] } & FamilyPdfFile)
  /** Ни одна другая книга с этой не связана — древо вышло бы таким же, как у книги */
  | { kind: "unlinked" }
  | { kind: "forbidden" };

const memory = ((globalThis as { __familyPdfMemory?: Map<string, Uint8Array> }).__familyPdfMemory ??= new Map());
const said = (e: unknown) => (e instanceof Error ? e.message.slice(0, 120) : "ошибка"); // i18n-ok: только в лог
/** В папке книги: шифруется и удаляется вместе с ней. id аккаунта — чтобы файл прежнего владельца не достался новому */
const pathOf = (me: LayerViewer, familyId: string, ext: "pdf" | "json") => `${familyId}/family-tree-${me.accountId}.${ext}`;

async function write(path: string, bytes: Uint8Array, contentType: string): Promise<void> {
  const store = objectStoreOrNull();
  if (store) await store.put(BUCKETS.books, path, bytes, { contentType, upsert: true });
  else memory.set(path, bytes);
}

/** Книги владельца, если этот человек — владелец открытой книги и других книг у него хотя бы одна. Иначе null. */
async function ownBooks(me: LayerViewer | null, familyId: string): Promise<MyFamily[] | null> {
  if (!me || !flag("family_names")) return null;
  const mine = await familyTreeBooks(me); // family_tree выключен — пусто
  return mine.length > 1 && mine.some((f) => f.family_id === familyId) ? mine : null;
}

/** Карточка готового файла — если его можно открыть этому человеку сейчас. */
async function cardOf(me: LayerViewer, familyId: string): Promise<Card | null> {
  const store = objectStoreOrNull();
  const path = pathOf(me, familyId, "json");
  const bytes = store ? (await getBytes(store, BUCKETS.books, path))?.bytes : memory.get(path);
  if (!bytes) return null;
  const card = JSON.parse(new TextDecoder().decode(bytes)) as Card;
  // книгу из древа отдали другому человеку, и сюда её владельца больше не звали — её людей не показываем. Удалённая книга (владельца
  // нет) готовый файл не меняет: ROD.md §5
  const mine = new Set((await me.service.myFamilies(me.accountId)).map((f) => f.family_id));
  for (const id of card.books) if (!mine.has(id) && (!me.service.bookOwner || (await me.service.bookOwner(id)) !== null)) return null;
  return card;
}

/** Что показать на экране книги. null — галочки нет: флаги, не владелец или книга у него одна. */
export async function familyPdfState(me: LayerViewer | null, familyId: string): Promise<{ file: FamilyPdfFile | null } | null> {
  try {
    if (!me || !(await ownBooks(me, familyId))) return null;
    const card = await cardOf(me, familyId).catch((e: unknown) => (console.warn(`[family-pdf] ${familyId.slice(0, 8)}: карточка не прочиталась — ${said(e)}`), null));
    return { file: card && { at: card.at, pages: card.pages } };
  } catch (e) {
    console.warn(`[family-pdf] ${familyId.slice(0, 8)}: галочка не показана — ${said(e)}`);
    return null;
  }
}

class Unlinked extends Error {}

/** Собрать книгу с древом семьи. Обычную книгу не трогает; сбой — исключение, прежний файл остаётся. */
export async function buildFamilyPdf(me: LayerViewer | null, familyId: string, o: { origin: string }): Promise<FamilyPdfResult> {
  const mine = await ownBooks(me, familyId);
  const raw = me && mine ? await loadSource(familyId) : null;
  if (!me || !mine || !raw) return { kind: "forbidden" };
  const book = await latestBook(familyId);
  if (isBuilding(book)) throw new BookBusyError();
  const { src, spell } = await spelled(raw);
  const at = new Date().toISOString();
  let books: string[] = [];
  try {
    const { input } = await composeInput(src, spell, familyId, {
      origin: o.origin,
      ...bookHead(src, book),
      tree: async ({ langs, viewer }) => {
        const layer = await familyLayer(me, familyId, { viewer, opened: "all" });
        books = [...new Set(Object.values(layer?.cards ?? {}).flatMap((c) => c.books.map((b) => b.familyId)))];
        const tree = layer && books.length > 1 ? treeForBook(layer.model, langs, { family: { asOf: at } }) : null;
        if (!tree) throw new Unlinked();
        return tree;
      },
    });
    const { pdf, pageCount: pages } = await renderBook(input);
    await write(pathOf(me, familyId, "pdf"), pdf, "application/pdf");
    await write(pathOf(me, familyId, "json"), new TextEncoder().encode(JSON.stringify({ at, pages, books } satisfies Card)), "application/json");
    console.info(`[family-pdf] ${familyId.slice(0, 8)}: книг в древе ${books.length}, ${pages} стр., ${Math.round(pdf.length / 1024)} КБ`);
    return { kind: "ready", at, pages, left: mine.filter((f) => !books.includes(f.family_id)).map((f) => f.name) };
  } catch (e) {
    if (e instanceof Unlinked) return { kind: "unlinked" };
    throw e;
  }
}

/** Готовый файл: подписанная ссылка на час или байты из памяти. null — файла нет или он не этого человека. */
export async function openFamilyPdf(me: LayerViewer | null, familyId: string, o: { download?: boolean } = {}): Promise<{ url: string } | { pdf: Uint8Array } | null> {
  if (!me || !(await ownBooks(me, familyId)) || !(await cardOf(me, familyId))) return null;
  const store = objectStoreOrNull();
  const path = pathOf(me, familyId, "pdf");
  if (store) return { url: await store.signGet(BUCKETS.books, path, 60 * 60, o.download ? { downloadName: FAMILY_PDF_NAME } : undefined) };
  const pdf = memory.get(path);
  return pdf ? { pdf } : null;
}
