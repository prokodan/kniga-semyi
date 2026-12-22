// Р2б (флаг books_nav, docs/v3/ROD.md §6 «Не в ту книгу»): какие книги открывали в этой вкладке и для каких человек уже
// подтвердил запись. Нужно для вопроса «Сейчас записываем: Анна Петровна. Верно?» — при переходе на запись из другой книги,
// о каждой книге один раз за сеанс. Одна книга за сеанс — вопроса нет.
// Хранится в sessionStorage: у каждой вкладки свой сеанс, закрыли вкладку — забыли. Внутри только id книг: ни имён, ни ссылок.
export interface BookSession {
  /** Книги, открытые в этой вкладке */
  seen: readonly string[];
  /** Книги, запись в которые подтверждена (или другой книги в сеансе не было) */
  ok: readonly string[];
}

export type RecordVerdict = "pass" | "ask";

const EMPTY: BookSession = { seen: [], ok: [] };
const KEY = "ks:books";
const MAX = 50;

// ── чистые правила ──

export function recordVerdict(s: BookSession, familyId: string): RecordVerdict {
  return s.ok.includes(familyId) || !s.seen.some((id) => id !== familyId) ? "pass" : "ask";
}

const add = (list: readonly string[], id: string): readonly string[] => (list.includes(id) ? list : [...list, id].slice(-MAX));
export const withSeen = (s: BookSession, id: string): BookSession => ({ seen: add(s.seen, id), ok: s.ok });
export const withOk = (s: BookSession, id: string): BookSession => ({ seen: add(s.seen, id), ok: add(s.ok, id) });

/** Разбор того, что лежит в хранилище: чужое и битое — пустой сеанс. */
export function parseBookSession(raw: string | null | undefined): BookSession {
  try {
    const v = JSON.parse(raw ?? "null") as Partial<BookSession> | null;
    const ids = (x: unknown) => (Array.isArray(x) ? x.filter((i): i is string => typeof i === "string") : []);
    return v ? { seen: ids(v.seen), ok: ids(v.ok) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

// ── браузер ──

let memory: string | null = null; // хранилище закрыто (приватный режим) — помним до перезагрузки
const subs = new Set<() => void>();

function read(): BookSession {
  try {
    return parseBookSession(sessionStorage.getItem(KEY) ?? memory);
  } catch {
    return parseBookSession(memory);
  }
}

function write(next: BookSession): void {
  memory = JSON.stringify(next);
  try {
    sessionStorage.setItem(KEY, memory);
  } catch {
    /* остаётся в памяти */
  }
  subs.forEach((f) => f());
}

/** Книга открыта на экране (зовёт полоска «Книга: …»). */
export function markBookSeen(familyId: string): void {
  const s = read();
  if (!s.seen.includes(familyId)) write(withSeen(s, familyId));
}

/** Запись в эту книгу подтверждена. */
export function confirmBook(familyId: string): void {
  const s = read();
  if (!s.ok.includes(familyId)) write(withOk(s, familyId));
}

export const recordVerdictNow = (familyId: string): RecordVerdict => recordVerdict(read(), familyId);

export function onBookSession(f: () => void): () => void {
  subs.add(f);
  return () => void subs.delete(f);
}
