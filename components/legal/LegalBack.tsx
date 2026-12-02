"use client";
// #577: «Назад» на странице документа. Есть куда вернуться в этой вкладке — history.back(); открыли в новой
// вкладке (ссылка с /start и экрана согласия — target=_blank, форма в первой вкладке не теряется) — закрываем вкладку,
// а если браузер не дал закрыть — переходим на страницу, откуда пришли (?from=), иначе на главную.
import { useRouter } from "next/navigation";

export function LegalBack({ fallback }: { fallback: string }) {
  const router = useRouter();
  function back() {
    if (window.history.length > 1) return router.back();
    window.close();
    setTimeout(() => {
      if (!window.closed) router.push(fallback);
    }, 300);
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
