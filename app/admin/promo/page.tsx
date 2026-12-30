// /admin/promo — Л1f (16.12): промокоды. Сверху 4 цифры: выдано, активировано, ₸ скидки, выручка семей, пришедших с кодом
// (докупки — оплаченные заказы этих семей после заказа с кодом). Ниже — «Новая кампания», список кампаний (статус, X из N,
// бюджет, «Выключить», «Скопировать ссылку»), внутри кампании — коды, активации и пометки «много активаций с одного
// устройства». Только сотрудники (lib/authz: просмотр — service_view, изменения — service_manage). Без ПД: семья и заказ — 8
// знаков id, почта и устройство — только «привязан» / хэш. Флаг не нужен: внутренний инструмент (семьи видят коды за promo_v1).
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge, Notice, Section, btnGhostCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { requireActor, STAFF_VIEW } from "@/lib/authz/server";
import { promoStore } from "@/lib/db/promo";
import { SKUS } from "@/lib/payments/catalog";
import { formatKzt } from "@/lib/payments/plans";
import { DEVICE_FLAG_AT, discountLabel, PROMO_GROUPS, type PromoCampaign, type PromoCode } from "@/lib/payments/promo/core";
import { promoLink, promoWhat } from "@/lib/payments/promo/server";
import { serverPayments } from "@/lib/payments/server";
import { isPaidStatus, netPaidKzt } from "@/lib/payments/store";
import { CopyLink } from "./CopyLink";
import { CreateForm } from "./CreateForm";
import { toggleCampaignAction, toggleCodeAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Промокоды · админка · Книга семьи", robots: { index: false, follow: false } };

type Search = Promise<Record<string, string | string[] | undefined>>;

const id8 = (id: string | null | undefined) => (id ? id.replace(/-/g, "").slice(0, 8) : "—");
const when = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("ru-RU", { timeZone: "Asia/Almaty", day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—";
const KIND_RU: Record<PromoCampaign["kind"], string> = { campaign: "кампания", personal: "личные", gift: "подарок" };
const STATUS_RU = { reserved: "бронь", consumed: "оплачено", released: "погасла" } as const;

function statusOf(c: PromoCampaign, now: Date): { tone: "ok" | "off" | "over" | "near"; text: string } {
  if (!c.active) return { tone: "off", text: "выключена" };
  if (c.ends_at && new Date(c.ends_at) <= now) return { tone: "over", text: "срок вышел" };
  if (c.budget_kzt !== null && c.budget_used_kzt >= c.budget_kzt) return { tone: "over", text: "бюджет исчерпан" };
  if (c.ends_at && new Date(c.ends_at).getTime() - now.getTime() < 3 * 86_400_000) return { tone: "near", text: "скоро кончится" };
  return { tone: "ok", text: "действует" };
}

/** Выручка семей, пришедших с кодом: их оплаченные заказы ПОСЛЕ заказа с кодом (без самого заказа с кодом), за вычетом возвратов. */
async function followUpRevenue(families: { family_id: string; since: string; order_id: string | null }[]): Promise<number> {
  const store = serverPayments().store;
  const first = new Map<string, { since: string; orders: Set<string> }>();
  for (const f of families) {
    const e = first.get(f.family_id) ?? { since: f.since, orders: new Set<string>() };
    if (f.since < e.since) e.since = f.since;
    if (f.order_id) e.orders.add(f.order_id);
    first.set(f.family_id, e);
  }
  let sum = 0;
  for (const [familyId, e] of first) {
    const orders = await store.ordersOf(familyId).catch(() => []);
    for (const o of orders) {
      if (!isPaidStatus(o.status) || o.mode !== "live" || e.orders.has(o.id)) continue;
      if (new Date(o.paid_at ?? o.created_at).getTime() > new Date(e.since).getTime()) sum += netPaidKzt(o);
    }
  }
  return sum;
}

function usesOf(codes: PromoCode[]): { used: number; max: number | null } {
  const used = codes.reduce((s, c) => s + c.uses, 0);
  const max = codes.some((c) => c.max_uses === null) ? null : codes.reduce((s, c) => s + (c.max_uses ?? 0), 0);
  return { used, max };
}

export default async function PromoAdminPage({ searchParams }: { searchParams: Search }) {
  try {
    await requireActor("staff", STAFF_VIEW);
  } catch {
    redirect("/admin");
  }
  const sp = await searchParams;
  const okMsg = typeof sp.ok === "string" ? sp.ok : null;
  const errMsg = typeof sp.err === "string" ? sp.err : null;
  const open = typeof sp.c === "string" && /^[0-9a-f-]{36}$/.test(sp.c) ? sp.c : null;
  const store = promoStore();
  const now = new Date();

  const header = (
    <header className="flex min-h-14 items-center justify-between gap-3 border-b border-line pb-3">
      <div>
        <p className="text-xs tracking-widest text-muted uppercase">Книга семьи · админка</p>
        <h1 className="font-serif text-2xl">Промокоды</h1>
      </div>
    </header>
  );

  if (!store) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-4 px-4 py-6 sm:px-6">
        {header}
        <Notice tone="err">База не настроена (DATABASE_URL) или миграция промокодов ещё не применена.</Notice>
      </main>
    );
  }

  await store.sweepExpired(now.toISOString(), 200).catch(() => 0);
  const [stats, campaigns, flags] = await Promise.all([store.stats(300), store.listCampaigns(100), store.deviceFlags(DEVICE_FLAG_AT)]);
  const revenue = await followUpRevenue(stats.families);
  const codesBy = new Map(await Promise.all(campaigns.map(async (c) => [c.id, await store.codesOf(c.id, open === c.id ? 500 : 50)] as const)));
  const detail = open ? campaigns.find((c) => c.id === open) ?? null : null;
  const redemptions = detail ? await store.redemptionsOf(detail.id, 200) : [];
  const flagged = new Set(flags.map((f) => f.device_hash));

  const tiles = [
    { label: "Выдано кодов", value: String(stats.issued) },
    { label: "Активировано", value: String(stats.activated) },
    { label: "Скидка, ₸", value: formatKzt(stats.discountKzt) },
    { label: "Докупки семей с кодом", value: formatKzt(revenue) },
  ];
  const gifts = SKUS.filter((s) => s.status === "sellable" && (s.kind === "book" || s.kind === "print" || s.id === "extra.tale2")).map((s) => ({
    id: s.id,
    title: `${s.kind === "print" ? "Печать" : s.kind === "book" ? "Цифровая" : "Доп"} · ${s.title}`,
    print: s.kind === "print",
  }));

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-4 px-4 py-6 sm:px-6">
      {header}
      {okMsg ? <Notice tone="ok">{okMsg}</Notice> : null}
      {errMsg ? <Notice tone="err">{errMsg}</Notice> : null}

      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4" data-testid="promo-tiles">
        {tiles.map((t) => (
          <div key={t.label} className="flex flex-col gap-1 rounded-card border border-line bg-paper p-4">
            <dt className="text-sm text-muted">{t.label}</dt>
            <dd className="font-serif text-2xl">{t.value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-muted">
        Докупки — живые оплаты семей после заказа с кодом (сам заказ с кодом не в счёт, возвраты вычтены). Семьи с кодом — до 300 последних.
      </p>

      <Section title="Новая кампания" hint="Умолчания: кампания — 50 использований и 30 дней; личный код и подарок — одно использование. На позицию — одна лучшая скидка, промокод не складывается.">
        <CreateForm groups={PROMO_GROUPS} gifts={gifts} />
      </Section>

      <Section title="Кампании" hint="X из N — использований кодов (брони и оплаченные) из лимита. «Выключить» гасит все коды кампании.">
        {campaigns.length === 0 ? <p className="text-ink-soft">Кампаний пока нет.</p> : null}
        <ul className="flex flex-col gap-2" data-testid="promo-campaigns">
          {campaigns.map((c) => {
            const codes = codesBy.get(c.id) ?? [];
            const u = usesOf(codes);
            const st = statusOf(c, now);
            const pub = codes.find((x) => x.code_text);
            return (
              <li key={c.id} className="flex flex-col gap-2 rounded-card border border-line bg-paper p-4" data-testid="promo-campaign">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <Link href={`/admin/promo?c=${c.id}#detail`} className="font-semibold underline underline-offset-4">
                    {c.title}
                  </Link>
                  <Badge tone={st.tone}>{st.text}</Badge>
                </div>
                <p className="text-sm text-ink-soft">
                  {KIND_RU[c.kind]} · {discountLabel(c)} · {promoWhat(c)}
                  {c.first_purchase_only ? " · только первая покупка" : ""}
                  {c.allow_free_print ? " · 100 % на печать разрешены" : ""}
                </p>
                <p className="text-sm">
                  Использовано: <strong>{u.used}</strong> из {u.max ?? "∞"} · кодов: {codes.length}
                  {c.budget_kzt !== null ? ` · бюджет: ${formatKzt(c.budget_used_kzt)} из ${formatKzt(c.budget_kzt)}` : ""}
                  {c.ends_at ? ` · до ${when(c.ends_at)}` : " · без срока"}
                </p>
                <div className="flex flex-wrap gap-2">
                  {pub?.code_text ? (
                    <>
                      <span className="flex min-h-12 items-center font-mono">{pub.code_text}</span>
                      <CopyLink href={promoLink(pub.code_text)} />
                    </>
                  ) : null}
                  <ActionForm action={toggleCampaignAction}>
                    <input type="hidden" name="id" value={c.id} />
                    <input type="hidden" name="on" value={c.active ? "0" : "1"} />
                    {detail?.id === c.id ? <input type="hidden" name="return" value="detail" /> : null}
                    <SubmitButton busy="save" className={btnGhostCls}>
                      {c.active ? "Выключить" : "Включить"}
                    </SubmitButton>
                  </ActionForm>
                </div>
              </li>
            );
          })}
        </ul>
      </Section>

      {detail ? (
        <Section id="detail" title={`Кампания «${detail.title}»`} hint="Коды (личные — только хэш, сам код показывался один раз), активации и пометки устройств.">
          <h3 className="font-semibold">Коды</h3>
          <ul className="flex flex-col gap-1">
            {(codesBy.get(detail.id) ?? []).map((k) => (
              <li key={k.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-2 text-sm">
                <span>
                  {k.code_text ? <span className="font-mono">{k.code_text}</span> : <span className="text-muted">личный · {id8(k.id)}</span>}
                  {" · "}
                  {k.uses} из {k.max_uses ?? "∞"}
                  {k.email_hash ? " · привязан к почте" : ""}
                  {k.holder_hash ? " · выдан носителю (Н2)" : ""}
                  {k.active ? "" : " · выключен"}
                </span>
                <ActionForm action={toggleCodeAction}>
                  <input type="hidden" name="id" value={k.id} />
                  <input type="hidden" name="campaign" value={detail.id} />
                  <input type="hidden" name="on" value={k.active ? "0" : "1"} />
                  <SubmitButton busy="save" className={btnGhostCls}>
                    {k.active ? "Выключить код" : "Включить код"}
                  </SubmitButton>
                </ActionForm>
              </li>
            ))}
          </ul>
          <h3 className="font-semibold">Активации</h3>
          {redemptions.length === 0 ? <p className="text-ink-soft">Активаций пока нет.</p> : null}
          <ul className="flex flex-col gap-1" data-testid="promo-redemptions">
            {redemptions.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-2 text-sm">
                <span>
                  {when(r.consumed_at ?? r.reserved_at)} · {STATUS_RU[r.status]} · книга <span className="font-mono">{id8(r.family_id)}</span> · заказ{" "}
                  <span className="font-mono">{id8(r.order_id)}</span> · −{formatKzt(r.discount_kzt)}
                </span>
                {r.device_hash && flagged.has(r.device_hash) ? <Badge tone="near">много активаций с устройства</Badge> : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section title="Пометки" hint={`Устройства, с которых коды активированы для ${DEVICE_FLAG_AT} и больше разных книг (брони и оплаченные). Устройство — хэш cookie, без связи с человеком.`}>
        {flags.length === 0 ? <p className="text-ink-soft">Подозрительных устройств нет.</p> : null}
        <ul className="flex flex-col gap-1">
          {flags.map((f) => (
            <li key={f.device_hash} className="text-sm">
              <span className="font-mono">{f.device_hash.slice(0, 8)}</span> · книг: {f.families} · последняя: {when(f.last_at)}
            </li>
          ))}
        </ul>
      </Section>

    </main>
  );
}
