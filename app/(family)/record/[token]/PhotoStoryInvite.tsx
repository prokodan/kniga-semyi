"use client";
// Ф2 (#2169, флаг photo_story_v1): вход в рассказ по снимку. link — тихая строка под вопросом интервью (во время записи её нет: случайное
// нажатие не уводит от рассказа); card — книга записана, на экранах «Спасибо» и «Дополнить рассказ».
import Link from "next/link";
import { REC_V3 } from "@/components/recorder/record-v3";
import { useT } from "@/lib/i18n/client";
import type { LifeBlock } from "@/lib/types";

const href = (token: string) => `/record/${encodeURIComponent(token)}/photo`;

export function PhotoStoryLink({ token, block }: { token: string; block: LifeBlock }) {
  const { t } = useT();
  return (
    <Link href={`${href(token)}?block=${block}`} data-testid="photo-story-link" className={`${REC_V3.quiet} self-start underline`}>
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
