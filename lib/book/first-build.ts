// П1 (#2064, флаг steps_forward): самый первый PDF книги собирается сам, когда семья открыла экран «Книга PDF».
// Только первый: готовый файл сам не пересобирается никогда (решение Данила 25.12 — готовые книги пересобирает семья кнопкой),
// после сбоя — тоже кнопкой, чтобы открытая страница не повторяла неудачу по кругу. Чистая функция — есть тест.

export function firstBuild(b: { on: boolean; status: string; hasPdf: boolean; ready: number }): boolean {
  return b.on && b.ready > 0 && !b.hasPdf && b.status !== "building" && b.status !== "failed" && b.status !== "ready";
}
