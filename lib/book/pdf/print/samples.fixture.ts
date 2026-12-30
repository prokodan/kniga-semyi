// П5: книги для проверки печатного файла — вымышленные тексты демо-книги, нужной толщины и на каждом из шести языков.
import { createElement } from "react";
import { Document, Image, Page, renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import type { ReactElement } from "react";
import sharp from "sharp";
import type { BookLang } from "@/lib/types";
import { chapterPieces } from "../../chapters";
import { DEMO_BOOK } from "../demo";
import type { BookInput } from "../model";
import { tree, V3_BUILT, V3_VOICE, v3RuKo } from "../v3.fixture";

export const SAMPLE_LANGS = ["ru", "kk", "ko", "en", "uk", "tr"] as const satisfies readonly BookLang[];

/** Буквы, на которых ломаются шрифты: әіңғүұқөһ, ґєії, çğıİöşü, хангыль. */
export const SAMPLE_TEXT: Record<(typeof SAMPLE_LANGS)[number], string> = {
  ru: "Мама пекла бауырсақ, а на праздник ставили бесбармак. Съели всё — и пели до утра.",
  kk: "Анам бауырсақ пісіретін, ал мерекеде бесбармақ тартатын. Үйге һәм көңілге жақын әңгіме, қағаз, ұлт, өзен.",
  ko: "어머니는 바우르삭을 구우셨고 명절에는 베시바르마크를 차리셨다. 우리는 강가의 큰 집에서 살았다.",
  en: "Mother baked baursak, and on holidays there was beshbarmak. The neighbours sang until morning.",
  uk: "Мама пекла бауирсак, а на свято подавали бешбармак. Ґанок, їжа, єдність і п’ять яблунь.",
  tr: "Annem bauırsak pişirirdi, bayramlarda da beşbarmak yapılırdı. Çiçekler, İstanbul, ığdır ağacı, gölge.",
};

/** Картинка вместо фотографии: пятна и полосы, у края — рамка (видно, если край срежут). */
export async function samplePhoto(width: number, height: number): Promise<Buffer> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="${width}" height="${height}" preserveAspectRatio="none"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#7d9bb0"/><stop offset="1" stop-color="#d9b98c"/></linearGradient></defs><rect width="400" height="500" fill="url(#g)"/><circle cx="200" cy="190" r="80" fill="#e8c9a6"/><path d="M60 500c0-150 280-150 280 0z" fill="#8d3f34"/><rect x="4" y="4" width="392" height="492" fill="none" stroke="#1d3d2f" stroke-width="8"/></svg>`;
  return sharp(Buffer.from(svg)).resize(width, height, { fit: "fill" }).jpeg({ quality: 85 }).toBuffer();
}

const times = (text: string | null, n: number, glue = "\n\n") => (text ? Array.from({ length: n }, () => text).join(glue) : text);

/** Русско-корейская книга с портретом, древом, словами и наказом; n — во сколько раз длиннее рассказы. */
export async function thickBook(n: number): Promise<BookInput> {
  const book = v3RuKo("v3");
  return { ...book, photo: await samplePhoto(1200, 1500), stories: book.stories.map((s) => ({ ...s, text_ru: times(s.text_ru, n), text_ko: times(s.text_ko, n) })) };
}

/** Короткая книга на одном языке. */
export function langBook(lang: (typeof SAMPLE_LANGS)[number], n = 6): BookInput {
  const base = { ...DEMO_BOOK, voiceUrl: V3_VOICE, builtAt: V3_BUILT, design: "v3" as const, tree: tree(5, [lang]) };
  if (lang === "ru") return { ...base, langs: ["ru"], stories: DEMO_BOOK.stories.map((s) => ({ ...s, text_ru: `${s.text_ru}\n\n${SAMPLE_TEXT.ru}`, text_ko: null, title_ko: null, quote_ko: null })) };
  const pieces = chapterPieces({ text: times(SAMPLE_TEXT[lang], n)!, captions: [] });
  return { ...base, any: { langs: [lang], sections: [{ block: "traditions", texts: { [lang]: { lang, title: null, epigraph: null, pieces } }, storyOrder: [], voiceUrl: V3_VOICE("traditions") }] } };
}

/** Страницы с фото — как их положит вёрстка глав (Ф3): крупное фото с запасом точек, то же фото второй раз и мелкое. */
export async function photoPages(): Promise<Buffer> {
  const [big, tiny] = await Promise.all([samplePhoto(2400, 3000), samplePhoto(200, 250)]);
  const page = (src: Buffer, width: number) =>
    createElement(Page, { size: "A5" as const, style: { backgroundColor: "#F4ECDD" } }, createElement(Image, { src, style: { position: "absolute", left: 40, top: 40, width, height: width * 1.25 } }));
  return renderToBuffer(createElement(Document, null, createElement(Page, { size: "A5" as const }), page(big, 288), page(big, 144), page(tiny, 288)) as ReactElement<DocumentProps>);
}
