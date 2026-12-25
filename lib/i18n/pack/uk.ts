// П3 № 6: всё, что нужно браузеру на языке uk, одним отложенным куском (lib/i18n/dicts.browser.ts). Только для загрузчика.
export { uk as dict } from "../dict/uk";
export { PHRASES_UK as phrases } from "../dict/uk/phrases";

/** Пустой компонент — ради next/dynamic: сервер пишет в HTML ссылку на этот кусок заранее (lib/i18n/DictPreload.tsx). */
export default function DictPack() {
  return null;
}
