import "server-only";
// Ц6 (docs/v3/CENTERS.md §7.1, §12.2): карточка для семьи — A6, чтобы вложить в руки. На ней имя рассказчика, код, до какого дня он
// работает и два шага. Телефона центра, номера книги и рассказов нет: карточку может поднять чужой человек.
// Печатать можно сколько угодно раз: код выводится из строки передачи, новая карточка — та же самая.
import { createElement as h } from "react";
import { Document, Page, Path, renderToBuffer, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import QRCode from "qrcode";
import { primeBookFonts } from "@/lib/book/pdf/fonts";
import { FAMILY_V3, FAMILY_V3_KO, FAMILY_V3_SMALL, primeV3Fonts, registerV3Fonts } from "@/lib/book/pdf/fonts-v3";
import type { Locale } from "@/lib/i18n/locales";
import type { T } from "@/lib/i18n/translate";

const MM = 72 / 25.4;
/** Размер A6 в пунктах */
export const CARD_SIZE = [105 * MM, 148 * MM] as const;
const QR = 52 * MM;
const PAD = 9 * MM;
// Печать: те же оттенки, что в книге v3 (токены walnut, ink-soft и line из app/globals.css)
const INK = "#2b1b12";
const SOFT = "#5c4a3d";
const LINE = "#d9c9b4";

export interface TakeCard {
  /** Имена рассказчиков: одна книга или несколько связанных */
  names: readonly string[];
  center: string;
  /** Полный адрес страницы передачи */
  url: string;
  /** Последний день, словами */
  until: string;
  locale: Locale;
  t: T;
}

/** QR одним контуром: тёмные клетки ряда сливаются в полосы — на печати нет волосков между ними. */
export function qrPath(text: string): { d: string; size: number } {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = modules.size;
  let d = "";
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      if (!modules.get(y, x)) continue;
      let w = 1;
      while (x + w < n && modules.get(y, x + w)) w++;
      d += `M${x + 4} ${y + 4}h${w}v1h-${w}z`;
      x += w;
    }
  return { d, size: n + 8 };
}

/** Самый крупный кегль, при котором самое длинное слово имени помещается в строку: фамилии через дефис не вылезают за край. */
export function nameSize(names: readonly string[], max: number): number {
  const longest = Math.max(1, ...names.flatMap((n) => n.split(/\s+/).map((w) => [...w].length)));
  return Math.min(max, (CARD_SIZE[0] - 2 * PAD) / (longest * 0.62));
}

const sheet = (ko: boolean) =>
  StyleSheet.create({
    page: { fontFamily: ko ? FAMILY_V3_KO : FAMILY_V3, color: INK, paddingHorizontal: PAD, paddingVertical: 8 * MM, alignItems: "center", justifyContent: "space-between" },
    frame: { position: "absolute", top: 4 * MM, left: 4 * MM, right: 4 * MM, bottom: 4 * MM, borderWidth: 0.7, borderColor: LINE },
    block: { width: "100%", alignItems: "center" },
    title: { fontSize: 14, textAlign: "center", color: SOFT },
    name: { fontSize: 21, fontWeight: 700, textAlign: "center", lineHeight: 1.15, marginTop: 3 },
    more: { fontSize: 15, fontWeight: 700, textAlign: "center", lineHeight: 1.2 },
    step: { fontSize: 13, textAlign: "center", lineHeight: 1.3 },
    small: { fontFamily: ko ? FAMILY_V3_KO : FAMILY_V3_SMALL, fontSize: 8.5, textAlign: "center", color: SOFT, lineHeight: 1.35, marginTop: 4 },
  });

export async function cardPdf(c: TakeCard): Promise<Buffer> {
  registerV3Fonts();
  await Promise.all([primeBookFonts(), primeV3Fonts()]);
  const s = sheet(c.locale === "ko");
  const qr = qrPath(c.url);
  const [first = "", ...rest] = c.names;
  return renderToBuffer(
    h(
      Document,
      { title: c.t("ch.card.title"), producer: "memoroots", creator: "memoroots" },
      h(
        Page,
        { size: [...CARD_SIZE], style: s.page },
        h(View, { style: s.frame, fixed: true }),
        h(
          View,
          { style: s.block },
          h(Text, { style: s.title }, c.t("ch.card.book")),
          h(Text, { style: [s.name, { fontSize: nameSize([first], 21) }] }, first),
          ...rest.map((n, i) => h(Text, { key: i, style: [s.more, { fontSize: nameSize([n], 15) }] }, n)),
        ),
        h(Svg, { width: QR, height: QR, viewBox: `0 0 ${qr.size} ${qr.size}` }, h(Path, { d: qr.d, fill: INK })),
        h(
          View,
          { style: s.block },
          h(Text, { style: s.step }, c.t("ch.card.scan")),
          h(Text, { style: s.small }, c.t("ch.card.until", { date: c.until })),
          h(Text, { style: s.small }, c.t("ch.card.from", { center: c.center })),
        ),
      ),
    ),
  );
}
