// PDF сказки (#466, #475, docs/v2/TALES.md §4.5–4.7). Решение Данила 01.12: картинки обеих сказок — портрет на всю страницу
// (A5 / A4), квадрат больше не используем. Обложка — иллюстрация на всю страницу + название сказочным шрифтом и посвящение
// внукам; каждая страница сказки — картинка на всю страницу, текст — внизу на бумажной плашке (героев не перекрывает:
// художник оставляет нижнюю треть под текст); в конце — мораль («Сказка 2.0») и «Конец».
// Картинки общие для всех языков (на них нет текста), меняется только текст и шрифт языка.
import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { ReactElement } from "react";
import type { TaleFontSet, TaleLang } from "@/lib/tale/types";
import { taleFamily, taleSize } from "./tale-fonts";
import { svgCover } from "./tale-svg";
import { COLOR } from "./theme";

export type TalePdfImage = { data: Buffer; mime: string } | null;

export interface TalePdfPage {
  text: string;
  image: TalePdfImage;
}

export interface TalePdfModel {
  lang: TaleLang;
  set: TaleFontSet;
  size: "A5" | "A4";
  title: string;
  /** Имена внуков для посвящения (только имена; по-корейски — хангылем, #474) */
  dedication: string[];
  pages: TalePdfPage[];
  /** «Сказка 2.0»: своя картинка обложки; нет — обложка берёт картинку первой страницы */
  cover?: TalePdfImage;
  /** «Сказка 2.0»: мораль одной фразой — на последней странице */
  moral?: string | null;
}

/** Размер страницы react-pdf в pt (A5 = 419,53 × 595,28). Картинка «на всю страницу» не должна выйти за него ни на долю pt — иначе react-pdf переносит её на новую страницу. */
const DIM = { A5: { w: 419.53, h: 595.28, k: 1 }, A4: { w: 595.28, h: 841.89, k: 1.4 } } as const;

// Л9b (#1431): en / uk — сказка у книги без русского (бренд — как в PDF книги, Л8b: Family Book / Книга родини)
const BRAND: Record<TaleLang, string> = { ru: "Книга семьи · сказка", kk: "Отбасы кітабы · ертегі", ko: "우리 이야기 · 동화", en: "Family Book · fairy tale", uk: "Книга родини · казка", tr: "Aile Kitabı · masal" };
const THE_END: Record<TaleLang, string> = { ru: "Конец", kk: "Соңы", ko: "끝", en: "The End", uk: "Кінець", tr: "Son" };
const MORAL: Record<TaleLang, string> = { ru: "Чему учит эта сказка", kk: "Бұл ертегі неге үйретеді", ko: "이 이야기가 들려주는 것", en: "What this tale teaches", uk: "Чого вчить ця казка", tr: "Bu masal ne öğretiyor" };
const AND: Record<TaleLang, string> = { ru: " и ", kk: " мен ", ko: ", ", en: " and ", uk: " і ", tr: " ve " };

/** Посвящение — имена как есть, без склонений (см. lib/tale → dedicationNames) */
export function dedicationLine(names: readonly string[], lang: TaleLang): string | null {
  if (!names.length) return null;
  const list = names.length === 1 ? names[0]! : `${names.slice(0, -1).join(", ")}${AND[lang]}${names.at(-1)}`;
  if (lang === "kk") return `Немерелерге: ${list}`;
  if (lang === "ko") return `사랑하는 손주들에게: ${list}`;
  if (lang === "en") return `${names.length > 1 ? "For my grandchildren" : "For you"}: ${list}`;
  if (lang === "uk") return `${names.length > 1 ? "Онукам" : "Для тебе"}: ${list}`;
  if (lang === "tr") return `${names.length > 1 ? "Torunlarıma" : "Senin için"}: ${list}`;
  return `${names.length > 1 ? "Внукам" : "Для тебя"}: ${list}`;
}

/** Все подписи PDF на языке — для проверки шрифтов (tale-render) */
export function taleLabels(lang: TaleLang): string {
  return [BRAND[lang], THE_END[lang], MORAL[lang]].join(" ");
}

/**
 * Картинка на всю страницу с обрезкой по краям (портрет 2:3 на A5 / A4 теряет по ~3 % сверху и снизу; квадрат старых
 * сказок — бока). PNG / JPEG встраиваются как есть, SVG запасного набора рисуется векторно; webp и прочее react-pdf не
 * умеет — их перекодирует сохранение (lib/tale/image.ts), а если не вышло — страница остаётся бумажной.
 */
function fullPage(img: TalePdfImage, w: number, h: number): ReactElement | null {
  if (!img) return null;
  const mime = img.mime.split(";")[0]!.trim().toLowerCase();
  if (mime === "image/png" || mime === "image/jpeg" || mime === "image/jpg") {
    return (
      // eslint-disable-next-line jsx-a11y/alt-text -- Image react-pdf, не HTML: alt в PDF не бывает
      <Image src={{ data: img.data, format: mime === "image/png" ? "png" : "jpg" }} style={{ position: "absolute", top: 0, left: 0, width: w, height: h - 0.3, objectFit: "cover" }} />
    );
  }
  if (mime === "image/svg+xml") {
    const c = svgCover(img.data.toString("utf8"), w, h);
    if (!c) return null;
    return (
      <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>
        <View style={{ position: "absolute", left: c.left, top: c.top }}>{c.element}</View>
      </View>
    );
  }
  return null;
}

/** Длина текста «в русских буквах»: слог хангыля шире буквы примерно вдвое */
const weight = (text: string, lang: TaleLang) => (lang === "ko" ? text.length * 1.9 : text.length);

/** Кегль текста страницы: длинная страница — мельче, чтобы плашка не закрывала героев (≤ ~40 % высоты). */
export function bodyFontSize(text: string, set: TaleFontSet, lang: TaleLang): number {
  const n = weight(text, lang);
  const base = set === "little" ? 16 : 14.5;
  if (n > 430) return base - 3.5;
  if (n > 340) return base - 2.5;
  if (n > 260) return base - 1.5;
  return base;
}

export function TaleDocument({ model }: { model: TalePdfModel }) {
  const { w, h, k } = DIM[model.size];
  const family = taleFamily(model.set, model.lang);
  const fs = (n: number) => taleSize(model.set, model.lang, n * k);
  const little = model.set === "little";
  const m = 22 * k;
  const s = StyleSheet.create({
    page: { backgroundColor: COLOR.paperDeep, fontFamily: family, color: COLOR.ink },
    plate: { position: "absolute", left: m, right: m },
    plateBg: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: COLOR.paper, opacity: 0.9, borderRadius: 14 * k },
    brand: { fontSize: fs(8.5), color: COLOR.muted, letterSpacing: 1, textAlign: "center" },
    title: { marginTop: 8 * k, textAlign: "center", lineHeight: 1.18, color: COLOR.ink },
    rule: { marginTop: 9 * k, alignSelf: "center", width: 54 * k, borderBottomWidth: 1.5, borderBottomColor: COLOR.seal },
    dedication: { fontSize: fs(12.5), textAlign: "center", color: COLOR.inkSoft },
    body: { lineHeight: little ? 1.42 : 1.48, textAlign: little ? "center" : "left" },
    num: { marginTop: 5 * k, fontSize: fs(8.5), color: COLOR.muted, textAlign: "center" },
    end: { justifyContent: "center", alignItems: "center", backgroundColor: COLOR.paper, paddingHorizontal: 52 * k },
    moralLabel: { fontSize: fs(9.5), color: COLOR.muted, letterSpacing: 1, textAlign: "center" },
    moral: { marginTop: 10 * k, fontSize: fs(little ? 18 : 17), lineHeight: 1.45, textAlign: "center", color: COLOR.ink },
    endRule: { marginVertical: 22 * k, width: 54 * k, borderBottomWidth: 1.5, borderBottomColor: COLOR.seal },
    endText: { fontSize: fs(24), color: COLOR.seal },
  });
  const dedication = dedicationLine(model.dedication, model.lang);
  const cover = model.cover ?? model.pages[0]?.image ?? null;
  const titleSize = fs((little ? 30 : 28) - (weight(model.title, model.lang) > 34 ? 5 : weight(model.title, model.lang) > 24 ? 2.5 : 0));
  const moral = model.moral?.trim() || null;
  return (
    <Document title={model.title} language={model.lang} creator="Книга семьи" producer="Книга семьи">
      <Page size={model.size} style={s.page}>
        {fullPage(cover, w, h)}
        <View style={[s.plate, { top: m + 6 * k }]}>
          <View style={s.plateBg} />
          <View style={{ paddingVertical: 16 * k, paddingHorizontal: 18 * k }}>
            <Text style={s.brand}>{BRAND[model.lang]}</Text>
            <Text style={[s.title, { fontSize: titleSize }]}>{model.title}</Text>
            <View style={s.rule} />
          </View>
        </View>
        {dedication ? (
          <View style={[s.plate, { bottom: m + 6 * k }]}>
            <View style={s.plateBg} />
            <View style={{ paddingVertical: 11 * k, paddingHorizontal: 16 * k }}>
              <Text style={s.dedication}>{dedication}</Text>
            </View>
          </View>
        ) : null}
      </Page>
      {model.pages.map((p, i) => (
        <Page key={i} size={model.size} style={s.page}>
          {fullPage(p.image, w, h)}
          <View style={[s.plate, { bottom: m }]}>
            <View style={s.plateBg} />
            <View style={{ paddingTop: 14 * k, paddingBottom: 9 * k, paddingHorizontal: 17 * k }}>
              <Text style={[s.body, { fontSize: fs(bodyFontSize(p.text, model.set, model.lang)) }]}>{p.text}</Text>
              <Text style={s.num}>{`${i + 2}`}</Text>
            </View>
          </View>
        </Page>
      ))}
      <Page size={model.size} style={[s.page, s.end]}>
        {moral ? (
          <>
            <Text style={s.moralLabel}>{MORAL[model.lang]}</Text>
            <Text style={s.moral}>{moral}</Text>
            <View style={s.endRule} />
          </>
        ) : null}
        <Text style={s.endText}>{THE_END[model.lang]}</Text>
      </Page>
    </Document>
  );
}
