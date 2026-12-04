// D2 «Переплёт»: плавное раскрытие. Это обычный <details>/<summary> (роли, клавиатура, поиск по странице — как у
// браузера); анимация — общим CSS в app/globals.css: grid-rows 0fr → 1fr, 240 мс, стрелка поворачивается.
// prefers-reduced-motion — без анимации.
import type { ComponentProps, ReactNode } from "react";

export function Chevron({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`disclosure-chevron shrink-0 text-muted ${className}`}
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

type Props = Omit<ComponentProps<"details">, "title"> & {
  summary: ReactNode;
  summaryClassName?: string;
  bodyClassName?: string;
  /** Стрелка у заголовка (по умолчанию есть) */
  chevron?: boolean;
};

export function Disclosure({ summary, summaryClassName = "", bodyClassName = "", chevron = true, className = "", children, ...rest }: Props) {
  return (
    <details className={`disclosure ${className}`} {...rest}>
      <summary className={`flex min-h-12 items-center gap-2 ${summaryClassName}`}>
        {chevron ? <Chevron /> : null}
        <span className="min-w-0 flex-1">{summary}</span>
      </summary>
      <div className="disclosure-body">
        <div className={bodyClassName}>{children}</div>
      </div>
    </details>
  );
}
