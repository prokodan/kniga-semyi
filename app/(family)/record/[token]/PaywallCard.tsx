"use client";
// #1677 (решение Данила 21.12): стена оплаты внутри экрана записи — «Глава «Корни» записана», три версии книги и кнопки. Платит
// тот, кто завёл книгу, поэтому при языке рассказа (interview_lang_full) стена — на языке ИНТЕРФЕЙСА, а экран записи вокруг неё —
// на языке рассказчика: RecordFlow оборачивает карточку обратно в язык страницы (StoryLocale). Отдельный компонент — чтобы useT
// брал язык от этой обёртки. Разметка обеих веток (v3 и прежняя) — та же, что была в RecordFlow.
//
// #1897: у книги есть владелец, а экран открыл рассказчик по ссылке — платить не ему: ни версий, ни цен, ни «Выбрать книгу».
// Условие — то же, что на экранах оплаты (payGate, lib/authz/server): страница записи кладёт ответ в OwnerPaysWall.
import { createContext, useContext, type ReactNode } from "react";
import Link from "next/link";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { EditionCompare, SpreadSample } from "@/components/edition/EditionCompare";
import type { EditionCard } from "@/components/edition/edition-view";
import { REC_V3 } from "@/components/recorder/record-v3";
import { useT } from "@/lib/i18n/client";
import { useShareBook } from "../../_ui/ShareLink";
import { sectionChapterHref } from "./chapter-unit";

export interface PaywallCardProps {
  token: string;
  /** Текст под заголовком: фраза `paywall:locked` */
  text: string | null;
  /** В1d (флаг book_editions): карточки трёх версий книги. Не задано — стена без них. */
  cards?: EditionCard[];
  v3?: boolean;
}

export interface OwnerPaysInfo {
  /** Почта владельца под маской («d•••@g•••.com»); null — не знаем или книга центра */
  masked: string | null;
  /** Название книги — для «Отправить семье»; null — кнопки нет: владельцу напишет письмо «Корни готовы» (mail_lifecycle) */
  shareTitle: string | null;
  /**
   * П1 (#2064, флаг narrator_link): глава записана — сразу этот экран («на сегодня всё» и кнопка к самой главе), без промежуточного
   * «Глава записана → Следующий вопрос»; над вопросом нет «Выбрать книгу». Не задано — как было.
   */
  finish?: boolean;
}

const OwnerPaysContext = createContext<OwnerPaysInfo | null>(null);

/** Обёртка экрана записи: книгу оплачивает владелец. Не задана — стена с версиями и ценами, как раньше. */
export function OwnerPaysWall({ info, children }: { info: OwnerPaysInfo | null; children: ReactNode }) {
  return <OwnerPaysContext.Provider value={info}>{children}</OwnerPaysContext.Provider>;
}

/** П1: рассказчик книги с владельцем и флаг narrator_link — экрану записи (RecordFlow): где не предлагать книгу и что показать в конце. */
export const useNarratorFinish = (): boolean => useContext(OwnerPaysContext)?.finish === true;

export function PaywallCard({ token, text, cards, v3 = false }: PaywallCardProps) {
  const { t: tr } = useT();
  const owner = useContext(OwnerPaysContext);
  if (owner) return <OwnerPaysCard token={token} owner={owner} v3={v3} />;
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

/** #1897: «Глава «Корни» записана» для рассказчика книги с владельцем — на языке рассказчика, без цен и выбора версии. */
function OwnerPaysCard({ token, owner, v3 }: { token: string; owner: OwnerPaysInfo; v3: boolean }) {
  const { t: tr } = useT();
  const { copied, share } = useShareBook(token, owner.shareTitle ?? "");
  const primary = v3 ? REC_V3.primary : `button ${buttonCls("primary", "lg", MAIN)}`;
  const secondary = v3 ? REC_V3.secondary : buttonCls("secondary");
  return (
    <section className={v3 ? REC_V3.card : cardCls("paper", "md", "flex flex-col gap-4")} aria-labelledby="paywall-title" data-testid="paywall-owner">
      <h2 id="paywall-title" className={v3 ? REC_V3.h2 : "font-serif text-2xl"}>
        {tr("record.paywall.title")}
      </h2>
      <p className={v3 ? REC_V3.text : "text-elder text-ink"}>{tr("record.paywall.thanks")}</p>
      {owner.finish && (
        <p className={v3 ? REC_V3.text : "text-elder text-ink"} data-testid="paywall-today">
          {tr("record.paywall.today")}
        </p>
      )}
      <p className={v3 ? REC_V3.text : "text-elder text-ink"}>{tr("owner.pays", { masked: owner.masked ? ` — ${owner.masked}` : "" })}</p>
      <Link href={owner.finish ? sectionChapterHref(token, "roots") : `/f/${token}`} className={primary}>
        {tr("record.paywall.see")}
      </Link>
      {owner.shareTitle !== null && (
        <button type="button" onClick={() => void share()} className={secondary} data-testid="paywall-share">
          {copied ? tr("share.copied") : tr("share.send")}
        </button>
      )}
      <Link href={`/login?next=${encodeURIComponent(`/checkout/${token}?from=record`)}`} className={v3 ? `${REC_V3.soft} inline-flex min-h-12 items-center underline underline-offset-4` : "inline-flex min-h-12 items-center text-ink-soft underline underline-offset-4"} data-testid="paywall-owner-login">
        {tr("owner.login")}
      </Link>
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
