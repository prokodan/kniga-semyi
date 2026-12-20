// Д2d (флаг design_v3): каркас экранов входа v3 — /start, /login, /account (и его подстраницы). Облегчённая шапка
// (SiteHeaderV3 variant="family": эмблема + «Книга семьи» и язык, без разделов сайта) → тёмный первый блок с заголовком →
// светлая часть с формами (<main>). Страница выбирает каркас только при flag("design_v3"); без флага — прежняя разметка.
// Содержимое (формы, кнопки, data-testid) передаёт сама страница — то же, что без флага.
import type { ReactNode } from "react";
import Link from "next/link";
import { SiteHeaderV3 } from "@/components/ui/v3/SiteHeaderV3";
import { ENTRY_V3 } from "./entry-v3";
import { EntryV3Provider } from "./EntryV3";

interface Props {
  title: ReactNode;
  /** надзаголовок над H1 (бренд, «우리 이야기») */
  eyebrow?: ReactNode;
  /** вводный абзац под H1 */
  lead?: ReactNode;
  /** «← Мои книги»: адрес и подпись — те же, что без флага */
  back?: { href: string; label: string };
  /** ещё строки в тёмном блоке (подпись роли, почта и т. п.) */
  hero?: ReactNode;
  /** переключатель языка в шапке; в /account он ниже, во всю ширину — там шапка без него */
  locale?: boolean;
  /** А2 (#1665, флаг account_nav): правый край шапки — дверь в аккаунт (components/account-nav/AccountPageNav); нет — шапка как раньше */
  aside?: ReactNode;
  /** data-testid у <main> — тот же, что был у прежнего <main> */
  testId?: string;
  children: ReactNode;
}

export function EntryShellV3({ title, eyebrow, lead, back, hero, locale = true, aside = null, testId, children }: Props) {
  return (
    <div className={ENTRY_V3.page} data-testid="entry-v3">
      <SiteHeaderV3 variant="family" tone="dark" locale={locale} aside={aside} />
      <section className={ENTRY_V3.hero} data-testid="entry-v3-hero">
        <div className={ENTRY_V3.heroInner}>
          {back && (
            <Link href={back.href} className={ENTRY_V3.heroBack}>
              {back.label}
            </Link>
          )}
          {eyebrow && <p className={ENTRY_V3.eyebrow}>{eyebrow}</p>}
          <h1 className={ENTRY_V3.h1}>{title}</h1>
          {lead && <p className={ENTRY_V3.lead}>{lead}</p>}
          {hero}
        </div>
      </section>
      <EntryV3Provider>
        <main className={ENTRY_V3.main} data-testid={testId}>
          {children}
        </main>
      </EntryV3Provider>
    </div>
  );
}
