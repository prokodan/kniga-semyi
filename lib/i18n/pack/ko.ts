// П3 № 6: всё, что нужно браузеру на языке ko, одним отложенным куском (lib/i18n/dicts.browser.ts). Только для загрузчика.
export { ko as dict } from "../dict/ko";
export { PHRASES_KO as phrases } from "../dict/ko/phrases";

/** Пустой компонент — ради next/dynamic: сервер пишет в HTML ссылку на этот кусок заранее (lib/i18n/DictPreload.tsx). */
export default function DictPack() {
  return null;
}
