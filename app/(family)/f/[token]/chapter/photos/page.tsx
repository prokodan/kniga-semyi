// Ф1 (#2166, флаг book_photos_v1): «Фото книги» — все места фото версии книги (lib/photos/slots.ts): главы, у «Полной» ещё «Внуки спрашивают» и
// «Голоса семьи». Вход — со страницы главы. Без флага страницы нет. Только экраны v3: у прежнего вида блока фото нет.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AccountNav } from "@/components/account-nav/AccountNav";
import { BookShellV3 } from "@/components/book/v3/BookShellV3";
import { BOOK_V3 } from "@/components/book/v3/classes";
import { PhotoBlock } from "@/components/photos/PhotoBlock";
import { ClientFamily } from "@/app/_ui/ClientFamily";
import { canWriteHere } from "@/lib/authz/server";
import { loadBookView } from "@/lib/book/view/load";
import { getFamilyByToken } from "@/lib/db/access";
import { designV3For } from "@/lib/flags/preview";
import { getLocale, getT } from "@/lib/i18n/server";
import { shortFamilyId } from "@/lib/observability/scrub";
import { bookPhotosView } from "@/lib/photos/page";
import { photosOnFor } from "@/lib/photos/server";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { LinkNotFound } from "../../../../_ui/LinkNotFound";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("ph.book.meta"), robots: { index: false, follow: false } };
}

const SECTION_TITLE = { grandkids_ask: "ph.slot.grandkids_ask", family_voices: "ph.slot.family_voices" } as const;

export default async function BookPhotosRoute({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  await toFamilyRegion(token, `/f/${token}/chapter/photos`);
  const fv = await getFamilyByToken(token);
  if (!fv) return <LinkNotFound token={token} />;
  if (!photosOnFor(fv.family) || !(await designV3For(fv.family))) notFound();
  const { t } = await getT();
  const canWrite = await canWriteHere(token, fv.family.id);
  const view = await loadBookView(fv.family.id, { audience: "family", family: fv, locale: await getLocale() });
  const book = view ? await bookPhotosView(fv.family, view) : null;
  if (!view || !book) notFound();

  return (
    <BookShellV3 nav={<AccountNav family={fv.family} token={token} />}>
      <ClientFamily id={shortFamilyId(fv.family.id)} />
      <main data-testid="book-photos" className={BOOK_V3.main}>
        {view.hrefs.hub ? (
          <nav className={BOOK_V3.topbar}>
            <Link href={view.hrefs.hub} className={BOOK_V3.back}>
              {t("ph.book.back")}
            </Link>
          </nav>
        ) : null}
        <header className="flex flex-col gap-3">
          <p data-testid="photos-count" className={BOOK_V3.eyebrowSeal}>
            {t("ph.count", { n: book.filled, max: book.slots.length })}
          </p>
          <h1 className={BOOK_V3.h1}>{t("ph.book.title")}</h1>
          <p className={BOOK_V3.soft}>{t("ph.book.lead")}</p>
        </header>
        {book.slots.map((s) => {
          const title = s.section?.ru ?? (s.slot in SECTION_TITLE ? t(SECTION_TITLE[s.slot as keyof typeof SECTION_TITLE]) : null);
          if (!title) return null;
          if (s.ready || s.photos.length) return <PhotoBlock key={s.slot} token={token} slot={s.slot} photos={s.photos} canEdit={canWrite} chapter={title} title={title} />;
          return (
            <section key={s.slot} aria-label={title} data-testid="photo-later" data-slot={s.slot} className={BOOK_V3.card}>
              <h2 className={BOOK_V3.h3}>{title}</h2>
              <p className={BOOK_V3.hint}>{t(canWrite ? "ph.book.later" : "ph.book.none")}</p>
            </section>
          );
        })}
      </main>
    </BookShellV3>
  );
}
