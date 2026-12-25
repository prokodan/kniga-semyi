// Р5г (флаг rod_v1): общие кусочки экранов Рода — форма одной кнопки, выбор своего человека, «что исчезнет», второй Род.
import type { ReactNode } from "react";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import type { Locale } from "@/lib/i18n/locales";
import type { T, TP } from "@/lib/i18n/translate";
import { personLine } from "@/lib/tree/family-view";
import { kinText } from "@/lib/tree/i18n";
import type { PersonSide } from "@/lib/tree/layers";
import type { RodSnapshot } from "@/lib/rod/service";
import type { RodCls } from "./shell";

export function Hidden({ of }: { of: Record<string, string> }) {
  return Object.entries(of).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />);
}

/** Одна кнопка — одна форма: работает без JavaScript */
export function Press({ act, of, look, testId, children }: { act: (fd: FormData) => Promise<void>; of: Record<string, string>; look: string; testId: string; children: ReactNode }) {
  return (
    <ActionForm action={act}>
      <Hidden of={of} />
      <SubmitButton busy="wait" className={look} data-testid={testId}>
        {children}
      </SubmitButton>
    </ActionForm>
  );
}

export function PersonSelect({ name, label, people, none, required, value, t, locale, c, testId }: { name: string; label: string; people: readonly PersonSide[]; /** подпись пустого выбора; нет — «Выберите» */ none?: string; required?: boolean; value?: string; t: T; locale: Locale; c: RodCls; testId: string }) {
  return (
    <label className={c.label}>
      <span className="break-words">{label}</span>
      <select name={name} required={required} defaultValue={value ?? ""} className={c.field} data-testid={testId}>
        <option value="" disabled={required}>
          {none ?? t("fl.pick.choose")}
        </option>
        {people.map((p) => (
          <option key={p.personId} value={p.personId}>
            {personLine(p, p.narrator ? t("fl.narrator") : p.label && kinText({ ru: p.label }, locale))}
          </option>
        ))}
      </select>
    </label>
  );
}

/** «У вас исчезнет N человек. У родни — M». kin — вышли сами, them — исключаем семью. */
export function LossLines({ loss, who, split, t, tp }: { loss: { mine: number; theirs: number; split: boolean } | null; who: "kin" | "them"; split: string; t: T; tp: TP }) {
  if (!loss) return <p data-testid="rod-loss-fail">{t("rt.lose.fail")}</p>;
  return (
    <>
      <p data-testid="rod-loss-mine" data-count={loss.mine}>
        {loss.mine ? tp("rt.lose.mine", loss.mine) : t("rt.lose.mine0")}
      </p>
      <p data-testid="rod-loss-theirs" data-count={loss.theirs}>
        {loss.theirs ? tp(who === "kin" ? "rt.lose.kin" : "rt.lose.them", loss.theirs) : t(who === "kin" ? "rt.lose.kin0" : "rt.lose.them0")}
      </p>
      {loss.split && <p data-testid="rod-loss-split">{split}</p>}
    </>
  );
}

/** §8.7: что станет с нынешними Родами книги, когда она войдёт во второй */
export function SecondRod({ rods, lost, titles, t, tp, c }: { rods: readonly RodSnapshot[]; lost: Record<string, number | null>; titles: Record<string, string>; t: T; tp: TP; c: RodCls }) {
  return (
    <div className={c.inset} data-testid="rod-second">
      <h2 className={c.h3}>{t("rt.second.title")}</h2>
      <p>{t("rt.second.text")}</p>
      {rods
        .filter((r) => r.rodId in lost)
        .map((r) => {
          const [n, rod] = [lost[r.rodId], titles[r.rodId] ?? ""];
          return (
            <p key={r.rodId} className="break-words" data-testid="rod-second-line" data-count={n ?? "?"}>
              {n == null ? t("rt.second.unknown", { rod }) : n ? tp("rt.second.hide", n, { rod }) : t("rt.second.hide0", { rod })}
            </p>
          );
        })}
    </div>
  );
}
