// Шрифты книги (I5). TTF-подмножества Noto Serif / Noto Serif KR лежат в public/fonts
// (собираются lib/book/pdf/build-fonts.py из @fontsource, лицензия OFL — public/fonts/OFL.txt).
// В PDF react-pdf встраивает только использованные глифы, поэтому книга весит сотни КБ.
import { readFileSync } from "node:fs";
import path from "node:path";
import { Font } from "@react-pdf/renderer";

export const FONT_RU = "BookSerif";
export const FONT_KO = "BookSerifKR";
/**
 * ТР1 (#1528): Noto Serif, только латиница-расширенная A (U+0100-017F: турецкие ğ ı İ ş). Запасной шрифт в конце семейства:
 * буквы, которых нет в NotoSerif-*.ttf, берутся отсюда. Отдельным файлом — книга RU + KR остаётся байт в байт (#340).
 */
export const FONT_EXT = "BookSerifLatX";

/**
 * Семейства со сменой шрифта по письменности (#97). react-pdf для каждого символа берёт первый шрифт
 * из списка, где есть глиф: кириллица в корейском тексте («Ерлан», «ЗИЛ») → Noto Serif,
 * хангыль в русском («고맙습니다») → Noto Serif KR. Без запасного шрифта такие символы печатались
 * чужими глифами («Ерлан» → «@;0=») и наезжали на соседние буквы. Латиница и цифры есть в обоих.
 */
export const FAMILY_RU: string[] = [FONT_RU, FONT_KO];
export const FAMILY_KO: string[] = [FONT_KO, FONT_RU];
/** ТР1: семейства книги на любых языках (document-any) — с запасной латиницей-расширенной (турецкий). */
export const FAMILY_ANY: string[] = [FONT_RU, FONT_KO, FONT_EXT];
export const FAMILY_ANY_KO: string[] = [FONT_KO, FONT_RU, FONT_EXT];

/** Папка шрифтов: на Vercel public/fonts попадает в функцию через outputFileTracingIncludes (next.config.ts). */
export function fontsDir(): string {
  return path.join(process.cwd(), "public", "fonts");
}

let registered: string | null = null;

/** Регистрирует шрифты один раз на процесс. */
export function registerBookFonts(dir = fontsDir()): void {
  if (registered === dir) return;
  const f = (name: string) => path.join(/*turbopackIgnore: true*/ dir, name); // файлы в функцию кладёт next.config.ts
  Font.register({
    family: FONT_RU,
    fonts: [
      { src: f("NotoSerif-Regular.ttf"), fontWeight: 400 },
      { src: f("NotoSerif-Italic.ttf"), fontWeight: 400, fontStyle: "italic" },
      { src: f("NotoSerif-Bold.ttf"), fontWeight: 700 },
    ],
  });
  Font.register({
    family: FONT_KO,
    fonts: [
      { src: f("NotoSerifKR-Regular.ttf"), fontWeight: 400 },
      // Курсива у корейского нет: хангыль внутри русской цитаты (курсив) берёт прямое начертание.
      { src: f("NotoSerifKR-Regular.ttf"), fontWeight: 400, fontStyle: "italic" },
      { src: f("NotoSerifKR-Bold.ttf"), fontWeight: 700 },
    ],
  });
  Font.register({
    family: FONT_EXT,
    fonts: [
      { src: f("NotoSerifLatinExtA-Regular.ttf"), fontWeight: 400 },
      { src: f("NotoSerifLatinExtA-Italic.ttf"), fontWeight: 400, fontStyle: "italic" },
      { src: f("NotoSerifLatinExtA-Bold.ttf"), fontWeight: 700 },
    ],
  });
  // Без переносов: русские переносы react-pdf делает по-английски, а корейский переносится по слогам сам.
  Font.registerHyphenationCallback((word) => [word]);
  registered = dir;
}

/** Минимум от шрифта fontkit, который нужен primeGlyphs. */
interface GlyphFont {
  characterSet: number[];
  glyphForCodePoint(cp: number): { codePoints?: number[] };
}

const primed = new WeakSet<object>();

/**
 * #641: у каждого глифа шрифта — свой символ, до первой вёрстки.
 *
 * fontkit кэширует глиф по номеру вместе с символами, с которыми его создали ВПЕРВЫЕ. Составной глиф («Ы» = «Ь» + «І»,
 * «Ї» = «І» + точки, «Ì» = «I» + знак) при встраивании шрифта в PDF создаёт свои части без символов. Процесс живёт
 * дольше одной книги: после любого PDF с прописной «Ы» глиф «І» оставался в кэше «без юникода», и в следующей книге
 * казахская «І» уходила в PDF как «�», а вразрядку (kicker) ещё и съедала соседнюю букву: «БІЗДІҢ» → «ІЗДІҢ».
 * Здесь проходим таблицу символов шрифта: глиф создаётся (или дополняется) со своим символом — порядок книг больше
 * не важен. Один раз на шрифт, несколько миллисекунд.
 */
export function primeGlyphs(font: GlyphFont | null | undefined): void {
  if (!font || primed.has(font)) return;
  for (const cp of font.characterSet) {
    const glyph = font.glyphForCodePoint(cp);
    if (!glyph.codePoints?.length) glyph.codePoints = [cp];
  }
  primed.add(font);
}

/** Загружает все начертания семейств и готовит их глифы (#641). Вызывать после регистрации, перед renderToBuffer. */
export async function primeFamilies(families: readonly string[]): Promise<void> {
  const registry = Font.getRegisteredFonts();
  for (const family of families) {
    for (const source of registry[family]?.sources ?? []) {
      await source.load();
      primeGlyphs(source.data as unknown as GlyphFont | null);
    }
  }
}

/** Шрифты книги загружены, глифы готовы (#641). */
export async function primeBookFonts(): Promise<void> {
  await primeFamilies([FONT_RU, FONT_KO, FONT_EXT]);
}

let syllables: Set<string> | null = null;

/**
 * Слоги хангыля из текста, которых нет в подмножестве шрифта (в PDF они пропадут).
 * В шрифте 2 350 слогов KS X 1001 — редкий слог из перевода попадёт сюда и в лог сборки.
 */
export function missingKorean(text: string, dir = fontsDir()): string[] {
  syllables ??= new Set(readFileSync(path.join(/*turbopackIgnore: true*/ dir, "NotoSerifKR.syllables.txt"), "utf8"));
  const missing = new Set<string>();
  for (const ch of text) {
    const c = ch.codePointAt(0)!;
    if (c >= 0xac00 && c <= 0xd7a3 && !syllables.has(ch)) missing.add(ch);
  }
  return [...missing];
}
