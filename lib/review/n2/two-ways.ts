import "server-only";
// Л4d (#1342, флаг review_v2): песочница и «Книга: сравнение» — НАСТОЯЩАЯ сборка двумя путями (Л2b-1, assembleTwoPaths:
// на языке рассказа и через русский) вместо демо-главы Л2e. Кто даёт рассказы:
//   • вымышленные персонажи eval (eval/personas/langs, Л2b-2) — ключ «p:<персонаж>»;
//   • демо-семьи песочницы (families.is_demo) — ключ «d:<id семьи>:<id рассказчика>»; is_demo проверяем в базе перед сборкой,
//     а assembleTwoPaths проверяет ещё раз (TwoPathForbiddenError до любого вызова ИИ).
// Живые семьи — никогда (тест two-ways.test.ts). Режим ИИ: заглушка по умолчанию, модель — только по кнопке с ценой (meter.ts).
// Результат хранит вызывающий (админка: kv «two.*»), отсюда — только сборка.
import { assembleTwoPaths, assertTwoPathAllowed, type TwoPathSubject } from "@/lib/book/assemble/two-path";
import { getLangStage, stageAtLeast } from "@/lib/book/assemble/native-stage";
import { chapterTitle, type ChapterSource } from "@/lib/book/assemble/source";
import type { LangsStore } from "@/lib/db/langs";
import { platformStore } from "@/lib/db/staff";
import { LIFE_BLOCKS, REVIEW_TASK_LANGS, type BookLang, type LifeBlock, type ReviewTaskLang } from "@/lib/types";
import { metered, mockAi, type Ai, type Spend } from "./meter";
import { PERSONA_PREFIX, langPersonas, personaByKey, personaLabel, personaSource } from "./personas";

export class TwoWaysError extends Error {}

/** Языки, где есть что сравнивать: у ru «через русский» = «на языке рассказа». */
export const TWO_WAY_LANGS: readonly ReviewTaskLang[] = ["kk", "ko", "en", "uk", "tr"]; // ТР4 (#1549): и tr
export const DEMO_PREFIX = "d:";

export interface SandboxSubject {
  key: string;
  kind: "persona" | "demo";
  label: string;
  /** На каких языках можно собрать (персонаж — свой язык рассказа; демо — языки речи рассказчика кроме ru) */
  langs: ReviewTaskLang[];
  blocks: LifeBlock[];
}

export function personaSubjects(): SandboxSubject[] {
  // ТР4 (#1549): у ревью есть tr — персонажи tr тоже в песочнице; язык вне REVIEW_TASK_LANGS по-прежнему не попадает
  const reviewable = (l: string): l is ReviewTaskLang => (REVIEW_TASK_LANGS as readonly string[]).includes(l);
  return langPersonas().flatMap((p) => (reviewable(p.lang) ? [{ ...p, lang: p.lang }] : [])).map((p) => ({
    key: `${PERSONA_PREFIX}${p.key}`,
    kind: "persona" as const,
    label: personaLabel(p),
    langs: [p.lang],
    blocks: p.chapters.map((c) => c.block),
  }));
}

const isLifeBlock = (b: string): b is LifeBlock => (LIFE_BLOCKS as readonly string[]).includes(b);

/** Демо-семьи (is_demo) с главами — для песочницы. Без хранилища — пусто. */
export async function demoSubjects(store: LangsStore | null): Promise<SandboxSubject[]> {
  if (!store) return [];
  const rows = await store.demoChapters(60).catch(() => []);
  const by = new Map<string, SandboxSubject>();
  for (const r of rows) {
    if (!isLifeBlock(r.block)) continue;
    const key = `${DEMO_PREFIX}${r.family_id}:${r.storyteller_id}`;
    const langs = r.spoken.filter((l): l is ReviewTaskLang => (TWO_WAY_LANGS as readonly string[]).includes(l));
    const s = by.get(key) ?? { key, kind: "demo" as const, label: `Демо-семья ${r.family_id.slice(0, 8)} (is_demo)`, langs: langs.length ? langs : [...TWO_WAY_LANGS], blocks: [] };
    if (!s.blocks.includes(r.block)) s.blocks.push(r.block);
    by.set(key, s);
  }
  return [...by.values()];
}

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const DEMO_RE = new RegExp(`^${DEMO_PREFIX}(${UUID}):(${UUID})$`, "i");

/** Разбор ключа. Всё, что не персонаж eval и не «d:<uuid>:<uuid>», — null (живая семья по id сюда не пролезет без is_demo). */
export function parseSubject(key: string): { kind: "persona"; persona: string } | { kind: "demo"; familyId: string; storytellerId: string } | null {
  if (key.startsWith(PERSONA_PREFIX)) return personaByKey(key) ? { kind: "persona", persona: key.slice(PERSONA_PREFIX.length) } : null;
  const m = key.match(DEMO_RE);
  return m ? { kind: "demo", familyId: m[1]!.toLowerCase(), storytellerId: m[2]!.toLowerCase() } : null;
}

export interface TwoWaysRun {
  subject: string;
  lang: ReviewTaskLang;
  block: LifeBlock;
  title: string;
  chapters: { story: string; via_ru: string };
  /** «Голос»: доля предложений почти дословно из слов рассказчика */
  voice: { story: number; via_ru: number };
  lostYears: { story: string[]; via_ru: string[] };
  ok: { story: boolean; via_ru: boolean };
  closer: "story" | "via_ru" | "tie";
  mode: "mock" | "real";
  /** Ступень языка в момент сборки (для живых семей); песочница собирает как eval */
  stage: string;
  at: string;
  usd: number;
  calls: number;
}

export interface TwoWaysDeps {
  store: LangsStore | null;
  /** Модель (real) — настоящий роутер; по умолчанию заглушка */
  ai?: Ai;
  /** Ступень языка; по умолчанию — из app_settings.lang_stages (Л2b-1) */
  stage?: Awaited<ReturnType<typeof getLangStage>>;
  /** Загрузка главы демо-семьи (по умолчанию — конвейер сборки, lib/book/assemble/job.ts) */
  loadDemo?: (key: { familyId: string; storytellerId: string; block: LifeBlock }) => Promise<ChapterSource | null>;
}

async function defaultLoadDemo(key: { familyId: string; storytellerId: string; block: LifeBlock }): Promise<ChapterSource | null> {
  const [{ loadChapterSource }, { getDb }] = await Promise.all([import("@/lib/book/assemble/job"), import("@/lib/db")]);
  return (await loadChapterSource(getDb(), key))?.src ?? null;
}

/** Источник главы и субъект двух путей. Живая семья — TwoWaysError до любого чтения рассказов. */
export async function subjectSource(key: string, block: LifeBlock, deps: Pick<TwoWaysDeps, "store" | "loadDemo">): Promise<{ subject: TwoPathSubject; src: ChapterSource }> {
  const s = parseSubject(key);
  if (!s) throw new TwoWaysError("Только вымышленные персонажи eval и демо-семьи песочницы.");
  if (s.kind === "persona") {
    const p = personaByKey(s.persona)!;
    const src = personaSource(p, block);
    if (!src) throw new TwoWaysError("У этого персонажа нет такой главы.");
    return { subject: { kind: "persona", id: p.key }, src };
  }
  const demo = deps.store ? await deps.store.isDemoFamily(s.familyId) : null;
  const subject: TwoPathSubject = { kind: "family", id: s.familyId, is_demo: demo === true };
  try {
    assertTwoPathAllowed(subject);
  } catch {
    throw new TwoWaysError("Это не демо-семья: живые семьи в песочницу не попадают никогда.");
  }
  const src = await (deps.loadDemo ?? defaultLoadDemo)({ familyId: s.familyId, storytellerId: s.storytellerId, block });
  if (!src?.stories.length) throw new TwoWaysError("У демо-семьи нет готовых рассказов в этом разделе.");
  return { subject, src };
}

/** Глава двумя путями. real = false — заглушка ИИ (бесплатно). */
export async function runTwoWays(
  i: { subject: string; lang: ReviewTaskLang; block: LifeBlock },
  deps: TwoWaysDeps & { real: boolean; /** мс epoch: уложить все вызовы (функция Vercel — 60 с) */ deadline?: number },
): Promise<TwoWaysRun> {
  if (!(TWO_WAY_LANGS as readonly string[]).includes(i.lang)) throw new TwoWaysError("Для этого языка сравнивать нечего: у русского один путь.");
  const { subject, src } = await subjectSource(i.subject, i.block, deps);
  // Песочница — это eval (вымышленные персонажи и демо, не живые семьи): как прогон eval lang-paths, собирает и на ступени off.
  // Ступень языка для живых семей это не меняет (её ставит только Данил на карточке ворот).
  const real = deps.stage ?? (await getLangStage(i.lang, platformStore()));
  const stage = stageAtLeast(real, "eval") ? real : "eval";
  const spend: Spend = { usd: 0, calls: 0 };
  const ai = metered(deps.real && deps.ai ? deps.ai : mockAi(), spend);
  const r = await assembleTwoPaths(ai, { subject, src, lang: i.lang as BookLang, stage }, deps.deadline ? { deadline: deps.deadline } : undefined);
  return {
    subject: i.subject,
    lang: i.lang,
    block: i.block,
    title: chapterTitle(i.block),
    chapters: { story: r.native.text, via_ru: r.viaRu.text },
    voice: { story: r.native.voice.share, via_ru: r.viaRu.voice.share },
    lostYears: { story: r.native.lostYears, via_ru: r.viaRu.lostYears },
    ok: { story: r.native.ok, via_ru: r.viaRu.ok },
    closer: r.closer === "native" ? "story" : r.closer === "viaRu" ? "via_ru" : "tie",
    mode: deps.real && deps.ai ? "real" : "mock",
    stage: real,
    at: new Date().toISOString(),
    usd: Number(spend.usd.toFixed(5)),
    calls: spend.calls,
  };
}

/** Ключ хранения результата (kv админки): «two.<субъект>.<язык>.<раздел>». */
export const twoWaysKey = (subject: string, lang: string, block: string) => `two.${subject}.${lang}.${block}`;
