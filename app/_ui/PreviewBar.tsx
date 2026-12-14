// Д6c: плашка «предпросмотр видите только вы» на всех страницах, пока действует cookie сотрудника. Стоит в потоке (не
// перекрывает нижние кнопки и липкие панели), z-index выше полноэкранных показов киоска; пустые края не ловят касания.
import { turnPreviewOff } from "./preview-actions";

export function PreviewBar() {
  return (
    <aside data-testid="preview-bar" className="pointer-events-none relative z-[80] flex justify-center px-2 py-1">
      <form action={turnPreviewOff} className="pointer-events-auto flex flex-wrap items-center justify-center gap-x-3 rounded-card bg-ink px-4 py-1 text-base text-paper">
        <span>Предпросмотр v3 — видите только вы</span>
        <button type="submit" className="min-h-12 rounded-button border border-paper px-4">
          Выключить
        </button>
      </form>
    </aside>
  );
}
