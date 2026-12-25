"use client";
// Ц3 (docs/v3/CENTERS.md §12.4): название, языки, приветствие, цвет, заставка и традиции вопросов — одна форма, рядом то, что увидят на
// планшете. Предпросмотр меняется сразу, сохраняет — кнопка. Все слова — обычный текст: разметки и ссылок сервер не примет.
import { useState, type FormEvent } from "react";
import { saveBrandAction } from "@/app/center/settings/brand/actions";
import { CV3 } from "@/components/center/v3";
import { SubmitButton } from "@/components/ui/form";
import { useT } from "@/lib/i18n/client";
import { LOCALE_NAMES, type Locale } from "@/lib/i18n/locales";
import { ORG_COLORS, ORG_IDLES, type OrgColor, type OrgIdle } from "@/lib/types";
import { BrandPreview } from "./BrandPreview";
import { useKept } from "./useKept";

export const PACKS = ["koryo", "kz", "ua", "tr"] as const;

export interface BrandValues {
  name: string;
  city: string;
  color: OrgColor;
  idle: OrgIdle;
  langs: string[];
  packs: string[];
  greeting: Record<string, string>;
}

const OPTION = "flex min-h-12 cursor-pointer items-center gap-3 rounded-card-v3 border border-line bg-paper px-4 py-2 text-lg text-walnut has-[:checked]:border-copper has-[:checked]:bg-linen";
const MARK = "size-5 shrink-0 accent-copper";
const HINT = "text-body-v3 text-ink-soft";

export function BrandEditor({ initial, locales, logo, setup, limits }: { initial: BrandValues; locales: Locale[]; logo: string | null; setup: boolean; limits: { name: number; city: number; greeting: number } }) {
  const { t, locale } = useT();
  const { note, busy, form } = useKept(saveBrandAction);
  const [now, setNow] = useState(initial);

  const read = (e: FormEvent<HTMLFormElement>) => {
    const fd = new FormData(e.currentTarget);
    setNow({
      name: String(fd.get("name") ?? ""),
      city: String(fd.get("city") ?? ""),
      color: ORG_COLORS.find((c) => c === fd.get("color")) ?? initial.color,
      idle: ORG_IDLES.find((i) => i === fd.get("idle")) ?? initial.idle,
      langs: fd.getAll("langs").map(String),
      packs: fd.getAll("packs").map(String),
      greeting: Object.fromEntries(locales.map((l) => [l, String(fd.get(`greeting_${l}`) ?? "")])),
    });
  };
  const hello = [locale, ...now.langs].map((l) => (now.langs.includes(l) ? now.greeting[l]?.trim() : "")).find(Boolean) ?? t("cs.brand.preview.hello");

  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <form {...form} onChange={read} className="flex flex-col gap-5" data-testid="center-brand-form">
        {setup && <input type="hidden" name="setup" value="1" />}
        <section className={CV3.card} aria-labelledby="brand-profile">
          <h2 id="brand-profile" className={CV3.h2}>
            {t("cs.brand.profile")}
          </h2>
          <label className="flex flex-col gap-2 text-walnut">
            {t("cs.start.name")}
            <input name="name" required maxLength={limits.name} defaultValue={initial.name} autoComplete="off" className={CV3.input} />
          </label>
          <label className="flex flex-col gap-2 text-walnut">
            {t("cs.start.city")}
            <input name="city" maxLength={limits.city} defaultValue={initial.city} autoComplete="off" className={CV3.input} />
          </label>
        </section>

        <section className={CV3.card} id="langs" aria-labelledby="brand-langs">
          <h2 id="brand-langs" className={CV3.h2}>
            {t("cs.brand.langs")}
          </h2>
          <p className={HINT}>{t("cs.brand.langs.hint")}</p>
          <div role="group" aria-labelledby="brand-langs" className="grid gap-2 sm:grid-cols-2">
            {locales.map((l) => (
              <label key={l} className={OPTION}>
                <input type="checkbox" name="langs" value={l} defaultChecked={initial.langs.includes(l)} className={MARK} />
                <span lang={l}>{LOCALE_NAMES[l]}</span>
              </label>
            ))}
          </div>
        </section>

        <section className={CV3.card} aria-labelledby="brand-greeting">
          <h2 id="brand-greeting" className={CV3.h2}>
            {t("cs.brand.greeting")}
          </h2>
          <p className={HINT}>{t("cs.brand.greeting.hint")}</p>
          {locales.map((l) => (
            <label key={l} className={now.langs.includes(l) ? "flex flex-col gap-2 text-walnut" : "hidden"}>
              {t("cs.brand.greeting.in", { lang: LOCALE_NAMES[l] })}
              <input name={`greeting_${l}`} lang={l} maxLength={limits.greeting} defaultValue={initial.greeting[l] ?? ""} autoComplete="off" className={CV3.input} />
            </label>
          ))}
        </section>

        <section className={CV3.card} aria-labelledby="brand-look">
          <h2 id="brand-look" className={CV3.h2}>
            {t("cs.brand.look")}
          </h2>
          <fieldset className="flex flex-col gap-2">
            <legend className="pb-2 text-walnut">{t("cs.brand.color")}</legend>
            {/* #1958: на телефоне — одна колонка: в половине экрана название цвета не помещается в рамку */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ORG_COLORS.map((c) => (
                <label key={c} className={OPTION}>
                  <input type="radio" name="color" value={c} defaultChecked={c === initial.color} className={MARK} />
                  <span data-org-color={c} aria-hidden="true" className="size-6 shrink-0 rounded-full bg-org" />
                  {t(`cs.color.${c}`)}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="flex flex-col gap-2">
            <legend className="pb-2 text-walnut">{t("cs.brand.idle")}</legend>
            {ORG_IDLES.map((i) => (
              <label key={i} className={OPTION}>
                <input type="radio" name="idle" value={i} defaultChecked={i === initial.idle} className={MARK} />
                {t(`cs.brand.idle.${i}`)}
              </label>
            ))}
          </fieldset>
        </section>

        <section className={CV3.card} aria-labelledby="brand-packs">
          <h2 id="brand-packs" className={CV3.h2}>
            {t("cs.brand.packs")}
          </h2>
          <p className={HINT}>{t("cs.brand.packs.hint")}</p>
          <div role="group" aria-labelledby="brand-packs" className="flex flex-col gap-2">
            {PACKS.map((p) => (
              <label key={p} className={OPTION}>
                <input type="checkbox" name="packs" value={p} defaultChecked={initial.packs.includes(p)} className={MARK} />
                {t(`cs.pack.${p}`)}
              </label>
            ))}
          </div>
        </section>

        {note && (
          <p role="alert" className={CV3.error} data-testid="center-brand-error" data-note={note}>
            {t(`cs.brand.r.${note}`)}
          </p>
        )}
        <div className="flex flex-col gap-2">
          <SubmitButton busy="save" pending={busy} className={`${CV3.btn} self-start`} data-testid="center-brand-save">
            {t(setup ? "cs.setup.next" : "cs.brand.save")}
          </SubmitButton>
          <p className={HINT}>{t("cs.brand.save.hint")}</p>
        </div>
      </form>
      <BrandPreview name={now.name} color={now.color} idle={now.idle} hello={hello} logo={logo} />
    </div>
  );
}
