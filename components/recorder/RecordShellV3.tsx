// #1222 (чат Д4c, флаг design_v3): каркас остальных экранов адреса /record/<токен> — приветствие, выбор главы, читатель.
// Тот же тёмный экран и облегчённая шапка семьи, что у экрана записи v3 (Д3a, RecordFlow): без переключателя языка —
// его на этих экранах не было. Действия, тексты и data-testid передаёт экран.
import type { ComponentProps, MouseEventHandler, ReactNode } from "react";
import { SiteHeaderV3 } from "@/components/ui/v3/SiteHeaderV3";
import { REC_V3 } from "./record-v3";

type Props = ComponentProps<"main"> & {
  /** клики по всему экрану, включая шапку (приветствие глушит звук при уходе по ссылке) */
  onScreenClickCapture?: MouseEventHandler<HTMLDivElement>;
  /** А-шапка (#1663, флаг account_nav): правый край шапки — приветствие и выбор главы; на экране интервью (RecordFlow) его нет */
  nav?: ReactNode;
};

export function RecordShellV3({ className = REC_V3.main, onScreenClickCapture, nav = null, children, ...main }: Props) {
  return (
    <div className={REC_V3.page} data-testid="record-screen-v3" data-design="v3" onClickCapture={onScreenClickCapture}>
      <SiteHeaderV3 variant="family" tone="dark" locale={false} aside={nav} />
      <main className={className} {...main}>
        {children}
      </main>
    </div>
  );
}
