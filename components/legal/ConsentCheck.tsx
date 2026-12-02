"use client";
// #577 (флаг consent_v2): галочка согласия — на /start (при создании книги) и на запасном экране /consent/<токен>.
// Галочка ставится без открытия ссылки; ссылка на политику открывается в новой вкладке — введённое не теряется.
import { CONSENT_UI } from "@/lib/consent/rules";
import { inlineTap, legalHref } from "./PolicyLink";

const link = `${inlineTap} text-seal underline underline-offset-4`;

export function ConsentCheck({ checked, onChange, from, screen = false }: { checked: boolean; onChange: (v: boolean) => void; from: string; screen?: boolean }) {
  return (
    <div className="flex flex-col gap-4" data-testid="consent-check">
      <label className="flex min-h-12 cursor-pointer items-start gap-3 rounded-card border border-line bg-paper px-4 py-3 text-lg text-ink has-[:checked]:border-ink">
        <input
          type="checkbox"
          name="consent"
          value="1"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-1 size-6 shrink-0 accent-seal"
        />
        <span>{CONSENT_UI.checkbox}</span>
      </label>
      <p className="px-1 leading-12 text-ink-soft">
        {screen ? CONSENT_UI.screenBefore : CONSENT_UI.noteBefore}{" "}
        <a href={legalHref("privacy", from)} target="_blank" rel="noopener" className={link}>
          {CONSENT_UI.noteLink}
        </a>{" "}
        и{" "}
        <a href={legalHref("consent", from)} target="_blank" rel="noopener" className={link}>
          обработкой данных
        </a>
        .
      </p>
    </div>
  );
}

/** Подсказка под недоступной кнопкой: почему нельзя нажать. */
export function ConsentHint({ id, screen = false }: { id: string; screen?: boolean }) {
  return (
    <p id={id} className="text-center text-ink-soft" role="status">
      {screen ? CONSENT_UI.screenHint : CONSENT_UI.hint}
    </p>
  );
}
