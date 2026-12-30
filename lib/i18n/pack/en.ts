// П3 № 6: всё, что нужно браузеру на языке en, одним отложенным куском (lib/i18n/dicts.browser.ts). Только для загрузчика.
export { en as dict } from "../dict/en";
export { PHRASES_EN as phrases } from "../dict/en/phrases";

/** Пустой компонент — ради next/dynamic: сервер пишет в HTML ссылку на этот кусок заранее (lib/i18n/DictPreload.tsx). */
export default function DictPack() {
  return null;
}
