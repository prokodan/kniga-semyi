// А1г (оптимизация № 6 ARCH_PLAN): опрос статуса в браузере не ходит на сервер, пока вкладка в фоне. Видимая вкладка опрашивается
// с прежним шагом — для семьи ничего не меняется; вернулись на вкладку — опрос сразу, без ожидания следующего шага.
// Клиентский модуль без server-only: его зовут StoryWaiting и ChapterProgress.

/** Вкладка сейчас в фоне. Вне браузера (SSR, тесты) — false. */
export const tabHidden = (): boolean => typeof document !== "undefined" && document.hidden;

/** Вызвать onVisible один раз, когда вкладка снова станет видимой. Возвращает отписку. Вне браузера — no-op. */
export function onceVisible(onVisible: () => void): () => void {
  if (typeof document === "undefined") return () => undefined;
  const handler = () => {
    if (!document.hidden) {
      document.removeEventListener("visibilitychange", handler);
      onVisible();
    }
  };
  document.addEventListener("visibilitychange", handler);
  return () => document.removeEventListener("visibilitychange", handler);
}
