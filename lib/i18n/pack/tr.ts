// П3 № 6: всё, что нужно браузеру на языке tr, одним отложенным куском (lib/i18n/dicts.browser.ts). Только для загрузчика.
export { tr as dict } from "../dict/tr";
export { PHRASES_TR as phrases } from "../dict/tr/phrases";

/** Пустой компонент — ради next/dynamic: сервер пишет в HTML ссылку на этот кусок заранее (lib/i18n/DictPreload.tsx). */
export default function DictPack() {
  return null;
}
