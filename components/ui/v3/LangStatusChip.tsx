"use client";
// Д1a (#1196, флаг design_v3): чип статуса языка (§4) — «Рассказ: есть», «Интерфейс: скоро», «Книга: готовим».
// Только вид: статус приходит пропсом из реестра языков (#1197), руками на экранах не пишется.
// Цвет — точкой (есть — jade, скоро — медь, готовим — пустой кружок); слово «есть» — цветом текста (jade на льне < 4,5:1).
import { useT } from "@/lib/i18n/client";
import type { Tone } from "./tone";

export type LangStatus = "ready" | "soon" | "preparing";
/** Что именно на этом языке: рассказ (запись), книга (текст глав), интерфейс (сайт). */
export type LangPart = "story" | "book" | "ui";

const PART = { story: "v3.lang.story", book: "v3.lang.book", ui: "v3.lang.ui" } as const;
const WORD = { ready: "v3.lang.ready", soon: "v3.lang.soon", preparing: "v3.lang.preparing" } as const;

const CHIP: Readonly<Record<Tone, string>> = { light: "bg-linen text-walnut", dark: "bg-walnut-soft text-on-dark" };

const DOT: Readonly<Record<Tone, Record<LangStatus, string>>> = {
  light: { ready: "bg-jade", soon: "bg-copper", preparing: "border-v3 border-muted" },
  dark: { ready: "bg-jade", soon: "bg-copper-light", preparing: "border-v3 border-on-dark-muted" },
};

const STATUS_TEXT: Readonly<Record<Tone, Record<LangStatus, string>>> = {
  light: { ready: "text-walnut", soon: "text-copper", preparing: "text-muted" },
  dark: { ready: "text-on-dark", soon: "text-copper-light", preparing: "text-on-dark-muted" },
};

export function chipCls(tone: Tone = "light"): string {
  return `inline-flex items-center gap-2 rounded-button px-3 py-2 text-sm ${CHIP[tone]}`;
}

export function dotCls(status: LangStatus, tone: Tone = "light"): string {
  return `size-2 shrink-0 rounded-full ${DOT[tone][status]}`;
}

export function statusTextCls(status: LangStatus, tone: Tone = "light"): string {
  return `font-semibold ${STATUS_TEXT[tone][status]}`;
}

export function LangStatusChip({ part, status, tone = "light" }: { part: LangPart; status: LangStatus; tone?: Tone }) {
  const { t } = useT();
  return (
    <span className={chipCls(tone)} data-status={status}>
      <span aria-hidden="true" className={dotCls(status, tone)} />
      <span>
        {t(PART[part])}: <b className={statusTextCls(status, tone)}>{t(WORD[status])}</b>
      </span>
    </span>
  );
}
