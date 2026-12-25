"use client";
// #235 → #277 древо 2.0 на телефоне. Окно древа: один палец — перетаскивание, два — щипок, кнопки − / + / ⌖ / ⤢;
// страница вбок не листается. Линии и капсулы пар — SVG, люди — кнопки поверх (≥ 48 px, читаются диктором).
// Подписи рядов прилипают к левому краю окна. Вид «Списком» — те же поколения строками.
// Тап по человеку → лист снизу: фото (#269), главы, книга / «Записать историю мамы», исправить, «это тот же человек».
// #771 (U5): общий компонент книжного модуля. Своих server actions и ссылок с токеном нет: действия — пропсом actions
// (нет действий или capabilities.canEdit = false — только чтение: без «Исправить», «Это тот же человек», «Поставить на
// древо», фото и «Добавить человека»), ссылки — пропсом links (у киоска ссылок с токеном нет). Семья, центр, киоск.
// Р3в (флаг family_tree): слой «семья» — та же модель и пропс family (карточки из нескольких книг, свёрнутые ветви числом).
// Нет family — разметка прежняя. Править в слое нельзя: расхождения других книг иначе записались бы в эту.
import Link from "next/link";
import { tapArea } from "@/components/book/tree-tap";
import { buttonCls } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { useBackSteps } from "@/components/ui/useBackSteps";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { PLACE_ROLES, type PlaceRole } from "@/lib/tree/edit";
import { CARD, type TreeModel, type TreeNode } from "@/lib/tree/layout";
import { byAge } from "@/lib/tree/order";
import { rowTitle, type RowLang } from "@/lib/tree/rows";
import { kinText, placeRoleText, rowSecond, rowText } from "@/lib/tree/i18n";
import { editPlace, splitTargets } from "@/lib/tree/family-view";
import type { FamilyCard, PersonRef } from "@/lib/tree/layers";
import type { BookCapabilities } from "@/lib/book/view/capabilities";
import type { TreeOp, TreeOpResult } from "@/lib/tree/ops";
import { SECOND_BOOK_PCT } from "@/lib/payments/catalog";
import { RodDashes, RodForeignActions, RodHints, RodOwnActions } from "./RodCard";
import type { RodCardOp, TreeRod, TreeRodOwn } from "@/lib/tree/rod-ops";
import { squarePhoto } from "./squarePhoto";
import type { Locale } from "@/lib/i18n/locales";
import type { T } from "@/lib/i18n/translate";

const field = "w-full rounded-card border border-line bg-paper px-4 py-3 text-lg text-ink placeholder:text-muted focus:border-ink focus:outline-none";
// D2: кнопки — базовые (components/ui/Button), крупным шрифтом
const primary = buttonCls("primary", "md", "text-lg");
const secondary = buttonCls("secondary", "md", "text-lg");
const linkRow = "flex min-h-12 items-center justify-between gap-3 rounded-card px-4 py-3";
const round = "press flex size-12 items-center justify-center rounded-button border border-line bg-paper text-2xl text-ink active:bg-paper-deep";
const tool = "press inline-flex min-h-12 items-center gap-2 rounded-button border border-line bg-paper px-4 text-base text-ink active:bg-paper-deep";

type Mode = "view" | "edit" | "merge" | "place";
type Xform = { x: number; y: number; s: number };
type Box = { x: number; y: number; w: number; h: number };

const MAX_SCALE = 1.6;
const TAP_SLOP = 6;
const ANIM_MS = 240;

/** Правка древа — server actions аудитории (у семьи — по её токену). */
export interface TreeActions {
  tree: (op: TreeOp) => Promise<TreeOpResult>;
  photo: (fd: FormData) => Promise<TreeOpResult>;
}

/** Куда ведут ссылки древа. null — ссылки нет (аудитория без токена семьи). */
export interface TreeLinks {
  /** Адрес самого древа (без ?): «+ ещё», «покажите всех» */
  tree: string;
  /** Словарь имён */
  names: string | null;
  /** Книга PDF рассказчика */
  book: string | null;
  /** Хвост ссылки на главу: /chapter/<id><chapterQuery> (у семьи — ?token=…); null — без ссылки */
  chapterQuery: string | null;
  /** «Записать историю мамы» — токен семьи; null — кнопки нет. В адрес (/start?from=…) идёт, только если открывшая ссылка вправе платить (recordPayer) */
  recordFrom: string | null;
  /** #1680: новая книга выйдет со скидкой — строка «вторая книга дешевле»; нет поля — без неё */
  secondBookOffer?: boolean;
  /** И2: есть право оплаты этой книги — from (плательщик) в адресе, даже когда скидки не будет; нет поля — как secondBookOffer */
  recordPayer?: boolean;
  /** Р3а (флаг family_tree): в адрес /start идёт id человека (?person=) — сервер свяжет книги одного владельца; нет — адрес как раньше */
  recordPerson?: boolean;
  /** Ц9 (флаг centers_v1): у центра та же кнопка ведёт на свою страницу второй книги — адрес без ?; нет поля — кнопки нет */
  centerRecord?: string;
}

/** Р3в: слой «семья» (lib/tree/family-layer.ts) — всё, чего нет в самой модели древа. */
export interface TreeFamily {
  /** Открытая книга */
  familyId: string;
  cards: Record<string, FamilyCard>;
  /** Подписи книг: «из книги «…»» */
  captions: Record<string, string>;
  /** Куда ведут книги; tree — древо той книги, null — личной ссылки сейчас нет */
  books: Record<string, { href: string; tree: string | null }>;
  /** Свёрнутые ветви: за кем и сколько людей */
  branches: { gate: string; count: number }[];
  /** Раскрытые ветви — их можно свернуть */
  open: string[];
  /** «Разъединить»; null — нельзя */
  separate: ((person: PersonRef) => Promise<"ok" | "forbidden" | "conflict">) | null;
  /** Р4б (флаг family_names): «Писать так во всех моих книгах» — имя с карточки в остальные книги владельца; null или нет — нельзя */
  spell?: ((person: PersonRef, name: string) => Promise<{ kind: "ok"; done: string[]; left: string[] } | { kind: "forbidden" | "changed" }>) | null;
  /** Р5г (флаг rod_v1): это слой «Род» — чужие семьи, captions тогда «семья: …» целиком; нет — слой «семья» */
  rod?: TreeRod | null;
}

interface Props {
  links: TreeLinks;
  caps: BookCapabilities;
  actions?: TreeActions | null;
  familyName: string;
  model: TreeModel;
  photos: Record<string, string>;
  showKo: boolean;
  rowLang: RowLang;
  storytellers: { id: string; name: string }[];
  chapterTitles: Record<string, string>;
  /** ?book=… (если смотрим не первого рассказчика) — сохраняем в ссылках «+ ещё» */
  book: string | null;
  opened: string[] | "all";
  /** После «+ ещё N» — поставить этого человека в центр */
  focusId: string | null;
  /** #341: пакеты и языки семьи для /start («Записать историю мамы»); нет — ссылка как раньше */
  startQuery?: [string, string][];
  /** Р3в: показываем слой «семья»; нет — древо одной книги */
  family?: TreeFamily | null;
  /** Р5г: книга в Роде и смотрит владелец или соавтор — «Скрыть от Рода», подсказки; нет — карточка прежняя */
  own?: TreeRodOwn | null;
}

// #1680: from нужен /start только для скидки и плательщика — без права оплаты его нет (token: null), остальное то же
// Р3а: person — отдельно от from: скидка и связь книг друг о друге не знают
function recordHref(token: string | null, familyName: string, n: TreeNode, startQuery: [string, string][] = [], person = false): string {
  const q = new URLSearchParams(token ? { from: token, book: familyName } : { book: familyName });
  if (n.realName) q.set("storyteller", n.realName);
  if (n.birthYear) q.set("birthYear", String(n.birthYear));
  if (n.nameKo && !n.kinOnly) q.set("nameKo", n.nameKo);
  // #416: место рождения и пол — если они уже есть в книге (у рассказчика другой книги, на древе)
  if (n.place) q.set("birthPlace", n.place);
  if (n.gender) q.set("gender", n.gender);
  for (const [k, v] of startQuery) q.append(k, v);
  if (person) q.set("person", n.id);
  return `/start?${q.toString()}`;
}

// подпись родства (label.gen) приходит из lib/tree по-русски — по-русски и склоняется; на других языках — по имени
function recordLabel(n: TreeNode, tt: T, locale: Locale): string {
  if (locale === "ru" && n.label && !n.isViewer && n.label.gen !== "родни") return tt("tree.record.for", { gen: n.label.gen }); // i18n-ok: сравнение с данными lib/tree
  return tt("tree.record.name", { name: n.name });
}

const initial = (s: string) => (s.trim()[0] ?? "·").toUpperCase();
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function treeHref(base: string, book: string | null, open: string[] | "all", focus?: string) {
  const q = new URLSearchParams();
  if (book) q.set("book", book);
  if (open === "all" || open.length) q.set("open", open === "all" ? "all" : open.join(","));
  if (focus) q.set("focus", focus);
  const s = q.toString();
  return `${base}${s ? `${base.includes("?") ? "&" : "?"}${s}` : ""}`; // Р3в: у слоя «семья» в адресе уже есть ?layer=family
}

function Avatar({ n, photo, size }: { n: TreeNode; photo?: string; size: "card" | "list" | "sheet" }) {
  const cls = size === "card" ? "size-10 text-lg" : size === "list" ? "size-12 text-xl" : "size-18 text-3xl";
  if (photo) {
    // eslint-disable-next-line @next/next/no-img-element -- подписанная ссылка Storage, next/image не нужен
    return <img src={photo} alt="" className={`${cls} shrink-0 rounded-full object-cover`} draggable={false} />;
  }
  return (
    <span aria-hidden className={`flex ${cls} shrink-0 items-center justify-center rounded-full font-serif ${n.isViewer ? "bg-seal text-paper" : "bg-paper-deep text-seal"}`}>
      {initial(n.name)}
    </span>
  );
}

const ariaName = (n: TreeNode, locale: Locale, more: (string | null)[] = []) => [n.name, kinText(n.label, locale), n.years, ...more].filter(Boolean).join(", ");

/** Р3в: пометки карточки слоя «семья» — «из книги …» у чужой, «есть книга» у рассказчика; у древа одной книги их нет */
function marksOf(family: TreeFamily | null | undefined, n: TreeNode, tt: T): { from: string | null; hasBook: string | null } {
  const card = family?.cards[n.id];
  if (!family || !card) return { from: null, hasBook: null };
  return {
    from: card.from ? fromText(family, card.from, tt) : null,
    // в слое «Род» чужую книгу не открыть — и «есть книга» о ней не пишем
    hasBook: !n.isViewer && card.books.some((b) => b.storytellerId && (!family.rod || family.books[b.familyId])) ? tt("fam.hasBook") : null,
  };
}
/** Откуда карточка: «из книги «…»», а в слое «Род» — «семья: …» (названий чужих книг Род не показывает) */
const fromText = (family: TreeFamily, id: string, tt: T) => (family.rod ? (family.captions[id] ?? "") : tt("fam.from", { name: family.captions[id] ?? "" }));

export function TreeView({ links, caps, actions, familyName, model, photos, showKo, rowLang, storytellers, chapterTitles, book, opened, focusId, startQuery, family = null, own = null }: Props) {
  const { t: tt, locale } = useT();
  const edit = caps.canEdit && actions ? actions : null;
  const router = useRouter();
  const [view, setView] = useState<"tree" | "list">("tree");
  const [selected, setSelected] = useState<string | null>(own?.hints.find((h) => h.id === own.openHint)?.personId ?? null);
  const [mode, setMode] = useState<Mode>(selected && caps.canEdit ? "edit" : "view");
  // #1974: открытая карточка — шаг в истории, «Назад» закрывает её, а не уводит с древа. direct — открыта сразу по ссылке, шага нет
  const card = useBackSteps<"person">("tree-card");
  const [direct, setDirect] = useState(selected !== null);
  // #1926: отказ показываем там, где человек нажал: в открытом листе или в форме «Добавить», а не над древом под листом
  const [notice, setNotice] = useState<(TreeOpResult & { add?: boolean }) | null>(null);
  const [busy, setBusy] = useState(false);
  const [rodError, setRodError] = useState<string | null>(null);
  const islands = family?.rod?.islands;
  const everyone = useMemo(() => [model, ...(islands ?? []).map((i) => i.model)].flatMap((m) => [...m.nodes, ...m.hidden, ...m.others]), [model, islands]);
  const node = (card.step || direct ? everyone.find((n) => n.id === selected) : null) ?? null;
  const shut = () => {
    setSelected(null);
    setDirect(false);
    return card.rewind();
  };

  const refusal = notice && !notice.ok ? notice : null;

  const done = (r: TreeOpResult, add = false) => {
    setBusy(false);
    setNotice({ ...r, add });
    if (r.ok) {
      setMode("view");
      void shut().then(() => router.refresh()); // сначала шаг назад: он отменил бы начатое обновление
    }
    return r.ok;
  };

  const run = async (op: TreeOp) => {
    const add = op.op === "add";
    setBusy(true);
    setNotice(null);
    try {
      if (!edit) return done({ ok: false, message: tt("tree.err.readonly") }, add);
      const r = await edit.tree(op);
      // Р5г: пришли по подсказке родни и поправили этого человека — подсказка учтена
      if (r.ok && op.op === "update" && own?.hints.some((h) => h.id === own.openHint && h.personId === op.id)) await own.act({ op: "hint.answer", id: own.openHint!, ok: true }).catch(() => null);
      return done(r, add);
    } catch {
      return done({ ok: false, message: tt("tree.err.net") }, add);
    }
  };

  const photo = async (id: string, file: File | null) => {
    setBusy(true);
    setNotice(null);
    try {
      const fd = new FormData();
      fd.set("id", id);
      if (file) {
        let blob: Blob;
        try {
          blob = await squarePhoto(file);
        } catch {
          return done({ ok: false, message: tt("tree.err.photoOpen") });
        }
        fd.set("photo", blob, "photo.jpg");
      } else fd.set("remove", "1");
      if (!edit) return done({ ok: false, message: tt("tree.err.readonly") });
      return done(await edit.photo(fd));
    } catch {
      return done({ ok: false, message: tt("tree.err.net") });
    }
  };

  const separate = async (person: PersonRef) => {
    setBusy(true);
    try {
      const r = family?.separate ? await family.separate(person) : "forbidden";
      return done({ ok: r === "ok", message: tt(r === "ok" ? "fam.split.done" : "fam.fail") });
    } catch {
      return done({ ok: false, message: tt("tree.err.net") });
    }
  };

  const spell = async (person: PersonRef, name: string) => {
    setBusy(true);
    try {
      const r = family?.spell ? await family.spell(person, name) : { kind: "forbidden" as const };
      await shut(); // ответ — над древом: под открытым листом его не видно
      if (r.kind !== "ok") return done({ ok: false, message: tt(r.kind === "changed" ? "fam.spell.changed" : "fam.fail") });
      const left = r.left.length ? tt("fam.spell.left", { names: r.left.map((id) => family?.captions[id] ?? "").filter(Boolean).join(", ") }) : null;
      return done({ ok: r.done.length > 0 || !left, message: [r.done.length > 0 || !left ? tt("fam.spell.done", { name }) : null, left].filter(Boolean).join(" ") });
    } catch {
      return done({ ok: false, message: tt("tree.err.net") });
    }
  };

  const act = async (op: RodCardOp) => {
    setBusy(true);
    setRodError(null);
    const r = await (own?.act(op) ?? Promise.resolve({ ok: false, message: tt("tree.err.readonly") })).catch(() => ({ ok: false, message: tt("tree.err.net") }));
    if (r.ok) return done(r);
    setBusy(false);
    setRodError(r.message); // лист не закрываем: написанную подсказку не теряем
    return false;
  };

  const open = (id: string, m: Mode = "view") => {
    setSelected(id);
    if (!card.step && !direct) card.go("person");
    setMode(m);
    setNotice(null);
    setRodError(null);
  };

  const people = model.nodes.length + model.hidden.length;
  /** #1936: в новой книге на древе один рассказчик — говорим, когда появятся остальные; в слое «Род» людей собирают иначе */
  const alone = !family?.rod && people === 1 && model.others.length === 0 && Boolean(model.nodes[0]?.storytellerId);

  return (
    <div className="flex flex-col gap-5">
      {notice && !(refusal && (node || refusal.add)) && (
        <div role={notice.ok ? "status" : "alert"} className={`rounded-card border px-4 py-3 ${notice.ok ? "border-jade/50 bg-paper" : "border-danger/50 bg-paper text-danger"}`}>
          {notice.ok ? "✓ " : ""}
          {notice.message}
        </div>
      )}

      {model.nodes.length === 0 ? (
        <p className={cardCls("deep", "md", "text-ink-soft")}>
          {edit ? tt("tree.empty.edit") : tt("tree.empty.read")}
        </p>
      ) : (
        <>
          {alone ? (
            <p className={cardCls("deep", "md", "text-ink-soft")} data-testid="tree-alone">
              {edit ? tt("tree.empty.edit") : tt("tree.empty.read")}
            </p>
          ) : null}
          <div className="flex items-center justify-between gap-3">
            <div role="tablist" aria-label={tt("tree.view.aria")} className="inline-flex rounded-button border border-line bg-paper p-1">
              {(
                [
                  ["tree", tt("tree.view.tree")],
                  ["list", tt("tree.view.list")],
                ] as const
              ).map(([v, label]) => (
                <button
                  key={v}
                  type="button"
                  role="tab"
                  aria-selected={view === v}
                  onClick={() => setView(v)}
                  className={`min-h-12 rounded-button px-5 text-base ${view === v ? "bg-ink font-semibold text-paper" : "text-ink-soft"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="text-sm text-muted">{tt("tree.people", { n: people })}</span>
          </div>

          {view === "tree" ? (
            <TreeCanvas model={model} photos={photos} showKo={showKo} rowLang={rowLang} selected={node?.id ?? null} onOpen={open} treeBase={links.tree} book={book} opened={opened} focusId={focusId} family={family} dashed={family?.rod?.dashed} />
          ) : (
            <TreeList model={model} photos={photos} showKo={showKo} rowLang={rowLang} onOpen={open} family={family} />
          )}

          {view === "tree" && (
            <p className="text-sm text-muted">
              {edit
                ? tt("tree.dashed.edit")
                : tt("tree.dashed.read")}
              {model.chips.length > 0 && (
                <>
                  {" "}
                  {tt("tree.collapsed.before")}{" "}
                  <Link href={treeHref(links.tree, book, "all")} scroll={false} className="inline-flex min-h-12 items-center text-seal underline underline-offset-4">
                    {tt("tree.collapsed.link")}
                  </Link>
                  .
                </>
              )}
            </p>
          )}
        </>
      )}

      {family && <Branches family={family} everyone={everyone} base={links.tree} book={book} opened={opened} />}
      {islands?.map((i) => (
        <section key={i.key} className="flex flex-col gap-3" data-testid="rod-island" aria-label={i.title}>
          <h2 className="text-sm tracking-widest text-seal uppercase">{i.title}</h2>
          <p className="text-ink-soft">{tt("rt.island")}</p>
          {view === "tree" ? (
            <TreeCanvas model={i.model} photos={photos} showKo={showKo} rowLang={rowLang} selected={node?.id ?? null} onOpen={open} treeBase={links.tree} book={book} opened={opened} focusId={focusId} family={family} dashed={i.dashed} />
          ) : (
            <TreeList model={i.model} photos={photos} showKo={showKo} rowLang={rowLang} onOpen={open} family={family} />
          )}
          <Branches family={{ ...family!, branches: i.branches, open: [] }} everyone={everyone} base={links.tree} book={book} opened={opened} />
        </section>
      ))}

      {model.others.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm tracking-widest text-seal uppercase">{tt("tree.others.title")}</h2>
          <p className="text-ink-soft">
            {edit ? tt("tree.others.edit") : tt("tree.others.read")}
          </p>
          <ul className="flex flex-wrap gap-2">
            {model.others.map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  className="press min-h-12 rounded-button border border-line bg-paper px-4 py-2 text-left text-base active:bg-paper-deep"
                  onClick={() => open(o.id, "view")}
                  aria-label={`${o.name}${o.label ? `, ${kinText(o.label, locale)}` : ""}${edit ? tt("tree.others.placeAria") : ""}`}
                >
                  <span className="font-serif">{o.name}</span>
                  {o.label && <span className="text-ink-soft"> · {kinText(o.label, locale)}</span>}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {edit ? <AddPerson nodes={model.nodes} busy={busy} onSubmit={run} refusal={refusal?.add ? refusal.message : null} /> : null}

      {edit && links.names ? (
        <p className="text-sm text-muted">
          {tt("tree.namesNote.before")}{" "}
          <Link href={links.names} className="inline-flex min-h-12 items-center text-seal underline underline-offset-4">
            {tt("tree.namesNote.link")}
          </Link>
          .
        </p>
      ) : null}

      {node && (
        <Sheet onClose={() => (void shut(), setMode("view"), setNotice(null))}>
          <PersonSheet
            key={`${node.id}:${mode}`}
            n={node}
            photo={photos[node.id]}
            mode={mode}
            setMode={(m) => (setMode(m), setNotice(null))}
            busy={busy}
            links={links}
            canEdit={!!edit}
            familyName={familyName}
            startQuery={startQuery}
            showKo={showKo}
            everyone={everyone}
            placed={[...model.nodes, ...model.hidden]}
            ownBook={storytellers.some((s) => s.id === node.storytellerId)}
            chapterTitles={chapterTitles}
            onSubmit={run}
            onPhoto={(file) => photo(node.id, file)}
            family={family}
            own={own}
            onRod={act}
            rodError={rodError}
            refusal={refusal && !refusal.add ? refusal.message : null}
            onSeparate={separate}
            onSpell={spell}
          />
        </Sheet>
      )}
    </div>
  );
}

// ---------------- окно древа: перетаскивание, щипок, кнопки ----------------

function TreeCanvas({
  model,
  photos,
  showKo,
  rowLang,
  selected,
  onOpen,
  treeBase,
  book,
  opened,
  focusId,
  family,
  dashed,
}: {
  model: TreeModel;
  photos: Record<string, string>;
  showKo: boolean;
  rowLang: RowLang;
  selected: string | null;
  onOpen: (id: string) => void;
  treeBase: string;
  book: string | null;
  opened: string[] | "all";
  focusId: string | null;
  family?: TreeFamily | null;
  dashed?: TreeRod["dashed"];
}) {
  const { t: tt, locale } = useT();
  const vp = useRef<HTMLDivElement>(null);
  const [t, setT] = useState<Xform | null>(null);
  const [animate, setAnimate] = useState(false);
  const tRef = useRef<Xform | null>(null);
  const [viewH, setViewH] = useState(0);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ start: Xform; p0: { x: number; y: number }; dist: number; moved: boolean } | null>(null);
  const suppress = useRef(false);
  const animTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const size = () => ({ W: vp.current?.clientWidth ?? 360, H: vp.current?.clientHeight ?? 560 });
  const fitScale = () => {
    const { W, H } = size();
    return Math.min(1, (W - 16) / Math.max(1, model.width), (H - 16) / Math.max(1, model.height));
  };
  const minScale = () => Math.min(0.3, fitScale());

  const clampX = useCallback(
    (x: Xform): Xform => {
      const { W, H } = size();
      const s = clamp(x.s, minScale(), MAX_SCALE);
      const cw = model.width * s;
      const ch = model.height * s;
      const m = 96; // край древа не уезжает дальше, чем на 96 px от края окна
      return { s, x: clamp(x.x, Math.min(m - cw, (W - cw) / 2), Math.max(W - m, (W - cw) / 2)), y: clamp(x.y, Math.min(m - ch, (H - ch) / 2), Math.max(H - m, (H - ch) / 2)) };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- размеры окна читаем в момент вызова
    [model.width, model.height],
  );

  /** Новое положение древа: и в ref (жесты читают его без перерисовки), и в state */
  const put = useCallback((x: Xform) => {
    tRef.current = x;
    setT(x);
  }, []);

  const go = useCallback(
    (next: Xform, anim = true) => {
      if (animTimer.current) clearTimeout(animTimer.current);
      setAnimate(anim);
      put(clampX(next));
      if (anim) animTimer.current = setTimeout(() => setAnimate(false), ANIM_MS + 40);
    },
    [clampX, put],
  );

  const centerOn = useCallback(
    (box: Box, scale?: number, anim = true) => {
      const { W, H } = size();
      const s = scale ?? clamp(Math.min(1, (W - 24) / box.w, (H - 24) / box.h), minScale(), MAX_SCALE);
      go({ s, x: W / 2 - (box.x + box.w / 2) * s, y: H / 2 - (box.y + box.h / 2) * s }, anim);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- см. clampX
    [go],
  );

  const boxOf = (id: string): Box | null => {
    const n = model.nodes.find((x) => x.id === id);
    return n ? { x: n.x - CARD.capsule, y: n.y - CARD.capsule, w: CARD.w + CARD.capsule * 2, h: CARD.h + CARD.capsule * 2 } : null;
  };
  /** Рассказчик с парой — по центру окна; родители и дети — тоже в окне, если влезают по высоте */
  const toViewer = (anim = true) => {
    const f = model.focus;
    if (!f) return fitAll(anim);
    const { W, H } = size();
    const base = clamp(Math.min(1, (W - 24) / f.w, (H - 24) / f.h), minScale(), MAX_SCALE);
    // родители (и дети) — тоже в окне, если влезают (можно чуть мельче, до 0,75); по ширине — середина «дома», если
    // влез и он, иначе пара
    const fit = (b: Box) => Math.min(base, (H - 24) / b.h);
    const h = model.homes.find((b) => fit(b) >= 0.75 && fit(b) >= base * 0.75) ?? f;
    const s = h === f ? base : fit(h);
    const cx = h.w * s <= W - 24 ? h.x + h.w / 2 : f.x + f.w / 2;
    go({ s, x: W / 2 - cx * s, y: H / 2 - (h.y + h.h / 2) * s }, anim);
  };
  const fitAll = (anim = true) => {
    const { W, H } = size();
    const s = fitScale();
    go({ s, x: (W - model.width * s) / 2, y: (H - model.height * s) / 2 }, anim);
  };
  const zoom = (k: number) => {
    const cur = tRef.current;
    if (!cur) return;
    const { W, H } = size();
    const s = clamp(cur.s * k, minScale(), MAX_SCALE);
    go({ s, x: W / 2 - ((W / 2 - cur.x) / cur.s) * s, y: H / 2 - ((H / 2 - cur.y) / cur.s) * s });
  };

  // при открытии и после «+ ещё»: рассказчик с парой (или развёрнутая ветка) — в центре окна
  // (в следующем кадре: окно уже измерено; до этого древо скрыто — без «прыжка»)
  useLayoutEffect(() => {
    const id = requestAnimationFrame(() => {
      const f = focusId ? boxOf(focusId) : null;
      if (f) {
        const kids = model.nodes.some((n) => n.y > f.y && Math.abs(n.x + CARD.w / 2 - (f.x + f.w / 2)) < 600);
        const { W } = size();
        centerOn({ ...f, h: f.h + (kids ? CARD.h + CARD.gapY + CARD.label : 0) }, Math.min(1, W / 420), false);
      } else toViewer(false);
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- только при новой раскладке
  }, [model, focusId]);

  // колесо с Ctrl / щипок трекпада — масштаб; Safari: свой щипок страницы внутри окна не нужен
  useEffect(() => {
    const el = vp.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const cur = tRef.current;
      if (!cur) return;
      const r = el.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      const s = clamp(cur.s * Math.exp(-e.deltaY / 300), minScale(), MAX_SCALE);
      go({ s, x: px - ((px - cur.x) / cur.s) * s, y: py - ((py - cur.y) / cur.s) * s }, false);
    };
    const stop = (e: Event) => e.preventDefault();
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("gesturestart", stop);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("gesturestart", stop);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- см. clampX
  }, [go]);

  const local = (e: React.PointerEvent) => {
    const r = vp.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const startGesture = () => {
    const cur = tRef.current;
    if (!cur) return;
    const ps = [...pointers.current.values()];
    const mid = ps.length >= 2 ? { x: (ps[0]!.x + ps[1]!.x) / 2, y: (ps[0]!.y + ps[1]!.y) / 2 } : ps[0]!;
    const dist = ps.length >= 2 ? Math.hypot(ps[0]!.x - ps[1]!.x, ps[0]!.y - ps[1]!.y) : 0;
    gesture.current = { start: cur, p0: mid, dist, moved: gesture.current?.moved ?? false };
  };
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pointers.current.set(e.pointerId, local(e));
    if (pointers.current.size === 1) gesture.current = null;
    if (animate) setAnimate(false);
    startGesture();
  };
  const onMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return;
    pointers.current.set(e.pointerId, local(e));
    const g = gesture.current;
    const ps = [...pointers.current.values()];
    if (ps.length >= 2 && g.dist > 0) {
      const mid = { x: (ps[0]!.x + ps[1]!.x) / 2, y: (ps[0]!.y + ps[1]!.y) / 2 };
      const dist = Math.hypot(ps[0]!.x - ps[1]!.x, ps[0]!.y - ps[1]!.y);
      const s = clamp(g.start.s * (dist / g.dist), minScale(), MAX_SCALE);
      const cx = (g.p0.x - g.start.x) / g.start.s;
      const cy = (g.p0.y - g.start.y) / g.start.s;
      g.moved = true;
      put(clampX({ s, x: mid.x - cx * s, y: mid.y - cy * s }));
    } else if (ps.length === 1) {
      const dx = ps[0]!.x - g.p0.x;
      const dy = ps[0]!.y - g.p0.y;
      if (!g.moved && Math.hypot(dx, dy) < TAP_SLOP) return;
      g.moved = true;
      put(clampX({ ...g.start, x: g.start.x + dx, y: g.start.y + dy }));
    }
  };
  const onUp = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.delete(e.pointerId);
    if (gesture.current?.moved) suppress.current = true;
    if (pointers.current.size) startGesture();
    else setTimeout(() => (suppress.current = false), 400);
  };

  // фокус с клавиатуры / прокрутка браузером (scrollIntoView) — переводим в сдвиг древа
  const onScroll = () => {
    const el = vp.current;
    const cur = tRef.current;
    if (!el || !cur || (!el.scrollLeft && !el.scrollTop)) return;
    const next = { ...cur, x: cur.x - el.scrollLeft, y: cur.y - el.scrollTop };
    el.scrollLeft = 0;
    el.scrollTop = 0;
    setAnimate(false);
    put(next);
  };

  // высота окна — для подписей рядов (видна ли подпись)
  useEffect(() => {
    const el = vp.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setViewH(el.clientHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const viewerFemale = model.nodes.find((n) => n.isViewer)?.gender === "f";
  const H = viewH || 2000;

  return (
    <div className="flex flex-col gap-3">
    <div
      ref={vp}
      data-testid="tree"
      className="relative -mx-5 h-[min(68dvh,620px)] touch-none overflow-hidden border-y border-line bg-paper-deep/40 select-none sm:mx-0 sm:rounded-card sm:border"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onScroll={onScroll}
      onClickCapture={(e) => {
        if (suppress.current) {
          e.preventDefault();
          e.stopPropagation();
          suppress.current = false;
        }
      }}
    >
      <div
        className={`absolute top-0 left-0 origin-top-left ${t ? "" : "invisible"}`}
        style={{
          width: model.width,
          height: model.height,
          transform: t ? `translate3d(${t.x}px, ${t.y}px, 0) scale(${t.s})` : undefined,
          transition: animate ? `transform ${ANIM_MS}ms ease-out` : undefined,
        }}
      >
        <svg className="pointer-events-none absolute inset-0" width={model.width} height={model.height} aria-hidden>
          {model.capsules.map((c, i) => (
            <rect
              key={`c${i}`}
              x={c.x}
              y={c.y}
              width={c.w}
              height={c.h}
              rx={24}
              className={c.outline ? "fill-none stroke-line" : "fill-paper-deep stroke-line"}
              strokeWidth={1.5}
            />
          ))}
          {model.lines.map((l, i) => (
            <path
              key={i}
              d={l.d}
              fill="none"
              className={l.kind === "sibling" ? "stroke-muted" : "stroke-gold"}
              strokeWidth={l.kind === "sibling" ? 1.5 : 2}
              strokeDasharray={l.kind === "sibling" ? "4 4" : undefined}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
          {dashed?.length ? <RodDashes dashed={dashed} at={(id) => model.nodes.find((n) => n.id === id)} /> : null}
        </svg>
        {model.nodes.map((n) => (
          <PersonCard key={n.id} n={n} photo={photos[n.id]} showKo={showKo} active={n.id === selected} onOpen={() => onOpen(n.id)} family={family} />
        ))}
        {model.chips.map((c) => {
          const owner = model.nodes.find((n) => n.id === c.owner);
          const nextOpen = opened === "all" ? "all" : [...opened, c.owner];
          return (
            <Link
              key={c.owner}
              href={treeHref(treeBase, book, nextOpen, c.owner)}
              scroll={false}
              data-testid="tree-more"
              aria-label={tt("tree.more.aria", { n: c.count, name: owner?.name ?? "" })}
              className="press absolute flex items-center justify-center rounded-button border border-gold bg-paper text-base font-semibold text-ink"
              style={{ left: c.x, top: c.y, width: CARD.chipW, height: CARD.chipH }}
            >
              {/* #2009: вид уменьшается вместе с древом, поле нажатия — нет; карточки людей лежат выше (z-[1]) и своих нажатий не теряют */}
              <span aria-hidden data-tap className="absolute" style={tapArea(t?.s ?? 1)} />
              {tt("tree.more", { n: c.count })}
            </Link>
          );
        })}
      </div>

      {/* подписи рядов — прилипают к левому краю окна */}
      {t &&
        model.rows.map((r) => {
          const title = rowTitle(r.rel, rowLang, viewerFemale);
          if (!title || t.s < 0.5) return null; // мелко — подпись закрыла бы карточки
          const y = t.y + r.y * t.s + Math.max(0, (CARD.label * t.s - 24) / 2);
          if (y < -24 || y > H) return null;
          return (
            <div
              key={r.gen}
              className="pointer-events-none absolute top-0 left-2 rounded-button border border-line bg-paper/90 px-3 py-0.5 text-[11px] leading-5 tracking-widest text-muted uppercase"
              style={{ transform: `translateY(${y}px)`, transition: animate ? `transform ${ANIM_MS}ms ease-out` : undefined }}
              data-testid="tree-row-title"
            >
              {rowText(title, r.rel, locale, viewerFemale)}
              {rowSecond(title, locale) && (
                <span lang={title.lang ?? undefined} className="tracking-normal normal-case">
                  {" "}
                  · {rowSecond(title, locale)}
                </span>
              )}
            </div>
          );
        })}

    </div>
      <div className="flex flex-wrap items-center gap-2" aria-label={tt("tree.zoom.aria")}>
        <button type="button" className={round} onClick={() => zoom(0.8)} aria-label={tt("tree.zoom.out")}>
          −
        </button>
        <button type="button" className={round} onClick={() => zoom(1.25)} aria-label={tt("tree.zoom.in")}>
          +
        </button>
        <button type="button" className={tool} onClick={() => toViewer()} aria-label={tt("tree.toViewer")}>
          <span aria-hidden>⌖</span> {tt("tree.toViewer")}
        </button>
        <button type="button" className={tool} onClick={() => fitAll()} aria-label={tt("tree.fit")}>
          <span aria-hidden>⤢</span> {tt("tree.fit")}
        </button>
      </div>
    </div>
  );
}

function PersonCard({ n, photo, showKo, active, onOpen, family }: { n: TreeNode; photo?: string; showKo: boolean; active: boolean; onOpen: () => void; family?: TreeFamily | null }) {
  const { t: tt, locale } = useT();
  const { from, hasBook } = marksOf(family, n, tt);
  const viewer = n.isViewer && !from; // Р5г: рассказчик чужой семьи — не «книга»
  const border = viewer ? "border-2 border-seal" : n.loose ? "border border-dashed border-muted" : "border border-line";
  // длинное имя (ФИО) — до 3 строк мельче, короткое — до 2; длиннее — «…», целиком — в листе по нажатию
  const words = n.name.trim().split(/\s+/);
  const long = n.name.length > 16 && words.length >= 2;
  // слово длиннее 12 букв («Константинович») не влезает в строку 14 px — мельче, а не перенос посреди слова
  const huge = words.some((w) => w.length > 12);
  return (
    <button
      type="button"
      onClick={onOpen}
      data-testid="tree-person"
      data-from={from ? "other" : undefined}
      aria-label={ariaName(n, locale, [from, hasBook])}
      className={`absolute z-[1] block overflow-hidden rounded-card bg-paper p-0 text-center ${border} ${active ? "ring-2 ring-ink" : ""}`}
      style={{ left: n.x, top: n.y, width: CARD.w, height: CARD.h }}
    >
      {/* содержимое прижато к верху: Safari центрирует содержимое кнопки — так ничего не уходит вверх (#277) */}
      <span className="flex h-full w-full flex-col items-center justify-start gap-1 px-2 pt-2.5 pb-2">
        <Avatar n={n} photo={photo} size="card" />
        {hasBook && (
          <span aria-hidden className="absolute top-2 right-2 text-base leading-none">
            📖
          </span>
        )}
        <span
          lang="ru"
          data-testid="tree-name"
          className={`w-full font-serif break-words hyphens-auto text-ink ${huge ? "line-clamp-3 text-[12px] leading-[1.15]" : long ? "line-clamp-3 text-[13px] leading-[1.15]" : "line-clamp-2 text-[14px] leading-[1.2]"}`}
        >
          {n.name}
        </span>
        {showKo && n.nameKo && !from && (
          <span lang="ko" className="w-full truncate text-xs leading-tight text-ink-soft">
            {n.nameKo}
          </span>
        )}
        {n.years && <span className="text-xs leading-tight text-muted">{n.years}</span>}
        {from && <span className="w-full truncate text-[11px] leading-tight text-ink-soft">{from}</span>}
        {(viewer || n.label) && (
          <span className={`mt-auto w-full truncate text-[11px] leading-tight tracking-wide uppercase ${viewer ? "text-seal" : "text-jade"}`}>
            {viewer ? tt("tree.book") : kinText(n.label, locale)}
          </span>
        )}
      </span>
    </button>
  );
}

// ---------------- вид «Списком» ----------------

function TreeList({ model, photos, showKo, rowLang, onOpen, family }: { model: TreeModel; photos: Record<string, string>; showKo: boolean; rowLang: RowLang; onOpen: (id: string) => void; family?: TreeFamily | null }) {
  const { t: tt, locale } = useT();
  const viewerFemale = model.nodes.find((n) => n.isViewer)?.gender === "f";
  const byGen = new Map<number, TreeNode[]>();
  for (const n of [...model.nodes, ...model.hidden]) byGen.set(n.gen, [...(byGen.get(n.gen) ?? []), n]);
  const order = new Map(model.rows.flatMap((r) => r.ids).map((id, i) => [id, i]));
  const gens = [...byGen.keys()].sort((a, b) => a - b);
  return (
    <div className="flex flex-col gap-5" data-testid="tree-list">
      {gens.map((g) => {
        const list = byGen.get(g)!.sort((a, b) => (order.get(a.id) ?? 1e6) - (order.get(b.id) ?? 1e6) || byAge(a, b));
        const title = rowTitle(list[0]!.rel, rowLang, viewerFemale);
        return (
          <section key={g} className="flex flex-col gap-2">
            <h2 className="text-sm tracking-widest text-muted uppercase">
              {title ? rowText(title, list[0]!.rel, locale, viewerFemale) : tt("tree.generation")}
              {title && rowSecond(title, locale) && (
                <span lang={title.lang ?? undefined} className="tracking-normal normal-case">
                  {" "}
                  · {rowSecond(title, locale)}
                </span>
              )}
            </h2>
            <ul className="flex flex-col gap-2">
              {list.map((n) => ({ n, ...marksOf(family, n, tt) })).map(({ n, from, hasBook }) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => onOpen(n.id)}
                    aria-label={ariaName(n, locale, [from, hasBook])}
                    className={`press flex min-h-16 w-full items-center gap-3 rounded-card border bg-paper px-3 py-2 text-left active:bg-paper-deep ${n.isViewer && !from ? "border-seal" : n.loose ? "border-dashed border-muted" : "border-line"}`}
                  >
                    <Avatar n={n} photo={photos[n.id]} size="list" />
                    <span className="flex min-w-0 flex-col">
                      <span className="font-serif text-lg leading-snug break-words">{n.name}</span>
                      {showKo && n.nameKo && (
                        <span lang="ko" className="text-sm text-ink-soft">
                          {n.nameKo}
                        </span>
                      )}
                      <span className="text-sm text-muted">{[n.isViewer && !from ? tt("tree.book") : kinText(n.label, locale), n.years].filter(Boolean).join(" · ")}</span>
                      {(from || hasBook) && <span className="text-sm break-words text-ink-soft">{[from, hasBook && `📖 ${hasBook}`].filter(Boolean).join(" · ")}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

// ---------------- Р3в: свёрнутые ветви слоя «семья» ----------------

/** «Ещё 12 человек» — родня супругов: до нажатия в ответе только число, имена приходят следующим запросом. */
function Branches({ family, everyone, base, book, opened }: { family: TreeFamily; everyone: TreeNode[]; base: string; book: string | null; opened: string[] | "all" }) {
  const { t: tt, tp } = useT();
  const name = (id: string) => everyone.find((n) => n.id === id)?.name ?? "";
  /** Р5г: между карточкой и ветвью — тот, кого Роду не видно: чья это родня, не говорим */
  const of = (id: string) => (family.rod?.neutral.includes(id) ? tt("rt.kin") : tt("fam.branch.of", { name: name(id) }));
  const list = opened === "all" ? [] : opened;
  const shown = opened === "all" ? [] : family.open; // раскрыто всё разом — сворачивать по одной нечего
  const toggle = `${secondary} shrink-0`;
  if (!family.branches.length && !shown.length) return null;
  return (
    <section className="flex flex-col gap-3" data-testid="family-branches">
      <h2 className="text-sm tracking-widest text-seal uppercase">{tt("fam.branches")}</h2>
      <ul className="flex flex-col gap-2">
        {family.branches.map((b) => (
          <li key={b.gate} className={cardCls("deep", "md", "flex flex-wrap items-center justify-between gap-3")} data-testid="family-branch" data-count={b.count}>
            <span className="flex min-w-0 flex-col">
              <span className="font-serif text-lg break-words">{of(b.gate)}</span>
              <span className="text-ink-soft">{tp("fam.branch", b.count)}</span>
            </span>
            <Link href={treeHref(base, book, [...new Set([...list, b.gate])], b.gate)} scroll={false} className={toggle} aria-label={`${tt("fam.branch.open")}: ${family.rod?.neutral.includes(b.gate) ? tt("rt.kin") : name(b.gate)}`} data-testid="branch-open">
              {tt("fam.branch.open")}
            </Link>
          </li>
        ))}
        {shown.map((id) => (
          <li key={id} className={cardCls("deep", "md", "flex flex-wrap items-center justify-between gap-3")} data-testid="family-branch-opened">
            <span className="min-w-0 font-serif text-lg break-words">{of(id)}</span>
            <Link href={treeHref(base, book, list.filter((x) => x !== id), id)} scroll={false} className={toggle} aria-label={`${tt("fam.branch.close")}: ${name(id)}`} data-testid="branch-close">
              {tt("fam.branch.close")}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Р3в: что говорят о человеке разные книги — «из книги …», «В других книгах: …», годы, слова рассказов. */
function FamilyFacts({ card, family }: { card: FamilyCard; family: TreeFamily }) {
  const { t: tt } = useT();
  const book = (id: string) => fromText(family, id, tt);
  return (
    <div className="flex flex-col gap-2" data-testid="family-facts">
      {card.from && (
        <p className="text-ink-soft" data-testid="family-from">
          {book(card.from)}
        </p>
      )}
      {card.otherNames.length > 0 && <p data-testid="family-names">{tt("fam.names", { names: card.otherNames.join(", ") })}</p>}
      {card.birthYears.length > 0 && <p data-testid="family-born">{tt("fam.born", { years: card.birthYears.join(" / ") })}</p>}
      {card.deathYears.length > 0 && <p data-testid="family-died">{tt("fam.died", { years: card.deathYears.join(" / ") })}</p>}
      {card.about.map((a) => (
        <p key={a.familyId} className="rounded-card bg-paper-deep px-4 py-3">
          {a.text}
          <span className="block text-sm text-muted">{book(a.familyId)}</span>
        </p>
      ))}
    </div>
  );
}

/** Р4б (флаг family_names): имя с карточки — во все книги владельца. Сначала вопрос: правку увидят все, кому эти книги открыты. */
function SpellEverywhere({ card, name, family, busy, onSpell }: { card: FamilyCard; name: string; family: TreeFamily; busy: boolean; onSpell: (p: PersonRef, name: string) => Promise<boolean> }) {
  const { t: tt } = useT();
  const [sure, setSure] = useState(false);
  if (!sure)
    return (
      <button type="button" className={secondary} disabled={busy} onClick={() => setSure(true)} data-testid="family-spell">
        {tt("fam.spell")}
      </button>
    );
  return (
    <div role="group" aria-label={tt("fam.spell")} className="flex flex-col gap-3 rounded-card border border-line p-4" data-testid="family-spell-ask">
      <p>{tt("fam.spell.q", { name })}</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" className={primary} disabled={busy} onClick={() => void onSpell(editPlace(card, family.familyId), name)} data-testid="family-spell-yes">
          {busy ? tt("tree.saving") : tt("fam.spell.yes")}
        </button>
        <button type="button" className={secondary} disabled={busy} onClick={() => setSure(false)}>
          {tt("tree.cancel")}
        </button>
      </div>
    </div>
  );
}

/** Р3в: книги этого человека, «Исправить» в древе его книги и «Разъединить». */
function FamilyActions({ card, family, canFix, busy, onSeparate }: { card: FamilyCard; family: TreeFamily; canFix: boolean; busy: boolean; onSeparate: (p: PersonRef) => Promise<boolean> }) {
  const { t: tt } = useT();
  const [sure, setSure] = useState<PersonRef | null>(null);
  const caption = (id: string) => family.captions[id] ?? "";
  const at = editPlace(card, family.familyId);
  const fix = canFix ? family.books[at.familyId]?.tree : null;
  const targets = family.separate ? splitTargets(card.books, family.familyId) : [];
  return (
    <>
      {card.books
        .filter((b) => b.storytellerId && family.books[b.familyId])
        .map((b) => (
          <Link key={b.familyId} href={family.books[b.familyId]!.href} className={`${linkRow} border border-gold bg-paper-deep font-semibold`} data-testid="family-open-book">
            <span>📖 {tt("tree.openBook", { name: caption(b.familyId) })}</span>
            <span className="text-seal">→</span>
          </Link>
        ))}
      {fix && (
        <Link href={treeHref(fix, null, "all", at.personId)} className={`${secondary} text-center`} data-testid="family-fix">
          ✎ {tt("fam.fix", { name: caption(at.familyId) })}
        </Link>
      )}
      {sure ? (
        <div role="group" aria-label={tt("fam.split")} className="flex flex-col gap-3 rounded-card border border-line p-4">
          <p>{tt("fam.split.q")}</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" className={primary} disabled={busy} onClick={() => void onSeparate({ familyId: sure.familyId, personId: sure.personId })} data-testid="family-split-yes">
              {busy ? tt("tree.saving") : tt("fam.split.yes")}
            </button>
            <button type="button" className={secondary} disabled={busy} onClick={() => setSure(null)}>
              {tt("tree.cancel")}
            </button>
          </div>
        </div>
      ) : (
        targets.map((p) => (
          <button key={p.familyId} type="button" className={secondary} disabled={busy} onClick={() => setSure(p)} data-testid="family-split">
            {targets.length > 1 ? tt("fam.split.of", { name: caption(p.familyId) }) : tt("fam.split")}
          </button>
        ))
      )}
    </>
  );
}

// ---------------- лист человека ----------------

function Sheet({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  const { t: tt } = useT();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/30" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className="max-h-[85dvh] w-full max-w-xl overflow-y-auto rounded-t-card bg-paper px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-button bg-line" aria-hidden />
        {children}
        <button type="button" onClick={onClose} className={`${secondary} mt-4 w-full`}>
          {tt("tree.close")}
        </button>
      </div>
    </div>
  );
}

export function PersonSheet({
  n,
  photo,
  mode,
  setMode,
  busy,
  links,
  canEdit,
  familyName,
  startQuery,
  showKo,
  everyone,
  placed,
  ownBook,
  chapterTitles,
  onSubmit,
  onPhoto,
  family = null,
  own = null,
  onRod,
  rodError,
  refusal = null,
  onSeparate,
  onSpell,
}: {
  n: TreeNode;
  photo?: string;
  mode: Mode;
  setMode: (m: Mode) => void;
  busy: boolean;
  links: TreeLinks;
  canEdit: boolean;
  familyName: string;
  startQuery?: [string, string][];
  showKo: boolean;
  everyone: TreeNode[];
  placed: TreeNode[];
  ownBook: boolean;
  chapterTitles: Record<string, string>;
  onSubmit: (op: TreeOp) => Promise<boolean>;
  onPhoto: (file: File | null) => Promise<boolean>;
  family?: TreeFamily | null;
  own?: TreeRodOwn | null;
  onRod?: (op: RodCardOp) => Promise<boolean>;
  rodError?: string | null;
  /** #1926: правку, фото или слияние не приняли — почему; рядом с нажатой кнопкой */
  refusal?: string | null;
  onSeparate?: (person: PersonRef) => Promise<boolean>;
  onSpell?: (person: PersonRef, name: string) => Promise<boolean>;
}) {
  const [form, setForm] = useState({
    name: n.realName ?? "",
    nameKo: n.kinOnly ? "" : (n.nameKo ?? ""),
    birthYear: n.birthYear ? String(n.birthYear) : "",
    deathYear: n.deathYear ? String(n.deathYear) : "",
    gender: n.gender,
    birthPlace: n.storytellerId ? "" : (n.place ?? ""),
  });
  const [into, setInto] = useState("");
  const [sure, setSure] = useState(false);
  const [role, setRole] = useState<PlaceRole | "">("");
  const [other, setOther] = useState("");
  const others = everyone.filter((o) => o.id !== n.id);
  const target = others.find((o) => o.id === into);
  const onTree = placed.some((p) => p.id === n.id);
  const chapters = n.storyIds.filter((id) => chapterTitles[id]);
  const { t: tt, locale } = useT();
  const card = family?.cards[n.id] ?? null;
  /** Р3в: в слое «семья» у человека может быть книга, которую открыли не сейчас, — «Записать историю» тогда не зовём */
  const hasBook = card ? card.books.some((b) => b.storytellerId) : Boolean(n.storytellerId && ownBook);
  const born = n.gender === "f" ? tt("tree.born.f") : n.gender === "m" ? tt("tree.born.m") : tt("tree.born.n");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-4">
        <Avatar n={n} photo={photo} size="sheet" />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="font-serif text-2xl leading-tight break-words" data-testid="sheet-name">
            {n.name}
            {showKo && n.nameKo && (
              <span className="text-ink-soft" lang="ko">
                {" "}· {n.nameKo}
              </span>
            )}
          </p>
          <p className="text-ink-soft">{[n.isViewer && !card?.from ? tt("tree.ownBook") : kinText(n.label, locale), n.years].filter(Boolean).join(" · ")}</p>
          {n.place && (
            <p className="text-ink-soft">
              {born} {n.place}
            </p>
          )}
          {n.kinOnly && <p className="text-sm text-muted">{tt("tree.kinOnly")}</p>}
          {n.checked && <p className="text-sm text-jade">{tt("tree.checked")}</p>}
        </div>
      </div>

      {rodError && (
        <p role="alert" className="rounded-card border border-danger/50 bg-paper px-4 py-3 text-danger" data-testid="rod-error">
          {rodError}
        </p>
      )}
      {own?.canManage && onRod && !card?.from && <RodHints n={n} own={own} busy={busy} onAct={onRod} />}

      {mode === "view" && (
        <div className="flex flex-col gap-3">
          <Refusal text={refusal} />
          {family && card && <FamilyFacts card={card} family={family} />}
          {family?.spell && card && onSpell && card.otherNames.length > 0 && !n.kinOnly && n.realName && (
            <SpellEverywhere card={card} name={n.realName} family={family} busy={busy} onSpell={onSpell} />
          )}
          {canEdit && (
            <div className="flex flex-wrap gap-3">
              <label className={`${secondary} inline-flex cursor-pointer items-center ${busy ? "opacity-50" : ""}`}>
                📷 {photo ? tt("tree.photo.change") : tt("tree.photo.add")}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  disabled={busy}
                  data-testid="photo-input"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f) void onPhoto(f);
                  }}
                />
              </label>
              {n.ownPhoto && (
                <button type="button" className={secondary} disabled={busy} onClick={() => void onPhoto(null)}>
                  {tt("tree.photo.remove")}
                </button>
              )}
            </div>
          )}
          {busy && <p className="text-sm text-muted">{tt("tree.saving")}</p>}

          {chapters.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-sm tracking-widest text-muted uppercase">{tt("tree.inChapters")}</p>
              <div className="flex flex-wrap gap-2">
                {chapters.map((id) =>
                  links.chapterQuery !== null ? (
                    <Link key={id} href={`/chapter/${id}${links.chapterQuery}`} className="inline-flex min-h-12 items-center rounded-button bg-paper-deep px-4 text-ink-soft">
                      {chapterTitles[id]} →
                    </Link>
                  ) : (
                    <span key={id} className="inline-flex min-h-12 items-center rounded-button bg-paper-deep px-4 text-ink-soft">
                      {chapterTitles[id]}
                    </span>
                  ),
                )}
              </div>
            </div>
          )}

          {hasBook ? (
            links.book && !card ? (
              <Link href={links.book} className={`${linkRow} border border-gold bg-paper-deep font-semibold`}>
                <span>📖 {tt("tree.openBook", { name: familyName })}</span>
                <span className="text-seal">→</span>
              </Link>
            ) : null
          ) : links.recordFrom !== null ? (
            <Link href={recordHref((links.recordPayer ?? links.secondBookOffer) ? links.recordFrom : null, familyName, n, startQuery, links.recordPerson)} className={`${linkRow} bg-seal font-semibold text-paper`} data-testid="record-story">
              <span>{recordLabel(n, tt, locale)}</span>
              <span>→</span>
            </Link>
          ) : links.centerRecord && !n.isViewer && !n.deathYear ? (
            <Link href={`${links.centerRecord}?person=${n.id}`} className={`${linkRow} bg-seal font-semibold text-paper`} data-testid="center-record">
              <span>{recordLabel(n, tt, locale)}</span>
              <span>→</span>
            </Link>
          ) : null}
          {!n.storytellerId && !hasBook && links.recordFrom !== null && links.secondBookOffer && <p className="-mt-1 text-sm text-muted">{tt("tree.secondBook", { pct: SECOND_BOOK_PCT })}</p>}
          {own && onRod && card && family?.rod && <RodForeignActions card={card} rod={family.rod} canManage={own.canManage} canHint={own.canHint} busy={busy} onAct={onRod} />}
          {own && onRod && !card?.from && <RodOwnActions n={n} own={own} busy={busy} onAct={onRod} />}
          {family && card && onSeparate && <FamilyActions card={card} family={family} canFix={links.recordFrom !== null} busy={busy} onSeparate={onSeparate} />}
          {canEdit && (
            <div className="flex flex-wrap gap-3">
              <button type="button" className={secondary} onClick={() => setMode("edit")}>
                ✎ {tt("tree.edit")}
              </button>
              {others.length > 0 && (
                <button type="button" className={secondary} onClick={() => setMode("merge")}>
                  {tt("tree.merge")}
                </button>
              )}
              {placed.length > 0 && !n.isViewer && (
                <button type="button" className={onTree ? secondary : `${secondary} border-seal`} onClick={() => setMode("place")}>
                  {onTree ? tt("tree.place.onTree") : tt("tree.place.add")}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {canEdit && mode === "edit" && (
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            // #457: место рождения — только у людей без своей книги (у рассказчика оно со /start) и только если поменяли
            const birthPlace = !n.storytellerId && form.birthPlace.trim() !== (n.place ?? "") ? form.birthPlace : undefined;
            void onSubmit({ op: "update", id: n.id, name: form.name, nameKo: showKo ? form.nameKo : undefined, birthYear: form.birthYear, deathYear: form.deathYear, gender: form.gender, birthPlace });
          }}
        >
          <label className="flex flex-col gap-1">
            <span className="text-sm text-muted">{tt("tree.f.name")}</span>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={80} className={field} autoComplete="off" placeholder={n.kinOnly ? tt("tree.f.howCalled", { name: n.name.toLowerCase() }) : ""} disabled={busy} />
          </label>
          {showKo && (
            <label className="flex flex-col gap-1">
              <span className="text-sm text-muted">{tt("tree.f.ko")}</span>
              <input value={form.nameKo} onChange={(e) => setForm({ ...form, nameKo: e.target.value })} maxLength={80} className={field} lang="ko" autoComplete="off" disabled={busy} />
            </label>
          )}
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-sm text-muted">{tt("tree.f.birth")}</span>
              <input value={form.birthYear} onChange={(e) => setForm({ ...form, birthYear: e.target.value })} inputMode="numeric" maxLength={4} className={field} placeholder="1915" disabled={busy} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-sm text-muted">{tt("tree.f.death")}</span>
              <input value={form.deathYear} onChange={(e) => setForm({ ...form, deathYear: e.target.value })} inputMode="numeric" maxLength={4} className={field} placeholder={tt("tree.f.deathPh")} disabled={busy} />
            </label>
          </div>
          {!n.storytellerId && (
            <label className="flex flex-col gap-1">
              <span className="text-sm text-muted">{tt("tree.f.place")}</span>
              <input
                value={form.birthPlace}
                onChange={(e) => setForm({ ...form, birthPlace: e.target.value })}
                maxLength={80}
                className={field}
                autoComplete="off"
                placeholder={tt("tree.f.placePh")}
                disabled={busy}
                data-testid="birth-place"
              />
            </label>
          )}
          <div className="flex gap-2" role="radiogroup" aria-label={tt("tree.f.gender")}>
            {(
              [
                ["m", tt("tree.f.he")],
                ["f", tt("tree.f.she")],
              ] as const
            ).map(([g, label]) => (
              <button
                key={g}
                type="button"
                role="radio"
                aria-checked={form.gender === g}
                onClick={() => setForm({ ...form, gender: g })}
                className={`min-h-12 flex-1 rounded-button border px-4 ${form.gender === g ? "border-ink bg-paper-deep font-semibold" : "border-line bg-paper text-ink-soft"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <Refusal text={refusal} />
          <div className="flex flex-wrap gap-3">
            <button type="submit" className={primary} disabled={busy}>
              {busy ? tt("tree.saving") : tt("tree.save")}
            </button>
            <button type="button" className={secondary} onClick={() => setMode("view")} disabled={busy}>
              {tt("tree.cancel")}
            </button>
          </div>
        </form>
      )}

      {canEdit && mode === "merge" && (
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span>{tt("tree.merge.q", { name: n.name })}</span>
            <select value={into} onChange={(e) => (setInto(e.target.value), setSure(false))} className={field} disabled={busy}>
              <option value="">{tt("tree.merge.choose")}</option>
              {others.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                  {o.label ? ` (${kinText(o.label, locale)})` : ""}
                </option>
              ))}
            </select>
          </label>
          {target && <p className="text-sm text-ink-soft">{tt("tree.merge.stays", { name: target.name })}</p>}
          <Refusal text={refusal} />
          <div className="flex flex-wrap gap-3">
            <button type="button" className={primary} disabled={busy || !into} onClick={() => (sure ? void onSubmit({ op: "merge", id: n.id, into }) : setSure(true))}>
              {busy ? tt("tree.merge.busy") : sure ? tt("tree.merge.sure") : tt("tree.merge.do")}
            </button>
            <button type="button" className={secondary} onClick={() => setMode("view")} disabled={busy}>
              {tt("tree.cancel")}
            </button>
          </div>
        </div>
      )}

      {canEdit && mode === "place" && (
        <div className="flex flex-col gap-3">
          <p>
            <span className="font-semibold">{n.name}</span> {tt("tree.place.is")}
          </p>
          <select value={role} onChange={(e) => setRole(e.target.value as PlaceRole | "")} className={field} disabled={busy} aria-label={tt("tree.place.roleAria")}>
            <option value="">{tt("tree.place.role")}</option>
            {PLACE_ROLES.map((r) => (
              <option key={r.role} value={r.role}>
                {placeRoleText(r, locale)}
              </option>
            ))}
          </select>
          <select value={other} onChange={(e) => setOther(e.target.value)} className={field} disabled={busy} aria-label={tt("tree.place.forAria")}>
            <option value="">{tt("tree.place.for")}</option>
            {placed
              .filter((o) => o.id !== n.id)
              .map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                  {o.label ? ` (${kinText(o.label, locale)})` : ""}
                </option>
              ))}
          </select>
          <p className="text-sm text-muted">{tt("tree.place.replaced")}</p>
          <Refusal text={refusal} />
          <div className="flex flex-wrap gap-3">
            <button type="button" className={primary} disabled={busy || !role || !other} onClick={() => role && void onSubmit({ op: "place", id: n.id, role, other })}>
              {busy ? tt("tree.saving") : tt("tree.place.do")}
            </button>
            <button type="button" className={secondary} onClick={() => setMode("view")} disabled={busy}>
              {tt("tree.cancel")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const intoView = (el: HTMLElement | null) => el?.scrollIntoView({ block: "nearest" });
/** Отказ рядом с кнопкой; лист длиннее экрана — подводим к нему (один раз, когда появился). */
function Refusal({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <p role="alert" ref={intoView} className="rounded-card border border-danger/50 bg-paper px-4 py-3 text-danger" data-testid="tree-refusal">
      {text}
    </p>
  );
}

function AddPerson({ nodes, busy, onSubmit, refusal }: { nodes: TreeNode[]; busy: boolean; onSubmit: (op: TreeOp) => Promise<boolean>; refusal: string | null }) {
  const { t: tt, locale } = useT();
  const empty = { name: "", nameKo: "", birthYear: "", deathYear: "", role: "" as PlaceRole | "", other: "" };
  const [form, setForm] = useState(empty);
  // #1243: имя, годы, «кем приходится» и «для кого», выбранные до гидрации, — в состояние (кнопка «Добавить» включается по нему)
  const early = useEarlyFields((name, value) => setForm((f) => (name in f ? { ...f, [name]: value } : f)));
  if (nodes.length === 0) return null;
  return (
    <section className="flex flex-col gap-3 border-t border-line pt-6">
      <h2 className="font-serif text-2xl">{tt("tree.add.title")}</h2>
      <form
        ref={early}
        className="flex flex-col gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!form.role) return;
          const ok = await onSubmit({ op: "add", name: form.name, nameKo: form.nameKo || null, birthYear: form.birthYear, deathYear: form.deathYear, role: form.role, other: form.other });
          if (ok) setForm(empty);
        }}
      >
        <input name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={80} className={field} placeholder={tt("tree.add.namePh")} autoComplete="off" disabled={busy} aria-label={tt("tree.f.name")} />
        <div className="grid grid-cols-2 gap-3">
          <select name="role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as PlaceRole | "" })} className={field} disabled={busy} aria-label={tt("tree.place.roleAria")}>
            <option value="">{tt("tree.place.role")}</option>
            {PLACE_ROLES.map((r) => (
              <option key={r.role} value={r.role}>
                {placeRoleText(r, locale)}
              </option>
            ))}
          </select>
          <select name="other" value={form.other} onChange={(e) => setForm({ ...form, other: e.target.value })} className={field} disabled={busy} aria-label={tt("tree.place.forAria")}>
            <option value="">{tt("tree.place.for")}</option>
            {nodes.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input name="birthYear" value={form.birthYear} onChange={(e) => setForm({ ...form, birthYear: e.target.value })} inputMode="numeric" maxLength={4} className={field} placeholder={tt("tree.f.birth")} disabled={busy} aria-label={tt("tree.f.birth")} />
          <input name="deathYear" value={form.deathYear} onChange={(e) => setForm({ ...form, deathYear: e.target.value })} inputMode="numeric" maxLength={4} className={field} placeholder={tt("tree.f.death")} disabled={busy} aria-label={tt("tree.f.death")} />
        </div>
        <Refusal text={refusal} />
        <button type="submit" className={`${primary} self-start`} disabled={busy || !form.name.trim() || !form.role || !form.other}>
          {busy ? tt("tree.add.busy") : tt("tree.add.do")}
        </button>
      </form>
    </section>
  );
}
