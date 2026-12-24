"use client";
// Ц3 (docs/v3/CENTERS.md §12.4): как оформление увидят на планшете — логотип крупно, цвет центра, приветствие, внизу «Сделано с memoroots».
// Это рисунок: кнопка в нём не нажимается.
import { CV3 } from "@/components/center/v3";
import { useT } from "@/lib/i18n/client";
import type { OrgColor, OrgIdle } from "@/lib/types";

export function BrandPreview({ name, color, idle, hello, logo }: { name: string; color: OrgColor; idle: OrgIdle; hello: string; logo: string | null }) {
  const { t } = useT();
  return (
    <section className="flex flex-col gap-3 lg:sticky lg:top-4" aria-labelledby="brand-preview">
      <h2 id="brand-preview" className={CV3.h2}>
        {t("cs.brand.preview")}
      </h2>
      <div data-org-color={color} data-testid="center-brand-preview" className="flex min-h-96 flex-col items-center gap-5 rounded-card-v3 bg-org p-6 text-center text-paper">
        <div className="flex w-full flex-1 flex-col items-center justify-center gap-5">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element -- подписанная ссылка на час, оптимизатору её не отдаём
            <img src={logo} alt="" className="max-h-40 w-auto max-w-full rounded-card-v3 bg-paper object-contain p-3" data-testid="center-brand-logo" />
          ) : null}
          <p className="font-display text-3xl leading-tight font-bold break-words">{name}</p>
          <p className="text-xl break-words">{hello}</p>
          {idle === "covers" && (
            <div aria-hidden="true" className="flex gap-3">
              {[0, 1, 2].map((i) => (
                <span key={i} className="h-20 w-14 rounded-md bg-org-soft" />
              ))}
            </div>
          )}
          <span aria-hidden="true" className="inline-flex min-h-12 items-center rounded-button bg-paper px-8 font-semibold text-org-text">
            {t("cs.brand.preview.start")}
          </span>
        </div>
        <p className="text-sm">{t("cs.brand.made")}</p>
      </div>
    </section>
  );
}
