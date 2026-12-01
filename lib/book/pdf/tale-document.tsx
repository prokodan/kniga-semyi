// PDF сказки (#466, docs/v2/TALES.md §4.6–4.7): обложка, потом развороты «картинка слева — текст справа», в конце «Конец».
// Картинки общие для всех языков (на них нет текста), меняется только текст и шрифт языка. A5 (по умолчанию) или A4.
import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { ReactElement } from "react";
import type { TaleFontSet, TaleLang } from "@/lib/tale/types";
import { taleFamily, taleSize } from "./tale-fonts";
import { svgToPdf } from "./tale-svg";
import { COLOR } from "./theme";

export interface TalePdfPage {
  text: string;
  image: { data: Buffer; mime: string } | null;
}

export interface TalePdfModel {
  lang: TaleLang;
  set: TaleFontSet;
  size: "A5" | "A4";
  title: string;
  /** Имена внуков для посвящения (только имена) */
  dedication: string[];
  pages: TalePdfPage[];
}

const DIM = { A5: { w: 420, h: 595, k: 1 }, A4: { w: 595, h: 842, k: 1.4 } } as const;

const BRAND: Record<TaleLang, string> = { ru: "Книга семьи · сказка", kk: "Отбасы кітабы · ертегі", ko: "우리 이야기 · 동화" };
const THE_END: Record<TaleLang, string> = { ru: "Конец", kk: "Соңы", ko: "끝" };

/** Посвящение — имена как есть, без склонений (см. lib/tale/base.ts → dedication) */
export function dedicationLine(names: readonly string[], lang: TaleLang): string | null {
  if (!names.length) return null;
  const list = names.length === 1 ? names[0]! : `${names.slice(0, -1).join(", ")}${lang === "kk" ? " мен " : lang === "ko" ? ", " : " и "}${names.at(-1)}`;
  if (lang === "kk") return `Немерелерге: ${list}`;
  if (lang === "ko") return `사랑하는 손주들에게: ${list}`;
  return `${names.length > 1 ? "Внукам" : "Для тебя"}: ${list}`;
}

function picture(img: TalePdfPage["image"], size: number): ReactElement | null {
  if (!img) return null;
  const mime = img.mime.split(";")[0]!.trim().toLowerCase();
  if (mime === "image/png" || mime === "image/jpeg" || mime === "image/jpg") {
    // eslint-disable-next-line jsx-a11y/alt-text -- Image react-pdf, не HTML: alt в PDF не бывает
    return <Image src={{ data: img.data, format: mime === "image/png" ? "png" : "jpg" }} style={{ width: size, height: size }} />;
  }
  if (mime === "image/svg+xml") return svgToPdf(img.data.toString("utf8"), size);
  return null; // webp и прочее react-pdf не встраивает — место остаётся бумажным
}

export function TaleDocument({ model }: { model: TalePdfModel }) {
  const { w, h, k } = DIM[model.size];
  const family = taleFamily(model.set, model.lang);
  const fs = (n: number) => taleSize(model.set, model.lang, n * k);
  const little = model.set === "little";
  const s = StyleSheet.create({
    page: { backgroundColor: COLOR.paper, fontFamily: family, color: COLOR.ink },
    cover: { flexDirection: "column", alignItems: "center", paddingTop: 44 * k, paddingHorizontal: 40 * k },
    brand: { fontSize: fs(9), color: COLOR.muted, letterSpacing: 1 },
    coverImg: { marginTop: 22 * k, borderRadius: 12, overflow: "hidden" },
    title: { marginTop: 24 * k, fontSize: fs(little ? 30 : 28), textAlign: "center", lineHeight: 1.2, color: COLOR.ink },
    rule: { marginTop: 14 * k, width: 60 * k, borderBottomWidth: 1.5, borderBottomColor: COLOR.seal },
    dedication: { marginTop: 14 * k, fontSize: fs(13), textAlign: "center", color: COLOR.inkSoft },
    imagePage: { justifyContent: "center", alignItems: "center", backgroundColor: COLOR.paperDeep },
    textPage: { justifyContent: "center", paddingHorizontal: 46 * k, paddingVertical: 60 * k },
    body: { fontSize: fs(little ? 20 : 17), lineHeight: little ? 1.5 : 1.55, textAlign: little ? "center" : "left" },
    num: { position: "absolute", bottom: 26 * k, left: 0, right: 0, textAlign: "center", fontSize: fs(10), color: COLOR.muted },
    end: { justifyContent: "center", alignItems: "center" },
    endText: { fontSize: fs(26), color: COLOR.seal },
  });
  const coverSize = w - 120 * k;
  return (
    <Document title={model.title} language={model.lang} creator="Книга семьи" producer="Книга семьи">
      <Page size={model.size} style={[s.page, s.cover]}>
        <Text style={s.brand}>{BRAND[model.lang]}</Text>
        <View style={s.coverImg}>{picture(model.pages[0]?.image ?? null, coverSize)}</View>
        <Text style={s.title}>{model.title}</Text>
        <View style={s.rule} />
        {dedicationLine(model.dedication, model.lang) ? <Text style={s.dedication}>{dedicationLine(model.dedication, model.lang)}</Text> : null}
      </Page>
      {model.pages.flatMap((p, i) => [
        <Page key={`i${i}`} size={model.size} style={[s.page, s.imagePage]}>
          {picture(p.image, Math.min(w, h))}
        </Page>,
        <Page key={`t${i}`} size={model.size} style={[s.page, s.textPage]}>
          <Text style={s.body}>{p.text}</Text>
          <Text style={s.num}>{`${i * 2 + 3}`}</Text>
        </Page>,
      ])}
      <Page size={model.size} style={[s.page, s.end]}>
        <Text style={s.endText}>{THE_END[model.lang]}</Text>
      </Page>
    </Document>
  );
}
