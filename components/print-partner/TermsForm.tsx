"use client";
// П2 (docs/v3/PRINT.md §3.5): форма цены: за книгу и страницы или ступенями. Ошибка — у своего поля, введённое остаётся.
import { useState, type ReactNode } from "react";
import { TARIFF_NOTES, type TermsState } from "@/app/print/tariff/notes";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton, useAnswer } from "@/components/ui/form";
import { useT } from "@/lib/i18n/client";
import type { Key } from "@/lib/i18n/dict/ru";
import { RUN_ROWS, STEP_ROWS, type TariffField } from "@/lib/print/partner/tariff-form";
import type { TariffTerms } from "@/lib/print/price/settings";
import { MAIN_ZONE, type PrintKind } from "@/lib/print/types";

interface Props {
  kind: PrintKind;
  country: string;
  currency: string;
  /** Отчего отталкиваемся: действующая цена или предложение, на которое отвечаем */
  base: TariffTerms | null;
  /** id предложения, если это ответ своей ценой */
  reply?: string;
  action: (prev: TermsState, fd: FormData) => Promise<TermsState>;
}

const HINT = "text-sm text-ink-soft";

export function TermsForm({ kind, country, currency, base, reply, action }: Props) {
  const { t } = useT();
  const [state, form] = useAnswer(action, null as TermsState);
  const [shape, setShape] = useState(base?.body.shape ?? "pages");
  const [vat, setVat] = useState<"none" | "in" | "top">(!base?.vatBp ? "none" : base.vatIncluded ? "in" : "top");
  const wrong = state && "field" in state ? state.field : null;
  const b = base?.body;
  const pages = b?.shape === "pages" ? b : null;
  const steps = b?.shape === "steps" ? b.steps : [];

  const fault = (f: TariffField): ReactNode =>
    wrong === f ? (
      <span role="alert" className="text-danger" data-testid="terms-fault" data-field={f}>
        {t(`pp.t.e.${f}`)}
        {currency === "KZT" && ["base", "bw", "color", "photo", "steps", "packaging", "delivery"].includes(f) ? ` ${t("pp.t.e.whole")}` : null}
      </span>
    ) : null;
  const field = (name: string, label: Key, f: TariffField | null, value: number | string | undefined, mode: "decimal" | "numeric" = "decimal") => (
    <label className="flex min-w-0 flex-col gap-1 text-walnut">
      {t(label)}
      <input name={name} inputMode={mode} autoComplete="off" maxLength={14} defaultValue={value ?? ""} aria-invalid={f !== null && wrong === f ? true : undefined} className={`${CV3.input} ${f !== null && wrong === f ? "border-danger" : ""}`} />
      {f ? fault(f) : null}
    </label>
  );
  const radio = (name: string, value: string, label: Key, on: boolean, pick: () => void) => (
    <label className="flex min-h-12 cursor-pointer items-center gap-3 text-walnut">
      <input type="radio" name={name} value={value} checked={on} onChange={pick} className="size-5 accent-copper" />
      {t(label)}
    </label>
  );
  const legend = "font-semibold text-walnut";
  const pct = (bp: number | undefined) => (bp ? bp / 100 : undefined);

  return (
    <ActionForm {...form} keep className="flex flex-col gap-6 pt-3" data-testid="terms-form">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="country" value={country} />
      {reply ? <input type="hidden" name="reply" value={reply} /> : null}
      <p className={HINT}>{t("pp.t.currency", { code: currency === "KZT" ? "₸" : currency })}</p>

      <fieldset className="flex flex-col gap-1">
        <legend className={legend}>{t("pp.t.shape")}</legend>
        {radio("shape", "pages", "pp.t.shape.pages", shape === "pages", () => setShape("pages"))}
        {radio("shape", "steps", "pp.t.shape.steps", shape === "steps", () => setShape("steps"))}
      </fieldset>

      {shape === "pages" ? (
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className={`${legend} pb-2`}>{t("pp.t.group.print")}</legend>
          {field("base", "pp.t.base", "base", pages?.base)}
          {field("included", "pp.t.included", "included", pages?.includedPages, "numeric")}
          {field("bw", "pp.t.bw", "bw", pages?.extraBw)}
          {field("color", "pp.t.color", "color", pages?.extraColor)}
          {field("photo", "pp.t.photo", "photo", pages?.photoPage)}
        </fieldset>
      ) : (
        <fieldset className="flex flex-col gap-3">
          <legend className={`${legend} pb-1`}>{t("pp.t.steps")}</legend>
          <p className={HINT}>{t("pp.t.steps.hint")}</p>
          {fault("steps")}
          <Rows n={STEP_ROWS} a="upTo" b="price" la={t("pp.t.upto")} lb={t("pp.t.price")} rows={steps.map((s) => [s.upTo, s.price])} />
        </fieldset>
      )}

      <fieldset className="flex flex-col gap-3">
        <legend className={`${legend} pb-1`}>{t("pp.t.runs")}</legend>
        <p className={HINT}>{t("pp.t.runs.hint")}</p>
        {fault("runs")}
        <Rows n={RUN_ROWS} a="runFrom" b="runOff" la={t("pp.t.run.from")} lb={t("pp.t.run.off")} rows={(b?.runDiscounts ?? []).map((r) => [r.from, r.bp / 100])} />
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className={`${legend} pb-2`}>{t("pp.t.group.rest")}</legend>
        {field("packaging", "pp.t.packaging", "packaging", b?.packaging)}
        {field("delivery", "pp.t.delivery", "delivery", b?.delivery.find((d) => d.zone === MAIN_ZONE)?.price)}
        {field("lead", "pp.t.lead.days", "lead", base?.leadDays, "numeric")}
        <div className="hidden sm:block" />
        {field("minPages", "pp.t.min", "pages", base?.minPages, "numeric")}
        {field("maxPages", "pp.t.max", null, base?.maxPages, "numeric")}
      </fieldset>

      <fieldset className="flex flex-col gap-1">
        <legend className={legend}>{t("pp.t.vat")}</legend>
        {radio("vat", "none", "pp.t.vat.no", vat === "none", () => setVat("none"))}
        {radio("vat", "in", "pp.t.vat.yes", vat === "in", () => setVat("in"))}
        {radio("vat", "top", "pp.t.vat.top", vat === "top", () => setVat("top"))}
        {vat !== "none" ? <div className="sm:max-w-xs">{field("vatPct", "pp.t.vat.pct", "vat", pct(base?.vatBp))}</div> : null}
      </fieldset>

      <label className="flex flex-col gap-1 text-walnut">
        {t("pp.t.comment.add")}
        <textarea name="comment" maxLength={500} className={`${CV3.input} min-h-24 py-3`} />
      </label>
      {state && "note" in state ? (
        <p role="alert" className={CV3.error} data-testid="terms-note" data-note={state.note}>
          {t(TARIFF_NOTES[state.note])}
        </p>
      ) : null}
      <SubmitButton busy="send" className={`${CV3.btn} self-start`} data-testid="terms-send">
        {t("pp.t.send")}
      </SubmitButton>
    </ActionForm>
  );
}

/** Строки «сколько — почём»: подписи сверху, у каждого поля своё имя для чтения вслух. */
function Rows({ n, a, b, la, lb, rows }: { n: number; a: string; b: string; la: string; lb: string; rows: readonly (readonly [number, number])[] }) {
  return (
    <div className="grid max-w-md grid-cols-2 gap-x-3 gap-y-2">
      <span className="text-walnut">{la}</span>
      <span className="text-walnut">{lb}</span>
      {Array.from({ length: Math.max(n, rows.length) }, (_, i) => [
        <input key={`${a}${i}`} name={`${a}${i}`} aria-label={`${la}, ${i + 1}`} inputMode="numeric" autoComplete="off" maxLength={6} defaultValue={rows[i]?.[0] ?? ""} className={CV3.input} />,
        <input key={`${b}${i}`} name={`${b}${i}`} aria-label={`${lb}, ${i + 1}`} inputMode="decimal" autoComplete="off" maxLength={14} defaultValue={rows[i]?.[1] ?? ""} className={CV3.input} />,
      ])}
    </div>
  );
}
