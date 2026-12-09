// U1 (#770, флаг book_nav): страница раздела книги /f/<токен>/chapter/<раздел> — глава целиком (языки, эпиграф,
// «Послушать главу») и исходные рассказы ниже, или раздел рассказами; куски из других рассказов — текстом. Внизу
// «← Оглавление» (к прежнему месту прокрутки) и «Следующая глава →». Без флага страницы нет (404).
// Чат T (флаг chapter_fast): глава раздела собирается или обновляется — «Собираем главу…» с этапами, опрос раз в 5 с.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionPage, type SectionFast } from "@/components/book/SectionPage";
import { loadFastView } from "@/lib/book/assemble/refresh";
import { capabilitiesFor } from "@/lib/book/view/capabilities";
import { nextSection, sectionByKey } from "@/lib/book/view/build";
import { loadBookView } from "@/lib/book/view/load";
import { getDbOrNull } from "@/lib/db";
import { getFamilyByToken } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import { LinkNotFound } from "../../../../_ui/LinkNotFound";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Глава · Книга семьи", robots: { index: false, follow: false } };

export default async function SectionRoute({ params }: { params: Promise<{ token: string; section: string }> }) {
  const { token, section: key } = await params;
  const fv = await getFamilyByToken(token);
  if (!fv) return <LinkNotFound token={token} />;
  if (!flag("book_nav", { familyId: fv.family.id, labs: fv.family.labs })) notFound();
  const view = await loadBookView(fv.family.id, { audience: "family", family: fv });
  const section = view ? sectionByKey(view, key) : null;
  if (!view || !section) notFound();
  // чат T (флаг chapter_fast): глава собирается / обновляется — карточка с этапами и опросом статуса
  let fast: SectionFast | null = null;
  const db = getDbOrNull();
  if (db && section.block && view.storyteller && flag("chapter_fast", { familyId: fv.family.id, labs: fv.family.labs })) {
    fast = { token, view: await loadFastView(db, { familyId: fv.family.id, storytellerId: view.storyteller.id, block: section.block }) };
  }
  return <SectionPage view={view} section={section} caps={capabilitiesFor("family")} next={nextSection(view, key)} fast={fast} />;
}
