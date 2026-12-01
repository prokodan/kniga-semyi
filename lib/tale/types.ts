// Сказка для внуков (I8): общие типы и правила — без server-only, их видит и страница-книжка.

/** Единый стиль всех картинок сказки: одна строка на все вызовы illustrate. */
export const TALE_STYLE =
  "soft watercolor children's book illustration, warm paper texture, gentle warm colors, " +
  "simple kind faces with small dot eyes, rounded friendly shapes, no text, no letters, no words on the picture";

/** Сколько глав берём в сказку: минимум и максимум. */
export const TALE_MIN_STORIES = 2;
export const TALE_MAX_STORIES = 5;
/** Сколько страниц (и картинок) оставляем: промпт просит 4, модель может дать больше. */
export const TALE_MAX_PAGES = 4;

/**
 * #475 (флаги little_story / tales_v2, решение Данила 01.12): картинки обеих сказок — портрет на всю страницу (A5 / A4),
 * квадрат больше не рисуем. К стилю добавляется композиция: текст печатается внизу страницы, героев он не перекрывает.
 */
export const TALE_STYLE_PORTRAIT =
  `${TALE_STYLE}; full-bleed portrait picture-book page, 2:3; the characters and the main action stay in the middle third of the frame; ` +
  "the top quarter and the bottom third are a calm, soft continuation of the background (sky, grass, snow, floor) with no characters, faces or important objects";

/** Два сказочных продукта (TALES §3): little — «История семьи для самых маленьких», tale2 — «Сказка 2.0». */
export type TaleKind = "little" | "tale2";
export const TALE_KINDS = ["little", "tale2"] as const satisfies readonly TaleKind[];

/** «Сказка 2.0»: сколько страниц просим, сколько оставляем и сколько глав даём сказочнику. */
export const TALE2_PAGES = 10;
export const TALE2_MAX_PAGES = 12;
export const TALE2_MAX_STORIES = 12;
/** Номер «страницы» обложки «Сказки 2.0» в хранилище картинок (p100-…) и в запросе illustrate. */
export const TALE_COVER_PAGE = 100;

/**
 * Порог открытия «Сказки 2.0» (TALES §4.3, #471): сказке на 10 страниц нужен материал — столько готовых ИСТОРИЙ и столько
 * РАЗДЕЛОВ карты жизни с историей. Предложено по eval → tales (PR #510, 4 тестовые личности × 3 / 5 / 8 разделов × по
 * одной истории из раздела и все истории): решает число историй — на 3 один мотив тянется на 3–4 страницы из 10, на 5
 * сюжет на грани, с 8 каждая страница опирается на свою главу; разделов хватает трёх (детство — юность — взрослая жизнь:
 * есть «путь»). Число утверждает Данил — после этого строка в docs/DECISIONS.md.
 */
export const TALE2_MIN_SECTIONS = 3;
export const TALE2_MIN_STORIES = 8;

export interface TaleThreshold {
  /** Разделов карты жизни с готовой историей — сейчас и сколько нужно */
  sections: number;
  needSections: number;
  /** Готовых историй — сейчас и сколько нужно */
  stories: number;
  needStories: number;
  open: boolean;
}

export type TaleStatus = "none" | "writing" | "ready" | "failed";

/** #466: язык сказки (= язык книги); картинки общие для всех языков */
export type TaleLang = "ru" | "ko" | "kk";

/** #466: сказка на одном языке */
export interface TaleText {
  title: string;
  pages: string[];
  /** «Сказка 2.0»: мораль на этом языке */
  moral?: string;
}

/**
 * #466: набор шрифтов PDF (решение Данила 01.12, TALES §4.6):
 * little — «История для самых маленьких»: Pangolin (RU / KZ) + Gaegu (KO, на 25 % крупнее);
 * tale2 — «Сказка 2.0»: Kurale (RU / KZ) + Gowun Batang (KO).
 */
export type TaleFontSet = "little" | "tale2";

/** #466: общая база сказок v2 на экране (только с флагами little_story / tales_v2) */
export interface TaleBaseView {
  /** Внуки из древа (только имена); checked — к ним обращается сказка; nameKo — имя хангылем из древа (#474) */
  grandchildren: { id: string; name: string; checked: boolean; nameKo?: string | null }[];
  /** Финал «эта девочка — твоя бабушка» */
  finale: boolean;
  /** «бабушка» / «дедушка» по полу рассказчика; не знаем — null */
  elder: string | null;
  /** Языки сказки (первый — ru, оригинал) */
  langs: TaleLang[];
  /** Готовые тексты по языкам (ru — всегда, когда сказка написана) */
  texts: Partial<Record<TaleLang, TaleText>>;
  /** Наборы шрифтов PDF, доступные семье */
  fonts: TaleFontSet[];
}

export interface TalePageView {
  text: string;
  /** Ссылка на картинку (подписанная или data:) — null, пока не нарисована */
  image: string | null;
  /** Картинку не удалось нарисовать — можно попробовать ещё раз */
  imageError: string | null;
  /** Картинка из готового набора (художник был недоступен) — можно нарисовать свою */
  fallback: boolean;
}

export interface TaleView {
  /** Какой продукт: little — «для самых маленьких» (без флагов — сказка 1.0), tale2 — «Сказка 2.0» */
  kind?: TaleKind;
  /** #475: картинки — портрет на всю страницу, текст поверх нижней части (нет — квадрат 1.0) */
  portrait?: boolean;
  /** «Сказка 2.0»: мораль одной фразой (на языке текста — в base.texts) */
  moral?: string | null;
  /** «Сказка 2.0»: своя картинка обложки; у «самых маленьких» обложка — картинка первой страницы */
  cover?: TalePageView | null;
  /** «Сказка 2.0»: порог открытия — «Сказка откроется, когда…» и прогресс */
  threshold?: TaleThreshold;
  /** Какие продукты доступны семье (переключатель на странице); без флагов — нет поля */
  products?: TaleKind[];
  status: TaleStatus;
  title: string | null;
  childName: string | null;
  storytellerName: string | null;
  pages: TalePageView[];
  /** Сколько картинок готово из pages.length */
  illustrated: number;
  /** Сколько готовых глав у семьи сейчас (для «нужно ещё N») */
  storiesReady: number;
  error: string | null;
  updatedAt: string | null;
  /** #466: только с флагами little_story / tales_v2 */
  base?: TaleBaseView;
}
