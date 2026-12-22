import type { Metadata } from "next";
import Link from "next/link";
import { getFamilyByToken } from "@/lib/db/access";
import { photoUrls } from "@/lib/db/photos";
import { bookLangs } from "@/lib/book/texts";
import { familyShowLangs } from "@/lib/pipeline/book-langs";
import { uiLangs } from "@/lib/pipeline/langs";
import { loadTree } from "@/lib/tree";
import { rowLang } from "@/lib/tree/rows";
import { TreeView } from "@/components/book/TreeView";
import { canWriteHere, familyForAction } from "@/lib/authz/server";
import { pageCapabilities } from "@/lib/book/view/capabilities";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { treeAction, treePhotoAction } from "./actions";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { getT } from "@/lib/i18n/server";
import { flag } from "@/lib/flags";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("tree.meta"), robots: { index: false, follow: false } };
}

// /f/<токен>/tree — древо семьи (#235 → #277 древо 2.0). Строится само из глав (словарь имён + родство из рассказов,
// без ИИ), правится здесь. На древе — книга рассказчика и «Записать историю мамы» (вторая книга в семье).
export default async function TreePage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ book?: string; open?: string; focus?: string }>;
}) {
  const { token } = await params;
  const { t } = await getT();
  await toFamilyRegion(token, `/f/${token}/tree`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const { book, open, focus } = await searchParams;
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  const { family, storytellers, stories } = view;
  // А5-2 (#1108, флаг accounts_v1): читатель видит древо без правок и без «Записать историю…»
  const canWrite = await canWriteHere(token, family.id);
  // #1680: скидку на вторую книгу обещаем только тому, кому её дадут, — по праву оплаты, как на хабе книги
  const secondBookOffer = canWrite && Boolean(await familyForAction(token, "pay").catch(() => null));

  const viewer = storytellers.find((s) => s.id === book)?.id ?? storytellers[0]?.id ?? null;
  // #277: большие семьи — ветки «сбоку» свёрнуты; ?open=<id>,<id> — развёрнутые, ?open=all — все
  const opened = open === "all" ? "all" : (open ?? "").split(",").filter((x) => /^[0-9a-f-]{8,40}$/i.test(x)).slice(0, 50);
  const { model } = await loadTree(family.id, { write: true, viewer, layout: { collapse: { open: opened } } });

  const everyone = [...model.nodes, ...model.hidden, ...model.others];
  const urls = await photoUrls(everyone.map((n) => n.photo)).catch(() => ({}) as Record<string, string>);
  const photos: Record<string, string> = {};
  for (const n of everyone) {
    const url = n.photo ? urls[n.photo] : undefined;
    if (url) photos[n.id] = url;
  }

  const titles = new Map(stories.map((s) => [s.id, s.title?.trim() || t("tree.untitled")]));
  const chapterTitles: Record<string, string> = {};
  for (const n of everyone) for (const id of n.storyIds) if (titles.has(id)) chapterTitles[id] = titles.get(id)!;

  // #439: подписи — по базовой паре языков книги: докупленный корейский у RU + KZ не уводит древо на корейский
  // Л8a (A-02): языки книги с book_any_lang — у книги ru | en нет корейской строки
  const langs = uiLangs(familyShowLangs(family));
  const showKo = langs.includes("ko");
  // #341: «Записать историю мамы» → /start с пакетами и языками этой семьи (иначе вторая книга начнётся с пустой анкеты)
  const startQuery = recordStartQuery(family, storytellers.find((s) => s.id === viewer) ?? null);

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 px-5 py-8">
      <nav>
        <Link href={`/f/${token}`} className="inline-flex min-h-12 items-center text-ink-soft underline-offset-4 hover:underline">
          ← {family.name}
        </Link>
      </nav>

      <header className="flex max-w-xl flex-col gap-2">
        <p className="text-sm tracking-widest text-muted uppercase">
          {t("brand")}{showKo && <span lang="ko"> · 우리 이야기</span>}
        </p>
        <h1 className="font-serif text-3xl leading-tight">
          {t("tree.title")}{showKo && <span className="text-ink-soft" lang="ko"> · 가계도</span>}
        </h1>
        <p className="text-ink-soft">
          {t("tree.lead")}
        </p>
      </header>

      {storytellers.length > 1 && (
        <div className="flex flex-wrap items-center gap-2" aria-label={t("tree.whose")}>
          <span className="text-sm text-muted">{t("tree.kinFrom")}</span>
          {storytellers.map((s) => (
            <Link
              key={s.id}
              href={`/f/${token}/tree?book=${s.id}`}
              aria-current={s.id === viewer ? "page" : undefined}
              className={`inline-flex min-h-12 items-center rounded-button border px-4 ${s.id === viewer ? "border-ink bg-paper-deep font-semibold" : "border-line bg-paper text-ink-soft"}`}
            >
              {s.name}
            </Link>
          ))}
        </div>
      )}

      <TreeView
        links={{ tree: `/f/${token}/tree`, names: `/f/${token}/names`, book: `/book/${token}`, chapterQuery: `?token=${encodeURIComponent(token)}`, recordFrom: canWrite ? token : null, secondBookOffer, recordPerson: canWrite && flag("family_tree") }}
        caps={pageCapabilities(canWrite)}
        actions={{ tree: treeAction.bind(null, token), photo: treePhotoAction.bind(null, token) }}
        familyName={family.name}
        model={model}
        photos={photos}
        showKo={showKo}
        rowLang={rowLang(langs)}
        storytellers={storytellers.map((s) => ({ id: s.id, name: s.name }))}
        chapterTitles={chapterTitles}
        book={book && viewer === book ? book : null}
        opened={opened}
        focusId={focus && everyone.some((n) => n.id === focus) ? focus : null}
        startQuery={startQuery}
      />
    </main>
  );
}

/**
 * #341: что отметить на /start для второй книги семьи — её культурные пакеты (`pack=`, без general), язык рассказа
 * рассказчика, от которого смотрим древо (`spoken=`), и базовая пара языков книги (`langs=`; докупленный третий язык
 * — покупка первой книги, во вторую не переносится). /start берёт только то, что есть среди его вариантов.
 */
function recordStartQuery(
  family: { culture_packs?: readonly string[] | null; book_langs?: readonly string[] | null },
  storyteller: { spoken_langs?: readonly string[] | null } | null,
): [string, string][] {
  const q: [string, string][] = [];
  for (const p of family.culture_packs ?? []) if (p !== "general") q.push(["pack", p]);
  if (storyteller?.spoken_langs?.length) q.push(["spoken", storyteller.spoken_langs.join(",")]);
  if (family.book_langs?.length) q.push(["langs", bookLangs(family).join(",")]);
  return q;
}
