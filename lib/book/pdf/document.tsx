// Документ книги (I5) на @react-pdf/renderer: обложка → оглавление → главы RU + KR с цитатой и QR
// на голос → «Слова внукам» → последняя страница. Формат A5, колонтитул с названием, номера страниц.
import type { ReactNode } from "react";
import { Document, Image, Page, Path, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import QRCode from "qrcode";
import type { BookChapter, BookModel, BookTree, BookTreePerson, BookTreeRow, ExtraChapter, ExtraPart, NarratorBody, NarratorCaption, SecondLang, SectionBody, SectionChapter } from "./model";
import { INSERT_KEY, paragraphs } from "./model";
import { BEHEST_TITLE } from "../level/behest";
import { WORDS_TITLE, wordLine } from "../level/words";
import { RECIPE_LABELS, RECIPE_TITLE, RECIPES_TITLE, recipeAnchor, type RecipeCard, type RecipeTr } from "../level/recipe";
import { KIN_LEAD, KIN_TITLE, kinAsker } from "../level/kin";
import type { BookLang } from "@/lib/types";
import type { ChapterPiece } from "../chapters";
import { chapterVoiceCaption, voiceCaption, type NarratorGender } from "../narrator";
import { FAMILY_KO, FAMILY_RU } from "./fonts";
import { COLOR, PAGE, TYPE } from "./theme";
import { branchTitle, familyTreeNote, treeNote } from "./tree-note";

/** Номера страниц глав: заполняется на первом проходе, используется в оглавлении на втором. */
export type PageMap = Record<string, number>;

/** Сборщик первого прохода: страница, на которой видна метка главы, и номер каждой страницы. */
export interface PageCollector {
  mark(chapterId: string, pageNumber: number): void;
  page(pageNumber: number, totalPages: number | undefined): void;
}

export interface BookDocumentProps {
  book: BookModel;
  /** Номера страниц для оглавления (второй проход). Пусто — в оглавлении «·». */
  pages?: PageMap;
  /** Первый проход: сюда сообщаются номера страниц глав и общее число страниц. */
  collect?: PageCollector;
  /**
   * #452: формат листа. Книга печатается на A5 (не задано — A5, байт в байт как раньше); A4 — для проверки, что вставки
   * («Рецепт семьи») помещаются и на большом листе, и для печати дома.
   */
  size?: BookSize;
  /** Ф3 (флаг book_photos_v1): фото глав по страницам — только вид v3 (./document-v3.tsx). Нет — книга байт в байт как раньше. */
  photos?: import("./photos").PhotoPages;
}

export type BookSize = "A5" | "A4";
/** Высота листа, pt: номер страницы стоит на 43 pt выше нижнего края (на A5 — top 552, как было). */
const SHEET_H: Record<BookSize, number> = { A5: 595.28, A4: 841.89 };
/** Формат листа идёт пропсом `size` от BookDocument до каждой страницы (контекст React здесь недоступен: файл грузится и в серверных компонентах). */
type Sized = { size?: BookSize };

const s = StyleSheet.create({
  page: {
    backgroundColor: COLOR.paper,
    color: COLOR.ink,
    fontFamily: FAMILY_RU,
    fontSize: TYPE.body,
    lineHeight: TYPE.leading,
    paddingTop: PAGE.top,
    paddingBottom: PAGE.bottom,
    paddingHorizontal: PAGE.side,
  },
  header: {
    position: "absolute",
    top: 26,
    left: PAGE.side,
    right: PAGE.side,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: TYPE.small,
    color: COLOR.muted,
    letterSpacing: 0.6,
    borderBottomWidth: 0.5,
    borderBottomColor: COLOR.line,
    paddingBottom: 4,
  },
  footer: {
    position: "absolute",
    top: 552, // от верха: с bottom react-pdf 4.x ставит динамический текст за пределы страницы
    left: PAGE.side,
    right: PAGE.side,
    textAlign: "center",
    fontSize: 8.5,
    lineHeight: 1,
    color: COLOR.muted,
  },
  ko: { fontFamily: FAMILY_KO, fontSize: TYPE.bodyKo, lineHeight: 1.75 },
  kicker: { fontSize: 8, letterSpacing: 1.6, color: COLOR.seal, textTransform: "uppercase" },
  h1: { fontSize: 21, fontWeight: 700, lineHeight: 1.25, marginTop: 6 },
  h1ko: { fontFamily: FAMILY_KO, fontSize: 13.5, color: COLOR.inkSoft, lineHeight: 1.4, marginTop: 3 },
  rule: { width: 36, height: 1.5, backgroundColor: COLOR.gold, marginVertical: 14 },
  para: { marginBottom: 7, textAlign: "justify" },
  paraKo: { marginBottom: 7 },
});

/**
 * #231: шрифт второго языка. Корейский — Noto Serif KR (+ кириллица запасным, #97); казахский — тот же Noto Serif,
 * что русский (в нём есть әіңғүұқөһ — тест lib/book/pdf/scripts.test.ts), иначе буквы казахского брались бы по одной
 * из разных шрифтов.
 */
function secondFont(second: SecondLang | null): string[] {
  return second === "ko" ? FAMILY_KO : FAMILY_RU;
}

/** Подпись второго языка над переводом главы и в последней странице. */
const SECOND_LABEL: Record<SecondLang, { kicker: string; colophon: string }> = {
  ko: { kicker: "по-корейски", colophon: "на корейский" },
  kk: { kicker: "по-казахски", colophon: "на казахский" },
};

/** #340: подпись докупленного языка — так же, как на странице главы (ExtraLang): самоназвание языка. */
const EXTRA_LABEL: Record<SecondLang, { own: string; name: string; prep: string }> = {
  ko: { own: "한국어", name: "корейский", prep: "корейском" },
  kk: { own: "Қазақша", name: "казахский", prep: "казахском" },
};

/** #415: строка казахского на печати обложки RU + KZ — на вычитку носителю (#295) */
const SEAL_KK = "Отбасы\nкітабы";

/** #340: ключ части в карте страниц оглавления (id главы уже занят основной главой). */
const extraKey = (lang: SecondLang, id: string) => `${lang}:${id}`;

// ---------------- QR ----------------

/** QR векторно (Path из модулей): чёткий при печати и с проектора, без картинок. */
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
      <Path d={d} fill={COLOR.ink} />
    </Svg>
  );
}

/** #415: подпись QR по полу рассказчика — «её / его голосом», не знаем — «голосом рассказчика». */
function VoiceBox({ url, gender, ko = true, caption }: { url: string; gender: NarratorGender; ko?: boolean; /** #464: подпись QR главы-раздела */ caption?: string }) {
  return (
    <View
      wrap={false}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        borderWidth: 0.75,
        borderColor: COLOR.line,
        borderRadius: 6,
        padding: 8,
        marginTop: 4,
        marginBottom: 16,
        backgroundColor: COLOR.paperDeep,
      }}
    >
      <View style={{ backgroundColor: COLOR.paper, padding: 2, borderRadius: 3 }}>
        <QrMark text={url} size={64} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: 700, fontSize: 9.5, lineHeight: 1.35 }}>{caption ?? voiceCaption(gender)}</Text>
        {ko && <Text style={{ fontFamily: FAMILY_KO, fontSize: 8.5, color: COLOR.inkSoft, lineHeight: 1.45 }}>목소리로 직접 들어 보세요</Text>}
        <Text style={{ fontSize: 7.5, color: COLOR.muted, lineHeight: 1.4, marginTop: 2 }}>Наведите камеру телефона на код</Text>
      </View>
    </View>
  );
}

// ---------------- части книги ----------------
// Номер страницы внизу: absolute от верха, left/right = полям, lineHeight 1. С bottom/left 0/наследуемым
// lineHeight react-pdf 4.x уводит динамический текст за страницу или в «unsupported number».
// Каждая глава — отдельная <Page>: так fixed-метка узнаёт её первую страницу для оглавления.

function RunningHead({ title, ko }: { title: string; ko: boolean }) {
  return (
    <View style={s.header} fixed>
      <Text>{title}</Text>
      {/* #231: книга без корейского (ru, ru + kk) — без корейской подписи */}
      {ko ? <Text style={{ fontFamily: FAMILY_KO }}>우리 이야기</Text> : <Text>Книга семьи</Text>}
    </View>
  );
}

function Folio({ collect, size = "A5" }: { collect?: BookDocumentProps["collect"] } & Sized) {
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

function Cover({ book, size = "A5" }: { book: BookModel } & Sized) {
  const st = book.storyteller;
  // Ф2 (#1614): у книги нескольких рассказчиков на обложке — все имена; годы — на страницах частей
  const meta = book.coverName ? "" : [book.years, st.birth_place].filter(Boolean).join(" · ");
  return (
    <Page size={size} style={{ backgroundColor: COLOR.paperDeep, color: COLOR.ink, fontFamily: FAMILY_RU, padding: 44 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ fontSize: 8.5, letterSpacing: 2, color: COLOR.muted }}>КНИГА СЕМЬИ</Text>
        {/* красная печать-тоджан со строкой второго языка (#415): ko — «우리 이야기», kk — «Отбасы кітабы» (на вычитку носителю,
            #295); книга только на русском — без печати */}
        {book.second && (
          <View style={{ width: 34, height: 34, backgroundColor: COLOR.seal, borderRadius: 3, alignItems: "center", justifyContent: "center" }}>
            {book.second === "ko" ? (
              <Text style={{ fontFamily: FAMILY_KO, fontWeight: 700, fontSize: 9.5, color: COLOR.paper, lineHeight: 1.1, textAlign: "center" }}>
                {"우리\n이야기"}
              </Text>
            ) : (
              <Text style={{ fontFamily: FAMILY_RU, fontWeight: 700, fontSize: 6.2, color: COLOR.paper, lineHeight: 1.15, textAlign: "center" }}>
                {SEAL_KK}
              </Text>
            )}
          </View>
        )}
      </View>

      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        {book.photo ? (
          <View style={{ padding: 6, backgroundColor: COLOR.paper, borderWidth: 0.75, borderColor: COLOR.line, marginBottom: 26 }}>
            {/* eslint-disable-next-line jsx-a11y/alt-text -- Image из react-pdf, не <img> */}
            <Image src={book.photo} style={{ width: 170, height: 210, objectFit: "cover" }} />
          </View>
        ) : (
          <View style={{ width: 54, height: 1.5, backgroundColor: COLOR.gold, marginBottom: 34 }} />
        )}
        <Text style={{ fontSize: 28, fontWeight: 700, textAlign: "center", lineHeight: 1.2 }}>{book.coverName ?? st.name}</Text>
        {book.second === "ko" && st.name_ko && !book.coverName && (
          <Text style={{ fontFamily: FAMILY_KO, fontSize: 17, color: COLOR.inkSoft, marginTop: 6, textAlign: "center" }}>{st.name_ko}</Text>
        )}
        {meta && <Text style={{ fontSize: 10.5, color: COLOR.muted, marginTop: 10, textAlign: "center" }}>{meta}</Text>}
      </View>

      <View style={{ alignItems: "center", borderTopWidth: 0.75, borderTopColor: COLOR.gold, paddingTop: 14 }}>
        <Text style={{ fontSize: 14, textAlign: "center" }}>{book.title}</Text>
        {/* чат D (#850, флаг chapter_polish): «Литературная запись по рассказам …» — только когда она есть в книге */}
        {book.literary && <Text style={{ fontSize: 9, color: COLOR.muted, marginTop: 4, textAlign: "center" }}>{book.literary}</Text>}
        {book.second === "ko" && <Text style={{ fontFamily: FAMILY_KO, fontSize: 10, color: COLOR.inkSoft, marginTop: 4 }}>우리 가족 이야기</Text>}
      </View>
      {/* А3 (#1552, флаг audiobook_v1): QR аудиокниги — только когда она куплена; нет — обложка как раньше */}
      {book.audiobook && (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: 10 }}>
          <QrMark text={book.audiobook.url} size={48} />
          <Text style={{ fontSize: 8, color: COLOR.muted, marginLeft: 8, maxWidth: 150 }}>{book.audiobook.label}</Text>
        </View>
      )}
    </Page>
  );
}

function TocLine({ ch, page, font }: { ch: BookChapter; page: number | undefined; font: string[] }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", marginBottom: 3 }} wrap={false}>
      <View style={{ flex: 1, paddingRight: 8 }}>
        <Text style={{ fontSize: 10, lineHeight: 1.3 }}>{ch.title}</Text>
        {ch.titleKo && <Text style={{ fontFamily: font, fontSize: 8, color: COLOR.muted, lineHeight: 1.3 }}>{ch.titleKo}</Text>}
      </View>
      <Text style={{ fontSize: 10, color: COLOR.inkSoft, minWidth: 18, textAlign: "right" }}>{page ?? "·"}</Text>
    </View>
  );
}

/** #464: строка оглавления главы-раздела — «Глава 1. <подзаголовок из слов рассказчика>» (подзаголовка нет — «Глава 1»). */
function TocSectionLine({ sec, page, font }: { sec: SectionChapter; page: number | undefined; font: string[] }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", marginBottom: 3 }} wrap={false}>
      <View style={{ flex: 1, paddingRight: 8 }}>
        <Text style={{ fontSize: 10, lineHeight: 1.3 }}>{sec.ru.title ? `Глава ${sec.number}. ${sec.ru.title}` : `Глава ${sec.number}`}</Text>
        {sec.second?.title && <Text style={{ fontFamily: font, fontSize: 8, color: COLOR.muted, lineHeight: 1.3 }}>{sec.second.title}</Text>}
      </View>
      <Text style={{ fontSize: 10, color: COLOR.inkSoft, minWidth: 18, textAlign: "right" }}>{page ?? "·"}</Text>
    </View>
  );
}

/** Волна 3a: строка оглавления вставки («Наказ внукам», «Слова нашей семьи»). */
function TocInsertLine({ title, page }: { title: string; page: number | undefined }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", marginBottom: 3 }} wrap={false}>
      <Text style={{ flex: 1, paddingRight: 8, fontSize: 10, lineHeight: 1.3 }}>{title}</Text>
      <Text style={{ fontSize: 10, color: COLOR.inkSoft, minWidth: 18, textAlign: "right" }}>{page ?? "·"}</Text>
    </View>
  );
}

function Toc({ book, pages }: { book: BookModel; pages: PageMap }) {
  return (
    <View>
      <Text style={s.kicker}>
        {book.second === "ko" ? (
          <>
            СОДЕРЖАНИЕ <Text style={{ fontFamily: FAMILY_KO }}>· 차례</Text>
          </>
        ) : (
          "СОДЕРЖАНИЕ"
        )}
      </Text>
      <View style={s.rule} />
      {/* Ф2 (#1614): книга нескольких рассказчиков — оглавление частями «Рассказывает …»; один — как раньше */}
      {book.parts?.length ? (
        <>
          <TocPartLine caption={book.narrator!} pages={pages} first />
          <TocBody body={book} second={book.second} pages={pages} />
          {book.parts.map((p) => (
            <View key={p.id}>
              <TocPartLine caption={p.caption} pages={pages} />
              <TocBody body={p} second={book.second} pages={pages} />
            </View>
          ))}
        </>
      ) : (
        <TocBody body={book} second={book.second} pages={pages} />
      )}
      {/* волна 3a: «Слова нашей семьи» — после глав (перед частями на других языках) */}
      {book.inserts.words.length > 0 && (
        <View style={{ marginTop: 6, borderTopWidth: 0.5, borderTopColor: COLOR.line, paddingTop: 10 }}>
          <TocInsertLine title={WORDS_TITLE.ru} page={pages[INSERT_KEY.words]} />
        </View>
      )}
      {book.extras.map((part) => (
        <View key={part.lang} style={{ marginTop: 6, borderTopWidth: 0.5, borderTopColor: COLOR.line, paddingTop: 10 }}>
          <Text style={{ fontSize: 8, letterSpacing: 1.2, color: COLOR.seal, marginBottom: 4 }}>
            ЕЩЁ ОДИН ЯЗЫК КНИГИ <Text style={{ fontFamily: secondFont(part.lang) }}>· {EXTRA_LABEL[part.lang].own}</Text>
          </Text>
          {part.chapters.map((ch) => (
            <View key={ch.id} style={{ flexDirection: "row", alignItems: "flex-end", marginBottom: 3 }} wrap={false}>
              <Text style={{ flex: 1, paddingRight: 8, fontFamily: secondFont(part.lang), fontSize: 10, lineHeight: 1.3 }}>{ch.title}</Text>
              <Text style={{ fontSize: 10, color: COLOR.inkSoft, minWidth: 18, textAlign: "right" }}>{pages[extraKey(part.lang, ch.id)] ?? "·"}</Text>
            </View>
          ))}
        </View>
      ))}
      {/* волна 3a: «Наказ внукам» — последняя страница перед выходными данными */}
      {book.inserts.behest && (
        <View style={{ marginTop: 6, borderTopWidth: 0.5, borderTopColor: COLOR.line, paddingTop: 10 }}>
          <TocInsertLine title={BEHEST_TITLE} page={pages[INSERT_KEY.behest]} />
        </View>
      )}
      {/* Д8b (флаг family_recipe_v2): «Рецепты нашей семьи» — после «Наказа», перед выходными данными */}
      {book.inserts.familyRecipes?.length ? (
        <View style={{ marginTop: 6, borderTopWidth: 0.5, borderTopColor: COLOR.line, paddingTop: 10 }}>
          <TocInsertLine title={RECIPES_TITLE.ru} page={pages[INSERT_KEY.recipes]} />
        </View>
      ) : null}
      {/* В2a (флаг book_editions): «Внуки спрашивают» — после «Рецептов нашей семьи» */}
      {book.inserts.kinAsks?.length ? (
        <View style={{ marginTop: 6, borderTopWidth: 0.5, borderTopColor: COLOR.line, paddingTop: 10 }}>
          <TocInsertLine title={KIN_TITLE.ru} page={pages[INSERT_KEY.kin]} />
        </View>
      ) : null}
      {/* В2b (флаг book_editions): «Голоса семьи» — после «Рецептов», перед выходными данными */}
      {book.inserts.familyVoices?.voices.length ? (
        <View style={{ marginTop: 6, borderTopWidth: 0.5, borderTopColor: COLOR.line, paddingTop: 10 }}>
          <TocInsertLine title={book.inserts.familyVoices.title} page={pages[INSERT_KEY.voices]} />
        </View>
      ) : null}
    </View>
  );
}


/** Ф2 (#1614): главы и «Слова внукам» одного рассказчика в оглавлении (у книги одного рассказчика — всё оглавление глав). */
function TocBody({ body, second, pages }: { body: Pick<NarratorBody, "groups" | "legacy">; second: SecondLang | null; pages: PageMap }) {
  return (
    <>
      {body.groups.map((g) => (
        <View key={g.ru} style={{ marginBottom: 7 }}>
          <Text style={{ fontSize: 7.5, letterSpacing: 1.2, color: COLOR.seal, marginBottom: 2, lineHeight: 1.3 }}>
            {g.number && !g.section ? `ГЛАВА ${g.number} · ` : null}
            {g.ko ? (
              <>
                {g.ru.toUpperCase()} <Text style={{ fontFamily: FAMILY_KO }}>· {g.ko}</Text>
              </>
            ) : (
              g.ru.toUpperCase()
            )}
          </Text>
          {g.section && <TocSectionLine sec={g.section} page={pages[g.section.key]} font={secondFont(second)} />}
          {g.chapters.map((ch) => (
            <TocLine key={ch.id} ch={ch} page={pages[ch.id]} font={secondFont(second)} />
          ))}
        </View>
      ))}
      {(body.legacy.chapters.length > 0 || body.legacy.section) && (
        <View style={{ marginTop: 6, borderTopWidth: 0.5, borderTopColor: COLOR.line, paddingTop: 10 }}>
          <Text style={{ fontSize: 8, letterSpacing: 1.2, color: COLOR.seal, marginBottom: 4 }}>
            {body.legacy.ko ? (
              <>
                {body.legacy.ru.toUpperCase()} <Text style={{ fontFamily: FAMILY_KO }}>· {body.legacy.ko}</Text>
              </>
            ) : (
              body.legacy.ru.toUpperCase()
            )}
          </Text>
          {body.legacy.section && <TocSectionLine sec={body.legacy.section} page={pages[body.legacy.section.key]} font={secondFont(second)} />}
          {body.legacy.chapters.map((ch) => (
            <TocLine key={ch.id} ch={ch} page={pages[ch.id]} font={secondFont(second)} />
          ))}
        </View>
      )}
    </>
  );
}

/** Ф2 (#1614): строка части «Рассказывает …» в оглавлении. */
function TocPartLine({ caption, pages, first = false }: { caption: NarratorCaption; pages: PageMap; first?: boolean }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", marginTop: first ? 0 : 8, marginBottom: 6, borderTopWidth: first ? 0 : 0.5, borderTopColor: COLOR.line, paddingTop: first ? 0 : 8 }} wrap={false}>
      <Text style={{ flex: 1, paddingRight: 8, fontSize: 11, fontWeight: 700, lineHeight: 1.3 }}>
        {caption.ru}
        {caption.ko ? <Text style={{ fontFamily: FAMILY_KO, fontWeight: 400, color: COLOR.inkSoft }}>{` · ${caption.ko}`}</Text> : null}
      </Text>
      <Text style={{ fontSize: 10, color: COLOR.inkSoft, minWidth: 18, textAlign: "right" }}>{pages[caption.key] ?? "·"}</Text>
    </View>
  );
}

/** Ф2 (#1614): страница части «Рассказывает …» — имя, годы и место рождения рассказчика. */
function PartDivider({ caption, place, collect }: { caption: NarratorCaption; place: string | null; collect?: BookDocumentProps["collect"] }) {
  const meta = [caption.years, place].filter(Boolean).join(" · ");
  return (
    <View style={{ alignItems: "center", paddingTop: 120 }}>
      <PageMark id={caption.key} collect={collect} />
      <View style={{ width: 54, height: 1.5, backgroundColor: COLOR.gold, marginBottom: 22 }} />
      <Text style={{ fontSize: 22, fontWeight: 700, textAlign: "center", lineHeight: 1.3 }}>{caption.ru}</Text>
      {caption.ko && <Text style={{ fontFamily: FAMILY_KO, fontSize: 14, color: COLOR.inkSoft, marginTop: 8, lineHeight: 1.4, textAlign: "center" }}>{caption.ko}</Text>}
      {meta ? <Text style={{ fontSize: 10.5, color: COLOR.muted, marginTop: 12, textAlign: "center" }}>{meta}</Text> : null}
    </View>
  );
}

// ---------------- #235 → #415 древо семьи: «ядро + ветви + лесенка» ----------------
// Печатная карточка без фото ≈ 74 × 44 pt: имя до 2 строк 8 pt, годы, кем приходится. 4 в ряд (рабочая ширина A5 ≈ 330 pt).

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
        borderColor: p.viewer ? COLOR.seal : COLOR.line,
        backgroundColor: COLOR.paper,
        borderRadius: 4,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* имя в 2 строки 8 pt; длинное (ФИО) — мельче, но целиком, без обрезки */}
      <Text style={{ fontSize: p.name.length > 24 ? 6.8 : 8, fontWeight: 700, lineHeight: 1.15, textAlign: "center" }}>{p.name}</Text>
      {ko && p.nameKo && <Text style={{ fontFamily: FAMILY_KO, fontSize: 6.5, color: COLOR.inkSoft, lineHeight: 1.3, textAlign: "center" }}>{p.nameKo}</Text>}
      {p.years && <Text style={{ fontSize: 6.5, color: COLOR.muted, lineHeight: 1.3 }}>{p.years}</Text>}
      {p.place ? <Text style={{ fontSize: 5.8, color: COLOR.muted, lineHeight: 1.3, textAlign: "center" }}>{p.place}</Text> : null}
      {(p.viewer || p.label) && (
        <Text style={{ fontSize: 5.6, color: p.viewer ? COLOR.seal : COLOR.inkSoft, letterSpacing: 0.4, lineHeight: 1.3, textTransform: "uppercase", textAlign: "center" }}>
          {p.viewer ? "книга" : p.label}
        </Text>
      )}
    </View>
  );
}

/** Пара — капсулой, один человек — карточкой */
function TreeUnit({ unit, ko }: { unit: BookTreePerson[]; ko: boolean }) {
  const pair = unit.length > 1;
  return (
    <View
      wrap={false}
      style={{
        flexDirection: "row",
        padding: pair ? 2.5 : 0,
        borderRadius: 6,
        backgroundColor: pair ? COLOR.paperDeep : undefined,
        borderWidth: pair ? 0.6 : 0,
        borderColor: COLOR.line,
      }}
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
    <Text style={{ fontSize: 6.5, letterSpacing: 1.2, color: COLOR.muted, textTransform: "uppercase", textAlign: "center", marginBottom: 3 }}>
      {title}
      {second && <Text style={{ fontFamily: secondFont(lang), letterSpacing: 0.4, textTransform: "none" }}>{` · ${second}`}</Text>}
    </Text>
  );
}

const Stem = () => <View style={{ width: 1, height: 7, backgroundColor: COLOR.gold, alignSelf: "center", marginVertical: 1 }} />;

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

function TreeHead({ title, ko }: { title: string; ko: string | null }) {
  return (
    <>
      <Text style={s.kicker}>Древо семьи</Text>
      <Text style={{ ...s.h1, fontSize: 19 }}>{title}</Text>
      {ko && <Text style={s.h1ko}>{ko}</Text>}
      <View style={{ ...s.rule, marginVertical: 10 }} />
    </>
  );
}

/** «Наша семья» — одна страница: старшие → рассказчик (братья и сёстры плашками) → дети (внуки списком под родителем) */
function TreeCorePage({ tree, second, pages }: { tree: BookTree; second: SecondLang | null; pages: PageMap }) {
  const ko = second === "ko";
  const core = tree.core;
  return (
    <View wrap={Boolean(tree.asOf)}>
      <TreeHead title="Наша семья" ko={ko ? "우리 가족" : null} />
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
            <Text style={{ fontSize: 6.3, color: COLOR.muted, lineHeight: 1.6 }}>Братья и сёстры:</Text>
            {core.narrator.siblings.map((n, i) => (
              <Text key={i} style={{ fontSize: 6.3, lineHeight: 1.3, paddingHorizontal: 4, paddingVertical: 1.5, borderRadius: 6, backgroundColor: COLOR.paperDeep }}>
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
                  <Text style={{ fontSize: 6.3, color: COLOR.inkSoft, lineHeight: 1.35, textAlign: "center", marginTop: 2, maxWidth: ch.unit.length > 1 ? CARD_W * 2 + 8 : CARD_W + 10 }}>
                    {`внуки: ${ch.grandchildren.join(", ")}`}
                  </Text>
                )}
                {ch.branch && <Text style={{ fontSize: 6.3, color: COLOR.seal, lineHeight: 1.35, marginTop: 1 }}>{`семья — стр. ${pages[ch.branch] ?? "·"}`}</Text>}
              </View>
            ))}
          </View>
        </View>
      )}
      {core.looseGrandchildren.length > 0 && (
        <Text style={{ fontSize: 6.5, color: COLOR.inkSoft, textAlign: "center", marginTop: 8 }}>{`Внуки: ${core.looseGrandchildren.join(", ")}`}</Text>
      )}
      <Text style={{ fontSize: 7, color: COLOR.muted, marginTop: 10, textAlign: "center" }}>{tree.asOf ? familyTreeNote(tree.asOf, "ru") : treeNote(tree, "ru")}</Text>
    </View>
  );
}

/** «Ветвь <имя>»: ребёнок рассказчика и его потомки рядами */
function TreeBranchPage({ branch, second, collect }: { branch: BookTree["branches"][number]; second: SecondLang | null; collect?: BookDocumentProps["collect"] }) {
  return (
    <View>
      <PageMark id={branch.key} collect={collect} />
      <TreeHead title={branchTitle(branch)} ko={null} />
      {branch.rows.map((row, i) => (
        <View key={i} wrap={row.joined === undefined}>
          {i > 0 && !branch.rest && !row.joined && <Stem />}
          <TreeRowView row={row} second={second} />
        </View>
      ))}
    </View>
  );
}

/** «Лесенка»: родословная по одной линии — только имена, от старшего к рассказчику, каждая ступень правее */
function TreeLadder({ ladder, second }: { ladder: NonNullable<BookTree["ladder"]>; second: SecondLang | null }) {
  const step = Math.min(18, 200 / Math.max(1, ladder.names.length - 1));
  return (
    <View wrap={false} style={{ marginTop: 18 }}>
      <Text style={s.kicker}>
        {ladder.title}
        {ladder.second && <Text style={{ fontFamily: secondFont(second), textTransform: "none" }}>{` · ${ladder.second}`}</Text>}
      </Text>
      <View style={{ ...s.rule, marginVertical: 8 }} />
      {ladder.names.map((n, i) => (
        <Text key={i} style={{ marginLeft: i * step, fontSize: i === ladder.names.length - 1 ? 9.5 : 9, fontWeight: i === ladder.names.length - 1 ? 700 : 400, lineHeight: 1.5, color: i === ladder.names.length - 1 ? COLOR.seal : COLOR.ink }}>
          {i ? "└ " : ""}
          {n}
        </Text>
      ))}
    </View>
  );
}

/**
 * Невидимая fixed-метка первого прохода: повторяется на каждой странице <Page> главы,
 * минимальный номер = страница начала главы (для оглавления).
 */
function PageMark({ id, collect }: { id: string; collect?: BookDocumentProps["collect"] }) {
  if (!collect) return null;
  return (
    <Text
      fixed
      style={{ position: "absolute", top: 4, left: 4, fontSize: 1, lineHeight: 1, color: COLOR.paper }}
      render={({ pageNumber }) => {
        collect.mark(id, pageNumber);
        return ".";
      }}
    />
  );
}

/** Страница книги с колонтитулом и номером; wrap — содержимое перетекает на следующие страницы. */
function BookPage({
  title,
  collect,
  ko = true,
  size = "A5",
  children,
}: Sized & {
  title: string;
  collect?: BookDocumentProps["collect"];
  /** #231: в книге есть корейский (по умолчанию — как было) */
  ko?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Page size={size} style={s.page} wrap>
      <RunningHead title={title} ko={ko} />
      {children}
      <Folio collect={collect} size={size} />
    </Page>
  );
}

function Chapter({
  ch,
  legacy,
  title,
  gender,
  second,
  collect,
  recipes,
  size,
}: Sized & {
  ch: BookChapter;
  legacy: boolean;
  title: string;
  gender: NarratorGender;
  /** #230: второй язык книги — ko (как сейчас) или kk (#231); null — сплошной русский текст */
  second: SecondLang | null;
  collect?: BookDocumentProps["collect"];
  /** #452: «Рецепт семьи» этой истории (нет — глава как раньше) */
  recipes?: readonly RecipeCard[];
}) {
  const ko = second === "ko";
  const font = secondFont(second);
  const paraRu = paragraphs(ch.textRu);
  const paraKo = paragraphs(ch.textKo);
  const cards = recipes ?? [];
  // карточка — сразу за абзацем о блюде и не отрывается от него: та же страница, что рассказ
  const at = new Map<number, RecipeCard[]>();
  for (const r of cards) at.set(recipeAnchor(paraRu, r), [...(at.get(recipeAnchor(paraRu, r)) ?? []), r]);
  return (
    <BookPage size={size} title={title} collect={collect} ko={ko}>
      <PageMark id={ch.id} collect={collect} />
      <View>
        <Text style={s.kicker}>
          {ko ? (
            <>
              {legacy ? "Наказ" : ch.blockRu} <Text style={{ fontFamily: FAMILY_KO }}>· {legacy ? "당부" : ch.blockKo}</Text>
            </>
          ) : legacy ? (
            "Наказ"
          ) : (
            ch.blockRu
          )}
        </Text>
        <Text style={s.h1}>{ch.title}</Text>
        {ch.titleKo && <Text style={{ ...s.h1ko, fontFamily: font }}>{ch.titleKo}</Text>}
        {/* #735: кусок в разделе без своих рассказов — откуда он, подписью под названием раздела */}
        {ch.source && <Text style={{ fontSize: 8.5, color: COLOR.muted, lineHeight: 1.4, marginTop: 4 }}>{ch.source}</Text>}
        <View style={s.rule} />

        {/* #415: на русской странице — только русская цитата; цитата второго языка — на его странице ниже */}
        {ch.quote && (
          <View style={{ borderLeftWidth: 2, borderLeftColor: COLOR.seal, paddingLeft: 10, marginBottom: 12 }} wrap={false}>
            <Text style={{ fontStyle: "italic", fontSize: legacy ? 14 : 12.5, lineHeight: 1.45 }}>«{ch.quote}»</Text>
          </View>
        )}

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

      {paraKo.length > 0 && second && (
        <View break>
          <Text style={s.kicker}>
            {ko ? <Text style={{ fontFamily: FAMILY_KO }}>{legacy ? "당부" : ch.blockKo}</Text> : legacy ? "Наказ" : ch.blockRu}
            {` · ${SECOND_LABEL[second].kicker}`}
          </Text>
          <Text style={{ ...s.h1ko, fontFamily: font, fontSize: 17, color: COLOR.ink, fontWeight: 700, marginTop: 6 }}>{ch.titleKo ?? ch.title}</Text>
          <View style={s.rule} />
          {ch.quoteKo && (
            <View style={{ borderLeftWidth: 2, borderLeftColor: COLOR.seal, paddingLeft: 10, marginBottom: 12 }} wrap={false}>
              <Text style={{ fontFamily: font, fontSize: ko ? (legacy ? 12 : 11) : legacy ? 14 : 12.5, lineHeight: ko ? 1.6 : 1.45 }}>
                {ko ? <>“{ch.quoteKo}”</> : <>«{ch.quoteKo}»</>}
              </Text>
            </View>
          )}
          <View style={ko ? s.ko : { fontFamily: FAMILY_RU }}>
            {paraKo.map((p, i) => (
              <Text key={i} style={ko ? s.paraKo : s.para}>
                {p}
              </Text>
            ))}
          </View>
          {/* #452: перевод рецепта — на странице второго языка; годного перевода нет — рецепт только по-русски */}
          <RecipeTranslations cards={cards} lang={second} />
        </View>
      )}
    </BookPage>
  );
}

// ---------------- #452: «Рецепт семьи» (подфлаг family_recipe) ----------------

/**
 * Карточка рецепта: блюдо, кто готовил, продукты, шаги — словами рассказчика (lib/book/level/recipe.ts). Шрифты и
 * кегли — как у вставки «Слова нашей семьи». Не разрывается между страницами.
 */
function RecipeBox({ recipe, lang }: { recipe: Pick<RecipeCard, "dish" | "cook" | "ingredients" | "steps"> | RecipeTr; lang: BookLang }) {
  const font = lang === "ko" ? FAMILY_KO : FAMILY_RU;
  const ko = lang === "ko";
  const L = RECIPE_LABELS[lang];
  const small = { fontFamily: font, fontSize: ko ? 8.5 : 9, color: COLOR.inkSoft, lineHeight: 1.5 };
  const body = { fontFamily: font, fontSize: ko ? 9.5 : 10.5, lineHeight: ko ? 1.6 : 1.4 };
  return (
    <View wrap={false} style={{ backgroundColor: COLOR.paperDeep, borderLeftWidth: 2, borderLeftColor: COLOR.gold, paddingVertical: 9, paddingHorizontal: 11, marginTop: 3, marginBottom: 11 }}>
      {/* #641: казахский заголовок — тоже прописными вразрядку (причина потери буквы у «І» устранена в fonts.ts → primeGlyphs);
          корейский — обычным набором: у хангыля нет прописных */}
      {ko ? (
        <Text style={{ fontFamily: font, fontSize: 8.5, letterSpacing: 0.4, color: COLOR.seal, lineHeight: 1.4 }}>{RECIPE_TITLE.ko}</Text>
      ) : (
        <Text style={{ ...s.kicker, fontFamily: font }}>{RECIPE_TITLE[lang]}</Text>
      )}
      {recipe.dish ? <Text style={{ fontFamily: font, fontSize: ko ? 12 : 13.5, fontWeight: 700, lineHeight: 1.3, marginTop: 3 }}>{recipe.dish}</Text> : null}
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
          <Text style={{ ...body, width: 14, color: COLOR.seal, fontWeight: 700 }}>{i + 1}.</Text>
          <Text style={{ ...body, flex: 1 }}>{step}</Text>
        </View>
      ))}
      <Text style={{ ...small, fontSize: ko ? 7.5 : 8, marginTop: 5 }}>{L.said}</Text>
    </View>
  );
}

/**
 * Абзац о блюде и карточка рецепта сразу за ним. Карточка не разрывается: не поместилась под абзацем — встаёт в начало
 * следующей страницы той же главы (та же страница или тот же разворот, что рассказ о блюде). Абзац к карточке не
 * приклеиваем: иначе первый абзац главы уезжал бы со страницы с заголовком и QR.
 */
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

/** Переводы рецептов на язык страницы — только годные (нет — рецепт остаётся на русской странице). */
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

// ---------------- #464: глава-раздел сборщика (флаг book_assembler) ----------------

/** Абзацы главы: подзаголовок пункта костяка не отрывается от своего абзаца, «лесенка» предков — строками, целиком. */
function Pieces({ pieces, font, ko, recipes }: { pieces: readonly ChapterPiece[]; font: string[]; ko: boolean; /** #452: рецепты по номеру куска, за которым стоят */ recipes?: ReadonlyMap<number, RecipeCard[]> }) {
  return (
    <View style={ko ? s.ko : { fontFamily: font }}>
      {pieces.map((p, i) =>
        p.kind === "para" && recipes?.has(i) ? (
          <WithRecipe key={i} cards={recipes.get(i)!} lang="ru">
            <Text style={ko ? s.paraKo : s.para}>{p.text}</Text>
          </WithRecipe>
        ) :
        p.kind === "caption" ? (
          <Text key={i} minPresenceAhead={36} style={{ fontSize: ko ? 11.5 : 12, fontWeight: 700, lineHeight: 1.35, marginTop: i ? 8 : 0, marginBottom: 5, color: COLOR.ink }}>
            {p.text}
          </Text>
        ) : p.kind === "ladder" ? (
          <View key={i} wrap={false} style={{ borderLeftWidth: 1.5, borderLeftColor: COLOR.gold, paddingLeft: 10, marginTop: 2, marginBottom: 9 }}>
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

function Epigraph({ body, font, ko }: { body: SectionBody; font: string[]; ko: boolean }) {
  if (!body.epigraph) return null;
  return (
    <View style={{ borderLeftWidth: 2, borderLeftColor: COLOR.seal, paddingLeft: 10, marginBottom: 12 }} wrap={false}>
      {ko ? (
        <Text style={{ fontFamily: font, fontSize: 11, lineHeight: 1.6 }}>“{body.epigraph}”</Text>
      ) : (
        <Text style={{ fontFamily: font, fontStyle: "italic", fontSize: 12.5, lineHeight: 1.45 }}>«{body.epigraph}»</Text>
      )}
    </View>
  );
}

/**
 * Глава = раздел одним связным текстом: «Глава 1 · Корни», подзаголовок из слов рассказчика, эпиграф, ОДИН QR на
 * голоса главы, текст с подзаголовками. Второй язык — со следующей страницы: перевод главы целиком, а если его нет —
 * переводы историй главы по порядку (как печатались раньше, без своих QR).
 */
function SectionChapterPage({
  sec,
  title,
  gender,
  second,
  collect,
  recipes,
  size,
}: Sized & {
  sec: SectionChapter;
  title: string;
  gender: NarratorGender;
  second: SecondLang | null;
  collect?: BookDocumentProps["collect"];
  /** #452: «Рецепт семьи» историй этой главы */
  recipes?: readonly RecipeCard[];
}) {
  const ko = second === "ko";
  const font = secondFont(second);
  const hasSecond = Boolean(second && (sec.second || sec.secondStories.length));
  const cards = recipes ?? [];
  const at = recipePieces(sec.ru.pieces, cards);
  return (
    <BookPage size={size} title={title} collect={collect} ko={ko}>
      <PageMark id={sec.key} collect={collect} />
      <View>
        <Text style={s.kicker}>
          {`Глава ${sec.number} · ${sec.blockRu}`}
          {ko && sec.blockKo ? <Text style={{ fontFamily: FAMILY_KO }}> · {sec.blockKo}</Text> : null}
        </Text>
        <Text style={s.h1}>{sec.ru.title ?? sec.blockRu}</Text>
        {sec.second?.title && <Text style={{ ...s.h1ko, fontFamily: font }}>{sec.second.title}</Text>}
        <View style={s.rule} />
        <Epigraph body={sec.ru} font={FAMILY_RU} ko={false} />
        <VoiceBox url={sec.voiceUrl} gender={gender} ko={ko} caption={chapterVoiceCaption(gender)} />
        <Pieces pieces={sec.ru.pieces} font={FAMILY_RU} ko={false} recipes={at} />
      </View>

      {hasSecond && second && (
        <View break>
          <Text style={s.kicker}>
            {ko ? <Text style={{ fontFamily: FAMILY_KO }}>{sec.blockKo}</Text> : sec.blockRu}
            {` · ${SECOND_LABEL[second].kicker}`}
          </Text>
          {sec.second ? (
            <>
              <Text style={{ ...s.h1ko, fontFamily: font, fontSize: 17, color: COLOR.ink, fontWeight: 700, marginTop: 6 }}>{sec.second.title ?? sec.ru.title ?? sec.blockRu}</Text>
              <View style={s.rule} />
              <Epigraph body={sec.second} font={font} ko={ko} />
              <Pieces pieces={sec.second.pieces} font={font} ko={ko} />
              {/* #452: перевод рецепта — на странице второго языка */}
              <RecipeTranslations cards={cards} lang={second} />
            </>
          ) : (
            sec.secondStories.map((st, i) => (
              <View key={st.id} style={{ marginTop: i ? 12 : 0 }}>
                <Text minPresenceAhead={36} style={{ ...s.h1ko, fontFamily: font, fontSize: i ? 13 : 17, color: COLOR.ink, fontWeight: 700, marginTop: 6 }}>
                  {st.title}
                </Text>
                {i === 0 && <View style={s.rule} />}
                <View style={ko ? s.ko : { fontFamily: FAMILY_RU, marginTop: i ? 5 : 0 }}>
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
      )}
    </BookPage>
  );
}

/** #452: за каким куском главы стоит каждый рецепт (номер куска → рецепты); пусто — глава как раньше. */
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

function LegacyDivider({ book }: { book: Pick<NarratorBody, "legacy" | "storyteller"> }) {
  return (
    <View style={{ alignItems: "center", paddingTop: 120 }}>
      <View style={{ width: 40, height: 40, backgroundColor: COLOR.seal, borderRadius: 3, marginBottom: 22 }} />
      <Text style={{ fontSize: 24, fontWeight: 700, textAlign: "center", lineHeight: 1.3 }}>{book.legacy.ru}</Text>
      {book.legacy.ko && <Text style={{ fontFamily: FAMILY_KO, fontSize: 15, color: COLOR.inkSoft, marginTop: 8, lineHeight: 1.4 }}>{book.legacy.ko}</Text>}
      <View style={{ ...s.rule, marginVertical: 18 }} />
      <Text style={{ fontSize: 10.5, color: COLOR.inkSoft, textAlign: "center", maxWidth: 240 }}>
        То, что {book.storyteller.name} просит передать детям и внукам.
      </Text>
    </View>
  );
}

// ---------------- волна 3a: вставки уровня книги (флаг book_assembler) ----------------

/**
 * «Наказ внукам» — в конце книги: 1–5 фраз рассказчика из «Слов внукам», дословно (lib/book/level/behest.ts), и QR на
 * голос этих же историй.
 */
function BehestPage({ book, collect, size }: { book: BookModel; collect?: BookDocumentProps["collect"] } & Sized) {
  const behest = book.inserts.behest;
  if (!behest) return null;
  const ko = book.second === "ko";
  const big = behest.phrases.length <= 3;
  return (
    <BookPage size={size} title={book.title} collect={collect} ko={ko}>
      <PageMark id={INSERT_KEY.behest} collect={collect} />
      <View>
        <Text style={s.kicker}>{book.storyteller.name}</Text>
        <Text style={s.h1}>{BEHEST_TITLE}</Text>
        {ko && <Text style={s.h1ko}>당부</Text>}
        <View style={s.rule} />
        {behest.phrases.map((phrase, i) => (
          <View key={i} wrap={false} style={{ borderLeftWidth: 2, borderLeftColor: COLOR.seal, paddingLeft: 10, marginBottom: big ? 14 : 10 }}>
            <Text style={{ fontStyle: "italic", fontSize: big ? 14 : 12.5, lineHeight: 1.45 }}>«{phrase}»</Text>
            {/* #548: та же фраза на других языках книги — только годный перевод; нет его — фраза только здесь */}
            {bookLangs(book).map((l) =>
              behest.translations?.[i]?.[l] ? (
                <Text key={l} style={{ fontFamily: secondFont(l), fontSize: big ? 11.5 : 10.5, color: COLOR.inkSoft, lineHeight: 1.5, marginTop: 3 }}>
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

/**
 * Д8b (флаг family_recipe_v2): «Рецепты нашей семьи» — рецепты, записанные отдельным блоком: страница на рецепт —
 * QR на голос рецепта, карточка словами рассказчика и её годный перевод на второй язык книги (нет — только по-русски).
 */
function FamilyRecipePages({ book, collect, size }: { book: BookModel; collect?: BookDocumentProps["collect"] } & Sized) {
  const list = book.inserts.familyRecipes ?? [];
  if (!list.length) return null;
  const ko = book.second === "ko";
  const second = book.second;
  const caption = book.gender === "f" ? "Послушайте этот рецепт её голосом" : book.gender === "m" ? "Послушайте этот рецепт его голосом" : "Послушайте этот рецепт голосом рассказчика";
  return (
    <>
      {list.map((r, i) => (
        <BookPage size={size} key={r.storyId} title={book.title} collect={collect} ko={ko}>
          {i === 0 && <PageMark id={INSERT_KEY.recipes} collect={collect} />}
          <View>
            <Text style={s.kicker}>{book.storyteller.name}</Text>
            <Text style={s.h1}>{RECIPES_TITLE.ru}</Text>
            {second ? <Text style={second === "ko" ? s.h1ko : { ...s.h1ko, fontFamily: secondFont(second) }}>{RECIPES_TITLE[second]}</Text> : null}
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

/** В2a (#1487, флаг book_editions): «Внуки спрашивают» — вопрос цитатой (кто спросил), ответ словами рассказчика, QR ответа. */
function KinAskPages({ book, collect, size }: { book: BookModel; collect?: BookDocumentProps["collect"] } & Sized) {
  const list = book.inserts.kinAsks ?? [];
  if (!list.length) return null;
  const ko = book.second === "ko";
  const second = book.second;
  const caption = book.gender === "f" ? "Послушайте этот ответ её голосом" : book.gender === "m" ? "Послушайте этот ответ его голосом" : "Послушайте этот ответ голосом рассказчика";
  return (
    <>
      {list.map((k, i) => (
        <BookPage size={size} key={k.id} title={book.title} collect={collect} ko={ko}>
          {i === 0 && <PageMark id={INSERT_KEY.kin} collect={collect} />}
          <View>
            {i === 0 ? (
              <>
                <Text style={s.kicker}>{book.storyteller.name}</Text>
                <Text style={s.h1}>{KIN_TITLE.ru}</Text>
                {second ? <Text style={second === "ko" ? s.h1ko : { ...s.h1ko, fontFamily: secondFont(second) }}>{KIN_TITLE[second]}</Text> : null}
                <View style={s.rule} />
                <Text style={{ fontSize: 10, color: COLOR.inkSoft, lineHeight: 1.45, marginBottom: 10 }}>{KIN_LEAD.ru}</Text>
              </>
            ) : null}
            <Text style={{ fontSize: 13, fontStyle: "italic", lineHeight: 1.4 }}>{`«${k.question}»`}</Text>
            <Text style={{ fontSize: 9, color: COLOR.inkSoft, marginTop: 2, marginBottom: 10 }}>{`— ${kinAsker(k.by, k.age)}`}</Text>
            <Text style={{ fontSize: 11, lineHeight: 1.55, marginBottom: 10 }}>{k.answer}</Text>
            {k.voiceUrl ? <VoiceBox url={k.voiceUrl} gender={book.gender} ko={ko} caption={caption} /> : null}
          </View>
        </BookPage>
      ))}
    </>
  );
}

/**
 * В2b (#1485, флаг book_editions): «Голоса семьи» — 1–3 цитаты родных о рассказчике, подпись «Имя, кто» и QR к каждому
 * голосу (страница голоса /listen/voice). Это голоса живых людей их словами — без пересказа и без «цифровых двойников».
 */
function FamilyVoicesPage({ book, collect, size }: { book: BookModel; collect?: BookDocumentProps["collect"] } & Sized) {
  const fv = book.inserts.familyVoices;
  if (!fv?.voices.length) return null;
  const ko = book.second === "ko";
  return (
    <BookPage size={size} title={book.title} collect={collect} ko={ko}>
      <PageMark id={INSERT_KEY.voices} collect={collect} />
      <View>
        <Text style={s.kicker}>{book.storyteller.name}</Text>
        <Text style={s.h1}>{fv.title}</Text>
        <Text style={{ fontSize: 10, color: COLOR.inkSoft, lineHeight: 1.45, marginTop: 4 }}>{fv.lead}</Text>
        <View style={s.rule} />
        {fv.voices.map((v) => (
          <View key={v.id} style={{ marginBottom: 14 }}>
            <View style={{ borderLeftWidth: 2, borderLeftColor: COLOR.seal, paddingLeft: 10 }}>
              <Text style={{ fontStyle: "italic", fontSize: 12, lineHeight: 1.45, ...(v.lang && v.lang !== "ru" ? { fontFamily: secondFont(v.lang as SecondLang) } : {}) }}>«{v.text}»</Text>
            </View>
            <View wrap={false} style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 }}>
              <View style={{ backgroundColor: COLOR.paper, padding: 2, borderRadius: 3, borderWidth: 0.5, borderColor: COLOR.line }}>
                <QrMark text={v.voiceUrl} size={44} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: 700, fontSize: 10, lineHeight: 1.35 }}>— {v.signature}</Text>
                <Text style={{ fontSize: 7.5, color: COLOR.muted, lineHeight: 1.4 }}>{fv.qrLabel}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </BookPage>
  );
}

/**
 * «Слова нашей семьи»: слова, которые в главах стоят без пояснений, — со значением из словаря семьи или глоссария
 * культурного пакета (lib/book/level/words.ts). Заголовок — на каждом языке книги; корейский эквивалент слова — если
 * в книге есть корейский и он есть в глоссарии.
 */
function WordsPage({ book, collect, size }: { book: BookModel; collect?: BookDocumentProps["collect"] } & Sized) {
  const words = book.inserts.words;
  if (!words.length) return null;
  const ko = book.second === "ko";
  const langs = bookLangs(book);
  return (
    <BookPage size={size} title={book.title} collect={collect} ko={ko}>
      <PageMark id={INSERT_KEY.words} collect={collect} />
      <View>
        <Text style={s.h1}>{WORDS_TITLE.ru}</Text>
        {langs.map((l) => (
          <Text key={l} style={{ ...s.h1ko, fontFamily: secondFont(l) }}>
            {WORDS_TITLE[l]}
          </Text>
        ))}
        <View style={s.rule} />
        <Text style={{ fontSize: 9.5, color: COLOR.inkSoft, lineHeight: 1.5, marginBottom: 12 }}>
          Эти слова стоят в книге так, как их говорят у нас дома. Здесь — что они значат.
        </Text>
        {words.map((w) => (
          <View key={w.word} wrap={false} style={{ flexDirection: "row", marginBottom: 7, borderBottomWidth: 0.5, borderBottomColor: COLOR.line, paddingBottom: 6 }}>
            <Text style={{ width: 104, paddingRight: 8, fontWeight: 700, fontSize: 11, lineHeight: 1.35 }}>{w.word}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 10.5, lineHeight: 1.4 }}>{w.meaning}</Text>
              {/* #545: значение для читателя части на этом языке; нет его — читатель видит русское выше. ko — с эквивалентом. */}
              {langs.map((l) => {
                const line = wordLine(w, l);
                return line ? (
                  <Text key={l} style={{ fontFamily: secondFont(l), fontSize: 9, color: COLOR.inkSoft, lineHeight: 1.5 }}>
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

/** Языки книги кроме русского: второй язык и докупленные части (#340). */
function bookLangs(book: BookModel): SecondLang[] {
  return [...new Set<SecondLang>([...(book.second ? [book.second] : []), ...book.extras.map((p) => p.lang)])];
}

/** #340: разворот-разделитель части на докупленном языке. */
function ExtraDivider({ part }: { part: ExtraPart }) {
  return (
    <View style={{ alignItems: "center", paddingTop: 120 }}>
      <View style={{ width: 40, height: 40, backgroundColor: COLOR.seal, borderRadius: 3, marginBottom: 22 }} />
      <Text style={{ fontFamily: secondFont(part.lang), fontSize: 24, fontWeight: 700, textAlign: "center", lineHeight: 1.3 }}>{EXTRA_LABEL[part.lang].own}</Text>
      <Text style={{ fontSize: 13, color: COLOR.inkSoft, marginTop: 8, lineHeight: 1.4 }}>Ещё один язык книги</Text>
      <View style={{ ...s.rule, marginVertical: 18 }} />
      <Text style={{ fontSize: 10.5, color: COLOR.inkSoft, textAlign: "center", maxWidth: 240 }}>
        Те же главы — на {EXTRA_LABEL[part.lang].prep} языке. Голос — по QR-коду в главе выше.
      </Text>
    </View>
  );
}

/** #340: глава в части на докупленном языке — заголовок, цитата, текст (без QR: он в основной главе). */
function ExtraChapterPage({ ch, lang, title, ko, collect, size }: { ch: ExtraChapter; lang: SecondLang; title: string; ko: boolean; collect?: BookDocumentProps["collect"] } & Sized) {
  const font = secondFont(lang);
  const isKo = lang === "ko";
  return (
    <BookPage size={size} title={title} collect={collect} ko={ko}>
      <PageMark id={extraKey(lang, ch.id)} collect={collect} />
      <View>
        <Text style={{ ...s.kicker, fontFamily: font }}>
          {ch.block} · {EXTRA_LABEL[lang].own}
        </Text>
        <Text style={{ ...s.h1, fontFamily: font, fontSize: isKo ? 17 : 21 }}>{ch.title}</Text>
        <View style={s.rule} />
        {ch.quote && (
          <View style={{ borderLeftWidth: 2, borderLeftColor: COLOR.seal, paddingLeft: 10, marginBottom: 12 }} wrap={false}>
            <Text style={{ fontFamily: font, fontSize: isKo ? 11 : 12.5, lineHeight: isKo ? 1.6 : 1.45 }}>{isKo ? <>“{ch.quote}”</> : <>«{ch.quote}»</>}</Text>
          </View>
        )}
        {ch.pieces ? (
          <Pieces pieces={ch.pieces} font={font} ko={isKo} />
        ) : (
          <View style={isKo ? s.ko : { fontFamily: FAMILY_RU }}>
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

/** «на корейский» / «на корейский и казахский» — языки перевода книги для последней страницы (#340). */
function colophonLangs(book: BookModel): string {
  const names = [book.second ? SECOND_LABEL[book.second].colophon.replace(/^на /, "") : null, ...book.extras.map((p) => EXTRA_LABEL[p.lang].name)].filter(Boolean);
  return `на ${names.join(" и ")} ${names.length > 1 ? "языки" : "язык"}`;
}

function Colophon({ book }: { book: BookModel }) {
  const date = book.builtAt.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
  return (
    <View style={{ paddingTop: 300 }}>
      <View style={s.rule} />
      <Text style={{ fontSize: 9.5, color: COLOR.inkSoft, lineHeight: 1.6 }}>
        {/* #415: пол не знаем — без «рассказал(а)» */}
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
        <Text style={{ fontFamily: FAMILY_KO, fontSize: 8.5, color: COLOR.muted, lineHeight: 1.7, marginTop: 6 }}>
          이 책은 가족을 위해 직접 목소리로 들려준 이야기를 담았습니다.
        </Text>
      )}
      <Text style={{ fontSize: 8, color: COLOR.muted, marginTop: 14 }}>
        {book.title} · собрано {date} · «Книга семьи», Алматы
      </Text>
    </View>
  );
}

type RecipesOf = { ofStory: (id: string) => RecipeCard[] | undefined; ofSection: (sec: SectionChapter) => RecipeCard[] | undefined };

/**
 * Главы одного рассказчика по порядку страниц и «Слова внукам» (Ф2, #1614: у книги нескольких рассказчиков — у каждого свои).
 * У книги одного рассказчика — те же страницы, что раньше.
 */
function NarratorPages({ body, title, second, collect, size, ofStory, ofSection }: Sized & RecipesOf & { body: NarratorBody; title: string; second: SecondLang | null; collect?: BookDocumentProps["collect"] }) {
  const gender = body.gender;
  const ko = second === "ko";
  return (
    <>
      {/* #464: глава-раздел сборщика — одной главой; истории без готовой главы — как раньше */}
      {body.units.map((u) =>
        u.kind === "section" ? (
          <SectionChapterPage size={size} key={u.section.key} sec={u.section} title={title} gender={gender} second={second} collect={collect} recipes={ofSection(u.section)} />
        ) : (
          <Chapter size={size} key={u.chapter.id} ch={u.chapter} legacy={false} title={title} gender={gender} second={second} collect={collect} recipes={ofStory(u.chapter.id)} />
        ),
      )}
      {(body.legacy.chapters.length > 0 || body.legacy.section) && (
        <BookPage size={size} title={title} collect={collect} ko={ko}>
          <LegacyDivider book={body} />
        </BookPage>
      )}
      {body.legacy.section && <SectionChapterPage size={size} sec={body.legacy.section} title={title} gender={gender} second={second} collect={collect} recipes={ofSection(body.legacy.section)} />}
      {body.legacy.chapters.map((ch) => (
        <Chapter size={size} key={ch.id} ch={ch} legacy title={title} gender={gender} second={second} collect={collect} recipes={ofStory(ch.id)} />
      ))}
    </>
  );
}

/** Ф2 (#1614): часть второго и следующих рассказчиков — страница «Рассказывает …», затем его главы. */
function NarratorPart({ part, title, second, collect, size, ofStory, ofSection }: Sized & RecipesOf & { part: import("./model").NarratorPart; title: string; second: SecondLang | null; collect?: BookDocumentProps["collect"] }) {
  return (
    <>
      <BookPage size={size} title={title} collect={collect} ko={second === "ko"}>
        <PartDivider caption={part.caption} place={part.storyteller.birth_place} collect={collect} />
      </BookPage>
      <NarratorPages body={part} title={title} second={second} collect={collect} size={size} ofStory={ofStory} ofSection={ofSection} />
    </>
  );
}

export function BookDocument({ book, pages = {}, collect, size = "A5" }: BookDocumentProps) {
  const ko = book.second === "ko";
  const second = book.second;
  // #452: рецепты по историям; нет рецептов — undefined, главы печатаются как раньше
  const recipes = book.inserts.recipes ?? [];
  const ofStory = (id: string) => (recipes.length ? recipes.filter((r) => r.storyId === id) : undefined);
  const ofSection = (sec: SectionChapter) => (recipes.length ? recipes.filter((r) => sec.storyIds.includes(r.storyId)) : undefined);
  return (
    <Document title={book.title} author={book.storyteller.name} subject={ko ? "Книга семьи · 우리 이야기" : "Книга семьи"} creator="Книга семьи" producer="Книга семьи" language="ru">
      <Cover book={book} size={size} />
      <BookPage size={size} title={book.title} collect={collect} ko={ko}>
        <Toc book={book} pages={pages} />
      </BookPage>
      {/* #415: «Наша семья» (одна страница) → «Ветвь <имя>» → «лесенка» в конце последней страницы древа (не влезла —
          следующей страницей) */}
      {book.tree && (
        <BookPage size={size} title={book.title} collect={collect} ko={ko}>
          <TreeCorePage tree={book.tree} second={second} pages={pages} />
          {book.tree.ladder && !book.tree.branches.length && <TreeLadder ladder={book.tree.ladder} second={second} />}
        </BookPage>
      )}
      {book.tree?.branches.map((br, i, all) => (
        <BookPage size={size} key={br.key} title={book.title} collect={collect} ko={ko}>
          <TreeBranchPage branch={br} second={second} collect={collect} />
          {i === all.length - 1 && book.tree!.ladder && <TreeLadder ladder={book.tree!.ladder} second={second} />}
        </BookPage>
      ))}
      {/* Ф2 (#1614): книга нескольких рассказчиков — частями «Рассказывает …», у каждого свои главы и «Слова внукам» */}
      {book.parts?.length ? (
        <>
          <BookPage size={size} title={book.title} collect={collect} ko={ko}>
            <PartDivider caption={book.narrator!} place={book.storyteller.birth_place} collect={collect} />
          </BookPage>
          <NarratorPages body={book} title={book.title} second={second} collect={collect} size={size} ofStory={ofStory} ofSection={ofSection} />
          {book.parts.map((p) => (
            <NarratorPart key={p.id} part={p} title={book.title} second={second} collect={collect} size={size} ofStory={ofStory} ofSection={ofSection} />
          ))}
        </>
      ) : (
        <NarratorPages body={book} title={book.title} second={second} collect={collect} size={size} ofStory={ofStory} ofSection={ofSection} />
      )}
      {/* волна 3a: «Слова нашей семьи» — после глав; нет вставки — книга как раньше */}
      <WordsPage size={size} book={book} collect={collect} />
      {/* #340: докупленные языки — отдельной частью перед последней страницей; нет — книга как раньше */}
      {book.extras.flatMap((part) => [
        <BookPage size={size} key={`extra-${part.lang}`} title={book.title} collect={collect} ko={ko}>
          <ExtraDivider part={part} />
        </BookPage>,
        ...part.chapters.map((ch) => <ExtraChapterPage size={size} key={`${part.lang}-${ch.id}`} ch={ch} lang={part.lang} title={book.title} ko={ko} collect={collect} />),
      ])}
      {/* волна 3a: «Наказ внукам» — в конце книги, последним словом рассказчика перед выходными данными */}
      <BehestPage size={size} book={book} collect={collect} />
      {/* Д8b (флаг family_recipe_v2): «Рецепты нашей семьи» — после «Наказа внукам», перед выходными данными */}
      <FamilyRecipePages size={size} book={book} collect={collect} />
      {/* В2a (флаг book_editions): «Внуки спрашивают» — вопрос родных и ответ словами рассказчика, QR на голос ответа */}
      <KinAskPages size={size} book={book} collect={collect} />
      {/* В2b (флаг book_editions): «Голоса семьи» — после «Рецептов», перед выходными данными; нет голосов — страницы нет */}
      <FamilyVoicesPage size={size} book={book} collect={collect} />
      <BookPage size={size} title={book.title} collect={collect} ko={ko}>
        <Colophon book={book} />
      </BookPage>
    </Document>
  );
}
