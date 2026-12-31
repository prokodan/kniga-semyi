// Л2c (#1336, флаг book_any_lang): документ PDF книги на любых 1–2 языках (модель ./any.ts). Обложка → содержание на
// основном языке → главы: на основном языке, у разворота следом — на втором; QR на голоса главы → вставки → последняя
// страница. Шрифт — по письменности языка (lib/book/display.ts pdfFontKind: хангыль — Noto Serif KR, остальное — шрифт
// книги; в Cormorant v3 есть и ә…і, и ґ є ї, запасной — Noto Serif).
// Л3a (#1337): вставки уровня книги на языках книги — «Слова нашей семьи», «Наказ внукам», «Рецепты нашей семьи»
// (family_recipe_v2), древо «Наша семья»; одна страница (моно) или основной язык, ниже второй (разворот). Вид v3 (флаг
// design_v3 — book.v3): цвета и шрифты v3, эмблема на обложке, номер главы печатью / нефритом — как у прежней книги ru | ko.
// Без design_v3 — прежний вид (./theme.ts). Новых цветов нет: значения — из ./theme.ts и ./theme-v3.ts.
import { Fragment, type ReactNode } from "react";
import { Document, G, Image, Page, Path, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import QRCode from "qrcode";
import type { BookLang } from "@/lib/types";
import { upperIn } from "@/lib/i18n/case";
import type { ChapterPiece } from "../chapters";
import { langOwnName, pdfFontKind } from "../display";
import { ANY_INSERT_TITLE, ANY_PDF_TEXT, type AnyBody, type AnyBookModel, type AnyChapter, type AnyLine, type AnyTreePerson, type AnyTreeRow } from "./any";
import { EMBLEM, MEMOROOTS, type BrandMark } from "./brand";
import { coverFamilyLine, coverFontSize } from "./cover-v3";
import { KIN_LEAD, kinAsker } from "../level/kin";
import type { BookSize, PageCollector, PageMap } from "./document";
import { FAMILY_ANY, FAMILY_ANY_KO } from "./fonts";
import { FAMILY_V3, FAMILY_V3_KO, FAMILY_V3_SMALL } from "./fonts-v3";
import { COLOR, PAGE, TYPE } from "./theme";
import { COLOR_V3, TYPE_V3 } from "./theme-v3";
import type { RecipeTr } from "../level/recipe";
import { ChapterPhoto, wholeQuote } from "./photo-view";
import { QR_ROW, quoteRoom, textHeight, type PagePhoto, type PhotoPages } from "./photos";

export interface AnyDocumentProps {
  book: AnyBookModel;
  pages?: PageMap;
  collect?: PageCollector;
  size?: BookSize;
  /** Ф3 (флаг book_photos_v1): фото глав по страницам — только вид v3; нет — книга байт в байт как раньше */
  photos?: PhotoPages;
}

/** Ключи вставок в карте страниц (оглавление). */
const KEY = { words: "any:words", behest: "any:behest", recipes: "any:recipes", tree: "any:tree", voices: "any:voices", kin: "any:kin" } as const;
const SHEET_H: Record<BookSize, number> = { A5: 595.28, A4: 841.89 };

// ---------------- вид: прежний или v3 ----------------

interface Theme {
  paper: string;
  cover: string;
  ink: string;
  inkSoft: string;
  muted: string;
  line: string;
  seal: string;
  sealDark: string;
  rule: string;
  gold: string;
  jade: string;
  serif: string[];
  ko: string[];
  small: string[];
  body: number;
  bodyKo: number;
  leading: number;
  title: number;
  kicker: number;
  note: number;
}

const LEGACY: Theme = {
  paper: COLOR.paper,
  cover: COLOR.paperDeep,
  ink: COLOR.ink,
  inkSoft: COLOR.inkSoft,
  muted: COLOR.muted,
  line: COLOR.line,
  seal: COLOR.seal,
  sealDark: COLOR.seal,
  rule: COLOR.gold,
  gold: COLOR.gold,
  jade: COLOR.inkSoft,
  serif: FAMILY_ANY,
  ko: FAMILY_ANY_KO,
  small: FAMILY_ANY,
  body: TYPE.body,
  bodyKo: TYPE.bodyKo,
  leading: TYPE.leading,
  title: 20,
  kicker: 8,
  note: 8.5,
};

const V3: Theme = {
  paper: COLOR_V3.paper,
  cover: COLOR_V3.linen,
  ink: COLOR_V3.walnut,
  inkSoft: COLOR_V3.inkSoft,
  muted: COLOR_V3.muted,
  line: COLOR_V3.line,
  seal: COLOR_V3.seal,
  sealDark: COLOR_V3.sealDark,
  rule: COLOR_V3.copper,
  gold: COLOR_V3.gold,
  jade: COLOR_V3.jade,
  serif: FAMILY_V3,
  ko: FAMILY_V3_KO,
  small: FAMILY_V3_SMALL,
  body: TYPE_V3.body,
  bodyKo: TYPE_V3.bodyKo,
  leading: TYPE_V3.leading,
  title: TYPE_V3.title,
  kicker: TYPE_V3.kicker,
  note: TYPE_V3.min,
};

const themeOf = (book: AnyBookModel): Theme => (book.v3 ? V3 : LEGACY);
const fontOf = (th: Theme, lang: BookLang) => (pdfFontKind(lang) === "kr" ? th.ko : th.serif);
const koText = (lang: BookLang) => pdfFontKind(lang) === "kr";

function styles(th: Theme) {
  return StyleSheet.create({
    page: { backgroundColor: th.paper, color: th.ink, fontFamily: th.serif, fontSize: th.body, lineHeight: th.leading, paddingTop: PAGE.top, paddingBottom: PAGE.bottom, paddingHorizontal: PAGE.side },
    header: { position: "absolute", top: 26, left: PAGE.side, right: PAGE.side, flexDirection: "row", justifyContent: "space-between", fontSize: th === V3 ? TYPE_V3.head : TYPE.small, color: th.muted, letterSpacing: 0.6, borderBottomWidth: 0.5, borderBottomColor: th.line, paddingBottom: 4 },
    footer: { position: "absolute", top: 552, left: PAGE.side, right: PAGE.side, textAlign: "center", fontSize: th === V3 ? TYPE_V3.folio : 8.5, lineHeight: 1, color: th.muted },
    number: { fontSize: TYPE_V3.number, lineHeight: 1, color: th.seal, marginBottom: 6 },
    kicker: { fontSize: th.kicker, letterSpacing: 1.6, color: th.sealDark, marginBottom: 4, fontWeight: th === V3 ? 700 : 400 },
    h1: { fontSize: th.title, fontWeight: 700, lineHeight: 1.25, marginBottom: 6 },
    h1second: { fontSize: th === V3 ? 13 : 12, color: th.inkSoft, lineHeight: 1.4, marginBottom: 2 },
    sub: { fontSize: th === V3 ? 15 : 12, color: th.inkSoft, marginBottom: 10 },
    epigraph: { fontStyle: "italic", color: th.inkSoft, borderLeftWidth: 2, borderLeftColor: th.gold, paddingLeft: 10, marginBottom: 12 },
    para: { marginBottom: 7, textAlign: "justify" },
    caption: { fontSize: th === V3 ? 14 : 11.5, fontWeight: 700, marginTop: 8, marginBottom: 5 },
    ladder: { marginBottom: 8, paddingLeft: 12 },
    rule: { width: 40, height: 1, backgroundColor: th.rule, marginVertical: 12 },
    small: { fontSize: th.note, color: th.muted, lineHeight: 1.4 },
  });
}
type S = ReturnType<typeof styles>;

// ---------------- знаки ----------------

function QrMark({ text, size, color }: { text: string; size: number; color: string }) {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = qr.modules.size;
  const margin = 2;
  let d = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.modules.get(x, y)) d += `M${x + margin} ${y + margin}h1v1h-1z`;
  const box = n + margin * 2;
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${box} ${box}`}>
      <Path d={d} fill={color} />
    </Svg>
  );
}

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

function Folio({ s, collect, size }: { s: S; collect?: PageCollector; size: BookSize }) {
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

function PageMark({ id, collect, th }: { id: string; collect?: PageCollector; th: Theme }) {
  if (!collect) return null;
  return (
    <Text
      fixed
      style={{ position: "absolute", top: 4, left: 4, fontSize: 1, lineHeight: 1, color: th.paper }}
      render={({ pageNumber }) => {
        collect.mark(id, pageNumber);
        return ".";
      }}
    />
  );
}

function BookPage({ book, s, collect, size, children, font }: { book: AnyBookModel; s: S; collect?: PageCollector; size: BookSize; children: ReactNode; font?: string[] }) {
  return (
    <Page size={size} style={{ ...s.page, ...(font ? { fontFamily: font } : {}) }} wrap>
      <View style={s.header} fixed>
        <Text>{book.title}</Text>
        <Text style={{ fontFamily: fontOf(themeOf(book), book.main) }}>{ANY_PDF_TEXT[book.main].brand}</Text>
      </View>
      {children}
      <Folio s={s} collect={collect} size={size} />
    </Page>
  );
}

/** Заголовок вставки: на основном языке крупно, на втором — строкой ниже. */
function InsertHead({ th, s, titles }: { th: Theme; s: S; titles: AnyLine[] }) {
  const [main, ...rest] = titles;
  if (!main) return null;
  return (
    <View>
      <Text style={{ ...s.h1, fontFamily: fontOf(th, main.lang) }}>{main.text}</Text>
      {rest.map((l) => (
        <Text key={l.lang} style={{ ...s.h1second, fontFamily: fontOf(th, l.lang) }}>
          {l.text}
        </Text>
      ))}
      <View style={s.rule} />
    </View>
  );
}

const titlesOf = (book: AnyBookModel, table: Readonly<Record<BookLang, string>>): AnyLine[] =>
  [book.main, ...(book.second ? [book.second] : [])].map((lang) => ({ lang, text: table[lang] }));

function VoiceRow({ th, s, url, lang }: { th: Theme; s: S; url: string; lang: BookLang }) {
  return (
    <View wrap={false} style={{ flexDirection: "row", alignItems: "center", gap: 10, borderTopWidth: 0.5, borderBottomWidth: 0.5, borderColor: th.line, paddingVertical: 6, marginBottom: 12 }}>
      <QrMark text={url} size={54} color={th.ink} />
      <View style={{ flexShrink: 1, fontFamily: fontOf(th, lang) }}>
        <Text style={{ fontWeight: 700, fontSize: th.note + 2, lineHeight: 1.3 }}>{ANY_PDF_TEXT[lang].listen}</Text>
        {/* «наведите камеру телефона» — вторая часть подписи QR главы */}
        <Text style={s.small}>{ANY_PDF_TEXT[lang].voice.split(" — ")[1] ?? ""}</Text>
      </View>
    </View>
  );
}

// ---------------- обложка и содержание ----------------

/** Подпись «КНИГА СЕМЬИ» над / под названием — заглавными по правилам языка (у ko заглавных нет). */
const brandCaps = (lang: BookLang) => upperIn(ANY_PDF_TEXT[lang].brand, lang);

function Cover({ book, size }: { book: AnyBookModel; size: BookSize }) {
  const th = themeOf(book);
  const st = book.storyteller;
  // годы без «род.» / «г. р.» — подпись не на языке книги не нужна: «1940» / «1940–2019»
  const years = st.birth_year ? `${st.birth_year}${st.death_year ? `–${st.death_year}` : ""}` : null;
  // Ф2 (#1614): у книги нескольких рассказчиков на обложке — все имена; годы — на страницах частей
  const meta = book.coverName ? "" : [years, st.birth_place].filter(Boolean).join(" · ");
  const ko = book.langs.slice(0, 2).includes("ko");
  const langs = (
    <Text style={{ fontSize: book.v3 ? 12 : 10, color: th.inkSoft, marginTop: 10, textAlign: book.v3 ? "center" : "left" }}>
      {[book.main, ...(book.second ? [book.second] : [])].map((l, i) => (
        <Text key={l} style={{ fontFamily: fontOf(th, l) }}>{`${i > 0 ? "  |  " : ""}${langOwnName(l)}`}</Text>
      ))}
    </Text>
  );
  // А3 (#1552, флаг audiobook_v1): QR аудиокниги с подписью на основном языке — только когда она куплена; нет — как раньше
  const audiobook = book.audiobook ? (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", marginBottom: book.v3 ? 10 : 0, marginTop: book.v3 ? 0 : 10 }}>
      <QrMark text={book.audiobook.url} size={48} color={th.ink} />
      <Text style={{ fontSize: 8, color: th.muted, marginLeft: 8, maxWidth: 150, fontFamily: fontOf(th, book.main) }}>{book.audiobook.label}</Text>
    </View>
  ) : null;
  if (book.v3) {
    // как обложка прежней книги v3: эмблема, «Семья <фамилия>» (из данных книги, без догадок), фото, имя, языки книги
    const family = book.main === "ru" ? coverFamilyLine(book.title, st.name) : null;
    return (
      <Page size={size} style={{ backgroundColor: th.cover, color: th.ink, fontFamily: th.serif, paddingTop: 48, paddingBottom: 34, paddingHorizontal: 44 }}>
        <View style={{ alignItems: "center" }}>
          <Mark mark={EMBLEM} width={book.photo ? 62 : 84} color={th.seal} />
        </View>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: coverFontSize(family ?? book.title, family ? 34 : 26, size), fontWeight: 700, textAlign: "center", lineHeight: 1.15 }}>{family ?? book.title}</Text>
          {/* «Книга семьи» на основном языке книги (решение 18.12, A-05 #1398); memoroots — латиницей внизу */}
          <Text style={{ fontSize: 12, fontWeight: 700, letterSpacing: 2.4, color: th.sealDark, marginTop: 10, textAlign: "center", fontFamily: fontOf(th, book.main) }}>{brandCaps(book.main)}</Text>
          <View style={{ width: 40, height: 1, backgroundColor: th.rule, marginVertical: book.photo ? 14 : 22 }} />
          {book.photo ? (
            <View style={{ padding: 5, backgroundColor: th.paper, borderWidth: 0.75, borderColor: th.line, marginBottom: 14 }}>
              {/* eslint-disable-next-line jsx-a11y/alt-text -- Image из react-pdf, не <img> */}
              <Image src={book.photo} style={{ width: 112, height: 138, objectFit: "cover" }} />
            </View>
          ) : null}
          <Text style={{ fontSize: coverFontSize(book.coverName ?? st.name, 16, size), fontWeight: 700, textAlign: "center", lineHeight: 1.25 }}>{book.coverName ?? st.name}</Text>
          {ko && st.name_ko && !book.coverName ? <Text style={{ fontFamily: th.ko, fontSize: 12, color: th.inkSoft, marginTop: 3, textAlign: "center" }}>{st.name_ko}</Text> : null}
          {meta ? <Text style={{ fontSize: 11, color: th.muted, marginTop: 5, textAlign: "center" }}>{meta}</Text> : null}
          {langs}
        </View>
        {audiobook}
        <View style={{ alignItems: "center" }}>
          <Mark mark={MEMOROOTS} width={74} color={th.muted} />
        </View>
      </Page>
    );
  }
  return (
    <Page size={size} style={{ backgroundColor: th.cover, color: th.ink, fontFamily: th.serif, padding: 44 }}>
      {/* «Книга семьи» на основном языке книги (решение 18.12, A-05 #1398) */}
      <Text style={{ fontSize: 8.5, letterSpacing: 2, color: th.muted, fontFamily: fontOf(th, book.main) }}>{brandCaps(book.main)}</Text>
      <View style={{ flexGrow: 1, justifyContent: "center" }}>
        {/* eslint-disable-next-line jsx-a11y/alt-text -- Image из react-pdf, не <img> */}
        {book.photo ? <Image src={book.photo} style={{ width: 120, height: 120, borderRadius: 60, objectFit: "cover", marginBottom: 18 }} /> : null}
        <Text style={{ fontSize: coverFontSize(book.coverName ?? st.name, 28, size, "serif"), fontWeight: 700, lineHeight: 1.2 }}>{book.coverName ?? st.name}</Text>
        {ko && st.name_ko && !book.coverName ? <Text style={{ fontFamily: th.ko, fontSize: 16, color: th.inkSoft, marginTop: 4 }}>{st.name_ko}</Text> : null}
        {meta ? <Text style={{ fontSize: 10, color: th.muted, marginTop: 6 }}>{meta}</Text> : null}
        <View style={{ height: 1, width: 48, backgroundColor: th.gold, marginVertical: 16 }} />
        <Text style={{ fontSize: 14 }}>{book.title}</Text>
        {langs}
      </View>
      {audiobook}
    </Page>
  );
}

function Contents({ book, pages, size, s }: { book: AnyBookModel; pages?: PageMap; size: BookSize; s: S }) {
  const th = themeOf(book);
  const main = book.main;
  const ins = book.inserts;
  const extra: { key: string; titles: AnyLine[] }[] = [
    ...(ins.tree ? [{ key: KEY.tree, titles: ins.tree.title }] : []),
    ...(ins.words.length ? [{ key: KEY.words, titles: titlesOf(book, ANY_INSERT_TITLE.words) }] : []),
    ...(ins.behest ? [{ key: KEY.behest, titles: titlesOf(book, ANY_INSERT_TITLE.behest) }] : []),
    ...(ins.recipes.length ? [{ key: KEY.recipes, titles: titlesOf(book, ANY_INSERT_TITLE.recipes) }] : []),
    ...(ins.kin?.length ? [{ key: KEY.kin, titles: titlesOf(book, ANY_INSERT_TITLE.kin) }] : []),
    ...(ins.voices ? [{ key: KEY.voices, titles: [{ lang: book.main, text: ins.voices.title }] }] : []),
  ];
  const row = (key: string, first: string, second: AnyLine | null) => (
    <View key={key} style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 7 }} wrap={false}>
      <Text style={{ flexShrink: 1 }}>
        {first}
        {second ? <Text style={{ fontFamily: fontOf(th, second.lang), color: th.inkSoft }}>{`  |  ${second.text}`}</Text> : null}
      </Text>
      <Text style={{ color: th.muted }}>{pages?.[key] ?? "·"}</Text>
    </View>
  );
  return (
    <Page size={size} style={{ ...s.page, fontFamily: fontOf(th, main) }}>
      <Text style={{ ...s.h1, marginBottom: 16 }}>{ANY_PDF_TEXT[main].contents}</Text>
      {/* по порядку страниц: древо — перед главами, остальные вставки — после */}
      {extra.filter((x) => x.key === KEY.tree).map((x) => row(x.key, x.titles[0]?.text ?? "", x.titles[1] ?? null))}
      {book.chapters.map((c) => {
        const first = c.bodies[0]!;
        const second = c.bodies[1];
        const line = row(c.key, `${first.label} · ${first.heading}`, second ? { lang: second.lang, text: second.heading } : null);
        // Ф2 (#1614): книга нескольких рассказчиков — строка части «Рассказывает …» перед её главами
        if (!c.part) return line;
        return (
          <View key={`toc-${c.part.key}`}>
            <View style={{ marginTop: 6, marginBottom: 2 }}>{row(c.part.key, c.part.lines[0]?.text ?? "", c.part.lines[1] ?? null)}</View>
            {line}
          </View>
        );
      })}
      {extra.filter((x) => x.key !== KEY.tree).map((x) => row(x.key, x.titles[0]?.text ?? "", x.titles[1] ?? null))}
      <Folio s={s} size={size} />
    </Page>
  );
}

// ---------------- главы ----------------

function Piece({ p, lang, th, s }: { p: ChapterPiece; lang: BookLang; th: Theme; s: S }) {
  const ko = koText(lang);
  if (p.kind === "caption") return <Text style={s.caption}>{p.text}</Text>;
  if (p.kind === "ladder")
    return (
      <View style={s.ladder}>
        {p.lines.map((l, i) => (
          <Text key={i}>{l}</Text>
        ))}
      </View>
    );
  return <Text style={ko ? { ...s.para, fontSize: th.bodyKo, lineHeight: 1.75, textAlign: "left" } : s.para}>{p.text}</Text>;
}

/** Ф3: высота заголовка главы и раздела над фото (styles: h1, sub, h1second, kicker, rule) */
const chapterHead = (b: AnyBody): number =>
  TYPE_V3.number + 6 + TYPE_V3.kicker * TYPE_V3.leading + 4 + textHeight(b.heading, TYPE_V3.title * 1.1, 1.25 / 1.1) + 6 + (b.title ? textHeight(b.title, 15, TYPE_V3.leading) + 10 : 0);
const insertHead = (titles: readonly AnyLine[], lead: string, size: number, leading: number): number =>
  TYPE_V3.kicker * TYPE_V3.leading + 4 + titles.reduce((h, t, i) => h + (i ? textHeight(t.text, 13, 1.4) + 2 : textHeight(t.text, TYPE_V3.title * 1.1, 1.25 / 1.1) + 6), 0) + 25 + textHeight(lead, size, leading) + 12;

function Body({ b, voiceUrl, first, number, photo, th, s }: { b: AnyBody; photo?: PagePhoto; voiceUrl: string | null; first: boolean; number: number; th: Theme; s: S }) {
  return (
    <View style={{ fontFamily: fontOf(th, b.lang) }} break={!first}>
      {/* v3: номер главы крупно — печатью на основном языке, нефритом на втором (как у прежней книги v3) */}
      {th === V3 ? <Text style={{ ...s.number, color: first ? th.seal : th.jade }}>{number}</Text> : null}
      <Text style={s.kicker}>{upperIn(b.label, b.lang)}</Text>
      <Text style={s.h1}>{b.heading}</Text>
      {b.title ? <Text style={s.sub}>{b.title}</Text> : null}
      {first ? <ChapterPhoto photo={photo} head={chapterHead(b)} next={[quoteRoom(b.epigraph, th.body, th.leading)]} top={8} /> : null}
      {b.epigraph ? <Text {...wholeQuote(first ? photo : undefined, b.epigraph)} style={s.epigraph}>{b.epigraph}</Text> : null}
      {first && voiceUrl ? (
        <View wrap={false} style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <QrMark text={voiceUrl} size={54} color={th.ink} />
          <Text style={{ ...s.small, flexShrink: 1 }}>{ANY_PDF_TEXT[b.lang].voice}</Text>
        </View>
      ) : null}
      {b.pieces.map((p, i) => (
        <Piece key={i} p={p} lang={b.lang} th={th} s={s} />
      ))}
    </View>
  );
}

/** Ф2 (#1614): страница части «Рассказывает …» — подпись на языках книги, годы и место рождения рассказчика. */
function PartPage({ book, part, collect, size, s }: { book: AnyBookModel; part: NonNullable<AnyChapter["part"]>; collect?: PageCollector; size: BookSize; s: S }) {
  const th = themeOf(book);
  return (
    <BookPage book={book} s={s} collect={collect} size={size}>
      <PageMark id={part.key} collect={collect} th={th} />
      <View style={{ alignItems: "center", paddingTop: 110 }}>
        <View style={{ width: 48, height: 1.5, backgroundColor: th.gold, marginBottom: 20 }} />
        {part.lines.map((l, i) => (
          <Text key={l.lang} style={{ fontFamily: fontOf(th, l.lang), fontSize: i === 0 ? 22 : 14, fontWeight: i === 0 ? 700 : 400, color: i === 0 ? th.ink : th.inkSoft, textAlign: "center", lineHeight: 1.35, marginTop: i === 0 ? 0 : 6 }}>
            {l.text}
          </Text>
        ))}
        {part.meta ? <Text style={{ fontSize: 10.5, color: th.muted, marginTop: 12, textAlign: "center" }}>{part.meta}</Text> : null}
      </View>
    </BookPage>
  );
}

function ChapterPage({ book, c, collect, photo, size, s }: { book: AnyBookModel; c: AnyChapter; photo?: PagePhoto; collect?: PageCollector; size: BookSize; s: S }) {
  const th = themeOf(book);
  return (
    <BookPage book={book} s={s} collect={collect} size={size}>
      <PageMark id={c.key} collect={collect} th={th} />
      {c.bodies.map((b, i) => (
        <Body key={b.lang} b={b} voiceUrl={c.voiceUrl} first={i === 0} number={c.number} photo={photo} th={th} s={s} />
      ))}
    </BookPage>
  );
}

// ---------------- вставки (Л3a, #1337) ----------------

function TreeCard({ p, th, ko }: { p: AnyTreePerson; th: Theme; ko: boolean }) {
  const tiny = { fontFamily: th.small, fontSize: 6.5, lineHeight: 1.3 };
  return (
    <View wrap={false} style={{ width: 68, paddingVertical: 3, paddingHorizontal: 3, borderWidth: p.viewer ? 1 : 0.5, borderColor: p.viewer ? th.seal : th.line, backgroundColor: th.paper, alignItems: "center" }}>
      <Text style={{ ...tiny, fontSize: 7.5, fontWeight: 700, textAlign: "center" }}>{p.name}</Text>
      {ko && p.nameKo ? <Text style={{ ...tiny, fontFamily: th.ko, textAlign: "center", color: th.inkSoft }}>{p.nameKo}</Text> : null}
      {p.years ? <Text style={{ ...tiny, color: th.muted }}>{p.years}</Text> : null}
      {p.label ? <Text style={{ ...tiny, color: th.inkSoft, textAlign: "center" }}>{p.label}</Text> : null}
    </View>
  );
}

function TreePage({ book, collect, size, s }: { book: AnyBookModel; collect?: PageCollector; size: BookSize; s: S }) {
  const tree = book.inserts.tree;
  if (!tree) return null;
  const th = themeOf(book);
  const ko = book.langs.slice(0, 2).includes("ko");
  return (
    <BookPage book={book} s={s} collect={collect} size={size} font={fontOf(th, book.main)}>
      <PageMark id={KEY.tree} collect={collect} th={th} />
      <InsertHead th={th} s={s} titles={tree.title} />
      <TreeRows rows={tree.rows} th={th} ko={ko} s={s} />
      <Text style={{ ...s.small, marginTop: 8, textAlign: "center" }}>{tree.note}</Text>
    </BookPage>
  );
}

/** Р4б: «Ветвь …» и «Ещё родные» — только у древа всей семьи */
function TreeBranchPages({ book, collect, size, s }: { book: AnyBookModel; collect?: PageCollector; size: BookSize; s: S }) {
  const th = themeOf(book);
  const ko = book.langs.slice(0, 2).includes("ko");
  return (book.inserts.tree?.branches ?? []).map((b, i) => (
    <BookPage key={i} book={book} s={s} collect={collect} size={size} font={fontOf(th, book.main)}>
      <InsertHead th={th} s={s} titles={b.title} />
      <TreeRows rows={b.rows} th={th} ko={ko} s={s} apart={b.rest} />
    </BookPage>
  ));
}

/** apart — ряды не связаны между собой («Ещё родные»): без черты между ними */
function TreeRows({ rows, th, ko, s, apart }: { rows: readonly AnyTreeRow[]; th: Theme; ko: boolean; s: S; apart?: boolean }) {
  return (
    <>
      {rows.map((r, i) => (
        <View key={i} wrap={false} style={{ marginBottom: 4, alignItems: "center" }}>
          {r.titles.length ? (
            <Text style={{ ...s.kicker, textAlign: "center" }}>
              {r.titles.map((t, j) => (
                <Text key={t.lang} style={{ fontFamily: fontOf(th, t.lang), ...(j ? { color: th.inkSoft, fontWeight: 400 } : {}) }}>{`${j ? " · " : ""}${t.text}`}</Text>
              ))}
            </Text>
          ) : null}
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 4, rowGap: 4 }}>
            {r.units.map((u, k) => (
              <View key={k} style={{ flexDirection: "row", gap: 2 }}>
                {u.map((p, m) => (
                  <TreeCard key={m} p={p} th={th} ko={ko} />
                ))}
              </View>
            ))}
          </View>
          {i < rows.length - 1 && !apart && !rows[i + 1]!.joined ? <View style={{ width: 1, height: 7, backgroundColor: th.gold, marginTop: 4 }} /> : null}
        </View>
      ))}
    </>
  );
}

function WordsPage({ book, collect, size, s }: { book: AnyBookModel; collect?: PageCollector; size: BookSize; s: S }) {
  const words = book.inserts.words;
  if (!words.length) return null;
  const th = themeOf(book);
  return (
    <BookPage book={book} s={s} collect={collect} size={size} font={fontOf(th, book.main)}>
      <PageMark id={KEY.words} collect={collect} th={th} />
      <InsertHead th={th} s={s} titles={titlesOf(book, ANY_INSERT_TITLE.words)} />
      <Text style={{ ...s.small, color: th.inkSoft, marginBottom: 12 }}>{ANY_PDF_TEXT[book.main].wordsLead}</Text>
      {words.map((w) => (
        <View key={w.word} wrap={false} style={{ flexDirection: "row", marginBottom: 7, borderBottomWidth: 0.5, borderBottomColor: th.line, paddingBottom: 6 }}>
          <Text style={{ width: 104, paddingRight: 8, fontWeight: 700 }}>{w.word}</Text>
          <View style={{ flex: 1 }}>
            {w.meanings.map((m, i) => (
              <Text key={m.lang} style={{ fontFamily: fontOf(th, m.lang), ...(i ? { fontSize: th.note + 1, color: th.inkSoft } : {}) }}>
                {m.text}
              </Text>
            ))}
          </View>
        </View>
      ))}
    </BookPage>
  );
}

function BehestPage({ book, collect, size, s }: { book: AnyBookModel; collect?: PageCollector; size: BookSize; s: S }) {
  const behest = book.inserts.behest;
  if (!behest) return null;
  const th = themeOf(book);
  const big = behest.phrases.length <= 3;
  return (
    <BookPage book={book} s={s} collect={collect} size={size} font={fontOf(th, book.main)}>
      <PageMark id={KEY.behest} collect={collect} th={th} />
      <Text style={s.kicker}>{book.storyteller.name}</Text>
      <InsertHead th={th} s={s} titles={titlesOf(book, ANY_INSERT_TITLE.behest)} />
      {behest.phrases.map((ph, i) => (
        <View key={i} wrap={false} style={{ borderLeftWidth: 2, borderLeftColor: th.gold, paddingLeft: 10, marginBottom: big ? 14 : 10 }}>
          {ph.map((l, j) => (
            <Text key={l.lang} style={{ fontFamily: fontOf(th, l.lang), fontStyle: j ? "normal" : "italic", fontSize: j ? (big ? 12 : 11) : big ? 16 : 14, color: j ? th.inkSoft : th.ink, lineHeight: 1.45, marginTop: j ? 3 : 0 }}>
              «{l.text}»
            </Text>
          ))}
        </View>
      ))}
      <VoiceRow th={th} s={s} url={behest.voiceUrl} lang={book.main} />
    </BookPage>
  );
}

function RecipeBox({ recipe, lang, th }: { recipe: RecipeTr; lang: BookLang; th: Theme }) {
  const font = fontOf(th, lang);
  const L = ANY_INSERT_TITLE.recipeLabels[lang];
  const ko = koText(lang);
  const small = { fontFamily: font, fontSize: th.note, color: th.inkSoft, lineHeight: 1.5 };
  const body = { fontFamily: font, fontSize: ko ? 10 : th === V3 ? 11.5 : 10, lineHeight: ko ? 1.6 : 1.4 };
  return (
    <View wrap={false} style={{ backgroundColor: th.cover, borderLeftWidth: 2, borderLeftColor: th.gold, paddingVertical: 9, paddingHorizontal: 11, marginTop: 3, marginBottom: 11 }}>
      <Text style={{ fontFamily: font, fontSize: th.kicker, color: th.sealDark, letterSpacing: ko ? 0 : 1.2 }}>{ko ? ANY_INSERT_TITLE.recipe[lang] : upperIn(ANY_INSERT_TITLE.recipe[lang], lang)}</Text>
      {recipe.dish ? <Text style={{ fontFamily: font, fontSize: ko ? 12 : 15, fontWeight: 700, lineHeight: 1.3, marginTop: 3 }}>{recipe.dish}</Text> : null}
      {recipe.cook ? <Text style={{ ...small, marginTop: 2 }}>{`${L.cook}: ${recipe.cook}`}</Text> : null}
      <Text style={{ ...body, marginTop: 6 }}>
        <Text style={{ fontWeight: 700 }}>{`${L.need}: `}</Text>
        {recipe.ingredients.join(", ")}
      </Text>
      <Text style={{ ...body, fontWeight: 700, marginTop: 5 }}>{L.steps}</Text>
      {recipe.steps.map((step, i) => (
        <View key={i} style={{ flexDirection: "row", marginTop: 2 }}>
          <Text style={{ ...body, width: 16, color: th.seal, fontWeight: 700 }}>{`${i + 1}.`}</Text>
          <Text style={{ ...body, flex: 1 }}>{step}</Text>
        </View>
      ))}
      <Text style={{ ...small, marginTop: 5 }}>{L.said}</Text>
    </View>
  );
}

function RecipePages({ book, collect, size, s }: { book: AnyBookModel; collect?: PageCollector; size: BookSize; s: S }) {
  const list = book.inserts.recipes;
  if (!list.length) return null;
  const th = themeOf(book);
  return (
    <>
      {list.map((r, i) => (
        <BookPage key={r.storyId} book={book} s={s} collect={collect} size={size} font={fontOf(th, book.main)}>
          {i === 0 ? <PageMark id={KEY.recipes} collect={collect} th={th} /> : null}
          <Text style={s.kicker}>{book.storyteller.name}</Text>
          <InsertHead th={th} s={s} titles={titlesOf(book, ANY_INSERT_TITLE.recipes)} />
          {/* QR — сразу под заголовком: всегда на первой странице рецепта */}
          <VoiceRow th={th} s={s} url={r.voiceUrl} lang={book.main} />
          {r.cards.map((c) => (
            <RecipeBox key={c.lang} recipe={c.recipe} lang={c.lang} th={th} />
          ))}
        </BookPage>
      ))}
    </>
  );
}

/** В2a (#1487, флаг book_editions): «Внуки спрашивают» — вопрос родных, кто спросил, ответ словами рассказчика, QR ответа. */
function KinPages({ book, collect, photo, size, s }: { book: AnyBookModel; photo?: PagePhoto; collect?: PageCollector; size: BookSize; s: S }) {
  const list = book.inserts.kin ?? [];
  if (!list.length) return null;
  const th = themeOf(book);
  return (
    <>
      {list.map((k, i) => (
        <BookPage key={k.id} book={book} s={s} collect={collect} size={size} font={fontOf(th, book.main)}>
          {i === 0 ? <PageMark id={KEY.kin} collect={collect} th={th} /> : null}
          {i === 0 ? <Text style={s.kicker}>{book.storyteller.name}</Text> : null}
          {i === 0 ? <InsertHead th={th} s={s} titles={titlesOf(book, ANY_INSERT_TITLE.kin)} /> : null}
          {i === 0 ? <Text style={{ color: th.inkSoft, marginBottom: 10 }}>{KIN_LEAD[book.main]}</Text> : null}
          {i === 0 ? <ChapterPhoto photo={photo} head={insertHead(titlesOf(book, ANY_INSERT_TITLE.kin), KIN_LEAD[book.main], th.body, th.leading)} next={[quoteRoom(`«${k.question}»`, th.body, th.leading) + 2 + th.note * th.leading]} /> : null}
          <Text style={{ marginBottom: 2 }}>{`«${k.question}»`}</Text>
          <Text style={{ fontSize: th.note, color: th.inkSoft, marginBottom: 10 }}>{`— ${kinAsker(k.by, k.age, book.main)}`}</Text>
          <Text style={{ marginBottom: 10 }}>{k.answer}</Text>
          {k.voiceUrl ? <VoiceRow th={th} s={s} url={k.voiceUrl} lang={book.main} /> : null}
        </BookPage>
      ))}
    </>
  );
}

/** В2b (#1485, флаг book_editions): «Голоса семьи» — цитаты родных с подписью «Имя, кто» и QR к каждому голосу. */
function FamilyVoicesPage({ book, collect, photo, size, s }: { book: AnyBookModel; photo?: PagePhoto; collect?: PageCollector; size: BookSize; s: S }) {
  const fv = book.inserts.voices;
  if (!fv?.voices.length) return null;
  const th = themeOf(book);
  return (
    <BookPage book={book} s={s} collect={collect} size={size} font={fontOf(th, book.main)}>
      <PageMark id={KEY.voices} collect={collect} th={th} />
      <Text style={s.kicker}>{book.storyteller.name}</Text>
      <InsertHead th={th} s={s} titles={[{ lang: book.main, text: fv.title }]} />
      <Text style={{ ...s.small, color: th.inkSoft, marginBottom: 12 }}>{fv.lead}</Text>
      <ChapterPhoto photo={photo} head={insertHead([{ lang: book.main, text: fv.title }], fv.lead, th.note, 1.4)} next={[QR_ROW, 0].map((qr) => quoteRoom(fv.voices[0]!.text, 13, 1.45) + qr)} />
      {fv.voices.map((v, i) => {
        const lang = (v.lang ?? book.main) as BookLang;
        const last = photo && i === fv.voices.length - 1; // отступ после последней цитаты не должен увести её от фото
        return (
          <View key={v.id} style={{ marginBottom: last ? 0 : 14 }}>
            <View {...wholeQuote(photo, v.text)} style={{ borderLeftWidth: 2, borderLeftColor: th.gold, paddingLeft: 10 }}>
              <Text style={{ fontFamily: fontOf(th, lang), fontStyle: "italic", fontSize: 13, lineHeight: 1.45 }}>«{v.text}»</Text>
            </View>
            <View wrap={false} style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 }}>
              <QrMark text={v.voiceUrl} size={44} color={th.ink} />
              <View style={{ flexShrink: 1 }}>
                <Text style={{ fontFamily: fontOf(th, book.main), fontWeight: 700, fontSize: th.note + 2, lineHeight: 1.3 }}>— {v.signature}</Text>
                <Text style={{ ...s.small, fontFamily: fontOf(th, book.main) }}>{fv.qrLabel}</Text>
              </View>
            </View>
          </View>
        );
      })}
    </BookPage>
  );
}

function Colophon({ book, size, s }: { book: AnyBookModel; size: BookSize; s: S }) {
  const th = themeOf(book);
  return (
    <Page size={size} style={{ ...s.page, fontFamily: fontOf(th, book.main), justifyContent: "flex-end" }}>
      <Text style={{ color: th.inkSoft, marginBottom: 6 }}>{ANY_PDF_TEXT[book.main].colophon}</Text>
      <Text style={{ fontFamily: fontOf(th, book.main), fontSize: th.note, color: th.muted }}>
        {book.v3 ? `${ANY_PDF_TEXT[book.main].brand} · memoroots · ${book.builtAt.getFullYear()}` : `${ANY_PDF_TEXT[book.main].brand} · ${book.builtAt.getFullYear()}`}
      </Text>
    </Page>
  );
}

export function BookDocumentAny({ book, pages, collect, size = "A5", photos }: AnyDocumentProps) {
  const s = styles(themeOf(book));
  return (
    <Document title={book.title} author={book.storyteller.name} language={book.main}>
      <Cover book={book} size={size} />
      <Contents book={book} pages={pages} size={size} s={s} />
      <TreePage book={book} collect={collect} size={size} s={s} />
      <TreeBranchPages book={book} collect={collect} size={size} s={s} />
      {book.chapters.map((c) =>
        c.part ? (
          <Fragment key={c.key}>
            <PartPage book={book} part={c.part} collect={collect} size={size} s={s} />
            <ChapterPage book={book} c={c} photo={photos?.get(c.key)} collect={collect} size={size} s={s} />
          </Fragment>
        ) : (
          <ChapterPage key={c.key} book={book} c={c} photo={photos?.get(c.key)} collect={collect} size={size} s={s} />
        ),
      )}
      <WordsPage book={book} collect={collect} size={size} s={s} />
      <BehestPage book={book} collect={collect} size={size} s={s} />
      <RecipePages book={book} collect={collect} size={size} s={s} />
      <KinPages book={book} photo={photos?.get("kin")} collect={collect} size={size} s={s} />
      <FamilyVoicesPage book={book} photo={photos?.get("voices")} collect={collect} size={size} s={s} />
      <Colophon book={book} size={size} s={s} />
    </Document>
  );
}
