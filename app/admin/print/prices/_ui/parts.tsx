// П3 (#2163): общие куски админки печати — поле с подсказкой, строка «название — значение», журнал, просьба о свежем коде.
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { btnGhostCls, fmtTime, inputCls } from "@/components/admin/ui";
import type { LogLine } from "@/lib/print/admin/store";
import { logRef, logWord } from "@/lib/print/admin/words";

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="text-base font-medium text-ink">{label}</span>
      {children}
      {hint ? <span className="text-sm text-muted">{hint}</span> : null}
    </label>
  );
}

/** Число: телефон открывает цифры, пробелы и запятую принимает сервер (lib/print/admin/forms). */
export function NumberField({ label, hint, name, value, ...rest }: { label: string; hint?: ReactNode; name: string; value?: number | string | null } & Omit<ComponentProps<"input">, "value">) {
  return (
    <Field label={label} hint={hint}>
      <input name={name} defaultValue={value === null || value === undefined ? "" : String(value).replace(".", ",")} inputMode="decimal" autoComplete="off" className={`${inputCls} tabular-nums`} {...rest} />
    </Field>
  );
}

export function Fact({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line py-2 last:border-b-0">
      <dt className="text-ink-soft">{name}</dt>
      <dd className="text-right font-medium text-ink tabular-nums">{children}</dd>
    </div>
  );
}

/** Код старше 10 минут: говорим до заполнения полей, а не после. Новая вкладка — чтобы введённое не пропало. */
export function FreshNote({ next, fresh }: { next: string; fresh: boolean }) {
  if (fresh) return null;
  return (
    <div className="flex flex-col items-start gap-3 rounded-card border border-line bg-paper-deep p-4" data-testid="need-code">
      <p className="text-base text-ink">Смотреть и считать можно сейчас. Чтобы изменить цену, войдите кодом с почты ещё раз: он действует 10 минут.</p>
      <Link href={`/login?next=${encodeURIComponent(next)}`} target="_blank" className={btnGhostCls}>
        Войти кодом
      </Link>
    </div>
  );
}

export function Journal({ lines, who, names }: { lines: readonly LogLine[] | null; who: (side: string, actor: string | null) => string; names?: ReadonlyMap<string, string> }) {
  if (!lines) return <p className="text-ink-soft">Журнал сейчас не прочитать. Обновите страницу.</p>;
  if (!lines.length) return <p className="text-ink-soft">Записей пока нет. Здесь появится каждое изменение: что сделали, кто и когда.</p>;
  return (
    <ul className="flex flex-col" data-testid="print-journal">
      {lines.map((l) => {
        const ref = logRef(l.action, l.ref);
        const name = l.partnerId ? names?.get(l.partnerId) : undefined;
        return (
          <li key={l.id} className="flex flex-col border-b border-line py-2 last:border-b-0" data-log={l.action}>
            <span className="text-ink">
              {logWord(l.action)}
              {ref ? `: ${ref}` : ""}
            </span>
            <span className="text-sm text-muted">
              {fmtTime(l.at)}, {who(l.side, l.actor)}
              {name ? `, «${name}»` : ""}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
