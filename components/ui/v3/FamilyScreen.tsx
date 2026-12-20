// Д3c (флаг design_v3): каркас экранов покупок семьи — /checkout и /extras. Облегчённая шапка (эмблема + «Книга семьи»,
// как на экранах входа), тёмный первый блок с заголовком и светлая часть. Действия и тексты передаёт страница — те же,
// что без флага; «назад» — прежней ссылкой.
import Link from "next/link";
import type { ReactNode } from "react";
import { Eyebrow } from "./Eyebrow";
import { SiteHeaderV3 } from "./SiteHeaderV3";

interface Props {
  title: ReactNode;
  eyebrow?: ReactNode;
  lead?: ReactNode;
  /** «← …»: адрес и подпись — те же, что без флага */
  back?: { href: string; label: string };
  /** переключатель языка в шапке — только там, где тексты экрана переведены */
  locale?: boolean;
  /** #1227: "narrow" — узкая колонка (книжка сказки читается как на телефоне и на широком экране) */
  width?: "wide" | "narrow";
  /** А-шапка (#1663, флаг account_nav): правый край шапки (<AccountNav …/>); без него шапка как раньше */
  nav?: ReactNode;
  children: ReactNode;
}

export function FamilyScreen({ title, eyebrow, lead, back, locale = false, width = "wide", nav = null, children }: Props) {
  const max = width === "narrow" ? "max-w-xl" : "max-w-4xl";
  return (
    <div className="min-h-dvh bg-paper text-body-v3 text-walnut" data-testid="family-v3" data-design="v3">
      <SiteHeaderV3 variant="family" tone="dark" locale={locale} aside={nav} />
      <div className="bg-walnut-deep text-paper" data-testid="family-v3-hero">
        {/* Д5b: отступы первого блока и светлой части — как у экранов входа (ENTRY_V3: hero pb-10 / sm:pb-16, main sm:py-12) */}
        <div className={`mx-auto flex ${max} flex-col gap-3 px-5 pt-3 pb-10 sm:px-8 sm:pt-10 sm:pb-16`}>
          {back && (
            <Link href={back.href} className="flex min-h-12 items-center self-start text-on-dark underline underline-offset-4">
              {back.label}
            </Link>
          )}
          {eyebrow && <Eyebrow tone="dark">{eyebrow}</Eyebrow>}
          <h1 className="font-display text-display-2 font-bold text-paper">{title}</h1>
          {lead && <p className="text-lead text-on-dark">{lead}</p>}
        </div>
      </div>
      <main className={`mx-auto flex ${max} flex-col gap-8 px-5 py-8 sm:px-8 sm:py-12`}>{children}</main>
    </div>
  );
}
