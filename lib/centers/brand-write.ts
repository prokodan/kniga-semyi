import "server-only";
// Ц3 (флаг centers_v1, docs/v3/CENTERS.md §12.4, угрозы У16 и У17): оформление центра — проверка полей и логотип. Права проверяет
// вызывающий (requireOrg("org_brand")).
//   Слова — обычный текст: длина, никаких ссылок и разметки. Они уходят на планшет, в письма и на страницу общины.
//   Логотип — только PNG и JPEG по байтам, до 1 МБ, и всегда перекодирован: от присланного файла остаётся одна картинка, без метаданных.
//   Файл лежит в бакете фото, папка org/<id>/, наружу — подписанной ссылкой на час.
import { randomUUID } from "node:crypto";
import { normalizePacks } from "@/content/packs";
import { BUCKETS } from "@/lib/db";
import type { BrandPatch } from "@/lib/db/centers/apply";
import { objectStoreOrNull } from "@/lib/db/storage/server";
import { appEnv } from "@/lib/hosting";
import { isLocale, LOCALES, type Locale } from "@/lib/i18n/locales";
import { sniffMime } from "@/lib/tale/image";
import { ORG_COLORS, ORG_IDLES, type OrgBrandRow } from "@/lib/types";

export const LOGO_MAX = 1024 * 1024;
export const GREETING_MAX = 120;
export const NAME_MAX = 120;
export const CITY_MAX = 80;
/** Сторона логотипа после перекодирования: хватает и планшету во весь экран */
const LOGO_SIDE = 1024;
/** Картинка в 1 МБ может раскрыться в гигабайты: больше стольких точек не читаем */
const LOGO_PIXELS = 40_000_000;
const URL_TTL = 3600;

/** Одна строка обычного текста: пробелы схлопнуты; ссылка, разметка или длина больше max — null. */
export function plainText(raw: unknown, max: number): string | null {
  const v = String(raw ?? "").normalize("NFC").replace(/\s+/g, " ").trim();
  if ([...v].length > max || /[\u0000-\u001f\u007f<>{}]/.test(v)) return null;
  return /:\/\/|www\.|[\p{L}\p{N}]\.(?:com|net|org|ru|kz|kr|ua|uz|kg|tr|me|io|app|info|site|online|рф)(?![\p{L}\p{N}])/iu.test(v) ? null : v;
}

export type BrandError = "name" | "text" | "langs";
export type BrandCheck = { ok: true; patch: Required<Omit<BrandPatch, "city">> & { city: string | null } } | { ok: false; error: BrandError };

/** Форма «Профиль и оформление» → правка. Незнакомые цвета, языки и традиции не сохраняются. */
export function readBrand(fd: Pick<FormData, "get" | "getAll">): BrandCheck {
  const name = plainText(fd.get("name"), NAME_MAX);
  const city = plainText(fd.get("city"), CITY_MAX);
  if (!name) return { ok: false, error: "name" };
  if (city === null) return { ok: false, error: "text" };
  const langs = LOCALES.filter((l) => fd.getAll("langs").includes(l));
  if (!langs.length) return { ok: false, error: "langs" };
  const greeting: Partial<Record<Locale, string>> = {};
  for (const l of LOCALES) {
    const v = plainText(fd.get(`greeting_${l}`), GREETING_MAX);
    if (v === null) return { ok: false, error: "text" };
    if (v) greeting[l] = v;
  }
  return {
    ok: true,
    patch: {
      name,
      city: city || null,
      langs,
      greeting: greeting as Record<string, string>,
      color: ORG_COLORS.find((c) => c === fd.get("color")) ?? ORG_COLORS[0],
      packs: normalizePacks(fd.getAll("packs").map(String)),
      idle: ORG_IDLES.find((i) => i === fd.get("idle")) ?? ORG_IDLES[0],
    },
  };
}

export type LogoError = "logo_big" | "logo_type";

/** Присланный файл → чистый PNG. Тип — по первым байтам, а не по имени и не по заголовку браузера. */
export async function cleanLogo(bytes: Buffer): Promise<{ ok: true; png: Buffer } | { ok: false; error: LogoError }> {
  if (bytes.length > LOGO_MAX) return { ok: false, error: "logo_big" };
  const mime = sniffMime(bytes);
  if (mime !== "image/png" && mime !== "image/jpeg") return { ok: false, error: "logo_type" };
  try {
    const sharp = (await import("sharp")).default;
    const png = await sharp(bytes, { limitInputPixels: LOGO_PIXELS, failOn: "error" })
      .rotate()
      .resize({ width: LOGO_SIDE, height: LOGO_SIDE, fit: "inside", withoutEnlargement: true })
      .png({ compressionLevel: 9 })
      .toBuffer();
    return { ok: true, png };
  } catch {
    return { ok: false, error: "logo_type" }; // заголовок картинки, а внутри не она
  }
}

/** Без хранилища (локально, e2e) логотип живёт в памяти процесса; в Production objectStoreOrNull() задан всегда. */
const local = ((globalThis as { __orgLogos?: Map<string, Buffer> }).__orgLogos ??= new Map());
const ownPath = (orgId: string, path: string) => path.startsWith(`org/${orgId}/`);

export async function putLogo(orgId: string, png: Buffer): Promise<string> {
  const path = `org/${orgId}/logo-${randomUUID()}.png`;
  const store = objectStoreOrNull();
  if (store) await store.put(BUCKETS.photos, path, png, { contentType: "image/png", upsert: false, cacheControl: "3600" });
  else if (appEnv() === "production") throw new Error("нет хранилища файлов");
  else local.set(path, png);
  return path;
}

/** Прежний файл больше не нужен. Сбой не мешает: в базе уже новый путь. */
export async function dropLogo(orgId: string, path: string | null | undefined): Promise<void> {
  if (!path || !ownPath(orgId, path)) return;
  local.delete(path);
  await objectStoreOrNull()
    ?.delete(BUCKETS.photos, [path])
    .catch((e: unknown) => console.warn("[centers] прежний логотип не удалён:", e instanceof Error ? e.message.slice(0, 120) : "ошибка"));
}

/** Ссылка на логотип: подписанная, на час. Нет логотипа или файл не нашёлся — null, экран показывает название. */
export async function logoUrl(brand: Pick<OrgBrandRow, "org_id" | "logo_path"> | null): Promise<string | null> {
  if (!brand?.logo_path || !ownPath(brand.org_id, brand.logo_path)) return null;
  const mine = local.get(brand.logo_path);
  if (mine) return `data:image/png;base64,${mine.toString("base64")}`;
  try {
    return (await objectStoreOrNull()?.signGet(BUCKETS.photos, brand.logo_path, URL_TTL)) ?? null;
  } catch {
    return null;
  }
}

/** Приветствие на языке экрана, иначе — на первом языке центра, где оно есть. */
export function greetingFor(brand: Pick<OrgBrandRow, "greeting" | "langs"> | null, locale: Locale): string | null {
  if (!brand) return null;
  for (const l of [locale, ...brand.langs, ...LOCALES]) if (isLocale(l) && brand.greeting[l]) return brand.greeting[l];
  return null;
}
