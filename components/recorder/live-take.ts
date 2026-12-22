// Р2б (флаг books_nav): «на экране есть живая запись» — микрофон включён, запись идёт, стоит на паузе, готова, но не
// отправлена, или отправляется. Лист переключения книг, пока это так, в другую книгу не пускает: рассказ сначала уходит в
// ту книгу, где его начали. Модуль ничего не решает о записи, только сообщает; ставит и снимает Recorder.
let owner: symbol | null = null;
const subs = new Set<() => void>();
const tell = () => subs.forEach((f) => f());

export function setLiveTake(id: symbol, on: boolean): void {
  // снимает только тот, кто поставил: новый вопрос пересоздаёт Recorder, и уход старого не гасит запись нового
  const next = on ? id : owner === id ? null : owner;
  if (next === owner) return;
  owner = next;
  tell();
}

export const hasLiveTake = (): boolean => owner !== null;

export function onLiveTake(f: () => void): () => void {
  subs.add(f);
  return () => void subs.delete(f);
}
