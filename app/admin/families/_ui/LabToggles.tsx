"use client";
// Блок «Флаги семьи» карточки /admin/families. #1781: ≈ 40 кнопок × 30 карточек. У каждой кнопки была своя SubmitButton (состояние, таймер
// «дольше обычного»), и нажатие одного флага перерисовывало их все — на слабом телефоне 3 с и больше. Теперь ожидание и отказ — одни на форму,
// кнопки простые, а карточка, у которой флаги не изменились, не перерисовывается вовсе: свойства — строки, их дёшево сравнить.
// Кнопки остаются в HTML: нажатая до загрузки скриптов (#1250) отправляет форму сама.
import { memo, useContext, useState } from "react";
import { useFormStatus } from "react-dom";
import { ActionForm, SlowNote, type FormAction } from "@/components/ui/form";
import { FormFailContext } from "@/components/ui/form/context";
import { useT } from "@/lib/i18n/client";

export interface LabTogglesProps {
  family: string;
  returnTo: string;
  /** Имена через пробел: все флаги, у которых есть кнопка / включённые семье / выключенные семье поверх окружения («!имя») */
  names: string;
  on: string;
  blocked: string;
  open: boolean;
  action: FormAction;
}

const list = (s: string) => s.split(" ").filter(Boolean);

/** Действие сервера приходит с каждым ответом новой функцией, но оно одно и то же — его не сравниваем. */
export function sameLabs(a: LabTogglesProps, b: LabTogglesProps): boolean {
  return a.family === b.family && a.returnTo === b.returnTo && a.names === b.names && a.on === b.on && a.blocked === b.blocked && a.open === b.open;
}

function look(name: string, on: boolean, blocked: boolean): { value: string; text: string; cls: string } {
  if (on) return { value: `off:${name}`, text: `✓ ${name} — выключить семье`, cls: "border-ink bg-ink text-paper" };
  if (blocked) return { value: `clear:${name}`, text: `⊘ ${name} — выключен семье, снять запрет`, cls: "border-dashed border-line bg-paper-deep text-ink-soft" };
  return { value: `on:${name}`, text: `${name} — включить семье`, cls: "border-line bg-paper text-ink" };
}

/** Кнопки одной формы: пока идёт отправка, все серые, нажатая говорит «Сохраняем…» и не меняет ширину. */
function LabButtons({ names, on, blocked }: Pick<LabTogglesProps, "names" | "on" | "blocked">) {
  const { t } = useT();
  const { pending, data } = useFormStatus();
  const failed = useContext(FormFailContext) !== null;
  const [pressed, setPressed] = useState<{ value: string; width: number }>();
  const onSet = new Set(list(on));
  const blockedSet = new Set(list(blocked));
  const sent = pending ? data?.get("lab") : null;
  return (
    <>
      <SlowNote busy={pending} />
      {list(names).map((n) => {
        const { value, text, cls } = look(n, onSet.has(n), blockedSet.has(n));
        const mine = sent === value;
        return (
          <button
            key={n}
            type="submit"
            name="lab"
            value={value}
            disabled={pending}
            aria-busy={mine || undefined}
            style={mine && pressed?.value === value ? { minWidth: pressed.width } : undefined}
            onClick={(e) => setPressed({ value, width: e.currentTarget.offsetWidth })}
            className={`flex min-h-12 items-center rounded-button border px-4 text-sm disabled:opacity-50 ${cls}`}
          >
            {mine ? t("act.busy.save") : failed && !pending && pressed?.value === value ? t("act.again") : text}
          </button>
        );
      })}
    </>
  );
}

export const LabToggles = memo(function LabToggles({ family, returnTo, names, on, blocked, open, action }: LabTogglesProps) {
  return (
    <details className="disclosure text-sm" data-labs={family} open={open || undefined}>
      <summary className="flex min-h-12 cursor-pointer items-center underline-offset-4 hover:underline">
        Флаги семьи · включено {list(on).length} из {list(names).length}
      </summary>
      <ActionForm action={action} className="disclosure-body flex flex-wrap gap-2">
        <input type="hidden" name="family" value={family} />
        <input type="hidden" name="return" value={returnTo} />
        <LabButtons names={names} on={on} blocked={blocked} />
      </ActionForm>
    </details>
  );
}, sameLabs);
