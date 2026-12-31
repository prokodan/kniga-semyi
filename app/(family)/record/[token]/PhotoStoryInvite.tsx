"use client";
// Ф2 (#2169, флаг photo_story_v1): вход в рассказ по снимку. link — тихая строка под вопросом интервью (во время записи её нет: случайное
// нажатие не уводит от рассказа); card — книга записана, на экранах «Спасибо» и «Дополнить рассказ».
import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { REC_V3 } from "@/components/recorder/record-v3";
import { useT } from "@/lib/i18n/client";
import type { LifeBlock } from "@/lib/types";

const href = (token: string) => `/record/${encodeURIComponent(token)}/photo`;

/** Поле над и под буквами внутри ссылки: на столько её может закрыть панель записи, не задев текст */
const AIR = 12;

/**
 * Строка стоит между вопросом и закреплённой панелью записи. Места мало — уводим её под панель целиком (видна при прокрутке): наполовину
 * закрытой она не бывает. Вопрос и кнопку записи не двигает. Экран прокручен — не трогаем, чтобы ничего не прыгало под пальцем.
 */
function useNotCut() {
  const ref = useRef<HTMLAnchorElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const main = el?.closest("main");
    const dock = main?.querySelector<HTMLElement>('[data-ask="dock"]');
    if (!el || !main || !dock) return;
    const place = () => {
      if (window.scrollY > 1) return;
      el.style.marginTop = "";
      if (getComputedStyle(dock).position !== "sticky") return;
      const at = el.getBoundingClientRect();
      const edge = dock.getBoundingClientRect().top;
      if (at.top < edge && at.bottom - AIR > edge) el.style.marginTop = `${parseFloat(getComputedStyle(el).marginTop) + edge - at.top}px`;
    };
    place();
    const watch = new ResizeObserver(place);
    for (const x of [main, dock, main.querySelector('[data-ask="question"]')]) if (x) watch.observe(x);
    return () => watch.disconnect();
  }, []);
  return ref;
}

export function PhotoStoryLink({ token, block }: { token: string; block: LifeBlock }) {
  const { t } = useT();
  const ref = useNotCut();
  return (
    <Link
      ref={ref}
      href={`${href(token)}?block=${block}`}
      data-testid="photo-story-link"
      className="press -mt-3 -ml-2 inline-flex min-h-14 items-center self-start rounded-button px-2 text-lg text-on-dark underline underline-offset-4 active:bg-walnut-soft portrait:-mt-5 [[data-ask-tight]_&]:-mt-3"
    >
      {t("ps.link")}
    </Link>
  );
}

export function PhotoStoryInvite({ token }: { token: string }) {
  const { t } = useT();
  return (
    <section data-testid="photo-story-invite" aria-labelledby="photo-story-title" className={REC_V3.card}>
      <h2 id="photo-story-title" className={REC_V3.h2}>
        {t("ps.link")}
      </h2>
      <p className={REC_V3.text}>{t("ps.lead")}</p>
      <Link href={href(token)} data-testid="photo-story-start" className={REC_V3.secondary}>
        {t("ps.add")}
      </Link>
    </section>
  );
}
