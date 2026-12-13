// Д3c (флаг design_v3): тёмный фон всей страницы /listen (и при «оттягивании» на iPhone) и цвет строки браузера. Обычный
// <style>, а не класс: фон body нужен и на старых iPhone. Значение после запятой — токен walnut-deep (listen-v3.test.ts).
export const LISTEN_THEME_COLOR = "#211b18";

export function ListenPageStyle() {
  return <style>{`html,body{margin:0;background:var(--v3-walnut-deep,${LISTEN_THEME_COLOR})}`}</style>;
}
