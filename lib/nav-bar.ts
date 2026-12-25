// #2004: полоска перехода. Здесь — что считать переходом; рисует app/_ui/NavBar.tsx.
// Переход внутри приложения Next сообщает сам (instrumentation-client.ts), обычная ссылка ловится по нажатию.

/** Событие окна «начался переход». Событие, а не общий модуль: instrumentation-client и страница могут попасть в разные сборки. */
export const NAV_EVENT = "memoroots:nav";
/** Быстрый переход полоски не показывает */
export const NAV_DELAY_MS = 180;
/** Ссылка оказалась файлом, и страница не сменилась — полоска уходит сама */
export const NAV_GIVE_UP_MS = 20_000;

interface Press {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
}
interface Anchor {
  href: string;
  target: string;
  download: boolean;
}

/** Нажатие на обычную ссылку сменит страницу в этом же окне? Файлы (/api/…), новое окно, якорь и чужие схемы — нет. */
export function leavesPage(e: Press, a: Anchor | null, here: string): boolean {
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
  if (a.download || (a.target && a.target !== "_self")) return false;
  let to: URL;
  try {
    to = new URL(a.href, here);
  } catch {
    return false;
  }
  if (to.protocol !== "https:" && to.protocol !== "http:") return false;
  const from = new URL(here);
  if (to.origin !== from.origin) return true;
  if (to.pathname.startsWith("/api/")) return false;
  return !(to.hash && to.pathname === from.pathname && to.search === from.search);
}
