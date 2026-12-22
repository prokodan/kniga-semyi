"use client";
// Л1c (флаг start_v3): лист снизу для выбора языков и традиций — общий компонент. Им же пользуются /start (карточка «Как
// будет устроена книга») и, дальше, Л1d. Сам ничего не выбирает: заголовок, подзаголовок и содержимое — пропсами.
//
// Поведение: открывается выездом снизу 240 мс ease-out (только CSS), затемнение фона; закрывается кнопкой «Готово», крестиком, Esc и
// тапом по фону; фокус — внутрь листа при открытии и обратно на кнопку «Изменить» при закрытии; prefers-reduced-motion —
// без анимации. Ширина — как у формы (max-w-xl), высота — не больше 85 % экрана, остальное прокручивается внутри.
// Только токены v3 (лист стоит под data-design="v3"), кнопки ≥ 48 px.
import { useEffect, useId, useRef } from "react";
import { buttonCls } from "@/components/ui/v3/Button";

/** Длительность выезда листа — одна на сервис (макет «Языки: старт и выбор»). */
export const SHEET_MS = 240;

export interface LangSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  lead?: string;
  /** подпись кнопки внизу листа (по умолчанию закрывает) */
  doneLabel: string;
  closeLabel: string;
  testId?: string;
  /** Р2б: своё действие внизу листа вместо кнопки «Готово» */
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function LangSheet({ open, onClose, title, lead, doneLabel, closeLabel, testId, footer, children }: LangSheetProps) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);

  // фокус: при открытии — в лист, при закрытии — обратно на кнопку «Изменить»
  useEffect(() => {
    if (open) {
      opener.current = document.activeElement;
      panel.current?.focus();
    } else if (opener.current instanceof HTMLElement) {
      opener.current.focus();
      opener.current = null;
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    // страница под листом не прокручивается
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  // Лист всегда в DOM: закрытый — `invisible` (нет в дереве доступности, фокуса и кликов). visibility переходит вместе с
  // выездом, поэтому при закрытии лист виден, пока доезжает вниз, а при открытии — сразу. Анимация только CSS.
  const motion = "duration-[240ms] ease-out motion-reduce:transition-none";
  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center transition-[visibility] ${motion} ${open ? "visible" : "invisible"}`}
      data-testid={testId}
      data-open={open ? "true" : "false"}
    >
      <div aria-hidden onClick={onClose} className={`absolute inset-0 bg-walnut-deep/50 transition-opacity ${motion} ${open ? "opacity-100" : "opacity-0"}`} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`relative flex max-h-[85dvh] w-full max-w-xl flex-col rounded-t-card-v3 bg-paper text-walnut shadow-lg outline-none transition-transform ${motion} ${
          open ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="flex items-start justify-between gap-3 px-5 pt-3 sm:px-6">
          <div className="flex flex-col gap-1 pt-3">
            <h2 id={titleId} className="font-display text-2xl font-bold text-walnut">
              {title}
            </h2>
            {lead && <p className="text-body-v3 text-ink-soft">{lead}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="flex size-12 shrink-0 items-center justify-center rounded-full text-2xl text-ink-soft"
          >
            <span aria-hidden>×</span>
          </button>
        </div>
        <div className="flex flex-col gap-3 overflow-y-auto px-5 py-4 sm:px-6">{children}</div>
        <div className="border-t border-line px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
          {footer ?? (
            <button type="button" onClick={onClose} className={buttonCls("primary", "lg", "light", "w-full")} data-testid={testId ? `${testId}-done` : undefined}>
              {doneLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
