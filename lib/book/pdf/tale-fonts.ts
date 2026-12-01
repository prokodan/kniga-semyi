// Шрифты PDF сказок (#466, решение Данила 01.12, docs/v2/TALES.md §4.6). TTF-подмножества лежат в public/fonts/tale
// (собирает lib/book/pdf/build-tale-fonts.py из github.com/google/fonts, лицензия OFL — public/fonts/tale/OFL-*.txt):
//   little — «История для самых маленьких»: Pangolin (RU / KZ) + Gaegu (KO; хангыль набираем на 25 % крупнее);
//   tale2  — «Сказка 2.0»: Kurale (RU / KZ) + Gowun Batang (KO).
// Корейские — 2 350 слогов (тот же список, что NotoSerifKR.syllables.txt → missingKorean из fonts.ts).
// Смена шрифта по письменности — как в книге (#97): react-pdf берёт первый шрифт семейства, где есть глиф, поэтому
// кириллица в корейском тексте («Алина») печатается кириллическим шрифтом, хангыль в русском — корейским.
import path from "node:path";
import { Font } from "@react-pdf/renderer";
import type { TaleFontSet, TaleLang } from "@/lib/tale/types";
import { fontsDir } from "./fonts";

export const TALE_FONTS = {
  little: { latin: "TalePangolin", ko: "TaleGaegu", files: { latin: "Pangolin-Regular.ttf", ko: "Gaegu-Regular.ttf" }, koScale: 1.25 },
  tale2: { latin: "TaleKurale", ko: "TaleGowunBatang", files: { latin: "Kurale-Regular.ttf", ko: "GowunBatang-Regular.ttf" }, koScale: 1 },
} as const satisfies Record<TaleFontSet, { latin: string; ko: string; files: { latin: string; ko: string }; koScale: number }>;

/** Семейство для текста на языке lang: первым — шрифт языка, вторым — запасной другой письменности. */
export function taleFamily(set: TaleFontSet, lang: TaleLang): string[] {
  const f = TALE_FONTS[set];
  return lang === "ko" ? [f.ko, f.latin] : [f.latin, f.ko];
}

/** Кегль: Gaegu мельче других при том же кегле — корейский «Истории для самых маленьких» на 25 % крупнее. */
export function taleSize(set: TaleFontSet, lang: TaleLang, base: number): number {
  return lang === "ko" ? Math.round(base * TALE_FONTS[set].koScale * 10) / 10 : base;
}

export function taleFontsDir(dir = fontsDir()): string {
  return path.join(/*turbopackIgnore: true*/ dir, "tale");
}

let registered: string | null = null;

/** Регистрирует шрифты сказок один раз на процесс (у каждого — одно начертание, «жирный» = тот же файл). */
export function registerTaleFonts(dir = fontsDir()): void {
  if (registered === dir) return;
  const d = taleFontsDir(dir);
  for (const set of Object.values(TALE_FONTS)) {
    for (const [family, file] of [
      [set.latin, set.files.latin],
      [set.ko, set.files.ko],
    ] as const) {
      const src = path.join(/*turbopackIgnore: true*/ d, file);
      Font.register({
        family,
        fonts: [
          { src, fontWeight: 400 },
          { src, fontWeight: 700 },
          { src, fontWeight: 400, fontStyle: "italic" },
        ],
      });
    }
  }
  Font.registerHyphenationCallback((word) => [word]);
  registered = dir;
}
