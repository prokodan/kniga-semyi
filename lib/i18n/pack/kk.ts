// П3 № 6: всё, что нужно браузеру на языке kk, одним отложенным куском (lib/i18n/dicts.browser.ts). Только для загрузчика.
export { kk as dict } from "../dict/kk";
export { PHRASES_KK as phrases } from "../dict/kk/phrases";

/** Пустой компонент — ради next/dynamic: сервер пишет в HTML ссылку на этот кусок заранее (lib/i18n/DictPreload.tsx). */
export default function DictPack() {
  return null;
}
