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
import { buttonCls } from "@/components/ui/Button";
import { canWriteHere, familyForAction } from "@/lib/authz/server";
import { pageCapabilities } from "@/lib/book/view/capabilities";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { treeAction, treePhotoAction } from "./actions";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { getT } from "@/lib/i18n/server";
import { flag } from "@/lib/flags";
import { rodBuilt, rodForMe } from "@/lib/rod/shown";
import { currentAccount } from "@/lib/auth/server";
import { newBookOffer } from "@/lib/payments/second-book";
import { bookHrefs, hasFamilyLayer } from "@/lib/account/family-tree";
import { familyLayerByLink, type FamilyLayerView, type LayerViewer } from "@/lib/tree/family-layer";
import { bookCaptions } from "@/lib/tree/family-view";
import { RodHead } from "./_ui/RodHead";
import { rodOnTree } from "./rod";
import { separateInTree, spellInTree } from "@/app/account/links/actions";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("tree.meta"), robots: { index: false, follow: false } };
}

// /f/<токен>/tree — древо семьи (#235 → #277 древо 2.0). Строится само из глав (словарь имён + родство из рассказов,
// без ИИ), правится здесь. На древе — книга рассказчика и «Записать историю мамы» (вторая книга в семье).
// Р3в (флаг family_tree, docs/v3/ROD.md §4, §6): ?layer=family — одно древо из книг владельца, только просмотр. Владелец видит все
// свои книги; соавтор и читатель — те, куда приглашены, остальных людей — числом; рассказчик по ссылке — если владелец включил
// показ. Р5г (флаг rod_v1): ?layer=rod — древо Рода, только владельцу и соавтору, см. ./rod.ts. Остальным — древо книги, как раньше, и по прямому адресу: слой отдаёт lib/tree/family-layer.ts, права проверяет он.
export default async function TreePage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ book?: string; open?: string; focus?: string; layer?: string; rod?: string; hint?: string }>;
}) {
  const { token } = await params;
  const { t, tp } = await getT();
  await toFamilyRegion(token, `/f/${token}/tree`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const { book, open, focus, layer: wanted, rod: rodId, hint } = await searchParams;
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  const { family, storytellers, stories } = view;
  // А5-2 (#1108, флаг accounts_v1): читатель видит древо без правок и без «Записать историю…»
  const canWrite = await canWriteHere(token, family.id);
  // #1680: скидку на вторую книгу обещаем только тому, кому её дадут, — по праву оплаты, как на хабе книги
  const recordPayer = canWrite && Boolean(await familyForAction(token, "pay").catch(() => null));
  // И2 (books_nav): обещаем, только если новая книга выйдет со скидкой, — тем же счётом, что цена; флаг выключен — как раньше
  const secondBookOffer = canWrite && ((await newBookOffer(token))?.discount ?? recordPayer);

  const viewer = storytellers.find((s) => s.id === book)?.id ?? storytellers[0]?.id ?? null;
  // #277: большие семьи — ветки «сбоку» свёрнуты; ?open=<id>,<id> — развёрнутые, ?open=all — все
  const opened = open === "all" ? "all" : (open ?? "").split(",").filter((x) => /^[0-9a-f-]{8,40}$/i.test(x)).slice(0, 50);
  const collapse: { open: string[] | "all" } = { open: opened };
  const me = flag("family_tree") || rodBuilt() ? await currentAccount() : null;
  const hasLayers = await hasFamilyLayer(token);
  const layer = hasLayers && wanted === "family" ? await readLayer(token, { viewer, opened, layout: { collapse } }) : null;
  // Р5г (флаг rod_v1): слой «Род» — владельцу и соавтору книги, которая в Роде; остальным null, и на странице ничего не меняется
  const rod = (await rodForMe()) ? await rodOnTree(me, { token, familyId: family.id, wanted: wanted === "rod", hint: isId(hint), rodId: isId(rodId), viewer, opened, layout: { collapse } }, t) : null;
  const rodLayer = rod?.layer ?? null;
  const model = rodLayer?.model ?? layer?.model ?? (await loadTree(family.id, { write: true, viewer, layout: { collapse } })).model;

  const everyone = [model, ...(rodLayer?.islands ?? []).map((i) => i.model)].flatMap((m) => [...m.nodes, ...m.hidden, ...m.others]);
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

  const base = `/f/${token}/tree`;
  const treeBase = rodLayer ? `${base}?layer=rod&rod=${rodLayer.rodId}` : layer ? `${base}?layer=family` : base;
  const shownLayer = rodLayer ? "rod" : layer ? "family" : "book";
  const hasRod = Boolean(rod && (rod.rods.length || rod.away));
  const names = layer ? await layerNames(me, layer, everyone, family.id, token) : null;
  const list = (ids: readonly string[]) => ids.map((id) => names?.captions[id]).filter(Boolean).join(", ");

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
          {t(rodLayer ? "rt.lead" : !layer ? "tree.lead" : layer.canLink ? "fam.lead" : "fam.lead.guest")}
        </p>
      </header>

      {(hasLayers || hasRod) && (
        <nav aria-label={t("fam.layer.aria")} className="flex flex-wrap items-center gap-2" data-testid="tree-layers">
          {(
            [
              ["book", t("fam.layer.book"), base],
              ...(hasLayers ? [["family", t("fam.layer.family"), `${base}?layer=family`] as const] : []),
              ...(hasRod ? [["rod", t("rt.layer"), `${base}?layer=rod`] as const] : []),
            ] as const
          ).map(([key, label, href]) => (
            <Link key={key} href={href} aria-current={shownLayer === key ? "page" : undefined} className={chip(shownLayer === key)} data-testid={`layer-${key}`}>
              {label}
            </Link>
          ))}
        </nav>
      )}
      {rod && hasRod && wanted === "rod" && <RodHead page={rod} base={base} note={noteCls} chip={chip} t={t} tp={tp} />}
      {hasLayers && wanted === "family" && !layer && (
        <p role="status" className={noteCls} data-testid="family-layer-err">
          {t("fam.err")}
        </p>
      )}
      {layer?.canLink && layer.questions > 0 && (
        <div className={noteCls} data-testid="family-questions">
          <p>{tp("fam.ask", layer.questions)}</p>
          <Link href="/account/links" className={buttonCls("primary", "md", "self-start")}>
            {t("fam.ask.go")}
          </Link>
        </div>
      )}
      {layer && layer.apart.length > 0 && (
        <p className={noteCls} data-testid="family-apart">
          {t("fam.apart", { names: list(layer.apart) })}
        </p>
      )}
      {layer && layer.skipped.length > 0 && (
        <p className={noteCls} data-testid="family-skipped">
          {t("fam.skipped", { names: list(layer.skipped) })}
        </p>
      )}
      {layer && layer.elsewhere > 0 && (
        <p className={noteCls} data-testid="family-elsewhere" data-count={layer.elsewhere}>
          {tp("fam.elsewhere", layer.elsewhere)}
        </p>
      )}
      {layer?.canLink && (
        <Link href="/account/links" className={`${buttonCls("secondary", "md")} self-start`} data-testid="family-links">
          {t("fl.link")}
        </Link>
      )}

      {storytellers.length > 1 && (
        <div className="flex flex-wrap items-center gap-2" aria-label={t("tree.whose")}>
          <span className="text-sm text-muted">{t("tree.kinFrom")}</span>
          {storytellers.map((s) => (
            <Link
              key={s.id}
              href={treeBase !== base ? `${treeBase}&book=${s.id}` : `/f/${token}/tree?book=${s.id}`}
              aria-current={s.id === viewer ? "page" : undefined}
              className={`inline-flex min-h-12 items-center rounded-button border px-4 ${s.id === viewer ? "border-ink bg-paper-deep font-semibold" : "border-line bg-paper text-ink-soft"}`}
            >
              {s.name}
            </Link>
          ))}
        </div>
      )}

      <TreeView
        links={{ tree: treeBase, names: `/f/${token}/names`, book: `/book/${token}`, chapterQuery: `?token=${encodeURIComponent(token)}`, recordFrom: canWrite && !rodLayer ? token : null, recordPayer, secondBookOffer, recordPerson: canWrite && !rodLayer && flag("family_tree") }}
        caps={pageCapabilities(canWrite && !layer && !rodLayer)}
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
        own={rod?.own ?? null}
        family={rod?.family ? rod.family : layer && names ? { familyId: family.id, cards: layer.cards, captions: names.captions, books: names.books, branches: layer.branches.map(({ gate, count }) => ({ gate, count })), open: layer.opened, separate: layer.canLink ? separateInTree : null, spell: layer.canLink && flag("family_names") ? spellInTree : null } : null}
      />
    </main>
  );
}

const isId = (v: string | undefined) => (v && /^[0-9a-f-]{36}$/i.test(v) ? v.toLowerCase() : null);
const noteCls = "flex flex-col gap-3 rounded-card border border-line bg-paper-deep px-4 py-3";
const chip = (on: boolean) => `inline-flex min-h-12 items-center rounded-button border px-4 ${on ? "border-ink bg-paper-deep font-semibold" : "border-line bg-paper text-ink-soft"}`;

/** Слой не собрался — не роняем страницу: покажем древо книги и скажем об этом. */
async function readLayer(token: string, opts: Parameters<typeof familyLayerByLink>[1]): Promise<FamilyLayerView | null> {
  return familyLayerByLink(token, opts).catch((e: unknown) => {
    console.warn(`[family-tree] слой не собрался — ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`);
    return null;
  });
}

/**
 * Подписи книг слоя и адреса — только тех, что есть на карточках: ссылка на книгу, из которой никого не видно, не нужна. Адреса
 * других книг — только участнику этих книг: рассказчику по ссылке в них не войти.
 */
async function layerNames(me: LayerViewer | null, layer: FamilyLayerView, people: readonly { id: string; name: string }[], openId: string, token: string) {
  const name = new Map(people.map((n) => [n.id, n.name]));
  const cards = Object.values(layer.cards);
  const narrator = (id: string) => name.get(cards.find((c) => c.books.some((b) => b.familyId === id && b.storytellerId))?.id ?? "") ?? null;
  const captions = bookCaptions(Object.entries(layer.bookNames).map(([familyId, title]) => ({ familyId, name: title, narrator: narrator(familyId) })));
  const others = [...new Set(cards.flatMap((c) => c.books.map((b) => b.familyId)))].filter((id) => id !== openId);
  // открытая книга — по той же ссылке, по которой её открыли
  return { captions, books: { ...(await bookHrefs(me, others)), [openId]: { href: `/f/${token}`, tree: `/f/${token}/tree` } } };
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
