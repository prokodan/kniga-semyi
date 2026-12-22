"use client";
// #1677 (решение Данила 21.12): стена оплаты внутри экрана записи — «Глава «Корни» записана», три версии книги и кнопки. Платит
// тот, кто завёл книгу, поэтому при языке рассказа (interview_lang_full) стена — на языке ИНТЕРФЕЙСА, а экран записи вокруг неё —
// на языке рассказчика: RecordFlow оборачивает карточку обратно в язык страницы (StoryLocale). Отдельный компонент — чтобы useT
// брал язык от этой обёртки. Разметка обеих веток (v3 и прежняя) — та же, что была в RecordFlow.
import Link from "next/link";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { EditionCompare, SpreadSample } from "@/components/edition/EditionCompare";
import type { EditionCard } from "@/components/edition/edition-view";
import { REC_V3 } from "@/components/recorder/record-v3";
import { useT } from "@/lib/i18n/client";

export interface PaywallCardProps {
  token: string;
  /** Текст под заголовком: фраза `paywall:locked` */
  text: string | null;
  /** В1d (флаг book_editions): карточки трёх версий книги. Не задано — стена без них. */
  cards?: EditionCard[];
  v3?: boolean;
}

export function PaywallCard({ token, text, cards, v3 = false }: PaywallCardProps) {
  const { t: tr } = useT();
  const pay = `/checkout/${token}?from=record`;
  if (v3) {
    return (
      <section className={REC_V3.card} aria-labelledby="paywall-title">
        <h2 id="paywall-title" className={REC_V3.h2}>
          {tr("record.paywall.title")}
        </h2>
        <p className={REC_V3.text}>{text}</p>
        {cards && <EditionWall cards={cards} token={token} v3 />}
        <Link href={pay} className={cards ? REC_V3.secondary : REC_V3.primary}>
          {tr("record.chooseBook")}
        </Link>
        <Link href={`/f/${token}`} className={REC_V3.secondary}>
          {tr("record.paywall.see")}
        </Link>
        <p className={REC_V3.soft}>{tr("record.paywall.note")}</p>
      </section>
    );
  }
  return (
    <section className={cardCls("paper", "md", "flex flex-col gap-4")} aria-labelledby="paywall-title">
      <h2 id="paywall-title" className="font-serif text-2xl">
        {tr("record.paywall.title")}
      </h2>
      <p className="text-elder text-ink">{text}</p>
      {cards && <EditionWall cards={cards} token={token} />}
      <Link href={pay} className={cards ? buttonCls("secondary") : `button ${buttonCls("primary", "lg", MAIN)}`}>
        {tr("record.chooseBook")}
      </Link>
      <Link href={`/f/${token}`} className={buttonCls("secondary")}>
        {tr("record.paywall.see")}
      </Link>
      <p className="text-sm text-muted">{tr("record.paywall.note")}</p>
    </section>
  );
}

/** В1d (флаг book_editions): стена оплаты после «Корней» — три версии книги (Стандарт выделен) и пример разворота. */
function EditionWall({ cards, token, v3 = false }: { cards: EditionCard[]; token: string; v3?: boolean }) {
  const { t } = useT();
  const enc = encodeURIComponent(token);
  return (
    <div className="flex flex-col gap-4" data-testid="edition-wall">
      <h3 className={v3 ? "font-display text-2xl font-bold text-paper" : "font-serif text-xl"}>{t("ed.wall.title")}</h3>
      <p className={v3 ? "text-on-dark" : "text-ink-soft"}>{t("ed.wall.lead")}</p>
      <EditionCompare mode="link" v3={v3} cards={cards} href={(c) => `/checkout/${enc}?from=record&plan=${c.planId}`} />
      <SpreadSample v3={v3} />
    </div>
  );
}
