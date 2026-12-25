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
 * Порог открытия «Сказки 2.0» (TALES §4.3): сказке на 10 страниц нужен материал — столько готовых ИСТОРИЙ и столько
 * РАЗДЕЛОВ карты жизни с историей. eval → tales (PR #510) предложил 8 / 3; Данил утвердил 01.12 (#532, docs/DECISIONS.md)
 * 12 историй из 4 разделов. После порога, пока книга не записана целиком, сказку уже можно купить, но страница советует
 * подождать: «Лучше всего сказка получается, когда книга записана целиком».
 */
export const TALE2_MIN_SECTIONS = 4;
export const TALE2_MIN_STORIES = 12;

export interface TaleThreshold {
  /** Разделов карты жизни с готовой историей — сейчас и сколько нужно */
  sections: number;
  needSections: number;
  /** Готовых историй — сейчас и сколько нужно */
  stories: number;
  needStories: number;
  open: boolean;
}

/** Числа порога для фразы api.tale.threshold */
export const thresholdVars = (t: TaleThreshold) => ({ needStories: t.needStories, needSections: t.needSections, stories: t.stories, sections: t.sections });

export type TaleStatus = "none" | "writing" | "ready" | "failed";

/** #466: язык сказки (= язык книги); картинки общие для всех языков. Л9b (#1431): en / uk — у книги без русского; ТР3: tr */
export type TaleLang = "ru" | "ko" | "kk" | "en" | "uk" | "tr";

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
  grandchildren: { id: string; name: string; checked: boolean; nameKo?: string | null; /** Р4а: назван только в других книгах семьи */ elsewhere?: true }[];
  /** Финал «эта девочка — твоя бабушка» */
  finale: boolean;
  /** «бабушка» / «дедушка» по полу рассказчика; не знаем — null */
  elder: string | null;
  /** Языки сказки (первый — язык оригинала: ru, у книги без русского — основной язык книги, Л9b) */
  langs: TaleLang[];
  /** Готовые тексты по языкам (язык оригинала — всегда, когда сказка написана) */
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

/**
 * #532: доступ к сказке на странице продукта (только с флагами little_story / tales_v2).
 * «История для самых маленьких» — подарок за книгу целиком; «Сказка 2.0» — отдельная покупка, пишется только после неё.
 */
export interface TaleAccessView {
  /** Сказку можно писать: подарок открыт или сказка куплена */
  open: boolean;
  /** gift — подарок за книгу целиком, order — доп оплачен вместе с книгой, purchase — куплена отдельно; null — доступа нет */
  source: "gift" | "order" | "purchase" | null;
  /** Сколько раз ещё можно «Написать заново» (текст и картинки); null — без ограничения (демо-семья сцены) */
  rewritesLeft: number | null;
  /** Книга записана целиком (все обязательные темы рассказаны или осознанно пропущены) и что осталось */
  book: { complete: boolean; left: number; leftText: string; sections: { block: string; ru: string; left: number; /** Л11b (#1453): название на языке интерфейса */ name?: string }[] };
  /** «Сказка 2.0»: цена демо-покупки, ₸ */
  priceKzt?: number;
  /** #1901: доп «Сказка для внуков» уже оплачен вместе с книгой, но материала пока мало — не продаём снова, говорим, когда откроется */
  paid?: true;
}

export interface TaleView {
  /** Какой продукт: little — «для самых маленьких», tale2 — «Сказка 2.0» */
  kind?: TaleKind;
  /**
   * #614: «Сказка 2.0» пишется по шагам задания, каждый — своим запросом (лимит функции 60 с): plot — придумываем сюжет
   * (план и, если проверка кода нашла нарушения, один его повтор), text — пишем текст по плану. Только пока status = writing.
   */
  stage?: "plot" | "text";
  /** #614: следующий шаг ждёт запуска — страница шлёт action write ещё раз (сервер сам продолжит с нужного шага) */
  resume?: boolean;
  /** #475: картинки — портрет на всю страницу, текст поверх нижней части (нет — квадрат 1.0) */
  portrait?: boolean;
  /** «Сказка 2.0»: мораль одной фразой (на языке текста — в base.texts) */
  moral?: string | null;
  /** «Сказка 2.0»: своя картинка обложки; у «самых маленьких» обложка — картинка первой страницы */
  cover?: TalePageView | null;
  /** «Сказка 2.0»: порог открытия — «Сказка откроется, когда…» и прогресс */
  threshold?: TaleThreshold;
  /** #532: доступ (подарок / покупка) и перегенерация — только с флагом продукта */
  access?: TaleAccessView;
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
  /** Р4а, И4 (флаг family_names или tale_names): кому посвящена готовая сказка — как в PDF; от нынешнего древа не зависит */
  dedication?: { name: string; nameKo: string | null }[];
  /** Чат U (флаг name_spelling): после написания состав внуков в древе изменился — подсказка «написать заново» */
  grandchildrenChanged?: boolean;
}
