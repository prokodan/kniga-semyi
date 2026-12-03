"use client";
// #577, #768: «Назад» на странице документа.
// 1. Есть история в этой вкладке (iPhone часто открывает ссылку с target=_blank в той же вкладке: Safari с экрана
//    «Домой», браузеры мессенджеров) — history.back(): страница, откуда пришли, вернётся с черновиком формы.
// 2. Назад уйти не вышло (документ — первая страница вкладки) — закрываем вкладку (её открыла ссылка target=_blank;
//    форма в первой вкладке цела).
// 3. Браузер не дал закрыть — на страницу, откуда пришли (?from=, черновик /start восстановится и там), иначе на главную.
export function LegalBack({ fallback }: { fallback: string }) {
  function back() {
    const here = window.location.href;
    const left = () => window.location.href !== here || document.visibilityState === "hidden";
    const close = () => {
      window.close();
      setTimeout(() => {
        if (!window.closed && !left()) window.location.assign(fallback);
      }, 300);
    };
    if (window.history.length > 1) {
      window.history.back();
      // назад некуда (или ушли бы за пределы сайта и браузер не пустил) — страница та же
      setTimeout(() => {
        if (!left()) close();
      }, 500);
      return;
    }
    close();
  }
  return (
    <button
      type="button"
      onClick={back}
      className="flex min-h-12 items-center justify-center gap-2 rounded-button border border-line bg-paper px-5 py-3 text-lg text-ink active:bg-paper-deep"
    >
      ← Назад
    </button>
  );
}
