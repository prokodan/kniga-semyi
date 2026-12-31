// Ф3 (#2170, флаг book_photos_v1): фото в начале главы — одно на обе вёрстки v3 (./document-v3.tsx, ./document-any.tsx). Снимок и описание — одним
// неразрывным блоком: описание не уезжает на другую страницу.
import { Image, Text, View } from "@react-pdf/renderer";
import { FAMILY_V3, FAMILY_V3_KO } from "./fonts-v3";
import { CAPTION_GAP, captionType, isKorean, PHOTO_GAP, photoBox, type PagePhoto } from "./photos";
import { COLOR_V3 as C } from "./theme-v3";

/** Цитата под фото — целиком или на следующей странице: иначе внизу осталась бы одна её полоска. Очень длинная делится, как раньше */
export const wholeQuote = (photo: PagePhoto | undefined, text: string): { wrap?: false } => (photo && text.length < 400 ? { wrap: false } : {});

/** head — высота номера и заголовка над фото, next — того, что остаётся под ним (./photos.ts textHeight, quoteRoom), top — отступ от заголовка; всё в pt */
export function ChapterPhoto({ photo, head, next, top = 0 }: { photo: PagePhoto | undefined; head: number; next?: readonly number[]; top?: number }) {
  if (!photo) return null;
  const box = photoBox(photo, head + top, next);
  return (
    <View wrap={false} style={{ marginTop: top, marginBottom: 14, ...(box.side ? { flexDirection: "row", alignItems: "flex-start" } : {}) }}>
      {/* eslint-disable-next-line jsx-a11y/alt-text -- Image из react-pdf, не <img> */}
      <Image src={photo.src} style={{ width: box.width, height: box.height }} />
      {photo.captions.length > 0 && (
        <View style={{ width: box.caption, ...(box.side ? { marginLeft: PHOTO_GAP, alignSelf: "flex-end" } : { marginTop: CAPTION_GAP }) }}>
          {photo.captions.map((text, i) => {
            const t = captionType(text, i > 0);
            const ko = isKorean(text);
            return (
              <Text key={i} style={{ fontFamily: ko ? FAMILY_V3_KO : FAMILY_V3, fontSize: t.size, lineHeight: t.leading, fontStyle: ko || i ? "normal" : "italic", color: i ? C.muted : C.inkSoft, marginTop: i ? 3 : 0 }}>
                {text}
              </Text>
            );
          })}
        </View>
      )}
    </View>
  );
}
