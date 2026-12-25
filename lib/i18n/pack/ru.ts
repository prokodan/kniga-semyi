// П3 № 6: всё, что нужно браузеру на языке ru, одним отложенным куском (lib/i18n/dicts.browser.ts). Только для загрузчика.
export { ru as dict } from "../dict/ru";
/** Фразы из данных уже по-русски — переводить нечего. */
export const phrases: Readonly<Record<string, string>> = {};

/** Пустой компонент — ради next/dynamic: сервер пишет в HTML ссылку на этот кусок заранее (lib/i18n/DictPreload.tsx). */
export default function DictPack() {
  return null;
}
