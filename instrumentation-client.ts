// #2004: Next зовёт этот хук в начале каждого перехода внутри приложения (ссылка, router.push, «Назад»). Полоску рисует app/_ui/NavBar.tsx.
import { NAV_EVENT } from "@/lib/nav-bar";

export function onRouterTransitionStart() {
  // Сразу, без таймера: полоска должна попасть в тот же переход React — тогда она уйдёт ровно в момент смены страницы
  window.dispatchEvent(new Event(NAV_EVENT));
}
