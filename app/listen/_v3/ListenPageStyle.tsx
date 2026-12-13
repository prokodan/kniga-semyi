// Д3c (флаг design_v3): тёмный фон всей страницы /listen (и при «оттягивании» на iPhone) и цвет строки браузера. Обычный
// <style>, а не класс: фон body нужен и на старых iPhone. Значение после запятой — токен walnut-deep (listen-v3.test.ts).
// Шрифт html и body — системный: иначе iPhone Safari скачивал бы Inter v3 ради самой страницы, хотя текста им тут нет.
export const LISTEN_THEME_COLOR = "#211b18";

export function ListenPageStyle() {
  return <style>{`html,body{margin:0;background:var(--v3-walnut-deep,${LISTEN_THEME_COLOR});font-family:-apple-system,BlinkMacSystemFont,sans-serif}`}</style>;
}
