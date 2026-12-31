"use client";
// П2: «Новые» — взять несколько заказов сразу: отметил, нажал одну кнопку. По одному заказ принимают и в его карточке.
import { useRef, useState, type ReactNode } from "react";
import { CV3 } from "@/components/center/v3";
import { ActionForm, RepeatKey, SubmitButton, type FormAction } from "@/components/ui/form";
import { useT } from "@/lib/i18n/client";

export function PickForm({ action, repeatKey, children }: { action: FormAction; repeatKey: string; children: ReactNode }) {
  const { t } = useT();
  const box = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const [all, setAll] = useState(false);
  const boxes = () => [...(box.current?.querySelectorAll<HTMLInputElement>('input[name="pick"]') ?? [])];
  const count = () => {
    const on = boxes().filter((b) => b.checked).length;
    setN(on);
    setAll(on > 0 && on === boxes().length);
  };
  return (
    <ActionForm action={action} onChange={count} keep className="flex flex-col gap-4" data-testid="print-pick">
      <RepeatKey name="key" value={repeatKey} />
      <label className="flex min-h-12 cursor-pointer items-center gap-3 self-start text-walnut">
        <input
          type="checkbox"
          checked={all}
          className="size-6 accent-copper"
          onChange={(e) => {
            for (const b of boxes()) b.checked = e.target.checked;
            count();
          }}
        />
        {t("pp.pick.all")}
      </label>
      <div ref={box}>{children}</div>
      <div className="sticky bottom-0 -mx-4 flex flex-col gap-2 border-t border-line bg-paper px-4 py-3 sm:mx-0 sm:px-0">
        <SubmitButton busy="save" disabled={n === 0} className={`${CV3.btn} self-start`} data-testid="print-pick-go">
          {t("pp.pick.accept", { n })}
        </SubmitButton>
      </div>
    </ActionForm>
  );
}
