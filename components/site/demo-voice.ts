import "server-only";
// S2е: ссылка «Послушать пример» — публичная страница голоса /listen/<id>?s=<подпись> одной главы демо-книги «Пак»
// (PROD_DEMO в lib/demo). Токена семьи в ссылке нет: подпись открывает только эту историю (lib/book/qr).
// Id главы — в окружении LANDING_DEMO_STORY_ID (в базу лендинг не ходит); нет значения или это не uuid — ссылки нет,
// блок на главной показывает только пояснение.
import { listenPath } from "@/lib/book/qr";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function demoListenPath(raw: string | undefined = process.env.LANDING_DEMO_STORY_ID): string | null {
  const id = raw?.trim().toLowerCase();
  if (!id || !UUID.test(id)) return null;
  try {
    return listenPath(id);
  } catch {
    return null; // нет ключа подписи в окружении — без ссылки, а не ошибка страницы
  }
}
