import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { consentText } from "@/app/(family)/consent/[token]/text";
import { payGate } from "@/lib/authz/server";
import { getFamilyByToken } from "@/lib/db/access";
import { flagFor } from "@/lib/source-flag";
import { langPriceKzt } from "@/lib/payments/server";
import { addableLangs, langName, langsLocked, withAddedLang } from "@/lib/payments/langs";
import { formatKzt } from "@/lib/payments/plans";
import { effectiveBookLangs } from "@/lib/pipeline/langs";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { OwnerPaysPage } from "../../../_ui/OwnerPays";
import { AddLangForm } from "./AddLangForm";
import { cardCls } from "@/components/ui/Card";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { FamilyScreen } from "@/components/ui/v3/FamilyScreen";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import { designV3For } from "@/lib/flags/preview";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Добавить язык · Книга семьи", robots: { index: false, follow: false } };

// #306 (флаги lang_kk + lang_change): «Добавить язык» после первой готовой (бесплатной) главы — демо-оплата
// (денег нет, lib/payments) → язык в book_langs → готовые главы переводятся. Цена — 4 900 ₸ (#236); с payments_v2 — из прайса (#983).
export default async function AddLangPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ add?: string }> }) {
  const { token } = await params;
  await toFamilyRegion(token, `/checkout/${token}/lang`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const { add } = await searchParams;
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  const { family, storyteller } = view;
  // Т10 (#1098): язык докупает владелец — остальным вместо кнопки тёплый текст
  const gate = await payGate(token, family.id);
  if (!gate.ok) return <OwnerPaysPage token={token} name={family.name} masked={gate.masked} next={`/checkout/${token}/plan`} />;
  const ctx = { familyId: family.id, labs: family.labs, source: family.source };
  if (!flagFor("lang_kk", ctx) || !flagFor("lang_change", ctx)) redirect(`/f/${token}`);
  // Л2d: общий порт языков книги (Л2b-1, флаг book_any_lang) — «Добавить язык» из листа ведёт сюда и для en / uk
  const flags = { kk: true, any: flagFor("book_any_lang", ctx) };
  const current = effectiveBookLangs(family, flags);
  const lang = addableLangs(current, flags).find((l) => l === add);
  if (!lang || !langsLocked(view.stories)) redirect(`/f/${token}`);
  const name = langName(lang);
  const price = await langPriceKzt();
  const langs = withAddedLang(current, lang);

  // Д3c (флаг design_v3): те же тексты, согласие и кнопка в виде v3
  const v3 = await designV3For(family);
  const body = (
    <>
      <p className="text-ink-soft">
        Все главы книги переведём на {name} — и готовые, и будущие. Остальные языки книги остаются как есть.
      </p>
      <p className={v3 ? "flex items-baseline justify-between gap-3 rounded-card-v3 border border-line bg-paper p-6" : cardCls("deep", "md", "flex items-baseline justify-between gap-3 text-lg")}>
        <span>Ещё один язык книги</span>
        <span className={v3 ? `text-3xl ${SHOP_V3.price}` : "font-semibold whitespace-nowrap"}>{formatKzt(price)}</span>
      </p>
      <p className={v3 ? SHOP_V3.note : cardCls("paper", "md", "text-ink-soft")}>
        <strong className={v3 ? "text-walnut" : "text-ink"}>Это демонстрация оплаты.</strong> Деньги не списываются, данные карты не нужны.
      </p>
      <p className="text-ink-soft">С новым языком меняется текст согласия — прочитайте его вместе с {storyteller?.name ?? "рассказчиком"} и отметьте галочку:</p>
      <blockquote className={v3 ? "rounded-card-v3 border-l-4 border-seal bg-linen p-5 text-elder text-walnut" : "rounded-card border-l-4 border-seal bg-paper-deep p-5 text-elder text-ink"}>
        {consentText(storyteller?.name ?? "рассказчик", langs)}
      </blockquote>
      <AddLangForm v3={v3} token={token} lang={lang} name={name} price={formatKzt(price)} />
      <Link href={`/f/${token}`} className={v3 ? SHOP_V3.back : "text-center text-ink-soft underline underline-offset-4"}>
        Вернуться к книге
      </Link>
    </>
  );

  if (v3) {
    return (
      <FamilyScreen eyebrow="Языки книги · ещё один язык" title={`Добавить ${name}`}>
        {body}
      </FamilyScreen>
    );
  }

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <p className="text-sm tracking-widest text-muted uppercase">Языки книги · ещё один язык</p>
      <h1 className="font-serif text-3xl leading-tight">Добавить {name}</h1>
      {body}
    </main>
  );
}
