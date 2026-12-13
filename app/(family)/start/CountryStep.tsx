// А2ж (#1071, ADR 0001 §3.2; флаг regions_v1 + хосты регионов): шаг 0 /start — «Где живёт рассказчик?» ДО имени, почты и
// аккаунта. Обычная GET-форма (работает без JS): /start?country=XX&<прежние параметры> → сервер решает регион новой семьи
// (region_defaults) и, если это другой регион с хостом, уводит на /start хоста региона — первичный сбор сразу там.
import { REGION_OPTIONS } from "@/lib/family-region";
import { getT } from "@/lib/i18n/server";
import { phrase } from "@/lib/i18n/phrases";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";

const field = "w-full min-h-12 rounded-card border border-line bg-paper px-4 py-3 text-lg text-ink focus:border-ink focus:outline-none";

// Д2d (флаг design_v3): v3 — те же поле и кнопка, классы из app/_ui/entry-v3.ts
const LEGACY = {
  form: "flex flex-col gap-4 rounded-card bg-paper-deep p-4",
  label: "flex flex-col gap-1.5 text-ink-soft",
  title: "font-serif text-xl text-ink",
  field,
  hint: "text-sm text-muted",
  submit: "min-h-12 rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark",
};
const V3: typeof LEGACY = {
  form: ENTRY_V3.block,
  label: "flex flex-col gap-1.5 text-ink-soft",
  title: ENTRY_V3.h3,
  field: ENTRY_V3.field,
  hint: ENTRY_V3.hint,
  submit: ENTRY_V3.primary,
};

export async function CountryStep({ initial, keep, v3 = false }: { initial: string; keep: [string, string][]; v3?: boolean }) {
  const { locale, t } = await getT();
  const c = v3 ? V3 : LEGACY;
  return (
    <form method="get" action="/start" className={c.form} data-testid="start-country-step">
      {keep.map(([k, v], i) => (
        <input key={`${k}-${i}`} type="hidden" name={k} value={v} />
      ))}
      <label className={c.label}>
        <span className={c.title}>{t("start.country.label")}</span>
        <select name="country" defaultValue={initial} className={c.field} data-testid="start-country">
          {REGION_OPTIONS.map((o) => (
            <option key={o.id} value={o.id}>
              {phrase(locale, o.label)}
            </option>
          ))}
        </select>
        <span className={c.hint}>
          {t("start.country.hint")}
        </span>
      </label>
      <button type="submit" className={c.submit}>
        {t("start.country.next")}
      </button>
    </form>
  );
}
