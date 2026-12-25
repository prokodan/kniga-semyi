// Л3c: страница прослушивания библиотеки (/admin/voice, раздел 2) — фильтр «язык × слой», очередь «▶ подряд» и отметка
// «плохо» → карточка в «Решениях» (/admin/languages/decisions: находка quality_findings, компонент «голос»).
// Чистый модуль без базы: его читают страница, серверное действие и тест.
import { PHRASE_LANGS, isPhraseLang, type PhraseLang } from "@/lib/interview/phrases";
import type { FindingDraft } from "@/lib/quality/findings";
import { isListen } from "@/lib/voice/check";
import { JUDGE_LOW, worstNative } from "@/lib/voice/judge";
import { isPruned } from "@/lib/voice/prune";

/** Слои библиотеки = вид фразы (LibraryKind): так их называет страница. */
export const LISTEN_LAYERS = ["question", "bridge", "reask", "gentle", "filler", "ack", "neutral"] as const;
export type ListenLayer = (typeof LISTEN_LAYERS)[number];
export const isListenLayer = (v: unknown): v is ListenLayer => typeof v === "string" && (LISTEN_LAYERS as readonly string[]).includes(v);

export const LISTEN_LANG_NAMES: Record<PhraseLang, string> = { ru: "русский", kk: "казахский", ko: "корейский", en: "английский", uk: "украинский", tr: "турецкий" };

export interface ListenFilter {
  lang: PhraseLang | null;
  layer: ListenLayer | null;
  /** Г2: только фразы, у которых хотя бы один дубль не прошёл автопроверку (?check=fail) */
  failedCheck?: boolean;
  /** [П3]: только фразы, где дубль нужно проверить на слух — не совпало культурное слово (?ear=1) */
  byEar?: boolean;
  /** Г4: только фразы, у которых хотя бы один дубль оценён «как носитель» ≤ 3 (?judge=low) */
  lowJudge?: boolean;
  /** Г4: «худшие сверху» — по худшей оценке дубля фразы, без оценки — в конце (?sort=worst) */
  worstFirst?: boolean;
}

/** Фильтр из адреса страницы (?lang=ko&layer=question&check=fail&judge=low&sort=worst); мусор — «всё». */
export function listenFilter(sp: { lang?: string | undefined; layer?: string | undefined; check?: string | undefined; ear?: string | undefined; judge?: string | undefined; sort?: string | undefined }): ListenFilter {
  return {
    lang: isPhraseLang(sp.lang) ? sp.lang : null,
    layer: isListenLayer(sp.layer) ? sp.layer : null,
    ...(sp.check === "fail" ? { failedCheck: true } : {}),
    ...(sp.ear === "1" ? { byEar: true } : {}),
    ...(sp.judge === "low" ? { lowJudge: true } : {}),
    ...(sp.sort === "worst" ? { worstFirst: true } : {}),
  };
}

type Phrase = { kind: string; lang?: string | undefined; takes?: readonly ({ status?: string | null; error?: string | null; check_status?: string | null; check_note?: string | null; judge_native?: number | null } | null)[] };
const langOf = (t: { lang?: string | undefined }): PhraseLang => (isPhraseLang(t.lang) ? t.lang : "ru");

/** [Р-Ф1] Дубли, которые есть: у убранных отметки старые, слушать там нечего. */
const live = (t: Phrase) => (t.takes ?? []).filter((c) => !isPruned(c));

/** Г2: у фразы есть дубль, не прошедший автопроверку. */
export const hasFailedCheck = (t: Phrase) => live(t).some((c) => c?.check_status === "fail" && !isListen(c));

/** [П3]: у фразы есть дубль, который нужно послушать (брака нет, не совпало культурное слово). */
export const hasByEar = (t: Phrase) => live(t).some((c) => isListen(c));

/** Г4: у фразы есть дубль с оценкой «как носитель» ≤ 3. */
export const hasLowJudge = (t: Phrase) => live(t).some((c) => typeof c?.judge_native === "number" && c.judge_native <= JUDGE_LOW);

/** Г4: худшая оценка дубля фразы (нет — Infinity: в конец при «худшие сверху»). */
const worstKey = (t: Phrase) => worstNative(live(t)) ?? Number.POSITIVE_INFINITY;

export function filterItems<T extends Phrase>(items: readonly T[], f: ListenFilter): T[] {
  const out = items.filter(
    (t) => (!f.lang || langOf(t) === f.lang) && (!f.layer || t.kind === f.layer) && (!f.failedCheck || hasFailedCheck(t)) && (!f.byEar || hasByEar(t)) && (!f.lowJudge || hasLowJudge(t)),
  );
  // сортировка устойчивая: при равной оценке — порядок библиотеки
  return f.worstFirst ? out.map((t, i) => ({ t, i })).sort((a, b) => worstKey(a.t) - worstKey(b.t) || a.i - b.i).map((x) => x.t) : out;
}

/** Сколько фраз на языке и в слое — подписи вариантов фильтра (считаются по всей библиотеке). */
export function listenCounts(items: readonly Phrase[]): { langs: Record<PhraseLang, number>; layers: Record<ListenLayer, number> } {
  const langs = Object.fromEntries(PHRASE_LANGS.map((l) => [l, 0])) as Record<PhraseLang, number>;
  const layers = Object.fromEntries(LISTEN_LAYERS.map((l) => [l, 0])) as Record<ListenLayer, number>;
  for (const t of items) {
    langs[langOf(t)] += 1;
    if (isListenLayer(t.kind)) layers[t.kind] += 1;
  }
  return { langs, layers };
}

/** Параметры адреса для ссылок и возврата после действия: только выбранное. */
export function filterQuery(f: ListenFilter): Record<string, string> {
  return {
    ...(f.lang ? { lang: f.lang } : {}),
    ...(f.layer ? { layer: f.layer } : {}),
    ...(f.failedCheck ? { check: "fail" } : {}),
    ...(f.byEar ? { ear: "1" } : {}),
    ...(f.lowJudge ? { judge: "low" } : {}),
    ...(f.worstFirst ? { sort: "worst" } : {}),
  };
}

/** Что не так с голосом: «плохо» целиком или одна из отметок носителя (те же слова, что на странице носителя). */
export const BAD_MARKS = { bad: "плохо звучит", stress: "ударение", pronunciation: "произношение", intonation: "интонация", tempo: "темп" } as const;
export type BadMark = keyof typeof BAD_MARKS;
export const isBadMark = (v: unknown): v is BadMark => typeof v === "string" && v in BAD_MARKS;

/** Ссылка-заглушка вместо ссылки носителя: отметку поставила команда на /admin/voice. */
export const ADMIN_VOICE_LINK = "admin-voice";

/**
 * Находка «голос» по отметке «плохо»: язык — пара «ru-<язык>» (как у находок страницы носителя), адрес фразы — ref
 * библиотеки. Одна находка на фразу и вид отметки (fingerprint) — повторная отметка карточку не множит.
 * В тексте — только фраза библиотеки (общая для всех семей), ничего из рассказов.
 */
export function badVoiceDraft(t: { key: string; text: string; ref: string; lang?: string | undefined }, mark: BadMark, at: string): FindingDraft {
  const lang = langOf(t);
  const ref = `voice:${lang}:${t.ref.replace(/^[a-z]{2}:/, "")}`;
  return {
    feedback_id: null,
    feedback_ids: [],
    item_ids: [],
    link_ids: [],
    pair: `ru-${lang}`,
    component: "voice",
    severity: "minor",
    summary: `Голос: ${BAD_MARKS[mark]} — «${t.text}»`.slice(0, 400),
    evidence: [
      {
        kind: "note",
        before: t.text,
        after: "",
        note: `Отметка «плохо» на /admin/voice (${LISTEN_LANG_NAMES[lang]}, ${t.ref}): ${BAD_MARKS[mark]}. Что сделать: переозвучить фразу («Синтезировать заново») или выбрать другой дубль.`,
        item_id: "",
        link_id: ADMIN_VOICE_LINK,
        feedback_id: null,
        reviewer: "команда",
        reviewed_at: at,
      },
    ],
    fix: { kind: "none", rule: mark, src: ref, wrong: "", right: "" },
    decision: null,
    fingerprint: `${ref}:${mark}`.slice(0, 300),
    count: 1,
    digest_id: null,
  };
}
