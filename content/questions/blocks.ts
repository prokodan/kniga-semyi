import type { LifeBlock } from "@/lib/types";

// Карта жизни: 8 блоков. Порядок = порядок в книге и в прогрессе «3 из 8».
// Названия могут уточниться в V0 (Влад), ключи — контракт, их не меняем.
// Л2c (#1336, флаг book_any_lang): названия глав на kk / en / uk — книга на любом языке называет главы на своём языке
// (lib/book/display.ts → blockTitle). Тексты kk / en / uk написал Claude — контент Влада, на вычитку носителям; ru / ko прежние.
// ТР1 (решение Данила 19.12): tr — Claude, на вычитку носителю.
export const BLOCKS: { id: LifeBlock; ru: string; ko: string; kk: string; en: string; uk: string; tr: string }[] = [
  { id: "roots", ru: "Корни", ko: "뿌리", kk: "Тамырлар", en: "Roots", uk: "Коріння", tr: "Kökler" },
  { id: "childhood", ru: "Детство", ko: "어린 시절", kk: "Балалық шақ", en: "Childhood", uk: "Дитинство", tr: "Çocukluk" },
  { id: "youth", ru: "Юность и учёба", ko: "청춘과 배움", kk: "Жастық шақ пен оқу", en: "Youth and Learning", uk: "Юність і навчання", tr: "Gençlik ve okul yılları" },
  { id: "work", ru: "Работа и дело", ko: "일과 보람", kk: "Еңбек пен кәсіп", en: "Work and Calling", uk: "Робота і справа", tr: "Emek ve meslek" },
  { id: "love", ru: "Любовь и семья", ko: "사랑과 가족", kk: "Махаббат пен отбасы", en: "Love and Family", uk: "Кохання і родина", tr: "Aşk ve aile" },
  { id: "hardship", ru: "Трудные времена", ko: "힘든 시절", kk: "Қиын кезеңдер", en: "Hard Times", uk: "Важкі часи", tr: "Zor zamanlar" },
  { id: "traditions", ru: "Традиции и кухня", ko: "전통과 음식", kk: "Салт-дәстүр мен ас", en: "Traditions and Food", uk: "Традиції та кухня", tr: "Gelenekler ve mutfak" },
  { id: "legacy", ru: "Слова внукам", ko: "손주에게 남기는 말", kk: "Немерелерге сөз", en: "Words for the Grandchildren", uk: "Слова онукам", tr: "Torunlara sözler" },
];

/** Минимум полноты по умолчанию — если у вопроса не задан свой (V0 задаёт свой для каждого). */
export const DEFAULT_MINIMUM = ["кто", "когда", "где", "что произошло", "живая деталь или чувство"];
