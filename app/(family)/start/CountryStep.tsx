// А2ж (#1071, ADR 0001 §3.2; флаг regions_v1 + хосты регионов): шаг 0 /start — «Где живёт рассказчик?» ДО имени, почты и
// аккаунта. Обычная GET-форма (работает без JS): /start?country=XX&<прежние параметры> → сервер решает регион новой семьи
// (region_defaults) и, если это другой регион с хостом, уводит на /start хоста региона — первичный сбор сразу там.
//
// С1 (флаг country_gate_v1): тот же вопрос — всегда, до имён и почты, с новыми странами. Ответ не совпал со страной
// подключения — CountryConfirm (один вопрос, страна подключения в адрес не попадает); страна закрыта — CountryClosed: ни
// полей, ни форм, только «выбрать другую страну» и «на главную».
import { regionOptions } from "@/lib/family-region";
import { getT } from "@/lib/i18n/server";
import { phrase } from "@/lib/i18n/phrases";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import Link from "next/link";
import { SURE_PARAM } from "@/lib/regions/country-gate";

const field = "w-full min-h-12 rounded-card border border-line bg-paper px-4 py-3 text-lg text-ink focus:border-ink focus:outline-none";

// Д2d (флаг design_v3): v3 — те же поле и кнопка, классы из app/_ui/entry-v3.ts
const LEGACY = {
  form: "flex flex-col gap-4 rounded-card bg-paper-deep p-4",
  label: "flex flex-col gap-1.5 text-ink-soft",
  title: "font-serif text-xl text-ink",
  field,
  hint: "text-sm text-muted",
  submit: "min-h-12 rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark",
  second: "flex min-h-12 items-center justify-center rounded-button border border-line bg-paper px-6 py-4 text-center text-lg text-ink-soft",
};
const V3: typeof LEGACY = {
  form: ENTRY_V3.block,
  label: "flex flex-col gap-1.5 text-ink-soft",
  title: ENTRY_V3.h3,
  field: ENTRY_V3.field,
  hint: ENTRY_V3.hint,
  submit: ENTRY_V3.primary,
  second: ENTRY_V3.secondary,
};

export async function CountryStep({ initial, keep, v3 = false, gate = false }: { initial: string; keep: [string, string][]; v3?: boolean; gate?: boolean }) {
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
          {regionOptions(gate).map((o) => (
            <option key={o.id} value={o.id}>
              {phrase(locale, o.label)}
            </option>
          ))}
        </select>
        <span className={c.hint}>
          {t("start.country.hint")}
        </span>
      </label>
      <button type="submit" className={c.submit} data-testid="start-country-next">
        {t("start.country.next")}
      </button>
    </form>
  );
}

/** Адрес /start с прежними параметрами (без ответа шага страны) — «выбрать другую страну». */
export function startHref(keep: readonly [string, string][]): string {
  return keep.length ? `/start?${new URLSearchParams(keep.map(([k, v]) => [k, v])).toString()}` : "/start";
}

/** С1: ответ не совпал со страной подключения — один мягкий вопрос; «Да» — GET с sure=1, дальше верим ответу. */
export async function CountryConfirm({ country, keep, v3 = false }: { country: string; keep: [string, string][]; v3?: boolean }) {
  const { locale, t } = await getT();
  const c = v3 ? V3 : LEGACY;
  const label = phrase(locale, regionOptions(true).find((o) => o.id === country)?.label ?? country);
  return (
    <form method="get" action="/start" className={c.form} data-testid="start-country-confirm">
      {keep.map(([k, v], i) => (
        <input key={`${k}-${i}`} type="hidden" name={k} value={v} />
      ))}
      <input type="hidden" name="country" value={country} />
      <input type="hidden" name={SURE_PARAM} value="1" />
      <h2 className={c.title}>{t("start.country.sure.title", { country: label })}</h2>
      <p className={c.hint}>{t("start.country.sure.text")}</p>
      <button type="submit" className={c.submit} data-testid="start-country-yes">
        {t("start.country.sure.yes")}
      </button>
      <a href={startHref(keep)} className={c.second} data-testid="start-country-other">
        {t("start.country.other")}
      </a>
    </form>
  );
}

/** С1: страна пока закрыта. Полей нет: имён, почты и телефона не спрашиваем. */
export async function CountryClosed({ keep, v3 = false }: { keep: [string, string][]; v3?: boolean }) {
  const { t } = await getT();
  const c = v3 ? V3 : LEGACY;
  return (
    <section className={c.form} data-testid="start-country-closed">
      <p className="text-lg text-ink">{t("start.closed.text")}</p>
      <a href={startHref(keep)} className={c.submit + " flex items-center justify-center text-center"} data-testid="start-country-other">
        {t("start.closed.other")}
      </a>
      <Link href="/" className={c.second}>
        {t("start.closed.home")}
      </Link>
    </section>
  );
}
