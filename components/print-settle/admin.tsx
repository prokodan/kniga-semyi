// П7: общие куски экранов «Деньги печати» и «Доплаты». Админка — по-русски, без словаря.
import Link from "next/link";
import type { ReactNode } from "react";
import { Confirm } from "@/components/admin/Confirm";
import { Badge, btnGhostCls } from "@/components/admin/ui";
import type { FormAction } from "@/components/ui/form";
import { formatKzt } from "@/lib/payments/plans";
import type { Surcharge } from "@/lib/print/settle";
import { dayName, sumIn } from "@/lib/print/settle/show";

export function Fact({ name, strong = false, children }: { name: string; strong?: boolean; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line py-2 last:border-b-0">
      <dt className="text-ink-soft">{name}</dt>
      <dd className={`text-right text-ink tabular-nums ${strong ? "font-bold" : "font-medium"}`}>{children}</dd>
    </div>
  );
}

/** Код старше 10 минут: говорим до нажатия, а не после. */
export function NeedCode({ next, fresh, what }: { next: string; fresh: boolean; what: string }) {
  if (fresh) return null;
  return (
    <div className="flex flex-col items-start gap-3 rounded-card border border-line bg-paper-deep p-4" data-testid="need-code">
      <p className="text-base text-ink">Смотреть можно сейчас. {what}, войдите кодом с почты ещё раз: он действует 10 минут.</p>
      <Link href={`/login?next=${encodeURIComponent(next)}`} className={btnGhostCls}>
        Войти кодом
      </Link>
    </div>
  );
}

const STATUS = {
  asked: { word: "Ждёт ответа", tone: "near" },
  accepted: { word: "Согласована", tone: "ok" },
  declined: { word: "Отклонена", tone: "off" },
  withdrawn: { word: "Снята", tone: "off" },
} as const;

export function SurchargeCard({ s, partner, fresh, action, back }: { s: Surcharge; partner: string; fresh: boolean; action: FormAction; back: string }) {
  const { word, tone } = STATUS[s.status];
  const money = sumIn(s.amount, s.currency, "ru");
  const kzt = s.currency === "KZT" ? null : s.amountKzt ? `по курсу дня просьбы ${formatKzt(s.amountKzt)}` : "курса на день просьбы нет, в нашу прибыль не попадёт";
  const fields = { id: s.id, back };
  return (
    <li className="flex flex-col gap-2 border-b border-line py-4 last:border-b-0" data-surcharge={s.status} data-order={s.number}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium text-ink">Заказ № {s.number ?? "—"}</span>
        <Badge tone={tone}>{word}</Badge>
      </div>
      <p className="text-ink">
        <span className="text-lg font-bold tabular-nums">{money}</span>
        {kzt ? <span className="block text-sm text-ink-soft">{kzt}</span> : null}
      </p>
      <p className="break-words whitespace-pre-line text-ink">{s.reason}</p>
      <p className="text-sm text-ink-soft">
        {partner} · просьба от {dayName(s.createdAt, "ru")}
        {s.decidedAt ? `, ответ ${dayName(s.decidedAt, "ru")}` : ""}
      </p>
      {s.status === "asked" && fresh ? (
        <div className="flex flex-wrap items-start gap-3">
          <Confirm
            action={action}
            fields={{ ...fields, accept: "1" }}
            label="Согласиться"
            yes="Да, согласиться"
            busy="save"
            testId="surcharge-accept"
            question={<p>Добавим {money} к выплате типографии. Для семьи цена не изменится, наша прибыль станет меньше. Отменить нельзя.</p>}
          />
          <Confirm action={action} fields={{ ...fields, accept: "0" }} label="Отклонить" yes="Да, отклонить" busy="save" testId="surcharge-decline" question={<p>Типография получит письмо, что доплаты не будет. До начала печати она может попросить ещё раз.</p>} />
        </div>
      ) : null}
    </li>
  );
}
