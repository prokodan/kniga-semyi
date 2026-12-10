// А2г: реестр регионов данных и правила выбора — без server-only (health, админка, скрипты, тесты).
// Серверная часть (чтение region_defaults, рубильник regions_v1) — lib/regions/server.ts. Подробно — docs/REGIONS.md.
export * from "./registry";
export * from "./resolve";
export * from "./hosts";
