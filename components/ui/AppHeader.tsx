// D2 «Переплёт»: шапка экрана — 56 px (киоск 72 px): «назад» (зона 48 px) + заголовок / название семьи, справа — слот.
// Текст «назад» остаётся тем же, что был на экране: на нём держатся e2e и привычка пользователей.
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function BackIcon() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <path d="M15 6l-6 6 6 6" />
    </svg>
  );
}

/**
 * Ссылка «назад», зона нажатия ≥ 48 px (e2e: кнопки и ссылки не ниже 48). Текст передаёт страница как был («← К книге»): стрелка — в тексте,
 * отдельную иконку не добавляем, чтобы имя ссылки для e2e и экранного диктора не менялось.
 */
export function BackLink({ href, children, className = "", ...rest }: { href: string; children: ReactNode; className?: string } & Omit<ComponentProps<typeof Link>, "href" | "children" | "className">) {
  return (
    <Link href={href} className={`press -ml-2 inline-flex min-h-12 items-center rounded-button px-2 text-ink-soft active:bg-paper-deep ${className}`} {...rest}>
      {children}
    </Link>
  );
}

export function AppHeader({
  back,
  eyebrow,
  title,
  right,
  size = "md",
  className = "",
  children,
}: {
  back?: { href: string; label: ReactNode };
  /** Мелкая строка над заголовком (АКНЦ · …, «Книга семьи») */
  eyebrow?: ReactNode;
  /** Заголовок или название семьи */
  title?: ReactNode;
  right?: ReactNode;
  size?: "md" | "kiosk";
  className?: string;
  /** Строка под шапкой (прогресс интервью и т. п.) — внутри той же <header> */
  children?: ReactNode;
}) {
  const h = size === "kiosk" ? "min-h-18 gap-4 sm:gap-6" : "min-h-14 gap-2";
  return (
    <header className={`flex flex-col gap-3 border-b border-line pb-3 ${className}`}>
      <div className={`flex flex-wrap items-center ${h}`}>
        {back ? <BackLink href={back.href}>{back.label}</BackLink> : null}
        <div className="flex min-w-0 flex-1 basis-48 flex-col">
          {eyebrow ? <p className={`tracking-widest text-muted uppercase ${size === "kiosk" ? "text-sm" : "text-xs"}`}>{eyebrow}</p> : null}
          {title}
        </div>
        {right}
      </div>
      {children}
    </header>
  );
}
