"use client";
// Ц3 (docs/v3/CENTERS.md §12.4, угроза У16): загрузка логотипа. Размер подсказываем сразу, до отправки; настоящую проверку — по байтам, с
// перекодированием — делает сервер (lib/centers/brand-write.ts).
import { useState } from "react";
import { uploadLogoAction } from "@/app/center/settings/brand/actions";
import { CV3 } from "@/components/center/v3";
import { SubmitButton } from "@/components/ui/form";
import { useT } from "@/lib/i18n/client";
import { useKept } from "./useKept";

export function LogoForm({ max, setup }: { max: number; setup: boolean }) {
  const { t } = useT();
  const { note, busy, form } = useKept(uploadLogoAction);
  const [big, setBig] = useState(false);
  const error = big ? "logo_big" : note;
  return (
    <form {...form} className="flex flex-col gap-3" data-testid="center-logo-form">
      {setup && <input type="hidden" name="setup" value="1" />}
      <label className="flex flex-col gap-2 text-walnut">
        {t("cs.brand.logo.pick")}
        <input
          name="logo"
          type="file"
          required
          accept="image/png,image/jpeg"
          onChange={(e) => setBig((e.target.files?.[0]?.size ?? 0) > max)}
          className={`${CV3.input} py-2 file:mr-3 file:py-1 file:rounded-button file:border-0 file:bg-linen file:px-3 file:text-walnut`}
        />
      </label>
      {error && (
        <p role="alert" className={CV3.error} data-testid="center-logo-error" data-note={error}>
          {t(`cs.brand.r.${error}`)}
        </p>
      )}
      <SubmitButton busy="send" pending={busy} disabled={big} className={`${CV3.ghost} self-start`}>
        {t("cs.brand.logo.send")}
      </SubmitButton>
      <p className="text-body-v3 text-ink-soft">{t("cs.brand.logo.hint")}</p>
    </form>
  );
}
