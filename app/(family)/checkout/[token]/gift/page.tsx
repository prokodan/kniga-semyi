import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { payGate } from "@/lib/authz/server";
import { getFamilyByToken } from "@/lib/db/access";
import { promoFromCookie, promoFromInput, promoOn } from "@/lib/payments/promo/server";
import { currentAccount } from "@/lib/auth/server";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { OwnerPaysPage } from "../../../_ui/OwnerPays";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { FamilyScreen } from "@/components/ui/v3/FamilyScreen";
import { AccountNav } from "@/components/account-nav/AccountNav";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import { designV3For } from "@/lib/flags/preview";
import { GiftForm, type GiftBook } from "./GiftForm";
import { memberLinkToken } from "@/lib/db/access";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("pay.gift.meta"), robots: { index: false, follow: false } };
}

// /checkout/<token>/gift — Л1f (флаг promo_v1): «Активировать подарок». Код подарка → что дарят → «Активировать» → заказ на
// 0 ₸ без оплаты (orders + права + чек). Подарок активирует владелец книги, вошедший по почте (100 % — только аккаунту с
// подтверждённой почтой); без входа — ссылка «Войти» с возвратом сюда.
export default async function GiftPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ promo?: string | string[] }> }) {
  const { token } = await params;
  await toFamilyRegion(token, `/checkout/${token}/gift`);
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  if (!promoOn({ familyId: view.family.id, labs: view.family.labs })) notFound();
  const gate = await payGate(token, view.family.id);
  if (!gate.ok) return <OwnerPaysPage token={token} name={view.family.name} masked={gate.masked} next={`/checkout/${token}/gift`} />;
  const sp = await searchParams;
  const initial = promoFromInput(sp.promo) ?? (await promoFromCookie());
  const me = await currentAccount().catch(() => null);
  const signedIn = Boolean(me);
  // #1293 (Л2d, решение Данила 16.12): у аккаунта несколько книг — выбор книги для подарка; одна — как раньше («для этой книги»)
  const books = me ? await giftBooks(me, { id: view.family.id, name: view.family.name, token }).catch(() => []) : [];
  const v3 = await designV3For(view.family);
  const { t } = await getT();
  const here = `/checkout/${token}/gift${initial ? `?promo=${encodeURIComponent(initial)}` : ""}`;

  const body = (
    <>
      <p className="text-ink-soft">
        {books.length > 1
          ? t("pay.gift.leadMany")
          : t("pay.gift.leadOne", { name: view.family.name })}
      </p>
      {!signedIn && (
        <p className={v3 ? SHOP_V3.note : "rounded-card border border-gold/50 bg-paper-deep p-4 text-ink-soft"}>
          {t("pay.gift.signIn")}{" "}
          <Link href={`/login?next=${encodeURIComponent(here)}`} className="text-ink underline underline-offset-4">
            {t("pay.gift.signInLink")}
          </Link>
        </p>
      )}
      <GiftForm token={token} v3={v3} {...(initial ? { initial } : {})} {...(books.length > 1 ? { books } : {})} />
      <Link href={`/checkout/${token}`} className={v3 ? SHOP_V3.back : "text-center text-ink-soft underline underline-offset-4"}>
        {t("pay.gift.back")}
      </Link>
    </>
  );

  if (v3) {
    return (
      <FamilyScreen nav={<AccountNav family={view.family} token={token} />} eyebrow={t("pay.gift.eyebrow")} title={t("pay.gift.title")}>
        {body}
      </FamilyScreen>
    );
  }
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <p className="text-sm tracking-widest text-muted uppercase">{t("pay.gift.eyebrow")}</p>
      <h1 className="font-serif text-3xl leading-tight">{t("pay.gift.title")}</h1>
      {body}
    </main>
  );
}

/**
 * #1293: книги аккаунта, для которых он может активировать подарок (владелец — право «pay»; ручка /api/checkout/gift всё равно
 * проверяет requireFamily(token, "pay")). Книга этой ссылки — первой (выбрана сразу); у остальных — личная ссылка участника.
 * Книга без ссылки участника в список не попадает. Сбой — пусто (экран как раньше: подарок для этой книги).
 */
async function giftBooks(
  me: NonNullable<Awaited<ReturnType<typeof currentAccount>>>,
  here: { id: string; name: string; token: string },
): Promise<GiftBook[]> {
  const mine = (await me.service.myFamilies(me.accountId)).filter((b) => b.role === "owner" && b.family_id !== here.id);
  const others = await Promise.all(
    mine.map(async (b) => {
      const t = await memberLinkToken(b.family_id, me.accountId).catch(() => null);
      return t ? { token: t, name: b.name } : null;
    }),
  );
  return [{ token: here.token, name: here.name }, ...others.filter((b): b is GiftBook => b !== null)];
}
