"use client";
// #1840: согласие на запись на планшете центра — на языке экрана, теми же словами, что при начале книги (StartFlow): вопрос стоит выше, здесь
// ответ «Да, записывайте» и ссылка «Как мы храним запись». Сами документы — юридический текст, их перевод ждёт юриста.
import { legalHref } from "@/components/legal/PolicyLink";
import { useT } from "@/lib/i18n/client";
import { KV3 } from "../v3";

export function CenterConsent({ checked, onChange, from }: { checked: boolean; onChange: (v: boolean) => void; from: string }) {
  const { t } = useT();
  return (
    <div className="flex flex-col gap-4" data-testid="consent-check">
      <label className="flex min-h-16 cursor-pointer items-center gap-4 rounded-card-v3 border border-line bg-paper px-5 py-4 text-elder text-walnut has-[:checked]:border-copper">
        <input type="checkbox" name="consent" value="1" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-8 shrink-0 accent-copper" />
        <span>{t("cb.rec.yes")}</span>
      </label>
      <a href={legalHref("consent", from)} target="_blank" rel="noopener" className={`${KV3.quiet} self-start underline`}>
        {t("cb.rec.more")}
      </a>
    </div>
  );
}
