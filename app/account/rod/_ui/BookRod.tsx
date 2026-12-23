// Р5г (флаг rod_v1, docs/v3/ROD.md §6, §7, §10.5): Род одной своей книги в кабинете — сюда ведут письма о подсказке, «Это один
// человек?» и просьбе убрать человека. Видит только владелец книги.
import Link from "next/link";
import type { Locale } from "@/lib/i18n/locales";
import type { T, TP } from "@/lib/i18n/translate";
import { SUPPORT_EMAIL } from "@/lib/mail/layout";
import type { BookDesk } from "../_lib/desk";
import { blockHintsAction, pairAction, rejectHintAction, sameAskAction, taskAction } from "../tree-actions";
import { Press } from "./parts";
import type { RodCls } from "./shell";

export function BookRod({ family, desk, locale, t, tp, c }: { family: string; desk: BookDesk; locale: Locale; t: T; tp: TP; c: RodCls }) {
  const day = (iso: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(iso));
  return (
    <>
      {desk.away && (
        <p className={c.note} data-testid="rod-away">
          {t("rt.moved")}
        </p>
      )}
      {desk.tasks.map((r) => (
        <div key={r.id} className={c.inset} data-testid="rod-task" data-step={r.step}>
          <h3 className={c.h3}>{t("rt.task.title")}</h3>
          <p>{t("rt.task.text")}</p>
          <p className="break-words">{r.about ? t("rt.task.who", { name: r.about }) : t("rt.task.gone")}</p>
          {r.step === "ours" ? (
            <p>
              {t("rt.task.ours")}{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="inline-flex min-h-12 items-center underline underline-offset-4">
                {SUPPORT_EMAIL}
              </a>
            </p>
          ) : (
            <>
              <p className={c.soft}>{t("rt.task.due", { date: day(r.dueAt) })}</p>
              <Press act={taskAction} of={{ family, request: r.id, answer: "hide" }} look={c.primary} testId="rod-task-hide">
                {t("rt.task.hide")}
              </Press>
              <p className={c.soft}>{t("rt.task.hide.note")}</p>
              <Press act={taskAction} of={{ family, request: r.id, answer: "contact" }} look={c.secondary} testId="rod-task-contact">
                {t("rt.task.contact")}
              </Press>
            </>
          )}
        </div>
      ))}
      {desk.rods.map((r) => {
        const at = `book=${family}&rod=${r.rodId}`;
        return (
          <div key={r.rodId} className={c.inset} data-testid="rod-one" data-rod={r.rodId}>
            <h3 className={`${c.h3} break-words`}>{r.title}</h3>
            <p data-testid="rod-families" data-count={r.families}>
              {tp("rod.families", r.families)}
            </p>
            {r.paused && <p data-testid="rod-paused-me">{t("rt.paused.me")}</p>}
            {r.ask && (
              <div className="flex flex-col gap-3" data-testid="rod-anchor-ask">
                <p>{t("rt.anchor.ask")}</p>
                <Link href={`/account/rod/anchor?${at}`} className={c.primary} data-testid="rod-anchor-go">
                  {t("rt.anchor.go")}
                </Link>
              </div>
            )}
            {r.pairs.map((p) => (
              <div key={p.id} className="flex flex-col gap-3" data-testid="rod-pair">
                <h4 className="font-semibold">{t("rt.pair.title")}</h4>
                <p className="break-words">
                  {t("rt.pair.mine", { name: p.mine })}
                  <br />
                  {t("rt.pair.other", { name: p.other })}
                </p>
                <Press act={pairAction} of={{ family, link: p.id, answer: "yes" }} look={c.primary} testId="rod-pair-yes">
                  {t("rt.pair.yes")}
                </Press>
                <Press act={pairAction} of={{ family, link: p.id, answer: "no" }} look={c.secondary} testId="rod-pair-no">
                  {t("rt.pair.no")}
                </Press>
              </div>
            ))}
            {r.same && (
              <div className="flex flex-col gap-3" data-testid="rod-same">
                <h4 className="font-semibold">{t("rt.pair.title")}</h4>
                <p className="break-words">
                  {t("rt.pair.mine", { name: r.same.mine })}
                  <br />
                  {t("rt.pair.other", { name: r.same.other })}
                </p>
                <p className={c.soft}>{t("rt.same.note")}</p>
                <Press act={sameAskAction} of={{ family, rod: r.rodId, own: r.same.own, of: r.same.of, person: r.same.person, answer: "yes" }} look={c.primary} testId="rod-same-yes">
                  {t("rt.pair.yes")}
                </Press>
                <Press act={sameAskAction} of={{ family, rod: r.rodId, own: r.same.own, of: r.same.of, person: r.same.person, answer: "no" }} look={c.secondary} testId="rod-same-no">
                  {t("rt.pair.no")}
                </Press>
              </div>
            )}
            {desk.tree && !r.paused && (
              <Link href={`${desk.tree}?layer=rod&rod=${r.rodId}`} className={r.ask || r.pairs.length || r.same ? c.secondary : c.primary} data-testid="rod-open">
                {t("rt.open")}
              </Link>
            )}
            <Link href={`/account/rod/manage?${at}`} className={c.secondary} data-testid="rod-manage">
              {t("rt.manage")}
            </Link>
          </div>
        );
      })}
      {desk.hints.map((h) => (
        <div key={h.id} className={c.inset} data-testid="rod-hint">
          <h3 className={c.h3}>{t("rt.hint.title")}</h3>
          <p className="break-words">
            {t("rt.hint.about", { name: h.about ?? "—" })}
            <br />
            <span className={c.soft}>{h.from}</span>
          </p>
          <p className="break-words whitespace-pre-line">{h.text ?? t("rt.hint.lost")}</p>
          {h.text !== null && h.about && desk.tree && (
            <>
              <Link href={`${desk.tree}?focus=${h.personId}&hint=${h.id}`} className={c.primary} data-testid="rod-hint-accept">
                {t("rt.hint.accept")}
              </Link>
              <p className={c.soft}>{t("rt.hint.accept.note")}</p>
            </>
          )}
          <Press act={rejectHintAction} of={{ family, hint: h.id }} look={c.secondary} testId="rod-hint-reject">
            {t("rt.hint.reject")}
          </Press>
          <Press act={blockHintsAction} of={{ family, from: h.family, on: "1" }} look={c.secondary} testId="rod-hint-block">
            {t("rt.hint.block")}
          </Press>
        </div>
      ))}
      {desk.blocked.map((b) => (
        <div key={b.family} className={c.inset} data-testid="rod-blocked">
          <p className="break-words">{t("rt.hint.blocked", { name: b.from })}</p>
          <Press act={blockHintsAction} of={{ family, from: b.family, on: "0" }} look={c.secondary} testId="rod-hint-unblock">
            {t("rt.hint.unblock")}
          </Press>
        </div>
      ))}
    </>
  );
}
