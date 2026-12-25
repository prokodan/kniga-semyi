// Ц6 (флаг centers_v1, docs/v3/CENTERS.md §8, §12.2): удалить книгу по просьбе рассказчика. Сначала — что исчезнет и когда, потом свежий код и
// галочка «попросил сам рассказчик». Тот же путь удаления, что у семьи: отсрочка, возврат, потом lib/db/family-delete.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmailCodeForm } from "@/app/(auth)/_ui/EmailCodeForm";
import { EntryV3Provider } from "@/app/_ui/EntryV3";
import { bookNumber } from "@/components/center/books/BookCard";
import { CenterShell } from "@/components/center/Shell";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { eraseOn } from "@/lib/centers/erase";
import { centerPage } from "@/lib/centers/gate";
import { loadBook } from "@/lib/centers/list";
import { DELETION_GRACE_DAYS } from "@/lib/db/cabinet/sql";
import { getT } from "@/lib/i18n/server";
import { eraseAction, keepAction } from "./actions";
import { isEraseNote, isGoodEraseNote } from "./notes";

export const dynamic = "force-dynamic";
export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getT()).t("ch.erase.title"), robots: { index: false, follow: false } });

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ErasePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ r?: string }> }) {
  const entry = await centerPage("org_erase");
  const { id } = await params;
  const b = UUID.test(id) ? await loadBook(entry.org.id, id) : null;
  if (!b || b.demo || b.hasOwner || b.status === "family" || b.status === "closed") notFound();
  const { r } = await searchParams;
  const { t, locale } = await getT();
  const on = await eraseOn(b.familyId);
  const here = `/center/books/${b.familyId}/erase`;

  return (
    <CenterShell title={t("ch.erase.title")} tab="books" demoToggle={false}>
      <nav>
        <Link href={`/center/books/${b.familyId}`} className="inline-flex min-h-12 items-center text-body-v3 text-ink-soft underline-offset-4 hover:underline">
          {t("ch.hand.back")}
        </Link>
      </nav>
      <p className="text-lg font-semibold break-words text-walnut">{b.name ?? bookNumber(b, t)}</p>
      {isEraseNote(r) ? (
        <p
          role={isGoodEraseNote(r) ? "status" : "alert"}
          className={isGoodEraseNote(r) ? "rounded-card-v3 border border-line bg-linen px-4 py-3 text-walnut" : CV3.error}
          data-testid="erase-note"
          data-note={r}
        >
          {t(`ch.erase.r.${r}`)}
        </p>
      ) : null}
      <section className={`${CV3.card} max-w-xl`} data-testid="erase" data-on={Boolean(on)}>
        <p className="text-lg text-walnut">
          {on
            ? t("ch.erase.on", { date: new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: entry.org.tz }).format(on) })
            : t("ch.erase.text", { n: DELETION_GRACE_DAYS })}
        </p>
        {on ? <p className="text-body-v3 text-ink-soft">{t("ch.erase.on.text")}</p> : null}
        {!entry.fresh ? (
          <>
            <p className="text-body-v3 text-ink-soft">{t("ch.erase.reauth")}</p>
            <EntryV3Provider>
              <EmailCodeForm purpose="reauth" next={here} />
            </EntryV3Provider>
          </>
        ) : on ? (
          <ActionForm action={keepAction}>
            <input type="hidden" name="book" value={b.familyId} />
            <SubmitButton busy="save" className={CV3.btn} data-testid="erase-keep">
              {t("ch.erase.keep")}
            </SubmitButton>
          </ActionForm>
        ) : (
          <ActionForm action={eraseAction} className="flex flex-col gap-4">
            <input type="hidden" name="book" value={b.familyId} />
            <label className="flex min-h-12 cursor-pointer items-center gap-3 text-walnut">
              <input type="checkbox" name="asked" required className="size-6 shrink-0 accent-copper" />
              {t("ch.erase.asked")}
            </label>
            <SubmitButton busy="delete" className="min-h-12 self-start rounded-button border border-danger px-5 font-semibold text-danger" data-testid="erase-yes">
              {t("ch.erase.yes")}
            </SubmitButton>
          </ActionForm>
        )}
      </section>
    </CenterShell>
  );
}
