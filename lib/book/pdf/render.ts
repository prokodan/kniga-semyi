// Рендер книги в PDF (I5). Два прохода: первый узнаёт страницы глав и их число, второй печатает
// оглавление с номерами (вёрстка не меняется: номера занимают то же место, что «·»).
import { createElement, type ReactElement } from "react";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { BookDocument, type BookSize, type PageCollector, type PageMap } from "./document";
import { BookDocumentV3 } from "./document-v3";
import { missingKorean, primeBookFonts, registerBookFonts } from "./fonts";
import { primeV3Fonts, registerV3Fonts } from "./fonts-v3";
import { composeBook, isBookChapter, piecesText, type BookInput, type BookModel } from "./model";
import { composeAnyBook, type AnyBookModel } from "./any";
import { BookDocumentAny } from "./document-any";
import { anySpots, bookSpots, loadPhotos, placePhotos, type PagePhoto } from "./photos";
import { printable } from "./print-text";

export interface RenderedBook {
  pdf: Buffer;
  pageCount: number;
  /** Единиц оглавления: рассказы вне глав + готовые главы сборщика (ответ сборки считает главы-разделы — `sections`) */
  chapters: number;
  /**
   * #623 (флаг book_assembler): главы-разделы книги — раздел карты жизни (готовая глава сборщика или его рассказы) одна
   * глава, рассказ без раздела — сам себе глава. То же число, что «Готово для книги: N глав» экрана книги (#558).
   */
  sections: number;
  /** #623: рассказов в книге — и вошедших в главы сборщика, и напечатанных отдельно */
  stories: number;
  /** Корейские слоги, которых нет в подмножестве шрифта (пропадут в PDF) — для лога */
  missingKorean: string[];
  ms: number;
}

function doc(props: Parameters<typeof BookDocument>[0], design?: BookInput["design"]): ReactElement<DocumentProps> {
  // Д4b: вид v3 — только при флаге design_v3 (input.design); без него — прежний документ, байт в байт
  return createElement(design === "v3" ? BookDocumentV3 : BookDocument, props) as unknown as ReactElement<DocumentProps>;
}

export async function renderBook(raw: BookInput, opts: { fontsDir?: string; /** #452: формат листа; не задан — A5, как всегда */ size?: BookSize } = {}): Promise<RenderedBook> {
  const started = Date.now();
  const input = printable(raw); // Ф2 (#2113): знаки, которых нет в шрифтах, — печатаемыми
  registerBookFonts(opts.fontsDir);
  await primeBookFonts(); // #641: «І» не теряет юникод после книги с «Ы»
  if (input.design === "v3") {
    registerV3Fonts(opts.fontsDir);
    await primeV3Fonts();
  }
  // Л2c (флаг book_any_lang): книга на любом языке — свой документ; прежние пары сюда не попадают (input.any не задан)
  if (input.any) return renderAnyBook({ ...input, any: input.any }, opts.size ?? "A5", started, opts.fontsDir);
  const book = composeBook(input);
  if (book.chapters.length === 0 && book.sections.length === 0) throw new Error("В книге пока нет готовых глав");
  // Ф2 (#1614): тела всех рассказчиков (у книги одного рассказчика — одно, сама книга)
  const bodies = [book, ...(book.parts ?? [])];

  const pages: PageMap = {};
  let total = 0;
  const collect: PageCollector = {
    mark: (id, n) => {
      pages[id] = Math.min(pages[id] ?? n, n); // fixed-метка повторяется на всех страницах главы
    },
    page: (n, t) => {
      total = Math.max(total, t ?? n);
    },
  };
  const size = opts.size ? { size: opts.size } : {};
  // Ф3 (#2170): фото глав — только вид v3; нет ни одного — документ получает то же, что раньше
  const pics = input.design === "v3" && input.photos?.length ? await loadPhotos(placePhotos(input.photos, bookSpots(book, input.narrators?.[0]?.id))) : null;
  const photos = pics?.size ? { photos: pics } : {};
  await renderToBuffer(doc({ book, collect, ...size, ...photos }, input.design));
  const pdf = await renderToBuffer(doc({ book, pages, ...size, ...photos }, input.design));

  // Хангыль ищем во всех текстах: после #97 он печатается и внутри русского («고맙습니다»).
  const koText =
    bodies.flatMap((b) => b.chapters).map((c) => [c.title, c.titleKo, c.quote, c.quoteKo, c.textRu, c.textKo].join(" ")).join(" ") +
    ` ${book.storyteller.name} ${book.storyteller.name_ko ?? ""}` +
    // Ф2 (#1614): подписи частей «Рассказывает …» по-корейски
    [book.narrator, ...(book.parts ?? []).map((p) => p.caption)].map((c) => ` ${c?.ko ?? ""}`).join("") +
    ` ${treeKoText(book.tree)}` +
    // #464: главы-разделы — русский текст, перевод главы и переводы историй внутри неё
    bodies
      .flatMap((b) => b.sections)
      .map((x) => ` ${x.ru.title ?? ""} ${x.ru.epigraph ?? ""} ${piecesText(x.ru.pieces)} ${x.second ? `${x.second.title ?? ""} ${x.second.epigraph ?? ""} ${piecesText(x.second.pieces)}` : ""} ${x.secondStories.map((t) => `${t.title} ${t.text}`).join(" ")}`)
      .join("") +
    // волна 3a: корейские эквиваленты во вставке «Слова нашей семьи» и её заголовок
    ` ${book.inserts.words.map((w) => w.equivalents.ko ?? "").join(" ")} ${book.inserts.words.length ? "우리 가족의 말" : ""} ${book.inserts.behest ? "당부" : ""}` +
    // #545 / #548: значения слов по-корейски и переводы «Наказа»
    ` ${book.inserts.words.map((w) => w.meanings?.ko ?? "").join(" ")} ${(book.inserts.behest?.translations ?? []).map((t) => t.ko ?? "").join(" ")}` +
    // #452: «Рецепт семьи» по-корейски (заголовок, подписи, перевод)
    ` ${(book.inserts.recipes ?? []).map((r) => (r.tr.ko ? `우리 집 요리법 만든 사람 재료 만드는 법 이야기 속 말 그대로 ${r.tr.ko.dish ?? ""} ${r.tr.ko.cook ?? ""} ${r.tr.ko.ingredients.join(" ")} ${r.tr.ko.steps.join(" ")}` : "")).join(" ")}` +
    // #340: докупленный корейский — та же проверка подмножества шрифта
    book.extras.flatMap((p) => (p.lang === "ko" ? p.chapters.map((c) => ` ${c.title} ${c.quote ?? ""} ${c.text}`) : [])).join("") +
    captionText(pics);
  return {
    pdf,
    pageCount: total || countPages(pdf),
    // #464: глава-раздел считается одной главой (её истории отдельно не печатаются)
    chapters: bodies.reduce((n, b) => n + b.chapters.length + b.sections.length, 0),
    // #623: одна цифра глав с флагом book_assembler — главы-разделы; какую из двух отдать в ответе сборки, решает buildBook
    // Ф2 (#1614): у каждого рассказчика свои главы — «Детство» двух рассказчиков — две главы
    sections: bodies.reduce((n, b) => n + new Set([...b.sections.map((x) => x.block as string), ...b.chapters.map((c) => c.block ?? `story:${c.id}`)]).size, 0),
    stories: bodies.reduce((n, b) => n + b.chapters.length + b.sections.reduce((k, x) => k + x.storyIds.length, 0), 0),
    missingKorean: missingKorean(koText, opts.fontsDir),
    ms: Date.now() - started,
  };
}

/** Л2c: книга на любых 1–2 языках — два прохода, как у прежней (номера страниц в содержании). */
async function renderAnyBook(input: BookInput & { any: NonNullable<BookInput["any"]> }, size: BookSize, started: number, fontsDir?: string): Promise<RenderedBook> {
  const book: AnyBookModel = composeAnyBook(input);
  if (book.chapters.length === 0) throw new Error("В книге пока нет готовых глав");
  const pages: PageMap = {};
  let total = 0;
  const collect: PageCollector = {
    mark: (id, n) => {
      pages[id] = Math.min(pages[id] ?? n, n);
    },
    page: (n, t) => {
      total = Math.max(total, t ?? n);
    },
  };
  // Ф3 (#2170): фото глав — как у прежней книги v3
  const pics = book.v3 && input.photos?.length ? await loadPhotos(placePhotos(input.photos, anySpots(book.chapters, input.any.narrators))) : null;
  const photos = pics?.size ? { photos: pics } : {};
  const el = (p: Parameters<typeof BookDocumentAny>[0]) => createElement(BookDocumentAny, p) as unknown as ReactElement<DocumentProps>;
  await renderToBuffer(el({ book, collect, size, ...photos }));
  const pdf = await renderToBuffer(el({ book, pages, size, ...photos }));
  const text = book.chapters.flatMap((c) => c.bodies.map((b) => `${b.heading} ${b.title ?? ""} ${b.epigraph ?? ""} ${piecesText(b.pieces)}`)).join(" ");
  return {
    pdf,
    pageCount: total || countPages(pdf),
    chapters: book.chapters.length,
    sections: book.chapters.length,
    stories: input.stories.filter(isBookChapter).length,
    missingKorean: missingKorean(`${text} ${book.storyteller.name_ko ?? ""}${captionText(pics)}`, fontsDir),
    ms: Date.now() - started,
  };
}

/** Ф3: описания фото — та же проверка подмножества корейского шрифта */
const captionText = (photos: ReadonlyMap<string, PagePhoto> | null): string => [...(photos?.values() ?? [])].map((p) => ` ${p.captions.join(" ")}`).join("");

/** #415: корейское на страницах древа — подписи рядов, имена, «лесенка» */
function treeKoText(tree: BookModel["tree"]): string {
  if (!tree) return "";
  const rows = [...tree.core.rows, ...tree.branches.flatMap((b) => b.rows)];
  return [
    ...rows.flatMap((r) => [r.second ?? "", ...r.units.flat().map((p) => p.nameKo ?? "")]),
    ...tree.core.narrator.unit.map((p) => p.nameKo ?? ""),
    tree.core.narrator.second ?? "",
    tree.core.children?.second ?? "",
    ...(tree.core.children?.list ?? []).flatMap((c) => c.unit.map((p) => p.nameKo ?? "")),
    tree.ladder?.second ?? "",
    "우리 가족",
  ].join(" ");
}

/** Запасной счёт страниц по объектам /Type /Page. */
export function countPages(pdf: Buffer): number {
  return (pdf.toString("latin1").match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length;
}
