// П3 (docs/v3/PRINT.md §5, флаг print_partners_v1): партнёры — кто печатает, где, в каком состоянии. Завести нового. Карточка — [id]/page.tsx.
import type { Metadata } from "next";
import Link from "next/link";
import { randomUUID } from "node:crypto";
import { Badge, btnCls, inputCls, Notice, Section } from "@/components/admin/ui";
import { ActionForm, RepeatKey, SubmitButton } from "@/components/ui/form";
import { one, SuperShell, type Search } from "@/app/admin/_ui/SuperShell";
import { printAdmin } from "@/lib/db/print/admin";
import { quiet } from "@/lib/print/admin/gate";
import type { PartnerCard } from "@/lib/print/admin/store";
import { viewedPartner } from "@/lib/print/admin/view-cabinet";
import { count, country, KIND, PARTNER_STATUS } from "@/lib/print/admin/words";
import { printStaffPage } from "@/lib/print/gate";
import type { PartnerStatus } from "@/lib/print/types";
import { Field } from "../prices/_ui/parts";
import { createPartnerAction } from "./actions";
import { Viewing } from "./_ui/Viewing";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Партнёры · админка · Книга семьи", robots: { index: false, follow: false } };

const TONE = { active: "ok", draft: "info", paused: "near", closed: "off" } as const satisfies Record<PartnerStatus, string>;

const where = (c: PartnerCard): string => {
  const live = c.countries.filter((x) => x.active);
  return live.length ? live.map((x) => `${country(x.country)}, «${KIND[x.kind]}»`).join(" · ") : "Страны ещё не выбраны";
};

export default async function AdminPrintPartnersPage({ searchParams }: { searchParams: Search }) {
  await printStaffPage("print_partners");
  const [sp, cards, viewing] = await Promise.all([searchParams, quiet("партнёры", async () => (await printAdmin()?.partners()) ?? null), viewedPartner()]);
  return (
    <SuperShell title="Партнёры" ok={one(sp.ok)} err={one(sp.err)}>
      <Viewing name={viewing ? (cards?.find((c) => c.partner.id === viewing)?.partner.name ?? "партнёр") : null} />
      {!cards ? (
        <Notice tone="err">Партнёров сейчас не прочитать. Обновите страницу через минуту.</Notice>
      ) : cards.length === 0 ? (
        <Notice tone="info">Партнёров пока нет, книги печатаем сами. Заведите первого ниже: он появится черновиком и заказов не получит, пока вы его не включите.</Notice>
      ) : (
        <ul className="flex flex-col gap-3" data-testid="print-partners">
          {cards.map((c) => (
            <li key={c.partner.id} data-partner={c.partner.id}>
              <Link href={`/admin/print/partners/${c.partner.id}`} className="flex min-h-16 flex-col gap-1 rounded-card border border-line bg-paper p-4">
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-lg font-semibold text-ink">{c.partner.name}</span>
                  <Badge tone={TONE[c.partner.status]}>{PARTNER_STATUS[c.partner.status]}</Badge>
                </span>
                <span className="text-base text-ink-soft">{where(c)}</span>
                <span className="text-sm text-muted">
                  {c.openOrders ? `${count(c.openOrders, "заказ", "заказа", "заказов")} в работе` : "Заказов в работе нет"}
                  {c.members.manager ? "" : c.invites ? ", руководитель ещё не вошёл" : ", руководитель не приглашён"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Section id="new" title="Завести партнёра" hint="Партнёр начнёт черновиком: откроется кабинет и согласование цены, заказы не пойдут.">
        <ActionForm action={createPartnerAction} className="flex flex-col gap-4">
          <RepeatKey name="id" value={randomUUID()} />
          <Field label="Название" hint="Видят команда и сам партнёр. Семьи название не видят.">
            <input name="name" required maxLength={80} autoComplete="off" className={inputCls} data-testid="partner-name" />
          </Field>
          <Field label="Валюта расчётов" hint="В ней партнёр называет цену. После первого тарифа валюта не меняется.">
            <input name="currency" defaultValue="KZT" required minLength={3} maxLength={3} autoCapitalize="characters" autoComplete="off" className={inputCls} />
          </Field>
          <SubmitButton busy="create" className={btnCls} data-testid="partner-create">
            Завести партнёра
          </SubmitButton>
        </ActionForm>
      </Section>
    </SuperShell>
  );
}
