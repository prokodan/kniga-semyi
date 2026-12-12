// А2ж (#1071, ADR 0001 §3.2; флаг regions_v1 + хосты регионов): шаг 0 /start — «Где живёт рассказчик?» ДО имени, почты и
// аккаунта. Обычная GET-форма (работает без JS): /start?country=XX&<прежние параметры> → сервер решает регион новой семьи
// (region_defaults) и, если это другой регион с хостом, уводит на /start хоста региона — первичный сбор сразу там.
import { REGION_OPTIONS } from "@/lib/family-region";
import { getT } from "@/lib/i18n/server";
import { phrase } from "@/lib/i18n/phrases";

const field = "w-full min-h-12 rounded-card border border-line bg-paper px-4 py-3 text-lg text-ink focus:border-ink focus:outline-none";

export async function CountryStep({ initial, keep }: { initial: string; keep: [string, string][] }) {
  const { locale, t } = await getT();
  return (
    <form method="get" action="/start" className="flex flex-col gap-4 rounded-card bg-paper-deep p-4" data-testid="start-country-step">
      {keep.map(([k, v], i) => (
        <input key={`${k}-${i}`} type="hidden" name={k} value={v} />
      ))}
      <label className="flex flex-col gap-1.5 text-ink-soft">
        <span className="font-serif text-xl text-ink">{t("start.country.label")}</span>
        <select name="country" defaultValue={initial} className={field} data-testid="start-country">
          {REGION_OPTIONS.map((o) => (
            <option key={o.id} value={o.id}>
              {phrase(locale, o.label)}
            </option>
          ))}
        </select>
        <span className="text-sm text-muted">
          {t("start.country.hint")}
        </span>
      </label>
      <button type="submit" className="min-h-12 rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark">
        {t("start.country.next")}
      </button>
    </form>
  );
}
