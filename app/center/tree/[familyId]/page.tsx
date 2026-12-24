// U5 (#771): древо семьи в кабинете центра — тот же TreeView, что у семьи (components/book), с capabilities центра:
// только чтение (без правки, фото, «Записать историю…»), ссылки на главы и книгу — как в архиве кабинета (PIN).
// Только семьи киоска с согласием на архив, на книжном модуле (book_assembler + book_nav) и с древом (family_tree); иначе 404.
import Link from "next/link";
import { notFound } from "next/navigation";
import { TreeView } from "@/components/book/TreeView";
import { CenterShell } from "@/components/center/Shell";
import { requireCenter } from "@/app/api/center/_lib/http";
import { can } from "@/lib/authz";
import { actorFor, orgVisit } from "@/lib/authz/server";
import { centerOf, inCenter } from "@/lib/centers/books";
import { loadBook } from "@/lib/centers/list";
import { bookRowOf } from "@/lib/centers/row";
import { canStartSecond } from "@/lib/centers/second";
import { capabilitiesFor } from "@/lib/book/view/capabilities";
import { familyById } from "@/lib/book/view/load";
import { photoUrls } from "@/lib/db/photos";
import { bookLangFlags } from "@/lib/pipeline/book-langs";
import { effectiveBookLangs, uiLangs } from "@/lib/pipeline/langs";
import { loadTree } from "@/lib/tree";
import { rowLang } from "@/lib/tree/rows";
import { centerMeta } from "@/lib/centers/title";

export const dynamic = "force-dynamic";

export const generateMetadata = centerMeta("center", (c) => `Древо семьи · кабинет ${c.of}`);

export default async function CenterTreePage({
  params,
  searchParams,
}: {
  params: Promise<{ familyId: string }>;
  searchParams: Promise<{ open?: string; focus?: string }>;
}) {
  const orgId = await requireCenter("org_archive");
  const { familyId } = await params;
  const { open, focus } = await searchParams;
  if (!/^[0-9a-f-]{8,40}$/i.test(familyId)) notFound();
  const view = await familyById(familyId);
  if (!view) notFound();
  const { family, storytellers, stories } = view;
  const ctx = { familyId: family.id, labs: family.labs };
  // как архив кабинета: только семьи центра (киоск), давшие согласие на архив АКНЦ (А1е: источник проверяем и здесь) —
  // решает lib/authz (S1в): центр читает семью своей организации только с archive_consent
  const actor = await actorFor("center");
  const row = await bookRowOf(family.id);
  const ref = { id: family.id, center: centerOf(family, row) };
  if (!actor || !inCenter(orgId, ref.center) || can(actor, { action: "read", family: ref }) !== "ok") notFound();

  const viewer = storytellers[0]?.id ?? null;
  const opened =
    open === "all"
      ? "all"
      : (open ?? "")
          .split(",")
          .filter((x) => /^[0-9a-f-]{8,40}$/i.test(x))
          .slice(0, 50);
  // Ц5: в новом кабинете назад — в карточку книги; у общего PIN её нет, ему — прежний архив
  const card = (await orgVisit("center", "org_books")).verdict === "ok";
  // Ц9 (§10.2): из этого древа можно записать ещё одного человека — кнопка у каждого, кто жив и без своей книги
  const item = card ? await loadBook(orgId, family.id) : null;
  const second = item !== null && canStartSecond(item);
  // Только чтение: автосборку древа в базу не дописываем (это делает страница семьи). Исключение — вторая книга: ссылка на человека
  // держится на его id, а у незаписанного id каждый раз новый.
  const { model } = await loadTree(family.id, {
    write: second,
    viewer,
    layout: { collapse: { open: opened } },
  });

  const everyone = [...model.nodes, ...model.hidden, ...model.others];
  const urls = await photoUrls(everyone.map((n) => n.photo)).catch(() => ({}) as Record<string, string>);
  const photos: Record<string, string> = {};
  for (const n of everyone) {
    const url = n.photo ? urls[n.photo] : undefined;
    if (url) photos[n.id] = url;
  }
  const titles = new Map(stories.map((s) => [s.id, s.title?.trim() || "Глава без названия"]));
  const chapterTitles: Record<string, string> = {};
  for (const n of everyone) for (const id of n.storyIds) if (titles.has(id)) chapterTitles[id] = titles.get(id)!;
  const langs = uiLangs(effectiveBookLangs(family, bookLangFlags({ ...ctx, source: family.source }))); // Л8a (A-02): флаги книги целиком
  const token = family.access_token;
  const back = card ? `/center/books/${family.id}` : `/center/archive#f-${family.id}`;

  return (
    <CenterShell title="Древо семьи" tab="archive">
      <nav>
        <Link href={back} className="inline-flex min-h-12 items-center text-ink-soft underline-offset-4 hover:underline">
          ← {storytellers[0]?.name ?? family.name}
        </Link>
      </nav>
      <p className="text-ink-soft">Древо складывается само из рассказов семьи. Здесь его можно посмотреть; поправить имена и родство может только семья.</p>
      {/* полотно древа выходит на 20 px к краям, поля кабинета на телефоне — 16: без добавки страница ездит вбок */}
      <div className="px-1 sm:px-0">
        <TreeView
          links={{
            tree: `/center/tree/${family.id}`,
            names: null,
            book: `/book/${encodeURIComponent(token)}`,
            chapterQuery: `?token=${encodeURIComponent(token)}`,
            recordFrom: null,
            ...(second ? { centerRecord: `/center/books/${family.id}/second` } : {}),
          }}
          caps={capabilitiesFor("center")}
          actions={null}
          familyName={family.name}
          model={model}
          photos={photos}
          showKo={langs.includes("ko")}
          rowLang={rowLang(langs)}
          storytellers={storytellers.map((s) => ({ id: s.id, name: s.name }))}
          chapterTitles={chapterTitles}
          book={null}
          opened={opened}
          focusId={focus && everyone.some((n) => n.id === focus) ? focus : null}
        />
      </div>
    </CenterShell>
  );
}
