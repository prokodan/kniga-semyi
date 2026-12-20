"use client";
// Словарь имён (#104): записи по группам, правка написания RU / KR и описания, объединение двух записей,
// добавление вручную. Сохранение — ручки /api/families/<токен>/entities; после ответа страница обновляется.
// #299: `ko` — в книге есть корейский (RU + KR, по умолчанию). Без него — без корейских подписей и поля «По-корейски»;
// уже записанное корейское написание при сохранении не теряется (форма отправляет прежнее значение).
// #311: `kk` — книга RU + KZ (флаг lang_kk): у людей и мест поле «По-казахски» (name_kk); правка → перевод kk этих глав
// заново. Без `kk` форма и запросы — как до #311 (name_kk не отправляем).
// #374 (флаг lang_change): поле на каждый язык книги — RU + KR + докупленный казахский: и `ko`, и `kk`; `to` — «на корейский
// и казахский» в подсказке под формой (по умолчанию «на казахский», как было).
// #411: `koUi` — корейские подписи разделов (사람 / 장소 / 낱말) по базовой паре семьи; поле «По-корейски» — по `ko`
// (докупленный корейский у RU + KZ: поле есть, подписи — нет). По умолчанию `koUi = ko` — как раньше.
// #412: подсказки полей по виду записи (место — пример места, не имени). #414 п. 6 (флаг family_review, `review`):
// «Имя верное» / «Место верное» / «Слово верное» — семья подтвердила без правки (components/decisions/ConfirmButton).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { ConfirmButton } from "@/components/decisions/ConfirmButton";
import { useLocale, useT } from "@/lib/i18n/client";
import { namesSavedIn } from "@/lib/i18n/tails";
import type { BookLang } from "@/lib/types";
import type { FamilyEntity, FamilyEntityKind } from "@/lib/types";

/** Запись словаря (name_kk — #298, в FamilyEntity с #370). */
type Entity = FamilyEntity;

/** У слов казахское написание не входит в перевод (как и корейское у готовых глав) — поле только у людей и мест. */
const KK_KINDS: readonly FamilyEntityKind[] = ["person", "place"];

export interface ChapterRef {
  id: string;
  title: string;
}

// Л9c (#1177): подписи видов записей и подсказки полей — ключи nm.kind.* / nm.one.* / nm.empty.* / nm.hint.*; корейская подпись раздела (사람 …) — самоназвание
const KINDS: { kind: FamilyEntityKind; ko: string }[] = [
  { kind: "person", ko: "사람" },
  { kind: "place", ko: "장소" },
  { kind: "word", ko: "낱말" },
];

const field = "w-full rounded-card border border-line bg-paper px-4 py-3 text-lg text-ink placeholder:text-muted focus:border-ink focus:outline-none";
const primary = "min-h-12 rounded-button bg-seal px-6 py-3 text-lg font-semibold text-paper active:bg-seal-dark disabled:opacity-50";
const secondary = "min-h-12 rounded-button border border-line bg-paper px-4 py-3 text-lg text-ink disabled:opacity-50";

interface Notice {
  ok: boolean;
  text: string;
  book?: boolean;
}

/** Ответ ручки словаря: сообщение (по-русски) и что сделано — по этому Ф2 (#1450) пишет ответ на языке интерфейса. */
type Saved = { message?: string; bookOutdated?: boolean; chapters?: number; retranslate?: unknown[]; spelled?: boolean };

async function send(url: string, method: string, body: unknown): Promise<{ ok: boolean; offline?: boolean; data: Saved }> {
  try {
    const res = await fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => ({}))) as Saved;
    return { ok: res.ok, data };
  } catch {
    return { ok: false, offline: true, data: {} };
  }
}

export function NamesEditor({
  token,
  entities,
  chapters,
  ko = true,
  koUi = ko,
  kk = false,
  to = "на казахский", // i18n-ok: значение по умолчанию для русского интерфейса, как было
  review = false,
  readOnly = false,
  langs,
}: {
  token: string;
  entities: Entity[];
  chapters: ChapterRef[];
  ko?: boolean;
  /** #411: корейские подписи разделов — по базовой паре семьи */
  koUi?: boolean;
  kk?: boolean;
  /** #374: на какие языки переведём главы заново после правки имени (подсказка под формой) */
  to?: string;
  /** #414 п. 6 (флаг family_review): кнопка «Имя верное» */
  review?: boolean;
  /** А5-2 (#1108, флаг accounts_v1): читатель — словарь без «Исправить», «Это тот же…», «Имя верное» и «Добавить в словарь» */
  readOnly?: boolean;
  /** Ф2 (#1450): языки книги — для ответа после правки на языке интерфейса («переводы … обновятся») */
  langs?: readonly BookLang[];
}) {
  const router = useRouter();
  const { t } = useT();
  const { locale } = useLocale();
  const [notice, setNotice] = useState<Notice | null>(null);
  const api = `/api/families/${encodeURIComponent(token)}/entities`;
  const titles = new Map(chapters.map((c) => [c.id, c.title]));

  const done = (r: Awaited<ReturnType<typeof send>>) => {
    // Ф2 (#1450): удачная правка — ответ на языке интерфейса по тому, что сделано (на русском — сообщение ручки, как было)
    const own = locale !== "ru" && r.ok && (r.data.chapters !== undefined || r.data.spelled) ? namesSavedIn(locale, r.data, langs ?? ["ru"]) : null;
    setNotice({ ok: r.ok, text: own ?? r.data.message ?? (r.offline ? t("dec.offline") : r.ok ? t("dr.srv.saved") : t("dr.saveFail")), book: r.ok && r.data.bookOutdated });
    if (r.ok) router.refresh();
    return r.ok;
  };

  return (
    <div className="flex flex-col gap-8">
      {notice && (
        <div role="status" className={`flex flex-col gap-2 rounded-card border px-4 py-3 ${notice.ok ? "border-jade/50 bg-paper" : "border-danger/50 bg-paper text-danger"}`}>
          <p>{notice.ok ? "✓ " : ""}{notice.text}</p>
          {notice.book && (
            <Link href={`/book/${token}`} className="inline-flex min-h-12 items-center font-semibold text-seal">
              {t("nm.rebuild")}
            </Link>
          )}
        </div>
      )}

      {entities.length === 0 && (
        <p className="rounded-card bg-paper-deep p-4 text-ink-soft">
          {readOnly ? t("nm.emptyRo") : t("nm.empty")}
        </p>
      )}

      {KINDS.map((k) => {
        const list = entities.filter((e) => e.kind === k.kind);
        if (list.length === 0 && entities.length === 0) return null;
        return (
          <section key={k.kind} className="flex flex-col gap-3">
            <h2 className="text-sm tracking-widest text-seal uppercase">
              {koUi ? (
                <>
                  {t(`nm.kind.${k.kind}`)} <span lang="ko">· {k.ko}</span>
                </>
              ) : (
                t(`nm.kind.${k.kind}`)
              )}
            </h2>
            {list.length === 0 ? (
              <p className="text-muted">{t(`nm.empty.${k.kind}`)}</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {list.map((e) => (
                  <EntityCard key={e.id} api={api} entity={e} token={token} titles={titles} others={entities.filter((o) => o.id !== e.id && o.kind === e.kind)} onDone={done} ko={ko} kk={kk} to={to} review={review} readOnly={readOnly} />
                ))}
              </ul>
            )}
          </section>
        );
      })}

      {readOnly ? null : <AddForm api={api} onDone={done} ko={ko} kk={kk} />}
    </div>
  );
}

function EntityCard({
  api,
  entity,
  token,
  titles,
  others,
  onDone,
  ko,
  kk,
  to,
  review,
  readOnly,
}: {
  api: string;
  entity: Entity;
  token: string;
  titles: Map<string, string>;
  others: Entity[];
  onDone: (r: Awaited<ReturnType<typeof send>>) => boolean;
  ko: boolean;
  kk: boolean;
  to: string;
  review: boolean;
  readOnly: boolean;
}) {
  const { t } = useT();
  const [mode, setMode] = useState<"view" | "edit" | "merge">("view");
  const initial = () => ({ name_ru: entity.name_ru, name_ko: entity.name_ko ?? "", name_kk: entity.name_kk ?? "", description: entity.description ?? "" });
  const [form, setForm] = useState(initial);
  const kkField = kk && KK_KINDS.includes(entity.kind);
  const [into, setInto] = useState("");
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (ev: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: ev.target.value });

  const save = async () => {
    setBusy(true);
    const body = { name_ru: form.name_ru, name_ko: form.name_ko || null, description: form.description || null };
    const r = await send(`${api}/${entity.id}`, "PATCH", kkField ? { ...body, name_kk: form.name_kk || null } : body);
    setBusy(false);
    if (onDone(r)) setMode("view");
  };
  const merge = async () => {
    if (!sure) return setSure(true);
    setBusy(true);
    const r = await send(`${api}/${entity.id}/merge`, "POST", { into });
    setBusy(false);
    setSure(false);
    if (onDone(r)) setMode("view");
  };
  const stories = entity.story_ids.filter((id) => titles.has(id));
  const target = others.find((o) => o.id === into);

  return (
    <li className="flex flex-col gap-3 rounded-card border border-line bg-paper p-4">
      {mode === "edit" ? (
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-sm text-muted">{t("nm.byRu")}</span>
            <input value={form.name_ru} onChange={set("name_ru")} maxLength={80} className={field} autoComplete="off" disabled={busy} />
          </label>
          {ko && (
            <label className="flex flex-col gap-1">
              <span className="text-sm text-muted">{t("nm.byKo")}</span>
              <input value={form.name_ko} onChange={set("name_ko")} maxLength={80} className={field} autoComplete="off" lang="ko" disabled={busy} />
            </label>
          )}
          {kkField && (
            <label className="flex flex-col gap-1">
              <span className="text-sm text-muted">{t("nm.byKk")}</span>
              <input value={form.name_kk} onChange={set("name_kk")} maxLength={80} className={field} autoComplete="off" lang="kk" disabled={busy} />
            </label>
          )}
          <label className="flex flex-col gap-1">
            <span className="text-sm text-muted">{t("nm.about")}</span>
            <input value={form.description} onChange={set("description")} maxLength={200} className={field} autoComplete="off" disabled={busy} placeholder={t(`nm.hint.${entity.kind}.edit`)} />
          </label>
          <p className="text-sm text-muted">
            {entity.kind === "word" && ko
              ? t("nm.note.word")
              : kkField
                ? t("nm.note.kk", { to })
                : t("nm.note")}
          </p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => void save()} disabled={busy || !form.name_ru.trim()} className={primary}>
              {busy ? t("dec.saving") : t("bookAny.edit.save")}
            </button>
            <button type="button" onClick={() => setMode("view")} disabled={busy} className={secondary}>
              {t("nm.cancel")}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          <p className="font-serif text-2xl leading-tight">
            {entity.name_ru}
            {ko && entity.name_ko && (
              <span className="text-ink-soft" lang="ko">
                {" "}· {entity.name_ko}
              </span>
            )}
            {kkField && entity.name_kk && (
              <span className="text-ink-soft" lang="kk">
                {" "}· {entity.name_kk}
              </span>
            )}
          </p>
          {entity.description && <p className="text-ink-soft">{entity.description}</p>}
          {entity.source === "family" && <p className="text-sm text-jade">{t("nm.confirmed")}</p>}
        </div>
      )}

      {stories.length > 0 && mode !== "edit" && (
        <div className="flex flex-wrap gap-2">
          {stories.map((id) => (
            <Link key={id} href={`/chapter/${id}?token=${encodeURIComponent(token)}`} className="inline-flex min-h-12 items-center rounded-button bg-paper-deep px-3 text-sm text-ink-soft">
              {titles.get(id)} →
            </Link>
          ))}
        </div>
      )}

      {mode === "merge" && (
        <div className="flex flex-col gap-3 rounded-card bg-paper-deep p-3">
          <label className="flex flex-col gap-1">
            <span>{t("nm.mergeQ", { name: entity.name_ru })}</span>
            <select value={into} onChange={(ev) => (setInto(ev.target.value), setSure(false))} className={field} disabled={busy}>
              <option value="">{t("nm.choose")}</option>
              {others.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name_ru}
                  {ko && o.name_ko ? ` · ${o.name_ko}` : ""}
                  {kkField && o.name_kk ? ` · ${o.name_kk}` : ""}
                </option>
              ))}
            </select>
          </label>
          {target && (
            <p className="text-sm text-ink-soft">
              {t("nm.mergeNote", { from: entity.name_ru, to: target.name_ru })}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => void merge()} disabled={busy || !into} className={primary}>
              {busy ? t("nm.merging") : sure ? t("nm.mergeYes") : t("nm.merge")}
            </button>
            <button type="button" onClick={() => (setMode("view"), setSure(false))} disabled={busy} className={secondary}>
              {t("nm.cancel")}
            </button>
          </div>
        </div>
      )}

      {mode === "view" && !readOnly && (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => (setForm(initial()), setMode("edit"))}
            className={secondary}
          >
            {t("nm.fix")}
          </button>
          {review && entity.source !== "family" && (
            <ConfirmButton
              token={token}
              refTo={{ type: "entity", id: entity.id }}
              label={t(`nm.ok.${entity.kind}`)}
              onDone={(ok, text) => void onDone({ ok, data: { message: text } })}
            />
          )}
          {others.length > 0 && (
            <button type="button" onClick={() => setMode("merge")} className={secondary}>
              {t("nm.same")}
            </button>
          )}
        </div>
      )}
    </li>
  );
}

function AddForm({ api, onDone, ko, kk }: { api: string; onDone: (r: Awaited<ReturnType<typeof send>>) => boolean; ko: boolean; kk: boolean }) {
  const { t } = useT();
  const empty = { kind: "person" as FamilyEntityKind, name_ru: "", name_ko: "", name_kk: "", description: "" };
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  // #1243: имя и описание, набранные до гидрации, — в состояние (кнопка «Добавить» включается по имени)
  const early = useEarlyFields((name, value) => setForm((f) => (name in f ? { ...f, [name]: value } : f)));
  const kkField = kk && KK_KINDS.includes(form.kind);
  const add = async () => {
    setBusy(true);
    const body = { kind: form.kind, name_ru: form.name_ru, name_ko: form.name_ko || null, description: form.description || null };
    const r = await send(api, "POST", kkField ? { ...body, name_kk: form.name_kk || null } : body);
    setBusy(false);
    if (onDone(r)) setForm(empty);
  };
  return (
    <section ref={early} className="flex flex-col gap-3 border-t border-line pt-6">
      <h2 className="font-serif text-2xl">{t("nm.addTitle")}</h2>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t("nm.addAria")}>
        {KINDS.map((k) => (
          <button
            key={k.kind}
            type="button"
            role="radio"
            aria-checked={form.kind === k.kind}
            onClick={() => setForm({ ...form, kind: k.kind })}
            className={`min-h-12 rounded-button border px-4 ${form.kind === k.kind ? "border-ink bg-paper-deep font-semibold" : "border-line bg-paper text-ink-soft"}`}
          >
            {t(`nm.one.${k.kind}`)}
          </button>
        ))}
      </div>
      <input name="name_ru" value={form.name_ru} onChange={(e) => setForm({ ...form, name_ru: e.target.value })} maxLength={80} className={field} placeholder={t(`nm.hint.${form.kind}.name`)} autoComplete="off" disabled={busy} />
      {ko && (
        <input name="name_ko" value={form.name_ko} onChange={(e) => setForm({ ...form, name_ko: e.target.value })} maxLength={80} className={field} placeholder={t("nm.phKo")} lang="ko" autoComplete="off" disabled={busy} />
      )}
      {kkField && (
        <input name="name_kk" value={form.name_kk} onChange={(e) => setForm({ ...form, name_kk: e.target.value })} maxLength={80} className={field} placeholder={t("nm.phKk")} lang="kk" autoComplete="off" disabled={busy} />
      )}
      <input name="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={200} className={field} placeholder={t(`nm.hint.${form.kind}.about`)} autoComplete="off" disabled={busy} />
      <button type="button" onClick={() => void add()} disabled={busy || !form.name_ru.trim()} className={`${primary} self-start`}>
        {busy ? t("nm.adding") : t("nm.add")}
      </button>
    </section>
  );
}
