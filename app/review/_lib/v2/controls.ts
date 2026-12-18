// ТР4 (флаг review_v2): стартовые контрольные карточки языка — вымышленные фразы с НАМЕРЕННОЙ ошибкой (ждём ✏️ / ❓, expect
// «fix»). Нужны новому языку с первого задания: контрольные из принятых правок и из согласия носителей (store.controlsFor)
// появляются только после нескольких сессий, а надёжность проверяющего (core.reliability) без контрольных не посчитать.
// Идут ПОСЛЕ контрольных из правок и согласия — те точнее и вытесняют стартовые. Ответ на них находок не даёт (как у всех
// контрольных). Тексты — только каталог-подобные вымышленные фразы, не семьи. Без server-only: тесты и админка.
//
// Виды ошибок (как у старых неверных текстов принятых правок): обращение на «ты» вместо «вы» (tr: sen вместо Siz), сломанная
// грамматика (падеж, лицо), смысл наоборот (отрицание, «удалено» вместо «сохранено»). Карточка «👍» (expect «ok») здесь нет:
// верность текста без вычитки носителем не доказана.
import type { ReviewTaskLang, ReviewTaskType } from "@/lib/types";
import type { CatalogCard, ControlCard } from "./core";

/** Адрес стартовой контрольной: «control:<язык>:<n>» — не файл каталога, правок по нему не бывает. */
export const SEED_CONTROL_PREFIX = "control:";
const seedRef = (lang: ReviewTaskLang, n: string) => `${SEED_CONTROL_PREFIX}${lang}:${n}`;

interface Seed {
  n: string;
  group: string;
  /** Русский исходник — что фраза должна была сказать */
  ru: string;
  /** Текст на языке задания с намеренной ошибкой */
  text: string;
  /** Какая ошибка (для команды; носителю не показываем) */
  error: "informal" | "grammar" | "meaning";
}

const TR_PHRASES: readonly Seed[] = [
  { n: "p1", group: "question", ru: "Расскажите, пожалуйста, где вы родились.", text: "Lütfen bana nerede doğduğunu anlat.", error: "informal" },
  { n: "p2", group: "ack", ru: "Спасибо, ваш рассказ сохранён.", text: "Teşekkür ederim, hikâyeniz kaydedildim.", error: "grammar" },
  { n: "p3", group: "bridge", ru: "Давайте теперь поговорим о вашем детстве.", text: "Şimdi çocukluğunuz konuşalım.", error: "grammar" },
  { n: "p4", group: "reask", ru: "Подскажите, в каком году это было?", text: "Bu hangi yılda oldu, söyler misin?", error: "informal" },
  { n: "p5", group: "gentle", ru: "Если не хочется, этот вопрос можно пропустить.", text: "İstemezseniz bu soruyu geçmek zorundasınız.", error: "meaning" },
  { n: "p6", group: "question", ru: "Как звали вашу маму?", text: "Annenizin adı ne idiler?", error: "grammar" },
];

const TR_UI: readonly Seed[] = [
  { n: "u1", group: "ui:record", ru: "Продолжите запись", text: "Kayda devam et", error: "informal" },
  { n: "u2", group: "ui:record", ru: "Спасибо! Запись сохранена.", text: "Teşekkürler! Kayıt silindi.", error: "meaning" },
  { n: "u3", group: "ui:start", ru: "Начать", text: "Bitirin", error: "meaning" },
  { n: "u4", group: "ui:book", ru: "Глава готова", text: "Bölüm hazır değil", error: "meaning" },
  { n: "u5", group: "ui:common", ru: "Не получилось — попробуйте ещё раз.", text: "Olmadı — tekrar denemeyin.", error: "meaning" },
];

/** Стартовые контрольные по языку и типу задания. ТР4: tr (язык без единой сессии носителей); у остальных — пусто. */
const SEEDS: Readonly<Partial<Record<ReviewTaskLang, Partial<Record<ReviewTaskType, readonly Seed[]>>>>> = {
  tr: { phrases: TR_PHRASES, ui: TR_UI },
};

const KIND = { phrases: "phrase", ui: "ui_string", book: "chapter" } as const satisfies Record<ReviewTaskType, CatalogCard["kind"]>;

/**
 * Стартовые контрольные языка и типа, со сдвигом по зерну (у второго носителя первой идёт другая карточка). Чистая функция.
 */
export function seedControls(lang: ReviewTaskLang, type: ReviewTaskType, seed = 0): ControlCard[] {
  const list = SEEDS[lang]?.[type] ?? [];
  if (!list.length) return [];
  const k = ((seed % list.length) + list.length) % list.length;
  return [...list.slice(k), ...list.slice(0, k)].map((s) => ({
    ref: seedRef(lang, s.n),
    kind: KIND[type],
    group: s.group,
    source: s.ru,
    text: s.text,
    expect: "fix" as const,
  }));
}

/** Языки и типы со стартовыми контрольными (для тестов и подсказки админке). */
export function seedControlLangs(): { lang: ReviewTaskLang; type: ReviewTaskType; n: number }[] {
  return Object.entries(SEEDS).flatMap(([lang, byType]) =>
    Object.entries(byType ?? {}).map(([type, list]) => ({ lang: lang as ReviewTaskLang, type: type as ReviewTaskType, n: list?.length ?? 0 })),
  );
}
