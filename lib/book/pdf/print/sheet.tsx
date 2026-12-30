// П5: оборот и корешок обложки — свой лист react-pdf во всю развёртку. Лицевая сторона ложится сверху из книги (./cover.ts), фон заливает тоже она:
// здесь только знаки и название на корешке.
import { createElement, type ReactElement } from "react";
import { Document, G, Page, Path, renderToBuffer, Svg, Text, View, type DocumentProps } from "@react-pdf/renderer";
import { EMBLEM, MEMOROOTS, type BrandMark } from "../brand";
import { FAMILY_V3, FAMILY_V3_SMALL } from "../fonts-v3";
import { COLOR_V3 as C } from "../theme-v3";

export interface SheetSize {
  width: number;
  height: number;
  bleed: number;
  trimWidth: number;
  spine: number;
}

/** Уже этого корешок без надписи: строка заедет на сгиб. 6 мм */
const SPINE_TEXT_MIN = 17;
/** От края корешка до букв с каждой стороны, 1,5 мм: корешок при сборке гуляет */
const SPINE_SAFE = 4.25;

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

/** Кегль надписи: по ширине корешка и так, чтобы длинное название вошло в одну строку. */
export function spineFont(title: string, spine: number, length: number): number {
  if (spine < SPINE_TEXT_MIN) return 0;
  const byLength = length / (Math.max(1, [...title].length) * 0.62);
  const size = Math.min(13, (spine - 2 * SPINE_SAFE) / 1.05, byLength);
  return size < 6 ? 0 : Math.floor(size * 10) / 10;
}

function Sheet({ size, title, v3 }: { size: SheetSize; title: string; v3: boolean }) {
  const length = size.height - 2 * size.bleed - 96;
  const font = spineFont(title, size.spine, length);
  const line = font * 1.3;
  const centerX = size.bleed + size.trimWidth + size.spine / 2;
  return (
    <Document>
      <Page size={[size.width, size.height]} style={{ color: C.walnut, fontFamily: v3 ? FAMILY_V3 : FAMILY_V3_SMALL }}>
        <View style={{ position: "absolute", left: size.bleed, top: size.height * 0.42, width: size.trimWidth, alignItems: "center" }}>
          <Mark mark={EMBLEM} width={52} color={C.seal} />
        </View>
        <View style={{ position: "absolute", left: size.bleed, top: size.height - size.bleed - 62, width: size.trimWidth, alignItems: "center" }}>
          <Mark mark={MEMOROOTS} width={74} color={C.muted} />
        </View>
        {font > 0 && (
          // Высоту не задаём: строка ровно в свою высоту у react-pdf пропадает целиком
          <View style={{ position: "absolute", left: centerX - length / 2, top: (size.height - line) / 2, width: length, transform: "rotate(-90deg)" }}>
            <Text style={{ fontSize: font, lineHeight: 1.3, fontWeight: 700, textAlign: "center" }}>{title}</Text>
          </View>
        )}
      </Page>
    </Document>
  );
}

export const renderSheet = (size: SheetSize, title: string, v3: boolean): Promise<Buffer> => renderToBuffer(createElement(Sheet, { size, title, v3 }) as unknown as ReactElement<DocumentProps>);
