// Д4b (флаг design_v3): шрифты PDF книги v3. Cormorant Garamond — статичные TTF-подмножества из public/fonts/v3/pdf
// (собирает lib/book/pdf/build-v3-fonts.py, OFL — public/fonts/v3/CormorantGaramond-OFL.txt); корейский — тот же
// Noto Serif KR, что в книге сейчас (./fonts). В PDF react-pdf встраивает только использованные глифы.
import { existsSync } from "node:fs";
import path from "node:path";
import { Font } from "@react-pdf/renderer";
import { FONT_EXT, FONT_KO, FONT_RU, fontsDir, primeFamilies, registerBookFonts } from "./fonts";

export const FONT_V3 = "BookCormorant";

/**
 * Текст на русском и казахском (кириллица с әіңғүұқөһ есть в Cormorant): хангыль внутри — Noto Serif KR (#97), знак,
 * которого нет в подмножестве Cormorant, — Noto Serif книги (запасной, как сейчас).
 */
export const FAMILY_V3: string[] = [FONT_V3, FONT_KO, FONT_RU, FONT_EXT];
/** Корейский текст: кириллица внутри («Ерлан») — Cormorant */
export const FAMILY_V3_KO: string[] = [FONT_KO, FONT_V3, FONT_RU, FONT_EXT];
/** Мелкие подписи древа — Noto Serif, как сейчас (Cormorant мельче 8 pt на печати теряет волосяные линии) */
export const FAMILY_V3_SMALL: string[] = [FONT_RU, FONT_KO, FONT_EXT]; // ТР1: + латиница-расширенная (турецкий)

/**
 * Основной текст — Cormorant 500, когда он есть в public/fonts (TTF для PDF добавляет Д4d, #1233:
 * `public/fonts/v3/CormorantGaramond-500.ttf`); пока его нет — 600 (задача Д4b: «иначе 600»). Заголовки — 700, цитаты — курсив 500.
 */
export const BODY_500 = "CormorantGaramond-500.ttf";

/** Файл основного текста: 500 из public/fonts/v3, иначе 600 из public/fonts/v3/pdf. */
export function bodyFontFile(dir = fontsDir()): string {
  const d500 = path.join(/*turbopackIgnore: true*/ dir, "v3", BODY_500);
  return existsSync(d500) ? d500 : path.join(/*turbopackIgnore: true*/ dir, "v3", "pdf", "CormorantGaramond-SemiBold.ttf");
}

let registered: string | null = null;

/** Регистрирует шрифты книги и Cormorant v3 один раз на процесс. */
export function registerV3Fonts(dir = fontsDir()): void {
  registerBookFonts(dir);
  if (registered === dir) return;
  const f = (name: string) => path.join(/*turbopackIgnore: true*/ dir, "v3", "pdf", name); // public/fonts/** — в функции (next.config.ts)
  Font.register({
    family: FONT_V3,
    fonts: [
      { src: bodyFontFile(dir), fontWeight: 400 },
      { src: f("CormorantGaramond-SemiBold.ttf"), fontWeight: 600 },
      { src: f("CormorantGaramond-Bold.ttf"), fontWeight: 700 },
      { src: f("CormorantGaramond-MediumItalic.ttf"), fontWeight: 400, fontStyle: "italic" },
      { src: f("CormorantGaramond-MediumItalic.ttf"), fontWeight: 600, fontStyle: "italic" },
      { src: f("CormorantGaramond-MediumItalic.ttf"), fontWeight: 700, fontStyle: "italic" },
    ],
  });
  registered = dir;
}

/** Глифы Cormorant готовы (#641: «І» не теряет юникод после книги с «Ы»). */
export async function primeV3Fonts(): Promise<void> {
  await primeFamilies([FONT_V3]);
}
