// А2г (решение Данила 10.12, ADR 0001 §3): реестр регионов данных. Регион = отдельный набор инфраструктуры (база,
// файлы, фон, хостинг) с одним и тем же кодом. Адаптеры выбираются ПЕРЕМЕННЫМИ ОКРУЖЕНИЯ, не админкой: у региона свой
// префикс (`KZ1_DATABASE_URL`, `KZ1_S3_ENDPOINT` …); у `eu` префикса нет — это сегодняшние переменные Vercel.
// Чистый модуль без server-only и без process.env по умолчанию в логике: его читают health, админка, скрипты и тесты.
// Секретов здесь нет — только ИМЕНА переменных.
//
// Слова: `families.region` — страна рассказчика (ISO, 2C-1); `families.data_region` — id региона, где физически лежат
// данные семьи (этот реестр). Это разные вещи: казахстанская семья может пока жить в eu.

export type RegionStatus = "active" | "planned";

/** Порт инфраструктуры, который регион подставляет своим окружением (ADR 0001 §2). */
export type AdapterKind = "database" | "storage" | "jobs" | "hosting";

export interface RegionInfo {
  /** Короткий id: пишется в `families.data_region` и `region_defaults.region_id`. Не менять после появления семей. */
  id: string;
  /** Подпись для админки. */
  name: string;
  /** Страны (ISO 3166-1 alpha-2, ZZ — «другая»), которые регион МОЖЕТ принимать по умолчанию. Решение — region_defaults. */
  countries: readonly string[];
  /** active — принимает семьи; planned — описан, но окружения нет, семьи туда не направляются. */
  status: RegionStatus;
  /** Префикс переменных окружения: "" — переменные без префикса (eu = текущий стек), "KZ1_" — набор kz1. */
  envPrefix: string;
}

/** Регион по умолчанию: всё, что не решено иначе, и запасной путь, если регион не активен или не настроен. */
export const DEFAULT_DATA_REGION = "eu";

const DEFS = [
  {
    id: "eu",
    name: "ЕС · Supabase + Vercel (текущий стек)",
    countries: ["KZ", "RU", "KG", "UZ", "KR", "TR", "UA", "US", "DE", "EU", "ZZ"],
    status: "active",
    envPrefix: "",
  },
  { id: "kz1", name: "Казахстан · kz1", countries: ["KZ"], status: "planned", envPrefix: "KZ1_" },
  { id: "ru1", name: "Россия · ru1", countries: ["RU"], status: "planned", envPrefix: "RU1_" },
] as const satisfies readonly RegionInfo[];

export type RegionId = (typeof DEFS)[number]["id"];

export const REGIONS: readonly RegionInfo[] = DEFS;

export const REGION_IDS = REGIONS.map((r) => r.id) as RegionId[];

/** Формат id региона — тот же check стоит в миграции (families.data_region, region_defaults.region_id). */
export const REGION_ID_RE = /^[a-z][a-z0-9]{1,15}$/;

export function isRegionId(v: unknown): v is RegionId {
  return typeof v === "string" && REGIONS.some((r) => r.id === v);
}

export function regionInfo(id: string): RegionInfo | null {
  return REGIONS.find((r) => r.id === id) ?? null;
}

export function activeRegions(): RegionInfo[] {
  return REGIONS.filter((r) => r.status === "active");
}

/**
 * Логические переменные адаптеров. Имя у региона = префикс + логическое имя; у eu — сегодняшнее имя (таблица EU_NAMES),
 * потому что текущие переменные исторические (`NEXT_PUBLIC_SUPABASE_URL`).
 * `required` — без них регион не считается настроенным (для рубильника и health).
 */
export const ADAPTER_ENV: Record<AdapterKind, { keys: readonly string[]; required: readonly string[] }> = {
  // База: PostgREST (Supabase-совместимый) + прямой Postgres для Kysely (А3в) и очереди jobs (А2б).
  // С2: можно и без PostgREST — DATABASE_URL и STORAGE_DRIVER=s3 вместо SUPABASE_* (isPlainRegion).
  database: { keys: ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "DATABASE_URL", "DATABASE_POOL_MAX", "DATABASE_CA_CERT"], required: ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"] },
  // Файлы: порт ObjectStore (А3а); STORAGE_DRIVER=supabase — тот же проект, s3 — S3_*.
  storage: {
    keys: ["STORAGE_DRIVER", "S3_ENDPOINT", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY", "S3_REGION", "S3_BUCKET_PREFIX", "S3_FORCE_PATH_STYLE", "S3_PUBLIC_BASE_URL"],
    required: [],
  },
  // Фон: очередь jobs живёт в базе региона; тик региона зовёт свою ручку со своим секретом.
  jobs: { keys: ["CRON_SECRET"], required: [] },
  // Хостинг: публичный адрес региона (kz.<домен>) — новые ссылки и QR печатаются с ним (ADR 0001 §3.2).
  hosting: { keys: ["APP_ORIGIN"], required: [] },
};

/** Исторические имена переменных у eu (у остальных регионов — префикс + логическое имя). */
const EU_NAMES: Record<string, string> = {
  SUPABASE_URL: "NEXT_PUBLIC_SUPABASE_URL",
  APP_ORIGIN: "PROD_URL",
};

/** Имя переменной окружения логического ключа в регионе: eu + SUPABASE_URL → NEXT_PUBLIC_SUPABASE_URL, kz1 → KZ1_SUPABASE_URL. */
export function regionEnvName(region: RegionInfo, key: string): string {
  if (region.envPrefix === "") return EU_NAMES[key] ?? key;
  return `${region.envPrefix}${key}`;
}

type Source = Record<string, string | undefined>;

/** Значение переменной региона (пустое — undefined). */
export function regionEnv(region: RegionInfo, key: string, src: Source): string | undefined {
  const v = src[regionEnvName(region, key)];
  return v && v.trim() !== "" ? v.trim() : undefined;
}

/**
 * Окружение региона в «плоском» виде — те же имена, что читают адаптеры eu (`STORAGE_DRIVER`, `S3_*`, `DATABASE_URL`,
 * `NEXT_PUBLIC_SUPABASE_URL`…). Так адаптеры не знают о регионах: им подают другой источник переменных.
 */
export function regionEnvSource(region: RegionInfo, src: Source): Source {
  if (region.envPrefix === "") return src;
  const out: Source = {};
  for (const { keys } of Object.values(ADAPTER_ENV)) {
    for (const key of keys) {
      const v = regionEnv(region, key, src);
      if (v !== undefined) out[EU_NAMES[key] ?? key] = v;
    }
  }
  return out;
}

/**
 * С2: регион без Supabase — обычный Postgres (`<ПРЕФИКС>DATABASE_URL`) и файлы в S3 (`<ПРЕФИКС>STORAGE_DRIVER=s3`), пары
 * `SUPABASE_*` нет. Такой регион настроен: все области lib/db идут Kysely (lib/db/plain.ts).
 */
export function isPlainRegion(region: RegionInfo, src: Source): boolean {
  const supabase = regionEnv(region, "SUPABASE_URL", src) && regionEnv(region, "SUPABASE_SERVICE_ROLE_KEY", src);
  return !supabase && Boolean(regionEnv(region, "DATABASE_URL", src)) && regionEnv(region, "STORAGE_DRIVER", src)?.toLowerCase() === "s3";
}

/** Каких обязательных переменных не хватает региону (имена, без значений). Пусто — регион настроен. */
export function missingRegionEnv(region: RegionInfo, src: Source): string[] {
  if (isPlainRegion(region, src)) return []; // С2: вместо SUPABASE_* — DATABASE_URL и S3
  const missing: string[] = [];
  for (const { required } of Object.values(ADAPTER_ENV)) {
    for (const key of required) if (!regionEnv(region, key, src)) missing.push(regionEnvName(region, key));
  }
  return missing;
}

export function isRegionConfigured(region: RegionInfo, src: Source): boolean {
  return missingRegionEnv(region, src).length === 0;
}
