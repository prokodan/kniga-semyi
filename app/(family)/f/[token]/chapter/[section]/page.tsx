// U1 (#770): страница раздела книги /f/<токен>/chapter/<раздел> — глава целиком (языки, эпиграф,
// «Послушать главу») и исходные рассказы ниже, или раздел рассказами; куски из других рассказов — текстом. Внизу
// «← Оглавление» (к прежнему месту прокрутки) и «Следующая глава →».
// Чат T: глава раздела собирается или обновляется — «Собираем главу…» с этапами, опрос раз в 5 с.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionPage, type SectionFast } from "@/components/book/SectionPage";
import { flag } from "@/lib/flags";
import { loadFastView } from "@/lib/book/assemble/refresh";
import { familyBookLangs } from "@/lib/pipeline/book-langs";
import { canWriteHere } from "@/lib/authz/server";
import { pageCapabilities } from "@/lib/book/view/capabilities";
import { nextSection, sectionByKey } from "@/lib/book/view/build";
import { loadBookView } from "@/lib/book/view/load";
import { getDbOrNullFor } from "@/lib/db";
import { familyRegion } from "@/lib/db/region-scope";
import { getFamilyByToken } from "@/lib/db/access";
import { LinkNotFound } from "../../../../_ui/LinkNotFound";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { shortFamilyId } from "@/lib/observability/scrub";
import { ClientFamily } from "@/app/_ui/ClientFamily";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Глава · Книга семьи", robots: { index: false, follow: false } };

export default async function SectionRoute({ params }: { params: Promise<{ token: string; section: string }> }) {
  const { token, section: key } = await params;
  await toFamilyRegion(token, `/f/${token}/chapter/${encodeURIComponent(key)}`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const fv = await getFamilyByToken(token);
  if (!fv) return <LinkNotFound token={token} />;
  const canWrite = await canWriteHere(token, fv.family.id); // А5-2 (#1108, флаг accounts_v1): читатель — без «поправить» и «Продолжить запись»
  const view = await loadBookView(fv.family.id, { audience: "family", family: fv });
  const section = view ? sectionByKey(view, key) : null;
  if (!view || !section) notFound();
  // чат T: глава собирается / обновляется — карточка с этапами и опросом статуса
  let fast: SectionFast | null = null;
  const db = getDbOrNullFor(familyRegion());
  if (db && section.block && view.storyteller) {
    const multi = familyBookLangs(fv.family).length > 1; // Ф1: «переводим» — только у книги на нескольких языках
    fast = {
      token,
      view: await loadFastView(db, { familyId: fv.family.id, storytellerId: view.storyteller.id, block: section.block }, { multi }),
      multi,
      pollBackoff: flag("poll_backoff", { familyId: fv.family.id, labs: fv.family.labs ?? null }),
    };
  }
  return (
    <>
      <ClientFamily id={shortFamilyId(fv.family.id)} />
      <SectionPage view={view} section={section} caps={pageCapabilities(canWrite)} next={nextSection(view, key)} fast={fast} />
    </>
  );
}
