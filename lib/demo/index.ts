// 2B «Демо: только Пак и Хан» — настоящие демо-книги прода. Без server-only: читают сервер, скрипты (tsx) и тесты.
//
//   PROD_DEMO        — демо v2+ в проде: «Пак» (семья по приглашению) и «Хан» (киоск АКНЦ). Это настоящие книги, их НЕ пересоздают
//                      и не удаляют никогда (scripts/delete-families → PROTECTED_IDS). Метка в базе — families.is_demo = true
//                      (SQL Данила из PR 2B): бот и метрики их не считают, в кабинетах — «демо / пример». Ни одна ветка кода
//                      не меняет их книги по is_demo (аудит — PR 2B «📝 Заметки»).
//
// #1032: фикстура («Ким», «Ли»; её пересоздаёт seed-fixture) и предохранитель облачной базы переехали в lib/fixture.

export interface ProdDemo {
  id: string;
  /** Короткий ключ для кода и тестов */
  key: "pak" | "han";
  /** Подпись в админке (без токена и без имён рассказчиков) */
  label: string;
  source: "family" | "kiosk";
}

export const PROD_DEMO: readonly ProdDemo[] = [
  { id: "c3dc4316-3e73-468e-9c3e-67eb84b27df8", key: "pak", label: "Демо «Пак» — семья по приглашению", source: "family" },
  { id: "a95cf79f-8b1a-419a-86c9-de6a468b99e0", key: "han", label: "Демо «Хан» — киоск АКНЦ", source: "kiosk" },
];

export const PROD_DEMO_IDS: readonly string[] = PROD_DEMO.map((d) => d.id);

export const isProdDemo = (familyId: string): boolean => PROD_DEMO_IDS.includes(familyId.toLowerCase());
