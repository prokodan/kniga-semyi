// П5: страница экранной книги → страница для печати. Проходим поток операторов: бумажный фон убираем (бумага и так бумага), чёрно-белую
// страницу переводим в градации серого (текст — одной чёрной краской, без цветного растра), фото измеряем в точках на дюйм.
// Экранный PDF не меняется: здесь уже готовые байты renderBook.
import { num } from "./raw";

/** gray — чёрно-белая страница; color — цвет остаётся, фон — бумага; cover — цвет и фон обложки остаются (фон — на весь лист с вылетами). */
export type PageMode = "gray" | "color" | "cover";

export interface PlacedImage {
  /** Имя в ресурсах страницы */
  name: string;
  /** Размер на странице, pt */
  width: number;
  height: number;
}

export interface PageScan {
  content: string;
  images: PlacedImage[];
  fonts: Set<string>;
  /** Рисунки и состояния, на которые ссылается страница */
  xobjects: Set<string>;
  states: Set<string>;
  /** Цвет сплошного фона исходной страницы, доли RGB */
  background: [number, number, number] | null;
  /** Знаков напечатано и пропущено (таких нет ни в одном шрифте книги) */
  glyphs: number;
  lost: number;
  /** Стебли древа: золотая черта 1 × 7 pt между рядами («Наша семья») */
  stems: number;
}

type Matrix = [number, number, number, number, number, number];
const mul = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[1] * n[2], m[0] * n[1] + m[1] * n[3],
  m[2] * n[0] + m[3] * n[2], m[2] * n[1] + m[3] * n[3],
  m[4] * n[0] + m[5] * n[2] + n[4], m[4] * n[1] + m[5] * n[3] + n[5],
];

const TOKEN = /<<|>>|<[0-9A-Fa-f\s]*>|\((?:\\[\s\S]|[^\\()])*\)|\[|\]|\/[^\s/<>[\]()]+|[^\s/<>[\]()]+/g;
const NUMBER = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;

/** Темнее — печатаем чистым чёрным: у тонких букв растр виден. Светлее бумаги книги — белым. */
const BLACK = 0.3;
const PAPER = 0.955;
const light = (r: number, g: number, b: number): number => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const GOLD = [0xb8 / 255, 0x8a / 255, 0x3e / 255] as const;
const near = (a: readonly number[], b: readonly number[]): boolean => a.every((x, i) => Math.abs(x - b[i]!) < 0.004);

export interface ScanOptions {
  mode: PageMode;
  width: number;
  height: number;
  /** Шрифт встроен в файл. Невстроенный — запасная Helvetica react-pdf: ею выходят только знаки, которых нет ни в одном шрифте книги */
  embedded: (font: string) => boolean;
}

export function scanPage(source: string, o: ScanOptions): PageScan {
  const out: string[] = [];
  const scan: PageScan = { content: "", images: [], fonts: new Set(), xobjects: new Set(), states: new Set(), background: null, glyphs: 0, lost: 0, stems: 0 };
  let ctm: Matrix = [1, 0, 0, 1, 0, 0];
  let fill: number[] = [0, 0, 0];
  type Font = { name: string; size: string } | null;
  let font: Font = null;
  const stack: { ctm: Matrix; fill: number[]; font: Font }[] = [];
  let path: { rects: number[][]; other: boolean } = { rects: [], other: false };
  let args: string[] = [];
  let depth = 0;

  const paint = (rgb: number[], op: string): string => {
    const [r, g, b] = rgb as [number, number, number];
    const y = light(r, g, b);
    if (o.mode === "gray") return `${num(y < BLACK ? 0 : y > PAPER ? 1 : y)} ${op}`;
    return o.mode === "color" && y > PAPER ? `1 1 1 ${op}` : `${num(r)} ${num(g)} ${num(b)} ${op}`;
  };
  /** Сплошной светлый фон на всю страницу: запоминаем цвет и не закрашиваем. */
  const isBackground = (): boolean => {
    const [rect] = path.rects;
    if (path.other || path.rects.length !== 1 || !rect) return false;
    const w = Math.abs(rect[2]! * ctm[0]);
    const h = Math.abs(rect[3]! * ctm[3]);
    return w >= o.width * 0.98 && h >= o.height * 0.98 && light(fill[0]!, fill[1]!, fill[2]!) > 0.8;
  };

  const run = (op: string): string | null => {
    const nums = () => args.map(Number);
    switch (op) {
      case "q":
        stack.push({ ctm, fill, font });
        return "q";
      case "Q": {
        const was = stack.pop();
        if (was) ({ ctm, fill, font } = was);
        return "Q";
      }
      case "cm":
        ctm = mul(nums() as Matrix, ctm);
        break;
      case "cs":
      case "CS":
        if (args[0] !== "/DeviceRGB") throw new Error("печатный файл: неизвестное цветовое пространство");
        return o.mode === "gray" ? `/DeviceGray ${op}` : `/DeviceRGB ${op}`;
      case "scn":
      case "SCN": {
        if (args.length !== 3) throw new Error("печатный файл: заливка не цветом");
        if (op === "scn") fill = nums();
        return paint(nums(), op);
      }
      case "re": {
        path.rects.push(nums());
        break;
      }
      case "m":
      case "l":
      case "c":
      case "v":
      case "y":
      case "h":
        path.other = true;
        break;
      case "f":
      case "f*":
      case "F": {
        const back = isBackground();
        if (back) scan.background = fill.slice() as [number, number, number];
        if (near(fill, GOLD) && path.rects.some((r) => Math.abs(r[2]! - 1) < 0.01 && Math.abs(r[3]! - 7) < 0.01)) scan.stems++;
        path = { rects: [], other: false };
        return back ? "n" : op;
      }
      case "n":
      case "S":
      case "s":
      case "B":
      case "B*":
      case "b":
      case "b*":
        path = { rects: [], other: false };
        break;
      case "gs":
        scan.states.add(args[0]!.slice(1));
        break;
      case "Tf":
        font = { name: args[0]!.slice(1), size: args[1]! };
        return null; // печатаем перед первым текстом: шрифт без текста в файл не попадает
      case "Tj":
      case "TJ": {
        if (!font) throw new Error("печатный файл: текст без шрифта");
        const shown = args.filter((a) => a.startsWith("<")).map((a) => a.replace(/[<>\s]/g, "")).join("");
        if (!o.embedded(font.name)) {
          if (args.some((a) => a.startsWith("("))) throw new Error("печатный файл: шрифт не встроен");
          // Эмодзи, «└»: на экране вместо такого знака — случайная буква или пусто. На бумагу её не пускаем, место остаётся.
          scan.lost += (shown.match(/../g) ?? []).filter((c) => c !== "20" && c !== "00").length;
          return null;
        }
        scan.glyphs += shown.length / 4;
        scan.fonts.add(font.name);
        return `/${font.name} ${font.size} Tf\n${args.join(" ")} ${op}`;
      }
      case "Do": {
        const name = args[0]!.slice(1);
        scan.xobjects.add(name);
        scan.images.push({ name, width: Math.hypot(ctm[0], ctm[1]), height: Math.hypot(ctm[2], ctm[3]) });
        break;
      }
      case "sh":
        throw new Error("печатный файл: градиент в книге не ждали");
    }
    return args.length ? `${args.join(" ")} ${op}` : op;
  };

  for (const [t] of source.matchAll(TOKEN)) {
    if (t === "[" || t === "<<") depth++;
    if (t === "]" || t === ">>") depth--;
    if (depth > 0 || /^[<[\]>(/]/.test(t) || NUMBER.test(t)) {
      args.push(t);
      continue;
    }
    const line = run(t);
    if (line) out.push(line);
    args = [];
  }
  scan.content = out.join("\n");
  return scan;
}
