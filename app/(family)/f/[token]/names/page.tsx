import type { Metadata } from "next";
import Link from "next/link";
import { canWriteHere } from "@/lib/authz/server";
import { getBookView } from "@/lib/book/build";
import { getFamilyByToken } from "@/lib/db/access";
import { entityService } from "@/lib/entities";
import { flagFor } from "@/lib/source-flag";
import { familyShowLangs } from "@/lib/pipeline/book-langs";
import { langUi, shownBookLangs, translatingTargetsPhrase, translationsUpdate, uiHasKorean } from "@/lib/pipeline/langs";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { NamesEditor, type ChapterRef } from "./NamesEditor";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { getT } from "@/lib/i18n/server";
import { langOwnName } from "@/lib/book/display";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("nm.meta"), robots: { index: false, follow: false } };
}

// /f/<токен>/names — словарь имён семьи (#104): люди, места и особые слова книги в одном месте.
// Исправили написание здесь — оно меняется во всех главах, перевод этих глав (второй язык книги) обновляется.
// #299: корейские подписи и поле «По-корейски» — только у книги RU + KR; RU + KZ — «казахский перевод», только RU — без перевода.
// #311: RU + KZ (флаг lang_kk — внутри familyBookLangs) — у людей и мест поле «По-казахски» (name_kk).
// #374 (флаг lang_change, решение Данила 28.11): поле на каждый язык книги — у RU + KR + докупленный казахский и
// «По-корейски», и «По-казахски»; подпись — «корейский и казахский переводы … обновятся сами». Флаг выключен —
// только базовая пара. Два языка — страница байт в байт как раньше.
// #411: корейские подписи (우리 이야기, 이름 사전, 사람 / 장소 / 낱말) — по базовой паре семьи; поле «По-корейски» — по
// языкам книги (докупленный корейский у RU + KZ: поле есть, подписи казахской пары).
// #414 п. 6: «Имя верное» / «Место верное» / «Слово верное».
export default async function NamesPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { t, locale } = await getT();
  await toFamilyRegion(token, `/f/${token}/names`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  const { family } = view;
  const canWrite = await canWriteHere(token, family.id); // А5-2 (#1108, флаг accounts_v1): читатель видит словарь без правок
  const all = familyShowLangs(family); // П3 (#1475): показ словаря — и после отката book_any_lang
  const langs = all.length > 2 ? shownBookLangs(all, flagFor("lang_change", { familyId: family.id, labs: family.labs ?? null, source: family.source })) : all;
  const ko = langs.includes("ko");
  const koUi = uiHasKorean(langs);
  const ui = langUi(langs);
  // Л9c: на русском — фразы из lib/pipeline/langs, как было; на других языках интерфейса — самоназвания языков перевода
  const trUpdate = translationsUpdate(langs, "этих глав обновится сам", "этих глав обновятся сами"); // i18n-ok: русская фраза из lib/pipeline/langs
  const ruTail = `, а ${trUpdate}.`; // i18n-ok: русская связка, как было
  const targets = langs.slice(1);
  const ownNames = targets.map((l) => langOwnName(l)).join(", ");
  const svc = entityService();
  const [entities, chapters, book] = await Promise.all([svc.list(family.id), svc.chapters(family.id), getBookView(family.id)]);
  // #166: глава ещё не собрана — «глава собирается…» (ссылка ведёт на экран ожидания /chapter/<id>)
  const refs: ChapterRef[] = chapters.map((c, i) => ({
    id: c.id,
    title: c.title?.trim() || (c.status === "ready" ? t("nm.chapterN", { n: i + 1 }) : t("nm.chapterWait")),
  }));

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <nav>
        <Link href={`/f/${token}`} className="inline-flex min-h-12 items-center text-ink-soft underline-offset-4 hover:underline">
          ← {family.name}
        </Link>
      </nav>

      <header className="flex flex-col gap-2">
        {koUi ? (
          <>
            <p className="text-sm tracking-widest text-muted uppercase">
              {`${t("brand")} · `}<span lang="ko">우리 이야기</span>
            </p>
            <h1 className="font-serif text-3xl leading-tight">
              {`${t("nm.title")} `}<span className="text-ink-soft" lang="ko">· 이름 사전</span>
            </h1>
            {/* одна строка — один текстовый узел: у RU + KR разметка байт в байт как раньше */}
            <p className="text-ink-soft">
              {locale === "ru" ? `${t("nm.leadBase")}${ruTail}` : t("nm.leadTr", { lang: ownNames })}
            </p>
          </>
        ) : (
          <>
            <p className="text-sm tracking-widest text-muted uppercase">{t("brand")}</p>
            <h1 className="font-serif text-3xl leading-tight">{t("nm.title")}</h1>
            <p className="text-ink-soft">
              {locale === "ru" ? t("nm.leadBase") : ui ? t("nm.leadTr", { lang: ownNames }) : t("nm.lead")}
              {locale === "ru" ? (ui ? ruTail : ".") : null}
            </p>
          </>
        )}
      </header>

      {book.outdated && (
        <Link href={`/book/${token}`} className="flex min-h-12 items-center justify-between gap-3 rounded-card border border-gold bg-paper-deep px-4 py-3">
          <span>{t("nm.outdated")}</span>
          <span className="text-seal">→</span>
        </Link>
      )}

      <NamesEditor token={token} entities={entities} chapters={refs} ko={ko} koUi={koUi} kk={langs.includes("kk")} to={locale === "ru" ? (translatingTargetsPhrase(langs) ?? undefined) : ownNames || undefined} review readOnly={!canWrite} langs={langs} />
    </main>
  );
}
