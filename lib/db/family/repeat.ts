import "server-only";
// #2076: повтор «Создать книгу» отдаёт ту же книгу. Ключ — один на заполнение формы, его придумывает браузер и шлёт заголовком
// Idempotency-Key. Отдельного места в базе нет: id книги и её ссылка выводятся из ключа, вторую книгу с тем же id не пустит families_pkey.
// Нет ключа (скрипты, старая вкладка) — id и ссылка случайные, как раньше.
import { repeatId } from "@/lib/repeat-key";
import { startLinkToken } from "../token-core";
import { tokenConfig } from "../tokens";

/** id и ссылка книги, выведенные из ключа. */
export interface Repeat {
  id: string;
  token: string;
}

/** Книга этого ключа есть, но не открывается: ссылку сменили или книгу удаляют. Форме нужен новый ключ. */
export class RepeatGoneError extends Error {
  constructor() {
    super("книга этого ключа уже не открывается");
    this.name = "RepeatGoneError";
  }
}

/** Только случайный ключ браузера (uuid): по ключу отдаётся ссылка на книгу, короткий или придуманный подобрал бы чужой. */
const KEY_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function repeatOf(key: string | null | undefined): Repeat | null {
  const id = key && KEY_RE.test(key) ? repeatId(key, "family-start") : null;
  return key && id ? { id, token: startLinkToken(tokenConfig().pepper, key.toLowerCase()) } : null;
}

const TRIES = 6;
const WAIT_MS = 300;

/**
 * Создать книгу, которой ещё нет (read вызывающий уже спросил сам). raced: её прямо сейчас создаёт первый запрос — его ответ и потеряли:
 * ждём, пока он допишет ссылку, и ничего за него не доделываем.
 */
export async function createOnce<T>(repeat: Repeat | null, read: () => Promise<T | null>, make: () => Promise<T>): Promise<{ made: T; raced: boolean }> {
  if (!repeat) return { made: await make(), raced: false };
  try {
    return { made: await make(), raced: false };
  } catch (e) {
    const taken = e instanceof Error && e.message.includes("families_pkey");
    for (let i = 0; i < (taken ? TRIES : 1); i++) {
      if (i > 0) await new Promise((r) => setTimeout(r, WAIT_MS));
      const made = await read().catch(() => null);
      if (made) return { made, raced: true };
    }
    throw taken ? new RepeatGoneError() : e;
  }
}
