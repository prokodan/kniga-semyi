"use client";
// С1 (флаг country_gate_v1): «Где живёт рассказчик?» на планшете центра — отдельный шаг до карточки старейшины. Подставлена
// страна центра (IP не используется, расхождения не переспрашиваем). Форма — GET /kiosk/new, прочие параметры адреса на месте.
// Страна закрыта — экран без полей. Ц5: язык — из провайдера киоска: общий PIN — русский, планшет
// центра — тот, что выбрал старейшина.
import { CENTER_REGION, regionOptions } from "@/lib/family-region";
import { useT } from "@/lib/i18n/client";
import { phrase } from "@/lib/i18n/phrases";
import { kField, kGhost, kLabel, kPrimary } from "./ui";
import { KV3 } from "./v3";

type Keep = [string, string][];

/** Адрес карточки без ответа шага страны — «выбрать другую страну». */
export function kioskNewHref(keep: Keep): string {
  return keep.length ? `/kiosk/new?${new URLSearchParams(keep).toString()}` : "/kiosk/new";
}

export function ElderCountryStep({ keep, v3 = false }: { keep: Keep; v3?: boolean }) {
  const { t, locale } = useT();
  return (
    <form method="get" action="/kiosk/new" className="flex max-w-2xl flex-col gap-5" data-testid="kiosk-country-step">
      {keep.map(([k, v], i) => (
        <input key={`${k}-${i}`} type="hidden" name={k} value={v} />
      ))}
      <label className={v3 ? KV3.label : kLabel}>
        {t("start.country.label")}
        <select name="country" required defaultValue={CENTER_REGION} className={v3 ? KV3.field : kField} data-testid="kiosk-country">
          {regionOptions(true).map((o) => (
            <option key={o.id} value={o.id}>
              {phrase(locale, o.label)}
            </option>
          ))}
        </select>
      </label>
      <p className={v3 ? KV3.soft : "text-elder text-ink-soft"}>{t("cb.person.country.text")}</p>
      <button type="submit" className={v3 ? KV3.primary : kPrimary} data-testid="kiosk-country-next">
        {t("start.country.next")}
      </button>
    </form>
  );
}

export function ElderCountryClosed({ keep, v3 = false }: { keep: Keep; v3?: boolean }) {
  const { t } = useT();
  return (
    <section className="flex max-w-2xl flex-col gap-5" data-testid="kiosk-country-closed">
      <h2 className={v3 ? KV3.h2 : "font-serif text-3xl"}>{t("start.closed.title")}</h2>
      <p className={v3 ? KV3.lead : "text-elder text-ink-soft"}>{t("start.closed.text")}</p>
      <a href={kioskNewHref(keep)} className={v3 ? KV3.primary : kPrimary} data-testid="kiosk-country-other">
        {t("start.closed.other")}
      </a>
    </section>
  );
}

/** Строка с ответом над карточкой старейшины; само значение — скрытым полем внутри формы (ElderForm region). */
export function ElderCountryLine({ country, keep, v3 = false }: { country: string; keep: Keep; v3?: boolean }) {
  const { t, locale } = useT();
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <p className={v3 ? KV3.lead : "text-elder"} data-testid="kiosk-country-value">
        {t("start.country.label")} {phrase(locale, regionOptions(true).find((o) => o.id === country)?.label)}
      </p>
      <a href={kioskNewHref(keep)} className={v3 ? `${KV3.quiet} underline` : kGhost} data-testid="kiosk-country-change">
        {t("start.country.change")}
      </a>
    </div>
  );
}
