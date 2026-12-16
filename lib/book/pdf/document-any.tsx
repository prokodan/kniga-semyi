// Л2c (#1336, флаг book_any_lang): документ PDF книги на любых 1–2 языках (модель ./any.ts). Обложка → содержание на
// основном языке → главы: на основном языке, у разворота следом — на втором; QR на голоса главы → последняя страница.
// Шрифт — по письменности языка (lib/book/display.ts pdfFontKind: хангыль — Noto Serif KR, кириллица с ә…і / ґ є ї и
// латиница — Noto Serif книги). Формат и цвета — как у прежнего документа (./theme.ts), новых цветов нет.
import { Document, Image, Page, Path, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import QRCode from "qrcode";
import type { BookLang } from "@/lib/types";
import type { ChapterPiece } from "../chapters";
import { langOwnName, pdfFontKind } from "../display";
import { ANY_PDF_TEXT, type AnyBody, type AnyBookModel, type AnyChapter } from "./any";
import type { BookSize, PageCollector, PageMap } from "./document";
import { FAMILY_KO, FAMILY_RU } from "./fonts";
import { COLOR, PAGE, TYPE } from "./theme";

export interface AnyDocumentProps {
  book: AnyBookModel;
  pages?: PageMap;
  collect?: PageCollector;
  size?: BookSize;
}

const fontOf = (lang: BookLang) => (pdfFontKind(lang) === "kr" ? FAMILY_KO : FAMILY_RU);
const koText = (lang: BookLang) => pdfFontKind(lang) === "kr";

const s = StyleSheet.create({
  page: { backgroundColor: COLOR.paper, color: COLOR.ink, fontFamily: FAMILY_RU, fontSize: TYPE.body, lineHeight: TYPE.leading, paddingTop: PAGE.top, paddingBottom: PAGE.bottom, paddingHorizontal: PAGE.side },
  header: { position: "absolute", top: 26, left: PAGE.side, right: PAGE.side, flexDirection: "row", justifyContent: "space-between", fontSize: TYPE.small, color: COLOR.muted, letterSpacing: 0.6, borderBottomWidth: 0.5, borderBottomColor: COLOR.line, paddingBottom: 4 },
  footer: { position: "absolute", top: 552, left: PAGE.side, right: PAGE.side, textAlign: "center", fontSize: 8.5, lineHeight: 1, color: COLOR.muted },
  kicker: { fontSize: 8, letterSpacing: 1.6, color: COLOR.seal, marginBottom: 4 },
  h1: { fontSize: 20, fontWeight: 700, lineHeight: 1.25, marginBottom: 6 },
  sub: { fontSize: 12, color: COLOR.inkSoft, marginBottom: 10 },
  epigraph: { fontStyle: "italic", color: COLOR.inkSoft, borderLeftWidth: 2, borderLeftColor: COLOR.gold, paddingLeft: 10, marginBottom: 12 },
  para: { marginBottom: 7, textAlign: "justify" },
  caption: { fontSize: 11.5, fontWeight: 700, marginTop: 8, marginBottom: 5 },
  ladder: { marginBottom: 8, paddingLeft: 12 },
});

function QrMark({ text, size }: { text: string; size: number }) {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = qr.modules.size;
  const margin = 2;
  let d = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.modules.get(x, y)) d += `M${x + margin} ${y + margin}h1v1h-1z`;
  const box = n + margin * 2;
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${box} ${box}`}>
      <Path d={d} fill={COLOR.ink} />
    </Svg>
  );
}

function Folio({ collect }: { collect?: PageCollector }) {
  return (
    <Text
      style={s.footer}
      fixed
      render={({ pageNumber, totalPages }) => {
        collect?.page(pageNumber, totalPages);
        return `${pageNumber}`;
      }}
    />
  );
}

function PageMark({ id, collect }: { id: string; collect?: PageCollector }) {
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

function Cover({ book, size }: { book: AnyBookModel; size: BookSize }) {
  const st = book.storyteller;
  // годы без «род.» / «г. р.» — подпись не на языке книги не нужна: «1940» / «1940–2019»
  const years = st.birth_year ? `${st.birth_year}${st.death_year ? `–${st.death_year}` : ""}` : null;
  const meta = [years, st.birth_place].filter(Boolean).join(" · ");
  const ko = book.langs.slice(0, 2).includes("ko");
  return (
    <Page size={size} style={{ backgroundColor: COLOR.paperDeep, color: COLOR.ink, fontFamily: FAMILY_RU, padding: 44 }}>
      {/* логотип «Книга семьи» — по-русски на всех языках (#1275) */}
      <Text style={{ fontSize: 8.5, letterSpacing: 2, color: COLOR.muted }}>КНИГА СЕМЬИ</Text>
      <View style={{ flexGrow: 1, justifyContent: "center" }}>
        {/* eslint-disable-next-line jsx-a11y/alt-text -- Image из react-pdf, не <img> */}
        {book.photo ? <Image src={book.photo} style={{ width: 120, height: 120, borderRadius: 60, objectFit: "cover", marginBottom: 18 }} /> : null}
        <Text style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.2 }}>{st.name}</Text>
        {ko && st.name_ko ? <Text style={{ fontFamily: FAMILY_KO, fontSize: 16, color: COLOR.inkSoft, marginTop: 4 }}>{st.name_ko}</Text> : null}
        {meta ? <Text style={{ fontSize: 10, color: COLOR.muted, marginTop: 6 }}>{meta}</Text> : null}
        <View style={{ height: 1, width: 48, backgroundColor: COLOR.gold, marginVertical: 16 }} />
        <Text style={{ fontSize: 14 }}>{book.title}</Text>
        <Text style={{ fontFamily: FAMILY_RU, fontSize: 10, color: COLOR.inkSoft, marginTop: 10 }}>
          {[book.main, ...(book.second ? [book.second] : [])].map((l, i) => (
            <Text key={l} style={{ fontFamily: fontOf(l) }}>{`${i > 0 ? "  |  " : ""}${langOwnName(l)}`}</Text>
          ))}
        </Text>
      </View>
    </Page>
  );
}

function Contents({ book, pages, size }: { book: AnyBookModel; pages?: PageMap; size: BookSize }) {
  const main = book.main;
  return (
    <Page size={size} style={{ ...s.page, fontFamily: fontOf(main) }}>
      <Text style={{ ...s.h1, marginBottom: 16 }}>{ANY_PDF_TEXT[main].contents}</Text>
      {book.chapters.map((c) => {
        const first = c.bodies[0]!;
        const second = c.bodies[1];
        return (
          <View key={c.key} style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 7 }} wrap={false}>
            <Text style={{ flexShrink: 1 }}>
              {first.label} · {first.heading}
              {second ? <Text style={{ fontFamily: fontOf(second.lang), color: COLOR.inkSoft }}>{`  |  ${second.heading}`}</Text> : null}
            </Text>
            <Text style={{ color: COLOR.muted }}>{pages?.[c.key] ?? "·"}</Text>
          </View>
        );
      })}
      <Folio />
    </Page>
  );
}

function Piece({ p, lang }: { p: ChapterPiece; lang: BookLang }) {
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
  return <Text style={ko ? { ...s.para, fontSize: TYPE.bodyKo, lineHeight: 1.75, textAlign: "left" } : s.para}>{p.text}</Text>;
}

function Body({ b, voiceUrl, first }: { b: AnyBody; voiceUrl: string | null; first: boolean }) {
  return (
    <View style={{ fontFamily: fontOf(b.lang) }} break={!first}>
      <Text style={s.kicker}>{b.label.toUpperCase()}</Text>
      <Text style={s.h1}>{b.heading}</Text>
      {b.title ? <Text style={s.sub}>{b.title}</Text> : null}
      {b.epigraph ? <Text style={s.epigraph}>{b.epigraph}</Text> : null}
      {first && voiceUrl ? (
        <View wrap={false} style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <QrMark text={voiceUrl} size={54} />
          <Text style={{ fontSize: 8.5, color: COLOR.muted, flexShrink: 1 }}>{ANY_PDF_TEXT[b.lang].voice}</Text>
        </View>
      ) : null}
      {b.pieces.map((p, i) => (
        <Piece key={i} p={p} lang={b.lang} />
      ))}
    </View>
  );
}

function ChapterPage({ book, c, collect, size }: { book: AnyBookModel; c: AnyChapter; collect?: PageCollector; size: BookSize }) {
  return (
    <Page size={size} style={s.page} wrap>
      <View style={s.header} fixed>
        <Text>{book.title}</Text>
        <Text>Книга семьи</Text>
      </View>
      <PageMark id={c.key} collect={collect} />
      {c.bodies.map((b, i) => (
        <Body key={b.lang} b={b} voiceUrl={c.voiceUrl} first={i === 0} />
      ))}
      <Folio collect={collect} />
    </Page>
  );
}

function Colophon({ book, size }: { book: AnyBookModel; size: BookSize }) {
  return (
    <Page size={size} style={{ ...s.page, fontFamily: fontOf(book.main), justifyContent: "flex-end" }}>
      <Text style={{ color: COLOR.inkSoft, marginBottom: 6 }}>{ANY_PDF_TEXT[book.main].colophon}</Text>
      <Text style={{ fontFamily: FAMILY_RU, fontSize: 8.5, color: COLOR.muted }}>Книга семьи · {book.builtAt.getFullYear()}</Text>
    </Page>
  );
}

export function BookDocumentAny({ book, pages, collect, size = "A5" }: AnyDocumentProps) {
  return (
    <Document title={book.title} author={book.storyteller.name} language={book.main}>
      <Cover book={book} size={size} />
      <Contents book={book} pages={pages} size={size} />
      {book.chapters.map((c) => (
        <ChapterPage key={c.key} book={book} c={c} collect={collect} size={size} />
      ))}
      <Colophon book={book} size={size} />
    </Document>
  );
}
