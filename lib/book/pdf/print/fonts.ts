// П5: шрифт встроен в PDF — есть файл шрифта в описании (у react-pdf это Type0 с потомком). Без него типография напечатает чужими буквами.
import { dictValue, refOf, resolved, type PdfObjects } from "./raw";

export function fontEmbedded(src: PdfObjects, font: string): boolean {
  const child = /(\d+) \d+ R/.exec(dictValue(font, "DescendantFonts") ?? "");
  const own = child ? (src.get(Number(child[1]))?.dict ?? "") : font;
  const file = /\/FontFile[23]? (\d+ \d+ R)/.exec(resolved(src, dictValue(own, "FontDescriptor")));
  return Boolean(file && src.get(refOf(file[1])!)?.stream?.length);
}
