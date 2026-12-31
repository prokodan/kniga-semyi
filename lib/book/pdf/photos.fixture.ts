// Ф3 (#2170): фото у глав для тестов и просмотра страниц — рисунки вместо снимков (людей нет), подписи вымышленные на шести языках.
import * as mupdf from "mupdf";
import { photoFiles } from "@/lib/photos/image";
import type { BookLang } from "@/lib/types";
import { chapterPieces } from "../chapters";
import { DEMO_BOOK } from "./demo";
import type { BookInput, BookInserts } from "./model";
import type { BookPhotoInput, PhotoPlace } from "./photos";
import { SAMPLE_TEXT, samplePhoto } from "./print/samples.fixture";
import { V3_VOICE, v3RuKo } from "./v3.fixture";

/** Ровно 200 знаков — предел описания */
export const long = (text: string): string => `${text} `.repeat(200).slice(0, 199).trimEnd().padEnd(200, ".");
export const LONG: Record<keyof typeof SAMPLE_TEXT, string> = {
  ru: long("Дом у реки, осень пятьдесят седьмого года: мама, отец и мы трое у калитки, а за домом рисовое поле."),
  kk: long("Өзен жағасындағы үй, елу жетінші жылдың күзі: анам, әкем және үшеуіміз қақпаның алдында тұрмыз."),
  ko: long("강가의 집 앞에서 찍은 사진이다. 어머니와 아버지, 그리고 우리 세 남매가 대문 앞에 서 있다."),
  en: long("The house by the river, autumn of fifty-seven: mother, father and the three of us by the gate."),
  uk: long("Хата біля річки, осінь п’ятдесят сьомого року: мама, тато і ми троє біля хвіртки, ґанок, їжак."),
  tr: long("Irmak kıyısındaki ev, elli yedi yılının güzü: annem, babam ve üçümüz bahçe kapısının önündeyiz."),
};

export interface Shape {
  w: number;
  h: number;
}
export const SHAPES = {
  vertical: { w: 1200, h: 1600 },
  horizontal: { w: 1600, h: 1200 },
  square: { w: 1200, h: 1200 },
  panorama: { w: 2000, h: 500 },
  narrow: { w: 500, h: 2000 },
  small: { w: 260, h: 200 },
} as const satisfies Record<string, Shape>;

const cache = new Map<string, ReturnType<typeof photoFiles>>();
const files = (w: number, h: number) => {
  const key = `${w}x${h}`;
  if (!cache.has(key)) cache.set(key, samplePhoto(w, h).then((b) => photoFiles(new Uint8Array(b))));
  return cache.get(key)!;
};

/** Фото главы — теми же файлами, что готовит загрузка (lib/photos/image.ts). */
export async function photoAt(at: PhotoPlace, { w, h }: Shape, captions: readonly string[] = [], extra: Partial<BookPhotoInput> = {}): Promise<BookPhotoInput> {
  const f = await files(w, h);
  if (!f.ok) throw new Error(f.code);
  return { at, sha256: `${at}-${w}x${h}`, width: f.width, height: f.height, captions, load: async (size) => f[size], ...extra };
}

export const PHOTO_INSERTS: BookInserts = {
  kinAsks: [
    { id: "k1", question: "Во что вы играли во дворе?", by: "Мария", age: 9, answer: "В лапту и в прятки. Мяч шили из тряпок.", voiceUrl: V3_VOICE("k1") },
    { id: "k2", question: "Какую песню пела твоя мама?", by: "Пётр", age: null, answer: "Она пела про реку, тихо, когда месила тесто.", voiceUrl: V3_VOICE("k2") },
  ],
  familyVoices: { title: "Голоса семьи", lead: "Что говорят о рассказчике родные.", qrLabel: "Послушать голос", voices: [{ id: "v1", text: "Он всегда первым вставал и ставил чайник.", signature: "Пётр, сын", lang: "ru", voiceUrl: V3_VOICE("v1") }] },
};

/** Русско-корейская книга v3: восемь глав и два раздела «Полной» — десять мест для фото. */
export function fullBook(photos?: readonly BookPhotoInput[]): BookInput {
  const book = v3RuKo("v3");
  const work = DEMO_BOOK.stories.find((s) => s.block === "work")!;
  return {
    ...book,
    stories: [...book.stories, { ...work, id: "hardship-1", block: "hardship", title: "Трудный год", title_ko: "힘든 해" }],
    inserts: { ...book.inserts, ...PHOTO_INSERTS },
    ...(photos ? { photos } : {}),
  };
}
export const PLACES: readonly PhotoPlace[] = ["roots", "childhood", "youth", "love", "work", "hardship", "traditions", "legacy", "kin", "voices"];

/** Книга на любых языках (./any.ts), вид v3: одна глава «Традиции» и разделы. */
export function anyBook(langs: readonly BookLang[], photos: readonly BookPhotoInput[]): BookInput {
  const text = (lang: BookLang) => ({ lang, title: null, epigraph: null, pieces: chapterPieces({ text: Array.from({ length: 5 }, () => SAMPLE_TEXT[lang as keyof typeof SAMPLE_TEXT]).join("\n\n"), captions: [] }) });
  return {
    ...v3RuKo("v3"),
    tree: null,
    sections: [],
    inserts: { ...PHOTO_INSERTS },
    any: { langs: [...langs], sections: [{ block: "traditions", texts: Object.fromEntries(langs.map((l) => [l, text(l)])), storyOrder: [], voiceUrl: V3_VOICE("traditions") }] },
    photos,
  };
}

// ---------------- что получилось на странице ----------------

export const squash = (s: string): string => s.replace(/[\s­‐-]+/gu, "");
const open = (pdf: Buffer) => mupdf.Document.openDocument(pdf, "application/pdf");
export const pageTexts = (pdf: Buffer): string[] => {
  const doc = open(pdf);
  return Array.from({ length: doc.countPages() }, (_, i) => squash(doc.loadPage(i).toStructuredText("preserve-whitespace").asText()));
};

export interface Printed {
  page: number;
  /** Рамка на странице, pt: x0, y0, x1, y1 */
  box: readonly [number, number, number, number];
  /** Точек в файле */
  w: number;
  h: number;
  /** Рамка рисунка видна со всех четырёх сторон — край не срезан */
  whole: boolean;
}

/** Фото на страницах книги (логотип и значки меньше 100 точек не считаем). */
export function printedPhotos(pdf: Buffer): Printed[] {
  const doc = open(pdf);
  const out: Printed[] = [];
  for (let page = 0; page < doc.countPages(); page++) {
    const p = doc.loadPage(page);
    const found: Omit<Printed, "whole" | "page">[] = [];
    p.toStructuredText("preserve-images").walk({
      onImageBlock: (b, _m, image) => {
        const [w, h] = [image.getWidth(), image.getHeight()];
        if (Math.min(w, h) >= 100) found.push({ box: [b[0]!, b[1]!, b[2]!, b[3]!], w, h });
      },
    });
    if (!found.length) continue;
    const z = 4;
    const pix = p.toPixmap(mupdf.Matrix.scale(z, z), mupdf.ColorSpace.DeviceRGB, false, true);
    const [px, stride, n] = [pix.getPixels(), pix.getStride(), pix.getNumberOfComponents()];
    // рамка рисунка — тёмно-зелёная #1d3d2f, у самого края (samplePhoto): ищем её в крайних 5 % каждой стороны
    const dark = (x: number, y: number) => {
      const i = Math.round(y * z) * stride + Math.round(x * z) * n;
      return px[i]! < 90 && px[i + 1]! < 110 && px[i + 2]! < 100;
    };
    for (const f of found) {
      const [x0, y0, x1, y1] = f.box;
      const [w, h] = [x1 - x0, y1 - y0];
      const steps = Array.from({ length: 40 }, (_, i) => ((i + 0.5) / 40) * 0.05);
      const seen = (at: (t: number) => readonly [number, number]) => steps.some((t) => dark(...at(t)));
      out.push({
        ...f,
        page,
        whole:
          seen((t) => [x0 + w * t, y0 + h * 0.4] as const) &&
          seen((t) => [x1 - w * t, y0 + h * 0.4] as const) &&
          seen((t) => [x0 + w * 0.3, y0 + h * t] as const) &&
          seen((t) => [x0 + w * 0.3, y1 - h * t] as const),
      });
    }
  }
  return out;
}
