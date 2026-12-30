// U1 (#770): страница раздела книги /f/<токен>/chapter/<раздел> — глава целиком (языки, эпиграф,
// «Послушать главу») и исходные рассказы ниже, или раздел рассказами; куски из других рассказов — текстом. Внизу
// «← Оглавление» (к прежнему месту прокрутки) и «Следующая глава →».
// Чат T: глава раздела собирается или обновляется — «Собираем главу…» с этапами, опрос раз в 5 с.
import { getLocale, getT } from "@/lib/i18n/server";
import { BLOCKS } from "@/content/questions/blocks";
import { flagFor } from "@/lib/source-flag";
import { langOwnName } from "@/lib/book/display";
import { sectionEyebrow } from "@/lib/book/view/build";
import type { SectionView } from "@/lib/book/view/types";
import type { SectionAnyText } from "@/components/book/SectionPage";
import { ChapterEdit } from "./ChapterEdit";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionPage, type SectionFast } from "@/components/book/SectionPage";
import { flag } from "@/lib/flags";
import { loadFastView } from "@/lib/book/assemble/refresh";
import { familyShowLangs } from "@/lib/pipeline/book-langs";
import { canWriteHere } from "@/lib/authz/server";
import { pageCapabilities } from "@/lib/book/view/capabilities";
import { nextSection, sectionByKey } from "@/lib/book/view/build";
import { loadBookView } from "@/lib/book/view/load";
import { getDbOrNullFor } from "@/lib/db";
import { familyRegion } from "@/lib/db/region-scope";
import { getFamilyByToken } from "@/lib/db/access";
import { chooseBookHref } from "../../../../_ui/choose-book";
import { LinkNotFound } from "../../../../_ui/LinkNotFound";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { shortFamilyId } from "@/lib/observability/scrub";
import { ClientFamily } from "@/app/_ui/ClientFamily";
import { BookShellV3 } from "@/components/book/v3/BookShellV3";
import { AccountNav } from "@/components/account-nav/AccountNav";
import { SectionPageV3 } from "@/components/book/v3/SectionPageV3";
import type { ChapterWordV3 } from "@/components/book/v3/ChapterTextV3";
import { chapterFamilyWords } from "@/lib/book/build";
import type { ChapterText } from "@/lib/book/chapters";
import { piecesBody } from "@/lib/book/layout";
import { meaningIn } from "@/lib/book/level/words";
import type { Family } from "@/lib/types";
import { designV3For } from "@/lib/flags/preview";
import { ChapterPhoto } from "./ChapterPhoto";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("ch.meta"), robots: { index: false, follow: false } };
}

export default async function SectionRoute({ params }: { params: Promise<{ token: string; section: string }> }) {
  const { token, section: key } = await params;
  await toFamilyRegion(token, `/f/${token}/chapter/${encodeURIComponent(key)}`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const fv = await getFamilyByToken(token);
  if (!fv) return <LinkNotFound token={token} />;
  const { t, tp } = await getT();
  const tx = { t, tp };
  const canWrite = await canWriteHere(token, fv.family.id); // А5-2 (#1108, флаг accounts_v1): читатель — без «поправить» и «Продолжить запись»
  // Л2c (флаг book_any_lang, #1322): ручные правки главы этого раздела; право правки — абзацы для «Поправить»
  const block = BLOCKS.find((b) => b.id === key)?.id;
  const anyLang = flagFor("book_any_lang", { familyId: fv.family.id, labs: fv.family.labs ?? null, source: fv.family.source });
  const view = await loadBookView(fv.family.id, { audience: "family", family: fv, locale: await getLocale(), ...(anyLang && block ? { section: { block, edit: canWrite } } : {}) });
  const section = view ? sectionByKey(view, key) : null;
  if (!view || !section) notFound();
  const any = anyLang ? await anyText(section) : null;
  const extra = anyLang && section.block && section.edit?.length ? <ChapterEdit token={token} block={section.block} langs={section.edit} /> : null;
  // чат T: глава собирается / обновляется — карточка с этапами и опросом статуса
  let fast: SectionFast | null = null;
  const db = getDbOrNullFor(familyRegion());
  if (db && section.block && view.storyteller) {
    const multi = familyShowLangs(fv.family).length > 1; // Ф1: «переводим» — только у книги на нескольких языках
    fast = {
      token,
      view: await loadFastView(db, { familyId: fv.family.id, storytellerId: view.storyteller.id, block: section.block }, { multi }),
      multi,
      pollBackoff: flag("poll_backoff", { familyId: fv.family.id, labs: fv.family.labs ?? null }),
    };
  }
  const choose = await chooseBookHref(token, fv.family, canWrite); // П1 (steps_forward)
  // Д3b (флаг design_v3): глава в виде v3 — шапка семьи, языки сверху, Cormorant, «Слова нашей семьи», плеер голоса внизу
  if (await designV3For(fv.family)) {
    const words = section.chapter ? await sectionWords(fv.family, section.chapter.texts) : [];
    return (
      <BookShellV3 nav={<AccountNav family={fv.family} token={token} />}>
        <ClientFamily id={shortFamilyId(fv.family.id)} />
        <SectionPageV3 view={view} section={section} caps={pageCapabilities(canWrite)} next={nextSection(view, key)} fast={fast} words={words} any={any} extra={extra} choose={choose} tx={tx} photo={<ChapterPhoto family={fv.family} token={token} view={view} section={section} canWrite={canWrite} />} />
      </BookShellV3>
    );
  }
  return (
    <>
      <ClientFamily id={shortFamilyId(fv.family.id)} />
      <SectionPage view={view} section={section} caps={pageCapabilities(canWrite)} next={nextSection(view, key)} fast={fast} any={any} extra={extra} choose={choose} tx={tx} />
    </>
  );
}

/**
 * Л2c: подписи вокруг главы на языке интерфейса (а не по паре книги): «Глава N», «перевод главы ещё проверяем», флажок
 * правки. Л5b (#1363): статус сборки («рассказами», «собирается») — тоже на языке интерфейса (sectionEyebrow).
 */
async function anyText(s: SectionView): Promise<SectionAnyText> {
  const { locale, t } = await getT();
  return {
    eyebrow: sectionEyebrow(s, locale),
    byStories: Object.fromEntries((s.chapter?.byStories ?? []).map((l) => [l, t("bookAny.byStories", { lang: langOwnName(l) })])),
    check: t("bookAny.check"),
  };
}

/**
 * Д3b: «Слова нашей семьи» главы — по русскому тексту (как вставка книги), значение — на каждом языке главы (нет своего —
 * русское). Сбой — пусто: глава без подчёркиваний.
 */
async function sectionWords(family: Pick<Family, "id" | "culture_packs">, texts: readonly ChapterText[]): Promise<ChapterWordV3[]> {
  const ru = texts.find((t) => t.lang === "ru") ?? texts[0];
  if (!ru) return [];
  const found = await chapterFamilyWords(family, [piecesBody(ru.pieces)]);
  return found.map((w) => ({ word: w.word, meanings: Object.fromEntries(texts.map((t) => [t.lang, meaningIn(w, t.lang)])) }));
}
