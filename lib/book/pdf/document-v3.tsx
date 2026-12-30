// Д4b (флаг design_v3): документ книги в стиле v3 «Голос в доме» — docs/design/v3/README.md §1–§3, макет «PDF · разворот A5»
// (docs/design/v3/source/Product.html, screens/product-1440.jpg). Состав и порядок частей — те же, что у ./document.tsx
// (обложка → оглавление → древо → главы → «Слова внукам» → «Слова нашей семьи» → другие языки → «Наказ внукам» → выходные
// данные); меняется только вид. Флаг выключен — этот файл не используется, книга печатается ./document.tsx байт в байт.
//
// Вид: Cormorant Garamond (кириллица и казахские буквы), корейский — Noto Serif KR; номер главы крупно — печатью (seal) на
// первом языке и нефритом (jade) на втором; колонтитулы прописными вразрядку («КНИГА СЕМЬИ · ДЕТСТВО», на корейской
// странице «어린 시절 · 우리 이야기»); QR голоса у каждой главы; обложка — эмблема «Книга семьи», «Семья <фамилия>», внизу
// мелко memoroots. Текст не мельче 10 pt (кроме подписей в карточках древа — как сейчас). Поля A5 — как сейчас (./theme PAGE).
import { Fragment, type ReactNode } from "react";
import { Document, G, Image, Page, Path, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import QRCode from "qrcode";
import type { BookChapter, BookModel, BookTree, BookTreePerson, BookTreeRow, ExtraChapter, ExtraPart, NarratorBody, NarratorCaption, NarratorPart, SecondLang, SectionBody, SectionChapter } from "./model";
import { INSERT_KEY, paragraphs } from "./model";
import { BEHEST_TITLE } from "../level/behest";
import { WORDS_TITLE, wordLine } from "../level/words";
import { RECIPE_LABELS, RECIPE_TITLE, RECIPES_TITLE, recipeAnchor, type RecipeCard, type RecipeTr } from "../level/recipe";
import { KIN_LEAD, KIN_TITLE, kinAsker } from "../level/kin";
import type { BookLang } from "@/lib/types";
import type { ChapterPiece } from "../chapters";
import { chapterVoiceCaption, voiceCaption, type NarratorGender } from "../narrator";
import type { BookDocumentProps, BookSize, PageMap } from "./document";
import { EMBLEM, MEMOROOTS, type BrandMark } from "./brand";
import { coverFamilyLine, coverFontSize } from "./cover-v3";
import { FAMILY_V3, FAMILY_V3_KO, FAMILY_V3_SMALL } from "./fonts-v3";
import { ChapterPhoto, wholeQuote } from "./photo-view";
import { QR_ROW, quoteRoom, textHeight, type PagePhoto, type PhotoPages } from "./photos";
import { COLOR_V3 as C, PAGE_V3 as PAGE, TYPE_V3 as T } from "./theme-v3";
import { branchTitle, familyTreeNote, treeNote } from "./tree-note";

/** Выходные данные v3 (README §7: футер — memoroots и help@memoroots.com) */
export const COLOPHON_V3 = { brand: "memoroots", site: "memoroots.com", help: "help@memoroots.com" } as const;

/** Высота листа, pt — как в ./document.tsx (номер страницы на 43 pt выше нижнего края). */
const SHEET_H: Record<BookSize, number> = { A5: 595.28, A4: 841.89 };
type Sized = { size?: BookSize };
type Collect = BookDocumentProps["collect"];

const s = StyleSheet.create({
  page: {
    backgroundColor: C.paper,
    color: C.walnut,
    fontFamily: FAMILY_V3,
    fontSize: T.body,
    lineHeight: T.leading,
    paddingTop: PAGE.top,
    paddingBottom: PAGE.bottom,
    paddingHorizontal: PAGE.side,
  },
  header: {
    position: "absolute",
    top: 24,
    left: PAGE.side,
    right: PAGE.side,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: T.head,
    lineHeight: 1.2,
    fontWeight: 700,
    color: C.muted,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  footer: {
    position: "absolute",
    top: 550, // от верха, как в ./document.tsx: с bottom react-pdf 4.x уводит динамический текст за страницу
    left: PAGE.side,
    right: PAGE.side,
    textAlign: "center",
    fontSize: T.folio,
    lineHeight: 1,
    color: C.muted,
  },
  number: { fontSize: T.number, lineHeight: 1, color: C.seal, marginBottom: 6 },
  h1: { fontSize: T.title, fontWeight: 700, lineHeight: 1.2 },
  h1second: { fontSize: 13, color: C.inkSoft, lineHeight: 1.4, marginTop: 3 },
  kicker: { fontSize: T.kicker, fontWeight: 700, letterSpacing: 1.2, color: C.sealDark, textTransform: "uppercase", lineHeight: 1.3 },
  rule: { width: 40, height: 1, backgroundColor: C.copper, marginVertical: 14 },
  para: { marginBottom: 7, textAlign: "justify" },
  ko: { fontFamily: FAMILY_V3_KO, fontSize: T.bodyKo, lineHeight: T.leadingKo },
  paraKo: { marginBottom: 7 },
  quote: { borderLeftWidth: 2, borderLeftColor: C.seal, paddingLeft: 10, marginBottom: 12 },
  small: { fontSize: 10, color: C.muted, lineHeight: 1.4 },
});

/** Шрифт текста второго языка: корейский — Noto Serif KR; казахский — Cormorant, как русский. */
function fontOf(lang: SecondLang | null): string[] {
  return lang === "ko" ? FAMILY_V3_KO : FAMILY_V3;
}

const SECOND_LABEL: Record<SecondLang, { kicker: string; colophon: string; own: string }> = {
  ko: { kicker: "по-корейски", colophon: "на корейский", own: "한국어" },
  kk: { kicker: "по-казахски", colophon: "на казахский", own: "Қазақша" },
};

const EXTRA_LABEL: Record<SecondLang, { own: string; name: string; prep: string }> = {
  ko: { own: "한국어", name: "корейский", prep: "корейском" },
  kk: { own: "Қазақша", name: "казахский", prep: "казахском" },
};

/** Строка второго языка на обложке: ko — как сейчас «우리 가족 이야기»; kk — «Отбасы кітабы» (как печать обложки сейчас, #415, на вычитку #295) */
const COVER_SECOND: Record<SecondLang, string> = { ko: "우리 가족 이야기", kk: "Отбасы кітабы" };

/** Правая часть колонтитула страницы второго языка: ko — «우리 이야기» (как сейчас), kk — самоназвание языка */
const HEAD_SECOND: Record<SecondLang, string> = { ko: "우리 이야기", kk: "Қазақша" };

const BRAND_HEAD = "Книга семьи";

const extraKey = (lang: SecondLang, id: string) => `${lang}:${id}`;

// ---------------- знаки и QR ----------------

/** Знак бренда векторно (контуры из public/brand, ./brand.ts). */
function Mark({ mark, width, color }: { mark: BrandMark; width: number; color: string }) {
  const [, , w, h] = mark.viewBox.split(/\s+/).map(Number);
  return (
    <Svg width={width} height={(width * h!) / w!} viewBox={mark.viewBox}>
      <G transform={mark.transform}>
        {mark.paths.map((d, i) => (
          <Path key={i} d={d} fill={color} />
        ))}
      </G>
    </Svg>
  );
}

/** QR векторно — как в ./document.tsx: чёткий при печати. */
function QrMark({ text, size }: { text: string; size: number }) {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = qr.modules.size;
  const margin = 2;
  let d = "";
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (qr.modules.get(x, y)) d += `M${x + margin} ${y + margin}h1v1h-1z`;
    }
  }
  const box = n + margin * 2;
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${box} ${box}`}>
      <Path d={d} fill={C.walnut} />
    </Svg>
  );
}

/** QR голоса (макет: код и подпись «голос главы» рядом); подпись — по полу рассказчика (#415). */
function VoiceBox({ url, gender, ko, caption }: { url: string; gender: NarratorGender; ko: boolean; caption?: string }) {
  return (
    <View
      wrap={false}
      style={{ flexDirection: "row", alignItems: "center", gap: 12, borderTopWidth: 0.75, borderBottomWidth: 0.75, borderColor: C.line, paddingVertical: 8, marginTop: 2, marginBottom: 16 }}
    >
      <View style={{ backgroundColor: C.paper, padding: 2 }}>
        <QrMark text={url} size={64} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: 700, fontSize: 12, lineHeight: 1.3 }}>{caption ?? voiceCaption(gender)}</Text>
        {ko && <Text style={{ fontFamily: FAMILY_V3_KO, fontSize: 10, color: C.inkSoft, lineHeight: 1.5 }}>목소리로 직접 들어 보세요</Text>}
        <Text style={{ ...s.small, marginTop: 2 }}>Наведите камеру телефона на код</Text>
      </View>
    </View>
  );
}

// ---------------- страница ----------------

interface Head {
  left: string;
  right: string;
  /** Шрифт колонтитула (корейская страница — Noto Serif KR) */
  font?: string[];
}

function RunningHead({ head }: { head: Head }) {
  return (
    <View style={{ ...s.header, ...(head.font ? { fontFamily: head.font } : {}) }} fixed>
      <Text>{head.left}</Text>
      <Text>{head.right}</Text>
    </View>
  );
}

function Folio({ collect, size = "A5" }: { collect?: Collect } & Sized) {
  return (
    <Text
      style={size === "A5" ? s.footer : { ...s.footer, top: s.footer.top + SHEET_H[size] - SHEET_H.A5 }}
      fixed
      render={({ pageNumber, totalPages }) => {
        collect?.page(pageNumber, totalPages);
        return `${pageNumber}`;
      }}
    />
  );
}

/** Невидимая fixed-метка первого прохода — как в ./document.tsx: страница начала части для оглавления. */
function PageMark({ id, collect }: { id: string; collect?: Collect }) {
  if (!collect) return null;
  return (
    <Text
      fixed
      style={{ position: "absolute", top: 4, left: 4, fontSize: 1, lineHeight: 1, color: C.paper }}
      render={({ pageNumber }) => {
        collect.mark(id, pageNumber);
        return ".";
      }}
    />
  );
}

function BookPage({ head, collect, size = "A5", children }: Sized & { head: Head; collect?: Collect; children: ReactNode }) {
  return (
    <Page size={size} style={s.page} wrap>
      <RunningHead head={head} />
      {children}
      <Folio collect={collect} size={size} />
    </Page>
  );
}

const pageHead = (right: string): Head => ({ left: BRAND_HEAD, right });

// ---------------- обложка ----------------

function Cover({ book, size = "A5" }: { book: BookModel } & Sized) {
  const st = book.storyteller;
  // Ф2 (#1614): у книги нескольких рассказчиков на обложке — все имена; годы — на страницах частей
  const meta = book.coverName ? "" : [book.years, st.birth_place].filter(Boolean).join(" · ");
  const family = coverFamilyLine(book.title, st.name);
  // своё название книги («Бабушкины рассказы») — строкой под фамилией; «Книга семьи Ким» уже сказано строкой «Семья Ким»
  const ownTitle = family && !/^(книга\s+семьи|семья)(?=[\s:—–-]|$)/i.test(book.title.trim()) ? book.title : null;
  const photo = Boolean(book.photo);
  return (
    <Page size={size} style={{ backgroundColor: C.linen, color: C.walnut, fontFamily: FAMILY_V3, paddingTop: 48, paddingBottom: 34, paddingHorizontal: 44 }}>
      <View style={{ alignItems: "center" }}>
        <Mark mark={EMBLEM} width={photo ? 62 : 84} color={C.seal} />
      </View>

      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontSize: coverFontSize(family ?? book.title, family ? 34 : 28, size), fontWeight: 700, textAlign: "center", lineHeight: 1.15 }}>{family ?? book.title}</Text>
        <Text style={{ fontSize: 12, fontWeight: 700, letterSpacing: 2.4, color: C.sealDark, marginTop: 10, textAlign: "center" }}>КНИГА СЕМЬИ</Text>
        {book.second && (
          <Text style={{ fontFamily: fontOf(book.second), fontSize: 12, color: C.inkSoft, marginTop: 4, textAlign: "center" }}>{COVER_SECOND[book.second]}</Text>
        )}
        {ownTitle && <Text style={{ fontStyle: "italic", fontSize: coverFontSize(ownTitle, 14, size), color: C.inkSoft, marginTop: 8, textAlign: "center" }}>{ownTitle}</Text>}
        <View style={{ ...s.rule, marginVertical: photo ? 14 : 22 }} />
        {book.photo && (
          <View style={{ padding: 5, backgroundColor: C.paper, borderWidth: 0.75, borderColor: C.line, marginBottom: 14 }}>
            {/* eslint-disable-next-line jsx-a11y/alt-text -- Image из react-pdf, не <img> */}
            <Image src={book.photo} style={{ width: 112, height: 138, objectFit: "cover" }} />
          </View>
        )}
        <Text style={{ fontSize: coverFontSize(book.coverName ?? st.name, 16, size), fontWeight: 700, textAlign: "center", lineHeight: 1.25 }}>{book.coverName ?? st.name}</Text>
        {book.second === "ko" && st.name_ko && !book.coverName && (
          <Text style={{ fontFamily: FAMILY_V3_KO, fontSize: 12, color: C.inkSoft, marginTop: 3, textAlign: "center" }}>{st.name_ko}</Text>
        )}
        {meta && <Text style={{ fontSize: 11, color: C.muted, marginTop: 5, textAlign: "center" }}>{meta}</Text>}
        {/* чат D (#850): «Литературная запись по рассказам …» — только когда она есть в книге */}
        {book.literary && <Text style={{ ...s.small, marginTop: 6, textAlign: "center", maxWidth: 280 }}>{book.literary}</Text>}
      </View>

      {/* А3 (#1552, флаг audiobook_v1): QR аудиокниги — только когда она куплена; нет — обложка как раньше */}
      {book.audiobook && (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
          <QrMark text={book.audiobook.url} size={48} />
          <Text style={{ fontSize: 8, color: C.muted, marginLeft: 8, maxWidth: 150 }}>{book.audiobook.label}</Text>
        </View>
      )}
      <View style={{ alignItems: "center" }}>
        <Mark mark={MEMOROOTS} width={74} color={C.muted} />
      </View>
    </Page>
  );
}

// ---------------- оглавление ----------------

function TocRow({ title, second, titleFont, secondFont, page }: { title: string; second?: string | null; titleFont?: string[]; secondFont?: string[]; page: number | undefined }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", marginBottom: 4 }} wrap={false}>
      <View style={{ flex: 1, paddingRight: 10 }}>
        <Text style={{ fontSize: 12, lineHeight: 1.3, ...(titleFont ? { fontFamily: titleFont } : {}) }}>{title}</Text>
        {second && <Text style={{ fontFamily: secondFont ?? FAMILY_V3, fontSize: 10, color: C.inkSoft, lineHeight: 1.35 }}>{second}</Text>}
      </View>
      <Text style={{ fontSize: 12, color: C.inkSoft, minWidth: 20, textAlign: "right" }}>{page ?? "·"}</Text>
    </View>
  );
}

function GroupLabel({ children }: { children: ReactNode }) {
  return <Text style={{ ...s.kicker, marginBottom: 3 }}>{children}</Text>;
}

/** Раздел оглавления после глав: надпись не отрывается от своих строк (раздел короткий — целиком на одной странице) */
const SectionBox = ({ children }: { children: ReactNode }) => (
  <View style={{ marginTop: 6, borderTopWidth: 0.5, borderTopColor: C.line, paddingTop: 10 }} wrap={false}>
    {children}
  </View>
);

function Toc({ book, pages }: { book: BookModel; pages: PageMap }) {
  const font = fontOf(book.second);
  const ko = book.second === "ko";
  return (
    <View>
      <Text style={s.h1}>Содержание</Text>
      {ko && <Text style={{ ...s.h1second, fontFamily: FAMILY_V3_KO }}>차례</Text>}
      <View style={s.rule} />
      {/* Ф2 (#1614): книга нескольких рассказчиков — оглавление частями «Рассказывает …»; один — как раньше */}
      {book.parts?.length ? (
        <>
          <TocPartRow caption={book.narrator!} pages={pages} />
          <TocBody body={book} font={font} pages={pages} />
          {book.parts.map((p) => (
            <View key={p.id}>
              <TocPartRow caption={p.caption} pages={pages} />
              <TocBody body={p} font={font} pages={pages} />
            </View>
          ))}
        </>
      ) : (
        <TocBody body={book} font={font} pages={pages} />
      )}
      {book.inserts.words.length > 0 && (
        <SectionBox>
          <TocRow title={WORDS_TITLE.ru} page={pages[INSERT_KEY.words]} />
        </SectionBox>
      )}
      {book.extras.map((part) => (
        <SectionBox key={part.lang}>
          <GroupLabel>
            Ещё один язык книги <Text style={{ fontFamily: fontOf(part.lang), fontWeight: 400, textTransform: "none" }}>{`· ${EXTRA_LABEL[part.lang].own}`}</Text>
          </GroupLabel>
          {part.chapters.map((ch) => (
            <TocRow key={ch.id} title={ch.title} titleFont={fontOf(part.lang)} page={pages[extraKey(part.lang, ch.id)]} />
          ))}
        </SectionBox>
      ))}
      {book.inserts.behest && (
        <SectionBox>
          <TocRow title={BEHEST_TITLE} page={pages[INSERT_KEY.behest]} />
        </SectionBox>
      )}
      {/* Д8b (флаг family_recipe_v2): «Рецепты нашей семьи» — после «Наказа», перед выходными данными */}
      {book.inserts.familyRecipes?.length ? (
        <SectionBox>
          <TocRow title={RECIPES_TITLE.ru} page={pages[INSERT_KEY.recipes]} />
        </SectionBox>
      ) : null}
      {/* В2a (флаг book_editions): «Внуки спрашивают» — после «Рецептов нашей семьи» */}
      {book.inserts.kinAsks?.length ? (
        <SectionBox>
          <TocRow title={KIN_TITLE.ru} page={pages[INSERT_KEY.kin]} />
        </SectionBox>
      ) : null}
      {/* В2b (флаг book_editions): «Голоса семьи» — после «Рецептов», перед выходными данными */}
      {book.inserts.familyVoices?.voices.length ? (
        <SectionBox>
          <TocRow title={book.inserts.familyVoices.title} page={pages[INSERT_KEY.voices]} />
        </SectionBox>
      ) : null}
    </View>
  );
}

/** Строка главы-истории: название и под ним — на втором языке */
/** Ф2 (#1614): главы и «Слова внукам» одного рассказчика в оглавлении (у книги одного рассказчика — всё оглавление глав). */
function TocBody({ body, font, pages }: { body: Pick<NarratorBody, "groups" | "legacy">; font: string[]; pages: PageMap }) {
  return (
    <>
      {body.groups.map((g) => (
        <View key={g.ru} style={{ marginBottom: 8 }} wrap={false}>
          <GroupLabel>
            {g.number && !g.section ? `Глава ${g.number} · ` : null}
            {g.ru}
            {g.ko ? <Text style={{ fontFamily: FAMILY_V3_KO, fontWeight: 400 }}>{` · ${g.ko}`}</Text> : null}
          </GroupLabel>
          {g.section && (
            <TocRow
              title={g.section.ru.title ? `Глава ${g.section.number}. ${g.section.ru.title}` : `Глава ${g.section.number}`}
              second={g.section.second?.title}
              secondFont={font}
              page={pages[g.section.key]}
            />
          )}
          {g.chapters.map((ch) => (
            <TocSecondRow key={ch.id} ch={ch} font={font} page={pages[ch.id]} />
          ))}
        </View>
      ))}
      {(body.legacy.chapters.length > 0 || body.legacy.section) && (
        <SectionBox>
          <GroupLabel>
            {body.legacy.ru}
            {body.legacy.ko ? <Text style={{ fontFamily: FAMILY_V3_KO, fontWeight: 400 }}>{` · ${body.legacy.ko}`}</Text> : null}
          </GroupLabel>
          {body.legacy.section && (
            <TocRow
              title={body.legacy.section.ru.title ? `Глава ${body.legacy.section.number}. ${body.legacy.section.ru.title}` : `Глава ${body.legacy.section.number}`}
              second={body.legacy.section.second?.title}
              secondFont={font}
              page={pages[body.legacy.section.key]}
            />
          )}
          {body.legacy.chapters.map((ch) => (
            <TocSecondRow key={ch.id} ch={ch} font={font} page={pages[ch.id]} />
          ))}
        </SectionBox>
      )}
    </>
  );
}

/** Ф2 (#1614): строка части «Рассказывает …» в оглавлении. */
function TocPartRow({ caption, pages }: { caption: NarratorCaption; pages: PageMap }) {
  return (
    <View style={{ marginTop: 4, marginBottom: 6 }} wrap={false}>
      <TocRow title={caption.ru} second={caption.ko} secondFont={FAMILY_V3_KO} page={pages[caption.key]} />
    </View>
  );
}

function TocSecondRow({ ch, font, page }: { ch: BookChapter; font: string[]; page: number | undefined }) {
  return <TocRow title={ch.title} second={ch.titleKo} secondFont={font} page={page} />;
}

// ---------------- древо (#235 → #415): та же схема, что сейчас; подписи карточек — Noto Serif тех же размеров ----------------

const CARD_W = 74;
const CARD_GAP = 6;

function TreeCard({ p, ko }: { p: BookTreePerson; ko: boolean }) {
  return (
    <View
      style={{
        width: CARD_W,
        minHeight: 44,
        paddingVertical: 4,
        paddingHorizontal: 3,
        borderWidth: p.viewer ? 1.2 : 0.75,
        borderColor: p.viewer ? C.seal : C.line,
        backgroundColor: C.paper,
        borderRadius: 4,
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FAMILY_V3_SMALL,
      }}
    >
      <Text style={{ fontSize: p.name.length > 24 ? 6.8 : 8, fontWeight: 700, lineHeight: 1.15, textAlign: "center" }}>{p.name}</Text>
      {ko && p.nameKo && <Text style={{ fontFamily: FAMILY_V3_KO, fontSize: 6.5, color: C.inkSoft, lineHeight: 1.3, textAlign: "center" }}>{p.nameKo}</Text>}
      {p.years && <Text style={{ fontSize: 6.5, color: C.muted, lineHeight: 1.3 }}>{p.years}</Text>}
      {p.place ? <Text style={{ fontSize: 5.8, color: C.muted, lineHeight: 1.3, textAlign: "center" }}>{p.place}</Text> : null}
      {(p.viewer || p.label) && (
        <Text style={{ fontSize: 5.6, color: p.viewer ? C.seal : C.inkSoft, letterSpacing: 0.4, lineHeight: 1.3, textTransform: "uppercase", textAlign: "center" }}>
          {p.viewer ? "книга" : p.label}
        </Text>
      )}
    </View>
  );
}

function TreeUnit({ unit, ko }: { unit: BookTreePerson[]; ko: boolean }) {
  const pair = unit.length > 1;
  return (
    <View
      wrap={false}
      style={{ flexDirection: "row", padding: pair ? 2.5 : 0, borderRadius: 6, backgroundColor: pair ? C.linen : undefined, borderWidth: pair ? 0.6 : 0, borderColor: C.line }}
    >
      {unit.map((p, i) => (
        <View key={i} style={{ marginLeft: i ? 3 : 0 }}>
          <TreeCard p={p} ko={ko} />
        </View>
      ))}
    </View>
  );
}

function RowTitle({ title, second, lang }: { title: string | null; second: string | null; lang: SecondLang | null }) {
  if (!title) return null;
  return (
    <Text style={{ fontFamily: FAMILY_V3_SMALL, fontSize: 6.5, letterSpacing: 1.2, color: C.muted, textTransform: "uppercase", textAlign: "center", marginBottom: 3 }}>
      {title}
      {second && <Text style={{ fontFamily: lang === "ko" ? FAMILY_V3_KO : FAMILY_V3_SMALL, letterSpacing: 0.4, textTransform: "none" }}>{` · ${second}`}</Text>}
    </Text>
  );
}

const Stem = () => <View style={{ width: 1, height: 7, backgroundColor: C.gold, alignSelf: "center", marginVertical: 1 }} />;

function TreeRowView({ row, second }: { row: BookTreeRow; second: SecondLang | null }) {
  return (
    <View wrap={false} style={{ marginBottom: 2 }}>
      <RowTitle title={row.title} second={row.second} lang={second} />
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: CARD_GAP }}>
        {row.units.map((u, j) => (
          <TreeUnit key={j} unit={u} ko={second === "ko"} />
        ))}
      </View>
    </View>
  );
}

function TreeHead({ title, second }: { title: string; second: string | null }) {
  return (
    <>
      <Text style={s.kicker}>Древо семьи</Text>
      <Text style={{ ...s.h1, fontSize: 20, marginTop: 4 }}>{title}</Text>
      {second && <Text style={{ ...s.h1second, fontFamily: FAMILY_V3_KO }}>{second}</Text>}
      <View style={{ ...s.rule, marginVertical: 8 }} />
    </>
  );
}

function TreeCorePage({ tree, second, pages }: { tree: BookTree; second: SecondLang | null; pages: PageMap }) {
  const ko = second === "ko";
  const core = tree.core;
  const tiny = { fontFamily: FAMILY_V3_SMALL, fontSize: 6.3, lineHeight: 1.35 };
  return (
    <View wrap={Boolean(tree.asOf)}>
      <TreeHead title="Наша семья" second={ko ? "우리 가족" : null} />
      {core.rows.map((row, i) => (
        <View key={i}>
          <TreeRowView row={row} second={second} />
          <Stem />
        </View>
      ))}
      <View style={{ marginBottom: 2 }}>
        <RowTitle title={core.narrator.title} second={core.narrator.second} lang={second} />
        <View style={{ alignItems: "center" }}>
          <TreeUnit unit={core.narrator.unit} ko={ko} />
        </View>
        {core.narrator.siblings.length > 0 && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 3, marginTop: 4 }}>
            <Text style={{ ...tiny, color: C.muted, lineHeight: 1.6 }}>Братья и сёстры:</Text>
            {core.narrator.siblings.map((n, i) => (
              <Text key={i} style={{ ...tiny, lineHeight: 1.3, paddingHorizontal: 4, paddingVertical: 1.5, borderRadius: 6, backgroundColor: C.linen }}>
                {n}
              </Text>
            ))}
          </View>
        )}
      </View>
      {core.children && (
        <View>
          <Stem />
          <RowTitle title={core.children.title} second={core.children.second} lang={second} />
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: CARD_GAP, rowGap: 6 }}>
            {core.children.list.map((ch, i) => (
              <View key={i} wrap={false} style={{ alignItems: "center" }}>
                <TreeUnit unit={ch.unit} ko={ko} />
                {ch.grandchildren.length > 0 && (
                  <Text style={{ ...tiny, color: C.inkSoft, textAlign: "center", marginTop: 2, maxWidth: ch.unit.length > 1 ? CARD_W * 2 + 8 : CARD_W + 10 }}>
                    {`внуки: ${ch.grandchildren.join(", ")}`}
                  </Text>
                )}
                {ch.branch && <Text style={{ ...tiny, color: C.seal, marginTop: 1 }}>{`семья — стр. ${pages[ch.branch] ?? "·"}`}</Text>}
              </View>
            ))}
          </View>
        </View>
      )}
      {core.looseGrandchildren.length > 0 && (
        <Text style={{ ...tiny, fontSize: 6.5, color: C.inkSoft, textAlign: "center", marginTop: 8 }}>{`Внуки: ${core.looseGrandchildren.join(", ")}`}</Text>
      )}
      <Text style={{ ...s.small, marginTop: 8, textAlign: "center" }}>{tree.asOf ? familyTreeNote(tree.asOf, "ru") : treeNote(tree, "ru")}</Text>
    </View>
  );
}

function TreeBranchPage({ branch, second, collect }: { branch: BookTree["branches"][number]; second: SecondLang | null; collect?: Collect }) {
  return (
    <View>
      <PageMark id={branch.key} collect={collect} />
      <TreeHead title={branchTitle(branch)} second={null} />
      {branch.rows.map((row, i) => (
        <View key={i} wrap={row.joined === undefined}>
          {i > 0 && !branch.rest && !row.joined && <Stem />}
          <TreeRowView row={row} second={second} />
        </View>
      ))}
    </View>
  );
}

/** «Лесенка»: от старшего к рассказчику, каждая ступень правее. «└» нет в Cormorant — ступень отмечает «–». */
function TreeLadder({ ladder, second }: { ladder: NonNullable<BookTree["ladder"]>; second: SecondLang | null }) {
  const step = Math.min(18, 200 / Math.max(1, ladder.names.length - 1));
  const last = ladder.names.length - 1;
  return (
    <View wrap={false} style={{ marginTop: 16 }}>
      <Text style={s.kicker}>
        {ladder.title}
        {ladder.second && <Text style={{ fontFamily: fontOf(second), fontWeight: 400, textTransform: "none" }}>{` · ${ladder.second}`}</Text>}
      </Text>
      <View style={{ ...s.rule, marginVertical: 8 }} />
      {ladder.names.map((n, i) => (
        <Text key={i} style={{ marginLeft: i * step, fontSize: i === last ? 12 : 11, fontWeight: i === last ? 700 : 400, lineHeight: 1.4, color: i === last ? C.seal : C.walnut }}>
          {i ? "– " : ""}
          {n}
        </Text>
      ))}
    </View>
  );
}

// ---------------- главы ----------------

function ChapterNumber({ n, second }: { n: number | null; second?: boolean }) {
  if (n == null) return null;
  return <Text style={{ ...s.number, color: second ? C.jade : C.seal }}>{n}</Text>;
}

function Quote({ text, lang, big }: { text: string; lang: SecondLang | "ru"; big?: boolean }) {
  return (
    <View style={s.quote} wrap={false}>
      {lang === "ko" ? (
        <Text style={{ fontFamily: FAMILY_V3_KO, fontSize: big ? 12 : 11, lineHeight: 1.6 }}>“{text}”</Text>
      ) : (
        <Text style={{ fontFamily: FAMILY_V3, fontStyle: "italic", fontSize: big ? 16 : T.quote, lineHeight: 1.4 }}>«{text}»</Text>
      )}
    </View>
  );
}

/** Шапка страницы второго языка главы: блок на этом языке и подпись книги */
function secondHead(second: SecondLang, blockRu: string, blockKo: string | null | undefined): Head {
  return second === "ko" ? { left: blockKo || blockRu, right: HEAD_SECOND.ko, font: FAMILY_V3_KO } : { left: blockRu, right: HEAD_SECOND.kk };
}

function Chapter({
  ch,
  legacy,
  number,
  gender,
  second,
  collect,
  recipes,
  photo,
  size,
}: Sized & {
  ch: BookChapter;
  photo?: PagePhoto;
  legacy: boolean;
  /** Номер главы крупно; null — без номера («Слова внукам», истории рядом с главами-разделами) */
  number: number | null;
  gender: NarratorGender;
  second: SecondLang | null;
  collect?: Collect;
  recipes?: readonly RecipeCard[];
}) {
  const ko = second === "ko";
  const font = fontOf(second);
  const paraRu = paragraphs(ch.textRu);
  const paraSecond = paragraphs(ch.textKo);
  const cards = recipes ?? [];
  const at = new Map<number, RecipeCard[]>();
  for (const r of cards) at.set(recipeAnchor(paraRu, r), [...(at.get(recipeAnchor(paraRu, r)) ?? []), r]);
  return (
    <>
      <BookPage size={size} head={pageHead(ch.blockRu)} collect={collect}>
        <PageMark id={ch.id} collect={collect} />
        <View>
          <ChapterNumber n={number} />
          {legacy && <Text style={{ ...s.kicker, marginBottom: 4 }}>Наказ</Text>}
          <Text style={s.h1}>{ch.title}</Text>
          {ch.titleKo && <Text style={{ ...s.h1second, fontFamily: font }}>{ch.titleKo}</Text>}
          {ch.source && <Text style={{ ...s.small, marginTop: 4 }}>{ch.source}</Text>}
          <View style={s.rule} />
          <ChapterPhoto photo={photo} head={headHeight({ number, kicker: legacy, title: ch.title, second: ch.titleKo, source: ch.source })} next={[quoteRoom(ch.quote, legacy ? 16 : T.quote, 1.4)]} />
          {ch.quote && <Quote text={ch.quote} lang="ru" big={legacy} />}
          <VoiceBox url={ch.voiceUrl} gender={gender} ko={ko} />
          {paraRu.map((p, i) =>
            at.has(i) ? (
              <WithRecipe key={i} cards={at.get(i)!} lang="ru">
                <Text style={s.para}>{p}</Text>
              </WithRecipe>
            ) : (
              <Text key={i} style={s.para}>
                {p}
              </Text>
            ),
          )}
        </View>
      </BookPage>
      {/* второй язык — своими страницами (своя шапка: блок на этом языке), номер главы нефритом */}
      {paraSecond.length > 0 && second && (
        <BookPage size={size} head={secondHead(second, ch.blockRu, ch.blockKo)} collect={collect}>
          <View>
            <ChapterNumber n={number} second />
            {legacy && <Text style={{ ...s.kicker, marginBottom: 4, ...(ko ? { fontFamily: FAMILY_V3_KO } : {}) }}>{ko ? "당부" : "Наказ"}</Text>}
            <Text style={{ ...s.h1, fontFamily: font, fontSize: ko ? T.titleKo : T.title }}>{ch.titleKo ?? ch.title}</Text>
            <Text style={{ ...s.small, marginTop: 3 }}>{SECOND_LABEL[second].kicker}</Text>
            <View style={s.rule} />
            {ch.quoteKo && <Quote text={ch.quoteKo} lang={second} big={legacy} />}
            <View style={ko ? s.ko : { fontFamily: FAMILY_V3 }}>
              {paraSecond.map((p, i) => (
                <Text key={i} style={ko ? s.paraKo : s.para}>
                  {p}
                </Text>
              ))}
            </View>
            <RecipeTranslations cards={cards} lang={second} />
          </View>
        </BookPage>
      )}
    </>
  );
}

// ---------------- фото главы (Ф3, #2170) ----------------

const RULE_H = 1 + 14 * 2;
/** Высота номера и заголовка главы над фото: оно встаёт под ними на той же странице */
const headHeight = (o: { number?: number | null; kicker?: boolean; title: string; second?: string | null; source?: string | null }): number =>
  (o.number == null ? 0 : T.number + 6) +
  (o.kicker ? T.kicker * 1.3 + 4 : 0) +
  textHeight(o.title, T.title * 1.1, 1.2 / 1.1) + // жирный заголовок шире
  (o.second ? textHeight(o.second, 13, 1.4) + 3 : 0) +
  (o.source ? textHeight(o.source, 10, 1.4) + 4 : 0) +
  RULE_H;

// ---------------- «Рецепт семьи» (#452) ----------------

function RecipeBox({ recipe, lang }: { recipe: Pick<RecipeCard, "dish" | "cook" | "ingredients" | "steps"> | RecipeTr; lang: BookLang }) {
  const ko = lang === "ko";
  const font = ko ? FAMILY_V3_KO : FAMILY_V3;
  const L = RECIPE_LABELS[lang];
  const small = { fontFamily: font, fontSize: 10, color: C.inkSoft, lineHeight: 1.5 };
  const body = { fontFamily: font, fontSize: ko ? 10 : 11.5, lineHeight: ko ? 1.6 : 1.4 };
  return (
    <View wrap={false} style={{ backgroundColor: C.linen, borderLeftWidth: 2, borderLeftColor: C.gold, paddingVertical: 9, paddingHorizontal: 11, marginTop: 3, marginBottom: 11 }}>
      {ko ? (
        <Text style={{ fontFamily: font, fontSize: 10, color: C.sealDark, lineHeight: 1.4 }}>{RECIPE_TITLE.ko}</Text>
      ) : (
        <Text style={{ ...s.kicker, fontFamily: font }}>{RECIPE_TITLE[lang]}</Text>
      )}
      {recipe.dish ? <Text style={{ fontFamily: font, fontSize: ko ? 12 : 15, fontWeight: 700, lineHeight: 1.3, marginTop: 3 }}>{recipe.dish}</Text> : null}
      {recipe.cook ? (
        <Text style={{ ...small, marginTop: 2 }}>
          {L.cook}: {recipe.cook}
        </Text>
      ) : null}
      <Text style={{ ...body, marginTop: 6 }}>
        <Text style={{ fontWeight: 700 }}>{L.need}: </Text>
        {recipe.ingredients.join(", ")}
      </Text>
      <Text style={{ ...body, fontWeight: 700, marginTop: 5 }}>{L.steps}</Text>
      {recipe.steps.map((step, i) => (
        <View key={i} style={{ flexDirection: "row", marginTop: 2 }}>
          <Text style={{ ...body, width: 16, color: C.seal, fontWeight: 700 }}>{i + 1}.</Text>
          <Text style={{ ...body, flex: 1 }}>{step}</Text>
        </View>
      ))}
      <Text style={{ ...small, marginTop: 5 }}>{L.said}</Text>
    </View>
  );
}

function WithRecipe({ cards, lang, children }: { cards: readonly RecipeCard[]; lang: BookLang; children: ReactNode }) {
  return (
    <>
      {children}
      {cards.map((r) => (
        <RecipeBox key={r.storyId} recipe={r} lang={lang} />
      ))}
    </>
  );
}

function RecipeTranslations({ cards, lang }: { cards: readonly RecipeCard[]; lang: SecondLang | null }) {
  if (!lang) return null;
  const list = cards.filter((r) => r.tr[lang]);
  if (!list.length) return null;
  return (
    <View style={{ marginTop: 4 }}>
      {list.map((r) => (
        <RecipeBox key={r.storyId} recipe={r.tr[lang]!} lang={lang} />
      ))}
    </View>
  );
}

// ---------------- глава-раздел сборщика (#464) ----------------

function Pieces({ pieces, lang, recipes }: { pieces: readonly ChapterPiece[]; lang: SecondLang | "ru"; recipes?: ReadonlyMap<number, RecipeCard[]> }) {
  const ko = lang === "ko";
  return (
    <View style={ko ? s.ko : { fontFamily: FAMILY_V3 }}>
      {pieces.map((p, i) =>
        p.kind === "para" && recipes?.has(i) ? (
          <WithRecipe key={i} cards={recipes.get(i)!} lang="ru">
            <Text style={ko ? s.paraKo : s.para}>{p.text}</Text>
          </WithRecipe>
        ) : p.kind === "caption" ? (
          <Text key={i} minPresenceAhead={36} style={{ fontSize: ko ? 12 : 14, fontWeight: 700, lineHeight: 1.3, marginTop: i ? 8 : 0, marginBottom: 5 }}>
            {p.text}
          </Text>
        ) : p.kind === "ladder" ? (
          <View key={i} wrap={false} style={{ borderLeftWidth: 1.5, borderLeftColor: C.gold, paddingLeft: 10, marginTop: 2, marginBottom: 9 }}>
            {p.lines.map((line, j) => (
              <Text key={j} style={{ marginBottom: 2 }}>
                {line}
              </Text>
            ))}
          </View>
        ) : (
          <Text key={i} style={ko ? s.paraKo : s.para}>
            {p.text}
          </Text>
        ),
      )}
    </View>
  );
}

function Epigraph({ body, lang }: { body: SectionBody; lang: SecondLang | "ru" }) {
  if (!body.epigraph) return null;
  return <Quote text={body.epigraph} lang={lang} />;
}

function SectionChapterPage({
  sec,
  gender,
  second,
  collect,
  recipes,
  photo,
  size,
}: Sized & { sec: SectionChapter; photo?: PagePhoto; gender: NarratorGender; second: SecondLang | null; collect?: Collect; recipes?: readonly RecipeCard[] }) {
  const ko = second === "ko";
  const font = fontOf(second);
  const hasSecond = Boolean(second && (sec.second || sec.secondStories.length));
  const cards = recipes ?? [];
  const at = recipePieces(sec.ru.pieces, cards);
  return (
    <>
      <BookPage size={size} head={pageHead(sec.blockRu)} collect={collect}>
        <PageMark id={sec.key} collect={collect} />
        <View>
          <ChapterNumber n={sec.number} />
          <Text style={s.h1}>{sec.ru.title ?? sec.blockRu}</Text>
          {sec.second?.title && <Text style={{ ...s.h1second, fontFamily: font }}>{sec.second.title}</Text>}
          <View style={s.rule} />
          <ChapterPhoto photo={photo} head={headHeight({ number: sec.number, title: sec.ru.title ?? sec.blockRu, second: sec.second?.title })} next={[quoteRoom(sec.ru.epigraph, T.quote, 1.4)]} />
          <Epigraph body={sec.ru} lang="ru" />
          <VoiceBox url={sec.voiceUrl} gender={gender} ko={ko} caption={chapterVoiceCaption(gender)} />
          <Pieces pieces={sec.ru.pieces} lang="ru" recipes={at} />
        </View>
      </BookPage>
      {hasSecond && second && (
        <BookPage size={size} head={secondHead(second, sec.blockRu, sec.blockKo)} collect={collect}>
          <View>
            <ChapterNumber n={sec.number} second />
            {sec.second ? (
              <>
                <Text style={{ ...s.h1, fontFamily: font, fontSize: ko ? T.titleKo : T.title }}>{sec.second.title ?? sec.ru.title ?? sec.blockRu}</Text>
                <Text style={{ ...s.small, marginTop: 3 }}>{SECOND_LABEL[second].kicker}</Text>
                <View style={s.rule} />
                <Epigraph body={sec.second} lang={second} />
                <Pieces pieces={sec.second.pieces} lang={second} />
                <RecipeTranslations cards={cards} lang={second} />
              </>
            ) : (
              sec.secondStories.map((st, i) => (
                <View key={st.id} style={{ marginTop: i ? 12 : 0 }}>
                  <Text minPresenceAhead={36} style={{ ...s.h1, fontFamily: font, fontSize: i ? (ko ? 13 : 16) : ko ? T.titleKo : T.title }}>
                    {st.title}
                  </Text>
                  {i === 0 && <Text style={{ ...s.small, marginTop: 3 }}>{SECOND_LABEL[second].kicker}</Text>}
                  {i === 0 && <View style={s.rule} />}
                  <View style={ko ? s.ko : { fontFamily: FAMILY_V3, marginTop: i ? 5 : 0 }}>
                    {paragraphs(st.text).map((p, j) => (
                      <Text key={j} style={ko ? s.paraKo : s.para}>
                        {p}
                      </Text>
                    ))}
                  </View>
                  <RecipeTranslations cards={cards.filter((r) => r.storyId === st.id)} lang={second} />
                </View>
              ))
            )}
          </View>
        </BookPage>
      )}
    </>
  );
}

function recipePieces(pieces: readonly ChapterPiece[], cards: readonly RecipeCard[]): Map<number, RecipeCard[]> | undefined {
  if (!cards.length) return undefined;
  const paras = pieces.map((p, i) => ({ p, i })).filter((x): x is { p: Extract<ChapterPiece, { kind: "para" }>; i: number } => x.p.kind === "para");
  if (!paras.length) return undefined;
  const out = new Map<number, RecipeCard[]>();
  for (const r of cards) {
    const k = paras[recipeAnchor(paras.map((x) => x.p.text), r)]!.i;
    out.set(k, [...(out.get(k) ?? []), r]);
  }
  return out;
}

// ---------------- разделители, вставки, выходные данные ----------------

function Divider({ title, second, secondFont, note }: { title: string; second?: string | null; secondFont?: string[]; note: string }) {
  return (
    <View style={{ alignItems: "center", paddingTop: 110 }}>
      {/* печать — квадратом, как сейчас: эмблема контурами — только на обложке (каждая копия контуров — +4 КБ к файлу) */}
      <View style={{ width: 36, height: 36, backgroundColor: C.seal, borderRadius: 3 }} />
      <Text style={{ fontSize: 26, fontWeight: 700, textAlign: "center", lineHeight: 1.25, marginTop: 20 }}>{title}</Text>
      {second && <Text style={{ fontFamily: secondFont ?? FAMILY_V3_KO, fontSize: 14, color: C.inkSoft, marginTop: 6, lineHeight: 1.4, textAlign: "center" }}>{second}</Text>}
      <View style={{ ...s.rule, marginVertical: 18 }} />
      <Text style={{ fontSize: 12, color: C.inkSoft, textAlign: "center", maxWidth: 250, lineHeight: 1.45 }}>{note}</Text>
    </View>
  );
}

function BehestPage({ book, collect, size }: { book: BookModel; collect?: Collect } & Sized) {
  const behest = book.inserts.behest;
  if (!behest) return null;
  const ko = book.second === "ko";
  const big = behest.phrases.length <= 3;
  return (
    <BookPage size={size} head={pageHead(BEHEST_TITLE)} collect={collect}>
      <PageMark id={INSERT_KEY.behest} collect={collect} />
      <View>
        <Text style={s.kicker}>{book.storyteller.name}</Text>
        <Text style={{ ...s.h1, marginTop: 4 }}>{BEHEST_TITLE}</Text>
        {ko && <Text style={{ ...s.h1second, fontFamily: FAMILY_V3_KO }}>당부</Text>}
        <View style={s.rule} />
        {behest.phrases.map((phrase, i) => (
          <View key={i} wrap={false} style={{ ...s.quote, marginBottom: big ? 14 : 10 }}>
            <Text style={{ fontStyle: "italic", fontSize: big ? 16 : 14, lineHeight: 1.4 }}>«{phrase}»</Text>
            {bookLangs(book).map((l) =>
              behest.translations?.[i]?.[l] ? (
                <Text key={l} style={{ fontFamily: fontOf(l), fontSize: big ? 12 : 11, color: C.inkSoft, lineHeight: 1.5, marginTop: 3 }}>
                  «{behest.translations[i]![l]}»
                </Text>
              ) : null,
            )}
          </View>
        ))}
        <VoiceBox
          url={behest.voiceUrl}
          gender={book.gender}
          ko={ko}
          caption={book.gender === "f" ? "Послушайте эти слова её голосом" : book.gender === "m" ? "Послушайте эти слова его голосом" : "Послушайте эти слова голосом рассказчика"}
        />
      </View>
    </BookPage>
  );
}

/** Д8b (флаг family_recipe_v2): «Рецепты нашей семьи» — страница на рецепт: карточка, годный перевод, QR голоса рецепта. */
function FamilyRecipePages({ book, collect, size }: { book: BookModel; collect?: Collect } & Sized) {
  const list = book.inserts.familyRecipes ?? [];
  if (!list.length) return null;
  const ko = book.second === "ko";
  const second = book.second;
  const caption = book.gender === "f" ? "Послушайте этот рецепт её голосом" : book.gender === "m" ? "Послушайте этот рецепт его голосом" : "Послушайте этот рецепт голосом рассказчика";
  return (
    <>
      {list.map((r, i) => (
        <BookPage size={size} key={r.storyId} head={pageHead(RECIPES_TITLE.ru)} collect={collect}>
          {i === 0 && <PageMark id={INSERT_KEY.recipes} collect={collect} />}
          <View>
            <Text style={s.kicker}>{book.storyteller.name}</Text>
            <Text style={{ ...s.h1, marginTop: 4 }}>{RECIPES_TITLE.ru}</Text>
            {second ? <Text style={{ ...s.h1second, fontFamily: fontOf(second) }}>{RECIPES_TITLE[second]}</Text> : null}
            <View style={s.rule} />
            {/* QR — сразу под заголовком: всегда на первой странице рецепта (карточка с переводом может уйти дальше) */}
            <VoiceBox url={r.voiceUrl} gender={book.gender} ko={ko} caption={caption} />
            <RecipeBox recipe={r} lang="ru" />
            {second && r.tr[second] ? <RecipeBox recipe={r.tr[second]!} lang={second} /> : null}
          </View>
        </BookPage>
      ))}
    </>
  );
}

/**
 * В2a (#1487, флаг book_editions): «Внуки спрашивают» — пара на страницу: вопрос цитатой (кто спросил, возраст), под ним
 * ответ словами рассказчика (расшифровка как есть, без перестановок и мостиков), QR на голос ответа.
 */
function KinAskPages({ book, collect, photo, size }: { book: BookModel; collect?: Collect; photo?: PagePhoto } & Sized) {
  const list = book.inserts.kinAsks ?? [];
  if (!list.length) return null;
  const ko = book.second === "ko";
  const second = book.second;
  const caption = book.gender === "f" ? "Послушайте этот ответ её голосом" : book.gender === "m" ? "Послушайте этот ответ его голосом" : "Послушайте этот ответ голосом рассказчика";
  return (
    <>
      {list.map((k, i) => (
        <BookPage size={size} key={k.id} head={pageHead(KIN_TITLE.ru)} collect={collect}>
          {i === 0 && <PageMark id={INSERT_KEY.kin} collect={collect} />}
          <View>
            {i === 0 ? (
              <>
                <Text style={s.kicker}>{book.storyteller.name}</Text>
                <Text style={{ ...s.h1, marginTop: 4 }}>{KIN_TITLE.ru}</Text>
                {second ? <Text style={{ ...s.h1second, fontFamily: fontOf(second) }}>{KIN_TITLE[second]}</Text> : null}
                <View style={s.rule} />
                <Text style={{ fontSize: 11, color: C.inkSoft, lineHeight: 1.45, marginBottom: 12 }}>{KIN_LEAD.ru}</Text>
                <ChapterPhoto photo={photo} head={headHeight({ kicker: true, title: KIN_TITLE.ru, second: second && KIN_TITLE[second] }) + textHeight(KIN_LEAD.ru, 11, 1.45) + 12} next={[quoteRoom(k.question, T.quote, 1.4) + 14]} />
              </>
            ) : null}
            <Quote text={k.question} lang="ru" />
            <Text style={{ ...s.small, marginTop: -4, marginBottom: 12 }}>{`— ${kinAsker(k.by, k.age)}`}</Text>
            <Text style={{ fontSize: T.body, lineHeight: 1.55, marginBottom: 12 }}>{k.answer}</Text>
            {k.voiceUrl ? <VoiceBox url={k.voiceUrl} gender={book.gender} ko={ko} caption={caption} /> : null}
          </View>
        </BookPage>
      ))}
    </>
  );
}

/** В2b (#1485, флаг book_editions): «Голоса семьи» — цитаты родных с подписью «Имя, кто» и QR к каждому голосу. */
function FamilyVoicesPage({ book, collect, photo, size }: { book: BookModel; collect?: Collect; photo?: PagePhoto } & Sized) {
  const fv = book.inserts.familyVoices;
  if (!fv?.voices.length) return null;
  return (
    <BookPage size={size} head={pageHead(fv.title)} collect={collect}>
      <PageMark id={INSERT_KEY.voices} collect={collect} />
      <View>
        <Text style={s.kicker}>{book.storyteller.name}</Text>
        <Text style={{ ...s.h1, marginTop: 4 }}>{fv.title}</Text>
        <Text style={{ fontSize: 11, color: C.inkSoft, lineHeight: 1.45, marginTop: 4 }}>{fv.lead}</Text>
        <View style={s.rule} />
        <ChapterPhoto photo={photo} head={headHeight({ kicker: true, title: fv.title }) + textHeight(fv.lead, 11, 1.45) + 4} next={[QR_ROW, 0].map((qr) => quoteRoom(fv.voices[0]!.text, 13, 1.45) + qr)} />
        {fv.voices.map((v, i) => (
          <View key={v.id} style={{ marginBottom: photo && i === fv.voices.length - 1 ? 0 : 14 }}>
            <View {...wholeQuote(photo, v.text)} style={s.quote}>
              <Text style={{ fontStyle: "italic", fontSize: 13, lineHeight: 1.45, ...(v.lang === "ko" ? { fontFamily: FAMILY_V3_KO } : {}) }}>«{v.text}»</Text>
            </View>
            <View wrap={false} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <View style={{ backgroundColor: C.paper, padding: 2, borderRadius: 3, borderWidth: 0.5, borderColor: C.line }}>
                <QrMark text={v.voiceUrl} size={44} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: 700, fontSize: 10.5, lineHeight: 1.35 }}>— {v.signature}</Text>
                <Text style={{ fontSize: 8, color: C.muted, lineHeight: 1.4 }}>{fv.qrLabel}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </BookPage>
  );
}

function WordsPage({ book, collect, size }: { book: BookModel; collect?: Collect } & Sized) {
  const words = book.inserts.words;
  if (!words.length) return null;
  const langs = bookLangs(book);
  return (
    <BookPage size={size} head={pageHead(WORDS_TITLE.ru)} collect={collect}>
      <PageMark id={INSERT_KEY.words} collect={collect} />
      <View>
        <Text style={s.h1}>{WORDS_TITLE.ru}</Text>
        {langs.map((l) => (
          <Text key={l} style={{ ...s.h1second, fontFamily: fontOf(l) }}>
            {WORDS_TITLE[l]}
          </Text>
        ))}
        <View style={s.rule} />
        <Text style={{ fontSize: 11, color: C.inkSoft, lineHeight: 1.45, marginBottom: 12 }}>Эти слова стоят в книге так, как их говорят у нас дома. Здесь — что они значат.</Text>
        {words.map((w) => (
          <View key={w.word} wrap={false} style={{ flexDirection: "row", marginBottom: 7, borderBottomWidth: 0.5, borderBottomColor: C.line, paddingBottom: 6 }}>
            <Text style={{ width: 104, paddingRight: 8, fontWeight: 700, fontSize: 13, lineHeight: 1.3 }}>{w.word}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, lineHeight: 1.35 }}>{w.meaning}</Text>
              {langs.map((l) => {
                const line = wordLine(w, l);
                return line ? (
                  <Text key={l} style={{ fontFamily: fontOf(l), fontSize: 10, color: C.inkSoft, lineHeight: 1.5 }}>
                    {line}
                  </Text>
                ) : null;
              })}
            </View>
          </View>
        ))}
      </View>
    </BookPage>
  );
}

function bookLangs(book: BookModel): SecondLang[] {
  return [...new Set<SecondLang>([...(book.second ? [book.second] : []), ...book.extras.map((p) => p.lang)])];
}

function ExtraChapterPage({ ch, lang, collect, size }: { ch: ExtraChapter; lang: SecondLang; collect?: Collect } & Sized) {
  const font = fontOf(lang);
  const isKo = lang === "ko";
  return (
    <BookPage size={size} head={isKo ? { left: ch.block, right: EXTRA_LABEL.ko.own, font: FAMILY_V3_KO } : { left: ch.block, right: EXTRA_LABEL[lang].own }} collect={collect}>
      <PageMark id={extraKey(lang, ch.id)} collect={collect} />
      <View>
        <Text style={{ ...s.h1, fontFamily: font, fontSize: isKo ? T.titleKo : T.title }}>{ch.title}</Text>
        <View style={s.rule} />
        {ch.quote && <Quote text={ch.quote} lang={lang} />}
        {ch.pieces ? (
          <Pieces pieces={ch.pieces} lang={lang} />
        ) : (
          <View style={isKo ? s.ko : { fontFamily: FAMILY_V3 }}>
            {paragraphs(ch.text).map((p, i) => (
              <Text key={i} style={isKo ? s.paraKo : s.para}>
                {p}
              </Text>
            ))}
          </View>
        )}
      </View>
    </BookPage>
  );
}

function colophonLangs(book: BookModel): string {
  const names = [book.second ? SECOND_LABEL[book.second].colophon.replace(/^на /, "") : null, ...book.extras.map((p) => EXTRA_LABEL[p.lang].name)].filter(Boolean);
  return `на ${names.join(" и ")} ${names.length > 1 ? "языки" : "язык"}`;
}

function Colophon({ book }: { book: BookModel }) {
  const date = book.builtAt.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
  return (
    <View style={{ flexGrow: 1, justifyContent: "flex-end" }}>
      <View style={s.rule} />
      <Text style={{ fontSize: 12, color: C.inkSoft, lineHeight: 1.5 }}>
        {/* Ф2 (#1614): у книги нескольких рассказчиков — все имена */}
        {book.coverName ? (
          <>Эту книгу рассказали {book.coverName}</>
        ) : book.gender ? (
          <>
            Эту книгу {book.gender === "f" ? "рассказала" : "рассказал"} {book.storyteller.name}
          </>
        ) : (
          <>В этой книге рассказывает {book.storyteller.name}</>
        )}
        {book.extras.length
          ? ` — своим голосом, для своей семьи. Каждая глава записана на диктофон телефона, бережно отредактирована без переписывания и переведена ${colophonLangs(book)}.`
          : book.second
            ? ` — своим голосом, для своей семьи. Каждая глава записана на диктофон телефона, бережно отредактирована без переписывания и переведена ${SECOND_LABEL[book.second].colophon} язык.`
            : " — своим голосом, для своей семьи. Каждая глава записана на диктофон телефона и бережно отредактирована без переписывания."}
      </Text>
      {book.second === "ko" && (
        <Text style={{ fontFamily: FAMILY_V3_KO, fontSize: 10, color: C.inkSoft, lineHeight: 1.7, marginTop: 6 }}>이 책은 가족을 위해 직접 목소리로 들려준 이야기를 담았습니다.</Text>
      )}
      <Text style={{ ...s.small, marginTop: 14 }}>
        {book.title} · собрано {date} · «Книга семьи», Алматы
      </Text>
      {/* memoroots — словом (знак контурами — на обложке) */}
      <Text style={{ ...s.small, color: C.inkSoft, marginTop: 10 }}>
        <Text style={{ fontWeight: 700, color: C.walnut }}>{COLOPHON_V3.brand}</Text> · {COLOPHON_V3.site} · {COLOPHON_V3.help}
      </Text>
    </View>
  );
}

// ---------------- книга ----------------

/**
 * Номера глав крупно. Главы-разделы — свой номер (sec.number, как «Глава 1» сейчас). Истории — номер своего раздела из
 * оглавления («ГЛАВА 2 · ДЕТСТВО», #515: он есть в книге с главами-разделами), а в книге историями (номеров в оглавлении нет) —
 * по порядку 1, 2, 3…
 */
function storyNumbers(book: Pick<NarratorBody, "sections" | "groups" | "units">): Map<string, number> {
  const out = new Map<string, number>();
  if (book.sections.length) {
    for (const g of book.groups) if (g.number) for (const ch of g.chapters) out.set(ch.id, g.number);
    return out;
  }
  let n = 0;
  for (const u of book.units) if (u.kind === "story") out.set(u.chapter.id, ++n);
  return out;
}

type RecipesOf = { ofStory: (id: string) => RecipeCard[] | undefined; ofSection: (sec: SectionChapter) => RecipeCard[] | undefined };

/**
 * Главы одного рассказчика по порядку страниц и «Слова внукам» (Ф2, #1614: у книги нескольких рассказчиков — у каждого свои,
 * номера глав — внутри части). У книги одного рассказчика — те же страницы, что раньше.
 */
function NarratorPages({ body, second, collect, photos, size, ofStory, ofSection }: Sized & RecipesOf & { body: NarratorBody; second: SecondLang | null; collect?: Collect; photos?: PhotoPages }) {
  const gender = body.gender;
  const numbers = storyNumbers(body);
  return (
    <>
      {body.units.map((u) =>
        u.kind === "section" ? (
          <SectionChapterPage size={size} key={u.section.key} sec={u.section} photo={photos?.get(u.section.key)} gender={gender} second={second} collect={collect} recipes={ofSection(u.section)} />
        ) : (
          <Chapter
            size={size}
            key={u.chapter.id}
            ch={u.chapter}
            legacy={false}
            number={numbers.get(u.chapter.id) ?? null}
            gender={gender}
            second={second}
            collect={collect}
            recipes={ofStory(u.chapter.id)}
            photo={photos?.get(u.chapter.id)}
          />
        ),
      )}
      {(body.legacy.chapters.length > 0 || body.legacy.section) && (
        <BookPage size={size} head={pageHead(body.legacy.ru)} collect={collect}>
          <Divider title={body.legacy.ru} second={body.legacy.ko || null} note={`То, что ${body.storyteller.name} просит передать детям и внукам.`} />
        </BookPage>
      )}
      {body.legacy.section && (
        <SectionChapterPage size={size} sec={body.legacy.section} photo={photos?.get(body.legacy.section.key)} gender={gender} second={second} collect={collect} recipes={ofSection(body.legacy.section)} />
      )}
      {body.legacy.chapters.map((ch) => (
        <Chapter size={size} key={ch.id} ch={ch} photo={photos?.get(ch.id)} legacy number={null} gender={gender} second={second} collect={collect} recipes={ofStory(ch.id)} />
      ))}
    </>
  );
}

/** Ф2 (#1614): страница части «Рассказывает …» — имя, годы и место рождения рассказчика. */
function PartPage({ caption, place, collect, size }: Sized & { caption: NarratorCaption; place: string | null; collect?: Collect }) {
  const meta = [caption.years, place].filter(Boolean).join(" · ");
  return (
    <BookPage size={size} head={pageHead(caption.ru)} collect={collect}>
      <PageMark id={caption.key} collect={collect} />
      <Divider title={caption.ru} second={caption.ko} note={meta} />
    </BookPage>
  );
}

export function BookDocumentV3({ book, pages = {}, collect, size = "A5", photos }: BookDocumentProps) {
  const ko = book.second === "ko";
  const second = book.second;
  const recipes = book.inserts.recipes ?? [];
  const ofStory = (id: string) => (recipes.length ? recipes.filter((r) => r.storyId === id) : undefined);
  const ofSection = (sec: SectionChapter) => (recipes.length ? recipes.filter((r) => sec.storyIds.includes(r.storyId)) : undefined);
  return (
    <Document
      title={book.title}
      author={book.storyteller.name}
      subject={ko ? "Книга семьи · 우리 이야기" : "Книга семьи"}
      creator="Книга семьи · memoroots"
      producer="Книга семьи · memoroots"
      language="ru"
    >
      <Cover book={book} size={size} />
      <BookPage size={size} head={pageHead("Содержание")} collect={collect}>
        <Toc book={book} pages={pages} />
      </BookPage>
      {book.tree && (
        <BookPage size={size} head={pageHead("Древо семьи")} collect={collect}>
          <TreeCorePage tree={book.tree} second={second} pages={pages} />
          {book.tree.ladder && !book.tree.branches.length && <TreeLadder ladder={book.tree.ladder} second={second} />}
        </BookPage>
      )}
      {book.tree?.branches.map((br, i, all) => (
        <BookPage size={size} key={br.key} head={pageHead("Древо семьи")} collect={collect}>
          <TreeBranchPage branch={br} second={second} collect={collect} />
          {i === all.length - 1 && book.tree!.ladder && <TreeLadder ladder={book.tree!.ladder} second={second} />}
        </BookPage>
      ))}
      {/* Ф2 (#1614): книга нескольких рассказчиков — частями «Рассказывает …», у каждого свои главы и «Слова внукам» */}
      {book.parts?.length ? (
        <>
          <PartPage caption={book.narrator!} place={book.storyteller.birth_place} collect={collect} size={size} />
          <NarratorPages body={book} second={second} collect={collect} photos={photos} size={size} ofStory={ofStory} ofSection={ofSection} />
          {book.parts.map((p: NarratorPart) => (
            <Fragment key={p.id}>
              <PartPage caption={p.caption} place={p.storyteller.birth_place} collect={collect} size={size} />
              <NarratorPages body={p} second={second} collect={collect} photos={photos} size={size} ofStory={ofStory} ofSection={ofSection} />
            </Fragment>
          ))}
        </>
      ) : (
        <NarratorPages body={book} second={second} collect={collect} photos={photos} size={size} ofStory={ofStory} ofSection={ofSection} />
      )}
      <WordsPage size={size} book={book} collect={collect} />
      {book.extras.flatMap((part: ExtraPart) => [
        <BookPage size={size} key={`extra-${part.lang}`} head={pageHead("Ещё один язык книги")} collect={collect}>
          <Divider
            title={EXTRA_LABEL[part.lang].own}
            second="Ещё один язык книги"
            secondFont={FAMILY_V3}
            note={`Те же главы — на ${EXTRA_LABEL[part.lang].prep} языке. Голос — по QR-коду в главе выше.`}
          />
        </BookPage>,
        ...part.chapters.map((ch) => <ExtraChapterPage size={size} key={`${part.lang}-${ch.id}`} ch={ch} lang={part.lang} collect={collect} />),
      ])}
      <BehestPage size={size} book={book} collect={collect} />
      {/* Д8b (флаг family_recipe_v2): «Рецепты нашей семьи» — после «Наказа внукам», перед выходными данными */}
      <FamilyRecipePages size={size} book={book} collect={collect} />
      {/* В2a (флаг book_editions): «Внуки спрашивают» — вопрос родных и ответ словами рассказчика, QR на голос ответа */}
      <KinAskPages size={size} book={book} collect={collect} photo={photos?.get("kin")} />
      {/* В2b (флаг book_editions): «Голоса семьи» — после «Рецептов», перед выходными данными; нет голосов — страницы нет */}
      <FamilyVoicesPage size={size} book={book} collect={collect} photo={photos?.get("voices")} />
      <BookPage size={size} head={pageHead("Выходные данные")} collect={collect}>
        <Colophon book={book} />
      </BookPage>
    </Document>
  );
}
