// П0 (docs/v3/PRINT.md): общие слова печати — вид книги, тариф, страницы, состояния. Чистый модуль без окружения: его читают расчёт (П1),
// кабинет типографии (П2), админка (П3), экраны семьи (П4) и сборка файла (П5). Менять — только отдельным PR с предупреждением всем.
import type { Edition } from "@/content/editions";

/** Вид печатной книги = тариф партнёра. «Короткая» печатается по тарифу «Стандарт». */
export const PRINT_KINDS = ["standard", "full"] as const;
export type PrintKind = (typeof PRINT_KINDS)[number];
export const isPrintKind = (v: unknown): v is PrintKind => (PRINT_KINDS as readonly unknown[]).includes(v);

/** Вид ↔ товар каталога (lib/payments/catalog.ts). Больше нигде вид из SKU не выводим. */
export const KIND_SKU: Readonly<Record<PrintKind, string>> = { standard: "book.print.standard", full: "book.print.gift" };
export const kindOfSku = (sku: string | null | undefined): PrintKind | null => PRINT_KINDS.find((k) => KIND_SKU[k] === sku) ?? null;
/** Каким видом печатается версия книги; книги без версии — «Стандарт». */
export const kindOfEdition = (e: Edition | null): PrintKind => (e === "full" ? "full" : "standard");

/** Кому считаем цену: семье или пакету центра. */
export const PRICE_SCOPES = ["family", "center"] as const;
export type PriceScope = (typeof PRICE_SCOPES)[number];
/** «Фиксированная» · «По тарифу партнёра» · «Печать закрыта». */
export const PRICE_MODES = ["fixed", "tariff", "closed"] as const;
export type PriceMode = (typeof PRICE_MODES)[number];

/** Единственная страна, где печать открыта сейчас. */
export const HOME_COUNTRY = "KZ";
/** Зона доставки по умолчанию: у тарифа она есть всегда. */
export const MAIN_ZONE = "main";
export const COPIES_MAX = 20;

/** Страницы ПЕЧАТНОГО блока (lib/print/file, П5), а не PDF для экрана. blank — пустые в конце, уже внутри total и bw. */
export interface PrintPages {
  total: number;
  bw: number;
  color: number;
  /** Страницы с фотографиями */
  photo: number;
  blank: number;
}

/**
 * Тело тарифа (print_tariffs.body). Деньги — в единицах валюты партнёра, до двух знаков; у KZT — целые. Скидка тиража — в базисных
 * пунктах от печати (без упаковки и доставки), действует ступень с наибольшим from ≤ тиража.
 */
export type PrintTariffBody = {
  /** Скидки на тираж: [{ from: 5, bp: 500 }] — от 5 экземпляров печать дешевле на 5 % */
  runDiscounts: readonly { from: number; bp: number }[];
  /** Упаковка одного экземпляра */
  packaging: number;
  /** Доставка одного заказа по зонам; зона main обязательна */
  delivery: readonly { zone: string; price: number }[];
} & (
  | { shape: "pages"; base: number; includedPages: number; extraBw: number; extraColor: number; photoPage: number }
  /** Ступени: книга до upTo страниц стоит price. По возрастанию upTo */
  | { shape: "steps"; steps: readonly { upTo: number; price: number }[] }
);

/** Требования партнёра к файлу (print_partners). Без партнёра («Фиксированная», печатаем сами) — DEFAULT_FILE_SPEC. */
export interface PrintFileSpec {
  pageMultiple: number;
  bleedMm: number;
  trimWidthMm: number;
  trimHeightMm: number;
  /** Толщина одного ЛИСТА (две страницы) и надбавка на обложку, микрометры */
  sheetUm: number;
  coverUm: number;
  imageDpi: number;
}
export const DEFAULT_FILE_SPEC: PrintFileSpec = { pageMultiple: 4, bleedMm: 3, trimWidthMm: 148, trimHeightMm: 210, sheetUm: 120, coverUm: 600, imageDpi: 300 };

export const PARTNER_STATUSES = ["draft", "active", "paused", "closed"] as const;
export type PartnerStatus = (typeof PARTNER_STATUSES)[number];
export const PARTNER_ROLES = ["manager", "staff"] as const;
export type PartnerRole = (typeof PARTNER_ROLES)[number];
export const TARIFF_STATUSES = ["proposed", "accepted", "declined", "countered", "withdrawn"] as const;
export type TariffStatus = (typeof TARIFF_STATUSES)[number];

/**
 * Путь тиража (PRINT.md §6). paid — оплачен, партнёру ещё не отдан (или партнёра нет: печатаем сами); дальше — кнопки. Последние четыре —
 * побочные: их видно во вкладке «Проблемы».
 */
export const PRINT_ORDER_STATUSES = [
  "paid", "new", "accepted", "file_ok", "printing", "ready", "sent", "delivered",
  "file_problem", "declined", "defect", "cancelled",
] as const;
export type PrintOrderStatus = (typeof PRINT_ORDER_STATUSES)[number];

/** Кто нажал: команда, партнёр, семья, задание. */
export const PRINT_SIDES = ["us", "partner", "family", "system"] as const;
export type PrintSide = (typeof PRINT_SIDES)[number];

/** Четыре слова для семьи (промпт §1.6). null — показывать нечего: заказ отменён. */
export type FamilyPrintState = "paid" | "printing" | "sent" | "delivered";
export function familyState(s: PrintOrderStatus): FamilyPrintState | null {
  switch (s) {
    case "printing":
    case "ready":
    case "defect": // брак чиним сами: семья видит «В печати», а не чужую беду
      return "printing";
    case "sent":
      return "sent";
    case "delivered":
      return "delivered";
    case "cancelled":
      return null;
    default:
      return "paid";
  }
}
