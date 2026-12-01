// Демо-сказка «Семьи Ким» на трёх языках (#466) — для тестов PDF и снимков разворотов. Русский — DEMO_TALE (I12),
// корейский и казахский — перевод вручную (как сделал бы шаг translate), картинки — запасной набор (SVG, без сети).
import { DEMO_TALE } from "@/fixtures/demo/family";
import { DEMO_TALE_ART } from "@/fixtures/demo/tale-art";
import type { TaleFontSet, TaleLang, TaleText } from "@/lib/tale/types";
import type { TalePdfModel } from "./tale-document";

export const DEMO_TALE_TEXTS: Record<TaleLang, TaleText> = {
  ru: { title: DEMO_TALE.title, pages: DEMO_TALE.pages.map((p) => p.text) },
  ko: {
    title: "기다릴 줄 알았던 소년",
    pages: [
      "아주 먼 옛날, 할아버지가 아주 어렸을 때, 할아버지네 가족은 우슈토베 마을 근처의 넓은 초원에 왔어요. 친절한 이웃들이 따뜻한 우유와 동그란 빵을 가져다주었어요.",
      "겨울이면 엄마는 국수를 끓였고, 네 아이는 난로 곁에 앉아 손을 녹였어요. 냄새가 너무 좋아서 기다리기가 정말 힘들었어요.",
      "소년과 형은 공책 한 권을 둘이서 같이 썼어요. 형은 한쪽에서, 소년은 다른 쪽에서 쓰면서 둘 다 예쁘게 쓰려고 애썼어요.",
      "해마다 봄이 오면 온 가족이 모여 할머니와 할아버지가 좋아하는 음식을 상에 차려요. 너는 할아버지가 어떤 음식을 좋아하시는지 아니?",
    ],
  },
  kk: {
    title: "Күте білген бала",
    pages: [
      "Ертеде, атаң әлі кішкентай болғанда, оның отбасы Үштөбе қаласының маңындағы кең далаға көшіп келді. Ізгі көршілер оларға жылы сүт пен дөңгелек нан әкелді.",
      "Қыста анасы кукси пісіретін, ал төрт бала пештің жанында отырып, алақандарын жылытатын. Иісі соншалық тәтті еді, күту мүмкін емес сияқты болатын.",
      "Бала мен ағасының екеуіне бір ғана дәптер болды. Ағасы бір жағынан, ал ол екінші жағынан ұқыпты жазатын — нағыз кішкентай қаһармандар!",
      "Әр көктемде бүкіл отбасы жиналып, атаң мен әжеңнің сүйікті тағамын дастарханға қояды. Ал сен атаңның қандай тағамды жақсы көретінін білесің бе?",
    ],
  },
};

/** Внуки из древа демо — для посвящения (только имена) */
export const DEMO_TALE_GRANDCHILDREN = ["Алина", "Тимур"];

export function demoTaleModel(lang: TaleLang, set: TaleFontSet, size: "A5" | "A4" = "A5"): TalePdfModel {
  const t = DEMO_TALE_TEXTS[lang];
  return {
    lang,
    set,
    size,
    title: t.title,
    dedication: DEMO_TALE_GRANDCHILDREN,
    pages: t.pages.map((text, i) => ({ text, image: { data: Buffer.from(DEMO_TALE_ART[i % DEMO_TALE_ART.length]!), mime: "image/svg+xml" } })),
  };
}
