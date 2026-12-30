"use client";
// Ф5 (#1715, флаг consent_v3): второе согласие — передача данных за рубеж. Отдельная пустая галочка под своим текстом: на запасном
// экране /consent/<токен> и в киоске. Текст юридический, по-русски, приходит с сервера (lib/consent/cross-border-text.ts): пока он
// черновик, в сборку настоящего сайта он не попадает. Слова вокруг — на языке экрана.
import { useT } from "@/lib/i18n/client";
import type { CROSS_BORDER_TEXT } from "@/lib/consent/cross-border-text";

export type CrossBorderText = { [K in keyof typeof CROSS_BORDER_TEXT]: (typeof CROSS_BORDER_TEXT)[K] } & { isDraft: boolean };

export function CrossBorderCheck({ text, need, checked, onChange }: { text: CrossBorderText; need: "must" | "ask"; checked: boolean; onChange: (v: boolean) => void }) {
  const { t } = useT();
  return (
    <section className="flex flex-col gap-4" data-testid="cross-border" data-need={need}>
      <h2 className="font-serif text-2xl leading-tight">{t("consent.abroad.title")}</h2>
      <p className="text-ink-soft">{t(need === "must" ? "consent.abroad.must" : "consent.abroad.ask")}</p>
      {text.isDraft && <p lang="ru" className="rounded-card border border-gold bg-paper p-3 text-ink-soft">{text.draft}</p>}
      <dl lang="ru" className="flex flex-col gap-3 rounded-card border border-line bg-paper p-4 text-ink">
        {text.rows.map(([k, v]) => (
          <div key={k}>
            <dt className="font-semibold">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <label className="flex min-h-12 cursor-pointer items-start gap-3 rounded-card border border-line bg-paper px-4 py-3 text-lg text-ink has-[:checked]:border-ink in-data-[design=v3]:rounded-card-v3 in-data-[design=v3]:text-walnut in-data-[design=v3]:has-[:checked]:border-copper">
        <input
          type="checkbox"
          name="consent-abroad"
          value="1"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-1 size-6 shrink-0 accent-seal in-data-[design=v3]:accent-copper"
        />
        <span lang="ru">{text.check}</span>
      </label>
    </section>
  );
}
