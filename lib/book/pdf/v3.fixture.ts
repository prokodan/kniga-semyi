// Д4b: тестовые книги для PDF v3 — только вымышленные данные, без живых семей. Основа — демо-книга рассказчика Ким Чер Су
// (./demo.ts, вымышленный персонаж eval/personas/kim.md), древо — синтетическая семья lib/tree/fixtures/generations.ts.
// Казахские тексты — черновик для проверки вёрстки (буквы әіңғүұқөһ, длина строк), не перевод для семьи и не на вычитку.
import { chapterPieces, type ChapterText } from "../chapters";
import { applyPlan, planTree } from "@/lib/tree/build";
import { treeForBook } from "@/lib/tree/book";
import { generationsFamily, GEN_STORYTELLER_ID } from "@/lib/tree/fixtures/generations";
import { layoutTree } from "@/lib/tree/layout";
import { DEMO_BOOK } from "./demo";
import type { BookInput, BookInserts, BookTree, SectionInput } from "./model";

export const V3_VOICE = (id: string) => `https://kniga.example/listen/${id}?s=AAAAAAAAAAAAAAAAAAAAAA`;
const chapterUrl = (block: string) => `https://kniga.example/listen/chapter/00000000-0000-4000-8000-00000000d4b0/${block}?s=AAAAAAAAAAAAAAAAAAAAAA`;
export const V3_BUILT = new Date("2026-12-14T00:00:00Z");

/** Казахский черновик глав демо-книги по разделам карты жизни */
const KK: Record<string, { title: string; quote: string; text: string }> = {
  roots: {
    title: "Біз қайдан келдік",
    quote: "Әкем айтатын: тамырымыз сонда, ал өміріміз осында.",
    text:
      "Менің ата-анам Қиыр Шығыста, Владивосток маңында дүниеге келген. Отыз жетінші жылы оларды жүк вагонына отырғызып, Қазақстанға алып келді.\n" +
      "Оларды күзде Үштөбеге, жалаңаш далаға әкелді. Алғашқы қысты өздері қазған жертөлелерде өткізді. Жергілікті қазақтар оларға сүт пен нан әкеліп берді — әкем мұны өмір бойы ұмытпады.\n" +
      "Әкем айтатын: тамырымыз сонда, ал өміріміз осында.",
  },
  childhood: {
    title: "Пештің жанындағы кукси",
    quote: "Мұның бәрі кеше болғандай есімде.",
    text:
      "Мен 1940 жылы Үштөбеде тудым. Әкем — аппади — колхозда жұмыс істеді, біз күріш ектік. Қыста анам, омани, кукси пісіретін, ал біз, төрт бала, пештің жанында отырып күтетінбіз.\n" +
      "Жазда арыққа жүгіріп барып, балықты қолмен ұстайтынбыз. Мұның бәрі кеше болғандай есімде.",
  },
  youth: {
    title: "Екеуге бір дәптер",
    quote: "Бір дәптерге екеуміз жазатынбыз.",
    text: "Мектепте дәптер жетіспейтін. Досым екеуміз бір дәптерге жазатынбыз: ол бір бетке, мен екінші бетке.\nМұғаліміміз бізді ұрыспайтын, тек күліп қоятын.",
  },
  work: {
    title: "Күріш алқабында қырық жыл",
    quote: "Жер еңбекті ұнатады.",
    text: "Мен қырық жыл күріш алқабында жұмыс істедім. Көктемде су жіберетінбіз, күзде күріш оратынбыз.\nӘкем айтатын: жер еңбекті ұнатады. Мен де балаларыма осыны айтамын.",
  },
  love: {
    title: "Қыркүйектегі той",
    quote: "Тойымыз қыркүйекте болды.",
    text: "Әйелімді клубта кездестірдім. Ол ән айтып тұрды, мен оған қарап тұрдым.\nТойымыз қыркүйекте болды. Бүкіл ауыл жиналды.",
  },
  traditions: {
    title: "Әкеме арналған хансик",
    quote: "Әр көктемде әкемнің басына барамыз.",
    text: "Хансик күні біз ата-анамыздың басына барамыз. Тағам апарамыз, қабірді тазалаймыз.\nӘр көктемде әкемнің басына барамыз. Бұл дәстүрді балаларым да ұстайды.",
  },
  legacy: {
    title: "Сендерге айтарым",
    quote: "Бір-біріңе жиі қоңырау шалыңдар.",
    text: "Қымбатты немерелерім, байлық үйде де, көлікте де емес. Дастарханның басында отбасы көп болса — сол байлық.\nБір-біріңе жиі қоңырау шалыңдар. Қайдан шыққанымызды ұмытпаңдар.",
  },
};

const kkTexts = DEMO_BOOK.stories.map((st) => ({ story_id: st.id, lang: "kk" as const, ...KK[st.block ?? "roots"]! }));

const text = (lang: ChapterText["lang"], title: string | null, epigraph: string | null, body: string, captions: { paragraph: number; text: string; item: string }[] = []): ChapterText => ({
  lang,
  title,
  epigraph,
  pieces: chapterPieces({ text: body, captions }),
});

/** Глава-раздел «Корни» сборщика (#464): связный текст, подзаголовок, «лесенка» — как в lib/book/pdf/sections.test.ts */
const ROOTS_RU = text(
  "ru",
  "Корень у нас там, а жить нам здесь",
  "Отец говорил: корень у нас там, а жить нам здесь.",
  [
    "Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарный вагон и повезли в Казахстан.",
    "Дед — Ким Ен Себ\nОтец — Ким Сан Хо\nЯ — Ким Чер Су",
    "Привезли их в Уштобе, осенью, в голую степь. Первую зиму жили в землянках, которые вырыли сами.",
    "Местные казахи приносили им молоко и лепёшки — отец до конца жизни это помнил и нам наказывал помнить.",
  ].join("\n\n"),
  [{ paragraph: 2, text: "Первая зима в Уштобе", item: "R2" }],
);
const ROOTS_KO = text("ko", "뿌리는 거기에, 삶은 여기에", "우리 뿌리는 거기에 있지만, 살 곳은 여기라고.", "나의 부모님은 블라디보스토크 근처 극동에서 태어나셨다.\n\n부모님이 도착하신 곳은 가을의 우슈토베, 텅 빈 초원이었다.", [
  { paragraph: 1, text: "우슈토베의 첫 겨울", item: "R2" },
]);
const ROOTS_KK = text("kk", "Тамырымыз сонда", "Тамырымыз сонда, ал өміріміз осында.", "Менің ата-анам Қиыр Шығыста, Владивосток маңында дүниеге келген.\n\nОларды күзде Үштөбеге, жалаңаш далаға әкелді.", [
  { paragraph: 1, text: "Үштөбедегі алғашқы қыс", item: "R2" },
]);

const roots = DEMO_BOOK.stories.find((s) => s.block === "roots")!;
const section = (texts: SectionInput["texts"]): SectionInput => ({ block: "roots", texts, storyOrder: [roots.id], voiceUrl: chapterUrl("roots") });

const INSERTS: BookInserts = {
  words: [
    { word: "аппади", meaning: "отец", equivalents: { ko: "아버지" }, source: "koryo" },
    { word: "омани", meaning: "мать", equivalents: { ko: "어머니" }, source: "koryo" },
    { word: "кукси", meaning: "холодная лапша по-корёсарамски, главное блюдо застолья", equivalents: { ko: "국수" }, source: "koryo" },
    { word: "хансик", meaning: "весенний день поминовения, едут к родителям", equivalents: {}, source: "family" },
  ],
  behest: { phrases: ["Держитесь вместе. Звоните друг другу не по делу, а просто так.", "Внуки мои, богатство не в доме и не в машине."], voiceUrl: chapterUrl("legacy") },
};

/** Л3a: древо синтетической семьи — и для PDF книги на любом языке (lib/book/pdf/any.test.ts) */
export function tree(gens: 5 | 7, langs: readonly string[]): BookTree {
  const src = generationsFamily(gens);
  let n = 0;
  const plan = planTree(src, () => `p${++n}`);
  return treeForBook(layoutTree(applyPlan(src, plan), plan.claims, GEN_STORYTELLER_ID), langs, { source: src })!;
}

/** RU + KO: глава-раздел «Корни», остальные — историями, древо (5 поколений), «Слова нашей семьи», «Наказ внукам» */
export function v3RuKo(design?: "v3"): BookInput {
  return {
    ...DEMO_BOOK,
    voiceUrl: V3_VOICE,
    builtAt: V3_BUILT,
    langs: ["ru", "ko"],
    sections: [section({ ru: ROOTS_RU, ko: ROOTS_KO })],
    tree: tree(5, ["ru", "ko"]),
    inserts: { ...INSERTS, behest: { ...INSERTS.behest!, translations: [{ ko: "함께 지내라. 일이 없어도 서로 전화해라." }, {}] } },
    ...(design ? { design } : {}),
  };
}

/** RU + KK: те же части, казахский второй язык, древо 7 поколений (ветвь и «лесенка») */
export function v3RuKk(design?: "v3"): BookInput {
  return {
    ...DEMO_BOOK,
    voiceUrl: V3_VOICE,
    builtAt: V3_BUILT,
    langs: ["ru", "kk"],
    texts: kkTexts,
    sections: [section({ ru: ROOTS_RU, kk: ROOTS_KK })],
    tree: tree(7, ["ru", "kk"]),
    inserts: INSERTS,
    ...(design ? { design } : {}),
  };
}
